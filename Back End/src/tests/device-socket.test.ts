import http from 'http';
import { AddressInfo } from 'net';
import request from 'supertest';
import { io as clientIo, Socket as ClientSocket } from 'socket.io-client';
import app from '../app';
import { initSocketServer } from '../sockets';
import { deviceService } from '../services/device.service';

describe('Socket.IO Events Handler', () => {
  let server: http.Server;
  let port: number;
  let socketsToCleanup: ClientSocket[] = [];

  beforeAll((done) => {
    server = http.createServer(app);
    initSocketServer(server);
    server.listen(() => {
      port = (server.address() as AddressInfo).port;
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  beforeEach(() => {
    // Clear devices and cancel active timeouts
    deviceService.clearAllDevices();
  });

  afterEach(() => {
    for (const socket of socketsToCleanup) {
      if (socket.connected) {
        socket.disconnect();
      }
    }
    socketsToCleanup = [];
  });

  const createClientSocket = (options: object = {}): ClientSocket => {
    const socket = clientIo(`http://localhost:${port}`, {
      autoConnect: false,
      transports: ['websocket'], // Use WebSocket to bypass HTTP polling open handle issues
      ...options,
    });
    socketsToCleanup.push(socket);
    return socket;
  };

  it('should establish connection and trigger device-connected event', (done) => {
    const observerSocket = createClientSocket({
      query: { deviceId: 'observer-1', deviceName: 'Observer' },
    });

    observerSocket.connect();

    observerSocket.on('connect', () => {
      const clientSocket = createClientSocket({
        query: { deviceId: 'socket-device-1', deviceName: 'Controller 1' },
      });

      observerSocket.on('device-connected', (data: { deviceId: string; deviceName: string; socketId: string }) => {
        // Ignore own connection event
        if (data.deviceId === 'observer-1') return;

        expect(data.deviceId).toBe('socket-device-1');
        expect(data.deviceName).toBe('Controller 1');
        expect(data.socketId).toBeDefined();

        const dev = deviceService.getDevice('socket-device-1');
        expect(dev).toBeDefined();
        expect(dev?.socketId).toBeDefined();

        done();
      });

      clientSocket.connect();
    });
  });

  it('should handle stream-start and stream-stop events', (done) => {
    const clientSocket = createClientSocket({
      query: { deviceId: 'socket-device-2', deviceName: 'Controller 2' },
    });

    clientSocket.connect();

    clientSocket.on('connect', () => {
      clientSocket.emit('stream-start');
      
      clientSocket.on('stream-start', (data: { deviceId: string }) => {
        expect(data.deviceId).toBe('socket-device-2');
        expect(deviceService.getDevice('socket-device-2')?.isStreaming).toBe(true);

        clientSocket.emit('stream-stop');
      });

      clientSocket.on('stream-stop', (data: { deviceId: string }) => {
        expect(data.deviceId).toBe('socket-device-2');
        expect(deviceService.getDevice('socket-device-2')?.isStreaming).toBe(false);
        done();
      });
    });
  });

  it('should handle controller-input and route validated Xbox inputs to target device', (done) => {
    const receiverSocket = createClientSocket({
      query: { deviceId: 'receiver-1', deviceName: 'Game Instance' },
    });

    receiverSocket.connect();

    receiverSocket.on('connect', () => {
      const clientSocket = createClientSocket({
        query: { deviceId: 'socket-device-3', deviceName: 'Controller 3' },
      });

      clientSocket.connect();

      clientSocket.on('connect', () => {
        const inputData = {
          targetDeviceId: 'receiver-1',
          axes: [0.1, -0.5, 0.0, 1.0],
          buttons: [true, false, { pressed: true, value: 1.0 }, false]
        };
        clientSocket.emit('controller-input', inputData);
      });
    });

    receiverSocket.on('controller-input', (payload: { senderDeviceId: string; axes: number[]; buttons: any[] }) => {
      expect(payload.senderDeviceId).toBe('socket-device-3');
      expect(payload.axes).toEqual([0.1, -0.5, 0.0, 1.0]);
      expect(payload.buttons).toEqual([true, false, { pressed: true, value: 1.0 }, false]);
      
      const dev = deviceService.getDevice('socket-device-3');
      expect(dev?.lastInputReceived).toBeDefined();
      
      done();
    });
  });

  it('should broadcast status-update event when a device changes status via HTTP connect', (done) => {
    const observerSocket = createClientSocket({
      query: { deviceId: 'observer-2', deviceName: 'Observer 2' },
    });

    observerSocket.connect();

    observerSocket.on('connect', () => {
      observerSocket.on('status-update', (stats: any) => {
        const testDevice = stats.devicesList.find((d: any) => d.deviceId === 'http-device-1');
        if (testDevice) {
          expect(testDevice.deviceName).toBe('Android Device HTTP');
          expect(testDevice.deviceType).toBe('android');
          expect(testDevice.connectionStatus).toBe('registered');
          done();
        }
      });

      request(app)
        .post('/connect')
        .send({ deviceId: 'http-device-1', deviceName: 'Android Device HTTP', deviceType: 'android' })
        .end((err) => {
          if (err) done(err);
        });
    });
  });

  it('should route webrtc-offer, webrtc-answer, and webrtc-ice-candidate between registered sockets', (done) => {
    const peerASocket = createClientSocket({
      query: { deviceId: 'peer-a', deviceName: 'Peer A' },
    });

    const peerBSocket = createClientSocket({
      query: { deviceId: 'peer-b', deviceName: 'Peer B' },
    });

    peerASocket.connect();

    peerASocket.on('connect', () => {
      peerBSocket.connect();
    });

    peerBSocket.on('connect', () => {
      peerASocket.emit('webrtc-offer', {
        targetDeviceId: 'peer-b',
        sdp: { type: 'offer', sdp: 'v=0...' },
      });
    });

    peerBSocket.on('webrtc-offer', (payload: { senderDeviceId: string; sdp: { type: string } }) => {
      expect(payload.senderDeviceId).toBe('peer-a');
      expect(payload.sdp.type).toBe('offer');

      peerBSocket.emit('webrtc-answer', {
        targetDeviceId: 'peer-a',
        sdp: { type: 'answer', sdp: 'v=0...answer' },
      });
    });

    peerASocket.on('webrtc-answer', (payload: { senderDeviceId: string; sdp: { type: string } }) => {
      expect(payload.senderDeviceId).toBe('peer-b');
      expect(payload.sdp.type).toBe('answer');

      peerASocket.emit('webrtc-ice-candidate', {
        targetDeviceId: 'peer-b',
        candidate: { candidate: 'candidate:1 1 UDP...', sdpMid: '0' },
      });
    });

    peerBSocket.on('webrtc-ice-candidate', (payload: { senderDeviceId: string; candidate: { sdpMid: string } }) => {
      expect(payload.senderDeviceId).toBe('peer-a');
      expect(payload.candidate.sdpMid).toBe('0');
      done();
    });
  });

  it('should return webrtc-error when attempting to send webrtc-offer to an offline target device', (done) => {
    const peerASocket = createClientSocket({
      query: { deviceId: 'peer-a-2', deviceName: 'Peer A' },
    });

    peerASocket.connect();

    peerASocket.on('connect', () => {
      peerASocket.emit('webrtc-offer', {
        targetDeviceId: 'offline-device-id',
        sdp: { type: 'offer', sdp: 'v=0...' },
      });

      peerASocket.on('webrtc-error', (error: { message: string; targetDeviceId: string }) => {
        expect(error.targetDeviceId).toBe('offline-device-id');
        expect(error.message).toContain('offline or not associated');
        done();
      });
    });
  });
});
