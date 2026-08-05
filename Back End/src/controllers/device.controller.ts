import { Request, Response, NextFunction } from 'express';
import { deviceService } from '../services/device.service';

export const getStatus = (_req: Request, res: Response, next: NextFunction): void => {
  try {
    const stats = deviceService.getStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const connectDevice = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { deviceId, deviceName, deviceType } = req.body;
    
    if (deviceId !== undefined && typeof deviceId !== 'string') {
      res.status(400).json({
        success: false,
        error: { message: 'Invalid parameter type: deviceId must be a string' },
      });
      return;
    }

    if (deviceName !== undefined && typeof deviceName !== 'string') {
      res.status(400).json({
        success: false,
        error: { message: 'Invalid parameter type: deviceName must be a string' },
      });
      return;
    }

    if (deviceType !== undefined && typeof deviceType !== 'string') {
      res.status(400).json({
        success: false,
        error: { message: 'Invalid parameter type: deviceType must be a string' },
      });
      return;
    }

    // Default name if not provided
    const finalDeviceType = deviceType || 'unknown';
    const fallbackName = finalDeviceType === 'android' ? 'Android Device' : 'Generic Device';
    const finalDeviceName = deviceName || fallbackName;

    const device = deviceService.connectDevice(deviceId, finalDeviceName, finalDeviceType);
    
    res.status(200).json({
      success: true,
      message: 'Device registration successful',
      data: device,
    });
  } catch (error) {
    next(error);
  }
};

export const disconnectDevice = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { deviceId } = req.body;

    if (!deviceId || typeof deviceId !== 'string') {
      res.status(400).json({
        success: false,
        error: { message: 'Missing or invalid parameter: deviceId' },
      });
      return;
    }

    const result = deviceService.disconnectDevice(deviceId);
    if (!result) {
      res.status(404).json({
        success: false,
        error: { message: `Device with ID ${deviceId} not found or not connected` },
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Device disconnected successfully',
    });
  } catch (error) {
    next(error);
  }
};
