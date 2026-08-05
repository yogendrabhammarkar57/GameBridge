import { Socket, Server } from 'socket.io';
import { deviceService } from '../services/device.service';
import { sessionService } from '../services/session.service';
import { logger } from '../utils/logger';

export const handleDeviceSocket = (socket: Socket, io: Server): void => {
  // Extract deviceId, deviceName, and deviceType from query or auth headers
  const deviceId = (socket.handshake.query.deviceId as string) || (socket.handshake.auth.deviceId as string) || socket.id;
  const deviceName = (socket.handshake.query.deviceName as string) || (socket.handshake.auth.deviceName as string) || `Device-${socket.id.substring(0, 5)}`;
  const deviceType = (socket.handshake.query.deviceType as string) || (socket.handshake.auth.deviceType as string) || 'unknown';

  if (!deviceId) {
    logger.warn(`Rejected socket connection: Missing deviceId (Socket ID: ${socket.id})`);
    socket.disconnect(true);
    return;
  }

  // Connect/register device and associate its socket ID
  const ipAddress = socket.handshake.address;
  deviceService.connectDevice(deviceId, deviceName, deviceType, socket.id, ipAddress);

  logger.info(`Socket connection established for device: ${deviceId} (Socket ID: ${socket.id}, Type: ${deviceType})`);

  // Broadcast device connection event to other connected clients
  io.emit('device-connected', { deviceId, deviceName, socketId: socket.id });

  // Synchronize automatic session (if 1 Viewer and 1 Android device exist)
  sessionService.syncAutomaticSession(deviceType === 'web' || deviceType === 'unknown' ? socket.id : undefined);

  // Send current session state directly to newly connected socket
  socket.emit('session-updated', sessionService.getSessionPayload());

  // Handle status/session requests from clients
  socket.on('get-status', () => {
    socket.emit('status-update', deviceService.getStats());
    socket.emit('session-updated', sessionService.getSessionPayload());
  });

  socket.on('request-status', () => {
    socket.emit('status-update', deviceService.getStats());
    socket.emit('session-updated', sessionService.getSessionPayload());
  });

  // Stream-start event
  socket.on('stream-start', () => {
    logger.info(`stream-start received from device: ${deviceId}`);
    const success = deviceService.setStreaming(deviceId, true);
    if (success) {
      io.emit('stream-start', { deviceId });
    }
  });

  // Stream-stop event
  socket.on('stream-stop', () => {
    logger.info(`stream-stop received from device: ${deviceId}`);
    const success = deviceService.setStreaming(deviceId, false);
    if (success) {
      io.emit('stream-stop', { deviceId });
    }
  });

  // Toggle device status (connect/disconnect trigger from UI)
  socket.on('toggle-device', (targetDeviceId: string) => {
    logger.info(`toggle-device received from ${deviceId} for target device: ${targetDeviceId}`);
    const targetDevice = deviceService.getDevice(targetDeviceId);
    if (targetDevice) {
      if (targetDevice.connectionStatus === 'connected') {
        deviceService.disconnectDevice(targetDeviceId);
        if (targetDevice.socketId) {
          const targetSocket = io.sockets.sockets.get(targetDevice.socketId);
          if (targetSocket) {
            targetSocket.disconnect(true);
          }
        }
      } else {
        deviceService.connectDevice(targetDeviceId, targetDevice.deviceName, targetDevice.deviceType);
      }
    }
    sessionService.syncAutomaticSession();
  });

  // Controller input event
  socket.on('controller-input', (payload: any) => {
    if (!payload || typeof payload !== 'object') {
      logger.warn(`Invalid controller-input from ${deviceId}: Payload must be an object`);
      return;
    }

    let { targetDeviceId } = payload;
    const { axes, buttons } = payload;

    // Phase 3 Prep: Resolve target device from active session if targetDeviceId not passed
    if (!targetDeviceId && sessionService.hasActiveSession()) {
      const activeSession = sessionService.getActiveSession();
      if (activeSession) {
        targetDeviceId = (socket.id === activeSession.viewerId) ? activeSession.androidDeviceId : activeSession.viewerId;
      }
    }

    if (typeof targetDeviceId !== 'string') {
      logger.warn(`Invalid controller-input from ${deviceId}: targetDeviceId must be a string`);
      socket.emit('controller-input-error', { message: 'targetDeviceId must be a string' });
      return;
    }

    if (!Array.isArray(axes) || !axes.every(a => typeof a === 'number')) {
      logger.warn(`Invalid controller-input from ${deviceId}: axes must be an array of numbers`);
      socket.emit('controller-input-error', { message: 'axes must be an array of numbers' });
      return;
    }

    if (!Array.isArray(buttons)) {
      logger.warn(`Invalid controller-input from ${deviceId}: buttons must be an array`);
      socket.emit('controller-input-error', { message: 'buttons must be an array' });
      return;
    }

    const isValidButtons = buttons.every(b => {
      if (typeof b === 'boolean') return true;
      if (b && typeof b === 'object') {
        return typeof b.pressed === 'boolean' && typeof b.value === 'number';
      }
      return false;
    });

    if (!isValidButtons) {
      logger.warn(`Invalid controller-input from ${deviceId}: buttons elements must be booleans or {pressed, value} objects`);
      socket.emit('controller-input-error', { message: 'buttons elements must be booleans or {pressed, value} objects' });
      return;
    }

    const targetDevice = deviceService.getDevice(targetDeviceId);
    const targetSocketId = targetDevice?.socketId || (targetDeviceId === sessionService.getActiveSession()?.viewerId ? targetDeviceId : undefined);

    if (targetSocketId) {
      deviceService.recordControllerInput(deviceId);
      if (targetDevice) {
        deviceService.recordControllerInput(targetDeviceId);
      }

      // Low latency direct emission to target socket
      io.to(targetSocketId).emit('controller-input', {
        senderDeviceId: deviceId,
        axes,
        buttons,
      });

      const pressedIndices = buttons
        .map((b, idx) => {
          const isPressed = typeof b === 'object' ? b.pressed : b;
          return isPressed ? idx : -1;
        })
        .filter(idx => idx !== -1);

      if (pressedIndices.length > 0) {
        logger.info(`Controller input from ${deviceId} to ${targetDeviceId} - Pressed Buttons: [${pressedIndices.join(', ')}]`);
      } else {
        logger.debug(`Controller input relayed from ${deviceId} to ${targetDeviceId}`);
      }
    } else {
      logger.warn(`controller-input route failed: Target ${targetDeviceId} is offline or not associated`);
      socket.emit('controller-input-error', {
        message: `Target device ${targetDeviceId} is offline or not associated`,
        targetDeviceId,
      });
    }
  });

  // --- WebRTC Signaling Events (Prepared for Phase 3) ---

  // SDP Offer routing
  socket.on('webrtc-offer', (payload: { targetDeviceId?: string; sdp: unknown }) => {
    let { targetDeviceId } = payload;
    const { sdp } = payload;

    // Resolve target device automatically using active session
    if (!targetDeviceId && sessionService.hasActiveSession()) {
      const activeSession = sessionService.getActiveSession();
      if (activeSession) {
        targetDeviceId = (socket.id === activeSession.viewerId) ? activeSession.androidDeviceId : activeSession.viewerId;
      }
    }

    logger.info(`webrtc-offer signaling from ${deviceId} to ${targetDeviceId}`);

    const targetDevice = deviceService.getDevice(targetDeviceId || '');
    const targetSocketId = targetDevice?.socketId || targetDeviceId;

    if (targetSocketId) {
      io.to(targetSocketId).emit('webrtc-offer', {
        senderDeviceId: deviceId,
        sdp,
      });
    } else {
      logger.warn(`webrtc-offer routing failed: Target ${targetDeviceId} offline or unassociated`);
      socket.emit('webrtc-error', {
        message: `Target device ${targetDeviceId} is offline or not associated`,
        targetDeviceId,
        event: 'webrtc-offer',
      });
    }
  });

  // SDP Answer routing
  socket.on('webrtc-answer', (payload: { targetDeviceId?: string; sdp: unknown }) => {
    let { targetDeviceId } = payload;
    const { sdp } = payload;

    if (!targetDeviceId && sessionService.hasActiveSession()) {
      const activeSession = sessionService.getActiveSession();
      if (activeSession) {
        targetDeviceId = (socket.id === activeSession.viewerId) ? activeSession.androidDeviceId : activeSession.viewerId;
      }
    }

    logger.info(`webrtc-answer signaling from ${deviceId} to ${targetDeviceId}`);

    const targetDevice = deviceService.getDevice(targetDeviceId || '');
    const targetSocketId = targetDevice?.socketId || targetDeviceId;

    if (targetSocketId) {
      io.to(targetSocketId).emit('webrtc-answer', {
        senderDeviceId: deviceId,
        sdp,
      });
    } else {
      logger.warn(`webrtc-answer routing failed: Target ${targetDeviceId} offline or unassociated`);
      socket.emit('webrtc-error', {
        message: `Target device ${targetDeviceId} is offline or not associated`,
        targetDeviceId,
        event: 'webrtc-answer',
      });
    }
  });

  // ICE Candidate routing
  socket.on('webrtc-ice-candidate', (payload: { targetDeviceId?: string; candidate: unknown }) => {
    let { targetDeviceId } = payload;
    const { candidate } = payload;

    if (!targetDeviceId && sessionService.hasActiveSession()) {
      const activeSession = sessionService.getActiveSession();
      if (activeSession) {
        targetDeviceId = (socket.id === activeSession.viewerId) ? activeSession.androidDeviceId : activeSession.viewerId;
      }
    }

    logger.debug(`webrtc-ice-candidate from ${deviceId} to ${targetDeviceId}`);

    const targetDevice = deviceService.getDevice(targetDeviceId || '');
    const targetSocketId = targetDevice?.socketId || targetDeviceId;

    if (targetSocketId) {
      io.to(targetSocketId).emit('webrtc-ice-candidate', {
        senderDeviceId: deviceId,
        candidate,
      });
    } else {
      logger.warn(`webrtc-ice-candidate routing failed: Target ${targetDeviceId} offline or unassociated`);
      socket.emit('webrtc-error', {
        message: `Target device ${targetDeviceId} is offline or not associated`,
        targetDeviceId,
        event: 'webrtc-ice-candidate',
      });
    }
  });

  // Disconnect handler
  socket.on('disconnect', (reason: string) => {
    logger.info(`Socket disconnected for device: ${deviceId} (Reason: ${reason})`);

    // Clear association and set connection status to 'disconnected'
    deviceService.handleSocketDisconnect(deviceId, socket.id);

    // Sync automatic session teardown if viewer or Android device disconnected
    sessionService.syncAutomaticSession();

    io.emit('device-disconnected', { deviceId, reason });
  });
};

export default handleDeviceSocket;
