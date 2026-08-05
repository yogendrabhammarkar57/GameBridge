import crypto from 'crypto';
import { logger } from '../utils/logger';

export type ConnectionStatus = 'registered' | 'connected' | 'disconnected' | 'connecting';
export type DeviceType = 'android' | 'ios' | 'web' | 'unknown';

export interface Device {
  deviceId: string;
  deviceName: string;
  deviceType: DeviceType;
  socketId?: string;
  connectionStatus: ConnectionStatus;
  connectedAt: Date;
  lastSeen?: Date;
  lastInputReceived?: Date;
  isStreaming: boolean;
  latency?: number;
  removalTimer?: NodeJS.Timeout;
  ipAddress?: string;
}

class DeviceService {
  private devices: Map<string, Device> = new Map();
  public onStatusChange?: (stats: ReturnType<typeof DeviceService.prototype.getStats>) => void;

  private triggerStatusChange(): void {
    if (this.onStatusChange) {
      this.onStatusChange(this.getStats());
    }
  }

  public broadcastDevices(): void {
    this.triggerStatusChange();
  }

  public clearAllDevices(): void {
    for (const device of this.devices.values()) {
      if (device.removalTimer) {
        clearTimeout(device.removalTimer);
      }
    }
    this.devices.clear();
    this.broadcastDevices();
  }

  public connectDevice(
    deviceId: string | undefined,
    deviceName: string,
    deviceType: string = 'unknown',
    socketId?: string,
    ipAddress?: string
  ): Device {
    // Generate unique device ID if not provided
    const finalDeviceId = deviceId || `gb-${deviceType}-${crypto.randomUUID()}`;
    
    // Validate/normalize deviceType
    const normalizedType: DeviceType = ['android', 'ios', 'web', 'unknown'].includes(deviceType)
      ? (deviceType as DeviceType)
      : 'unknown';

    logger.info(`Registering/Connecting device: ${finalDeviceId} (${deviceName}, Type: ${normalizedType})`);
    
    let device = this.devices.get(finalDeviceId);

    if (device) {
      // Cancel the removal timer if it exists
      this.cancelRemoval(finalDeviceId);
      
      // Update existing device object fields
      device.socketId = socketId || device.socketId;
      device.connectionStatus = socketId ? 'connected' : (device.connectionStatus === 'disconnected' ? 'registered' : device.connectionStatus);
      device.connectedAt = new Date();
      device.lastSeen = new Date();
      if (ipAddress) {
        device.ipAddress = ipAddress;
      }
      device.latency = device.latency || 4;
    } else {
      device = {
        deviceId: finalDeviceId,
        deviceName,
        deviceType: normalizedType,
        connectionStatus: socketId ? 'connected' : 'registered',
        connectedAt: new Date(),
        lastSeen: new Date(),
        isStreaming: false,
        socketId,
        latency: 4,
        ipAddress: ipAddress || '192.168.1.100',
      };
      this.devices.set(finalDeviceId, device);
    }

    this.broadcastDevices();
    return device;
  }

  public disconnectDevice(deviceId: string): boolean {
    const device = this.devices.get(deviceId);
    if (!device) {
      logger.warn(`Disconnect requested for non-existent device: ${deviceId}`);
      return false;
    }

    logger.info(`Deregistering/Disconnecting device: ${deviceId} (${device.deviceName})`);
    
    this.cancelRemoval(deviceId);
    
    device.connectionStatus = 'disconnected';
    device.socketId = undefined;
    device.isStreaming = false;
    device.lastSeen = new Date();
    
    this.broadcastDevices();
    this.scheduleRemoval(deviceId);
    
    return true;
  }

  public scheduleRemoval(deviceId: string): void {
    const device = this.devices.get(deviceId);
    if (!device) return;

    this.cancelRemoval(deviceId);

    const timer = setTimeout(() => {
      logger.info(`Grace period completed. Deleting device from registry: ${deviceId}`);
      this.devices.delete(deviceId);
      this.broadcastDevices();
    }, 3000);

    device.removalTimer = timer;
  }

  public cancelRemoval(deviceId: string): void {
    const device = this.devices.get(deviceId);
    if (device && device.removalTimer) {
      clearTimeout(device.removalTimer);
      device.removalTimer = undefined;
      logger.info(`Cancelled removal timer for device: ${deviceId}`);
    }
  }

  public associateSocket(deviceId: string, socketId: string, ipAddress?: string): boolean {
    const device = this.devices.get(deviceId);
    if (!device) {
      logger.warn(`Cannot associate socket. Device not registered: ${deviceId}`);
      return false;
    }
    
    this.cancelRemoval(deviceId);
    device.socketId = socketId;
    device.connectionStatus = 'connected';
    device.lastSeen = new Date();
    if (ipAddress) {
      device.ipAddress = ipAddress;
    }
    logger.debug(`Associated socket ${socketId} with device ${deviceId}. Connection Status: connected`);
    this.broadcastDevices();
    return true;
  }

  public handleSocketDisconnect(deviceId: string, socketId: string): boolean {
    const device = this.devices.get(deviceId);
    if (!device) {
      return false;
    }

    if (device.socketId === socketId) {
      device.socketId = undefined;
      device.connectionStatus = 'disconnected';
      device.isStreaming = false;
      device.lastSeen = new Date();
      
      logger.info(`Cleared socket for device ${deviceId}. Connection Status: disconnected`);
      this.broadcastDevices();
      
      this.scheduleRemoval(deviceId);
      return true;
    }
    return false;
  }

  public getDeviceBySocketId(socketId: string): Device | undefined {
    for (const d of this.devices.values()) {
      if (d.socketId === socketId) {
        return d;
      }
    }
    return undefined;
  }

  public setStreaming(deviceId: string, isStreaming: boolean): boolean {
    const device = this.devices.get(deviceId);
    if (!device) {
      logger.warn(`Cannot change stream status. Device not registered: ${deviceId}`);
      return false;
    }

    device.isStreaming = isStreaming;
    logger.info(`Device ${deviceId} stream status changed to: ${isStreaming}`);
    this.broadcastDevices();
    return true;
  }

  public recordControllerInput(deviceId: string): boolean {
    const device = this.devices.get(deviceId);
    if (!device) {
      return false;
    }
    device.lastInputReceived = new Date();
    device.lastSeen = new Date();
    return true;
  }

  public getDevice(deviceId: string): Device | undefined {
    return this.devices.get(deviceId);
  }

  public getAllDevices(): Device[] {
    const list: Device[] = [];
    for (const d of this.devices.values()) {
      list.push(d);
    }
    return list;
  }

  public getStats() {
    const devicesList: any[] = [];
    for (const d of this.devices.values()) {
      devicesList.push({
        deviceId: d.deviceId,
        deviceName: d.deviceName,
        deviceType: d.deviceType,
        connectionStatus: d.connectionStatus,
        isStreaming: d.isStreaming,
        connectedAt: d.connectedAt,
        lastSeen: d.lastSeen,
        lastInputReceived: d.lastInputReceived,
        latency: d.latency || 4,
        ipAddress: d.ipAddress,
      });
    }
    
    let activeStreams = 0;
    let totalConnected = 0;
    for (const d of this.devices.values()) {
      if (d.connectionStatus !== 'disconnected') {
        totalConnected++;
      }
      if (d.isStreaming) {
        activeStreams++;
      }
    }

    return {
      totalConnectedDevices: totalConnected,
      activeStreamsCount: activeStreams,
      devicesList,
    };
  }
}

export const deviceService = new DeviceService();
export default deviceService;
