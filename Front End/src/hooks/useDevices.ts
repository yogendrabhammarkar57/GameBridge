import { useEffect, useState } from 'react';
import { Device, SessionData } from '../types';
import { useSocket } from './useSocket';

export function useDevices() {
  const { socket } = useSocket();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<SessionData>({
    activeSession: false,
    viewer: null,
    android: null,
    connected: false,
  });

  useEffect(() => {
    if (!socket) return;

    // Immediately request the latest status/devices when connected
    socket.emit('get-status');
    socket.emit('request-status');

    const handleSessionUpdated = (data: any) => {
      if (!data) return;
      const isConnected = Boolean(data.connected || data.activeSession);
      setSession({
        activeSession: isConnected,
        viewer: data.viewer || null,
        android: data.android || null,
        connected: isConnected,
      });
    };

    const handleStatusUpdate = (data: any) => {
      setLoading(false);
      if (data && Array.isArray(data.devicesList)) {
        setDevices(data.devicesList);
      } else if (Array.isArray(data)) {
        setDevices(data);
      } else if (data && Array.isArray(data.devices)) {
        setDevices(data.devices);
      }

      if (data?.session) {
        handleSessionUpdated(data.session);
      } else if (data?.activeSession !== undefined || data?.connected !== undefined) {
        handleSessionUpdated(data);
      }
    };

    socket.on('status-update', handleStatusUpdate);
    socket.on('session-updated', handleSessionUpdated);
    socket.on('devices-updated', (updatedDevices: Device[]) => {
      if (Array.isArray(updatedDevices)) {
        setDevices(updatedDevices);
      }
    });

    return () => {
      socket.off('status-update', handleStatusUpdate);
      socket.off('session-updated', handleSessionUpdated);
      socket.off('devices-updated');
    };
  }, [socket]);

  // Derive counts from authoritative connectionStatus
  const connectedCount = devices.filter(d => d.connectionStatus === 'connected').length;
  const streamCount = devices.filter(d => d.isStreaming || d.connectionStatus === 'connected').length;

  // Sort devices: connected first, then disconnected/other
  const sortedDevices = [...devices].sort((a, b) => {
    const aConnected = a.connectionStatus === 'connected' ? 1 : 0;
    const bConnected = b.connectionStatus === 'connected' ? 1 : 0;
    return bConnected - aConnected;
  });

  const isSessionActive = session.activeSession || session.connected;

  return {
    devices: sortedDevices,
    connectedCount,
    streamCount,
    loading,
    session,
    isSessionActive,
  };
}
