import request from 'supertest';
import app from '../app';
import { deviceService } from '../services/device.service';

describe('Device REST API Endpoints', () => {
  beforeEach(() => {
    // Clear all in-memory devices and cancel removal timers
    deviceService.clearAllDevices();
  });

  describe('GET /status', () => {
    it('should return initial empty stats', async () => {
      const res = await request(app).get('/status');
      
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalConnectedDevices).toBe(0);
      expect(res.body.data.activeStreamsCount).toBe(0);
      expect(res.body.data.devicesList).toEqual([]);
    });
  });

  describe('POST /connect', () => {
    it('should register a new device with provided ID and type', async () => {
      const payload = { deviceId: 'test-device-1', deviceName: 'Gamepad X', deviceType: 'android' };
      const res = await request(app)
        .post('/connect')
        .send(payload);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('successful');
      expect(res.body.data.deviceId).toBe('test-device-1');
      expect(res.body.data.deviceName).toBe('Gamepad X');
      expect(res.body.data.deviceType).toBe('android');
      expect(res.body.data.connectionStatus).toBe('registered');
      expect(res.body.data.isStreaming).toBe(false);

      // Verify status list contains type and connection status
      const statusRes = await request(app).get('/status');
      expect(statusRes.body.data.totalConnectedDevices).toBe(1);
      expect(statusRes.body.data.devicesList[0].deviceId).toBe('test-device-1');
      expect(statusRes.body.data.devicesList[0].deviceType).toBe('android');
      expect(statusRes.body.data.devicesList[0].connectionStatus).toBe('registered');
    });

    it('should automatically generate a unique device ID if deviceId is omitted', async () => {
      const payload = { deviceName: 'Android Device A', deviceType: 'android' };
      const res = await request(app)
        .post('/connect')
        .send(payload);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.deviceId).toBeDefined();
      expect(res.body.data.deviceId).toMatch(/^gb-android-/); // prefix from service
      expect(res.body.data.deviceName).toBe('Android Device A');
    });

    it('should automatically default deviceName and deviceType if omitted', async () => {
      const res = await request(app)
        .post('/connect')
        .send({});

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.deviceId).toBeDefined();
      expect(res.body.data.deviceName).toBe('Generic Device');
      expect(res.body.data.deviceType).toBe('unknown');
    });

    it('should return 400 if parameter types are invalid', async () => {
      const res = await request(app)
        .post('/connect')
        .send({ deviceId: 12345 }); // should be string

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('deviceId');
    });
  });

  describe('POST /disconnect', () => {
    it('should disconnect an existing device', async () => {
      // Connect first
      deviceService.connectDevice('test-device-2', 'Gamepad Y');

      const res = await request(app)
        .post('/disconnect')
        .send({ deviceId: 'test-device-2' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('disconnected successfully');

      // Verify status shows empty again
      const statusRes = await request(app).get('/status');
      expect(statusRes.body.data.totalConnectedDevices).toBe(0);
    });

    it('should return 404 when disconnecting a non-existent device', async () => {
      const res = await request(app)
        .post('/disconnect')
        .send({ deviceId: 'non-existent' });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('not found');
    });
  });
});
