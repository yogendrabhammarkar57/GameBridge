import { useEffect, useState } from 'react';
import { Device } from '../types';
import { useSocket } from './useSocket';

export function useDevices() {
  const { socket } = useSocket();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<any | null>(null);
  const [pairedDeviceId, setPairedDeviceId] = useState<string | null>(null);

  useEffect(() => {
    if (!socket) return;

    // Request latest status and session state from backend
    socket.emit('get-status');
    socket.emit('request-status');

    const handleStatusUpdate = (data: any) => {
      setLoading(false);
      if (data && Array.isArray(data.devicesList)) {
        setDevices(data.devicesList);
      } else if (Array.isArray(data)) {
        setDevices(data);
      } else {
        setDevices([]);
      }
    };

    const handleSessionUpdated = (payload: any) => {
      if (payload && payload.activeSession) {
        setActiveSession(payload.activeSession);
        setPairedDeviceId(payload.activeSession.androidDeviceId);
      } else {
        setActiveSession(null);
        setPairedDeviceId(null);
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

  const connectedCount = devices.filter(d => d.connectionStatus === 'connected' || d.deviceId === pairedDeviceId).length;
  const streamCount = devices.filter(d => d.isStreaming || d.connectionStatus === 'connected' || d.deviceId === pairedDeviceId).length;

  const sortedDevices = [...devices].sort((a, b) => {
    const aConnected = (a.connectionStatus === 'connected' || a.deviceId === pairedDeviceId) ? 1 : 0;
    const bConnected = (b.connectionStatus === 'connected' || b.deviceId === pairedDeviceId) ? 1 : 0;
    return bConnected - aConnected;
  });

  return {
    devices: sortedDevices,
    connectedCount,
    streamCount,
    loading,
    activeSession,
    pairedDeviceId,
  };
}
