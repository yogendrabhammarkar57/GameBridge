import request from 'supertest';
import app from '../app';

describe('WebRTC REST API Endpoints', () => {
  describe('GET /webrtc/config', () => {
    it('should return WebRTC configuration with STUN and TURN placeholders', async () => {
      const res = await request(app).get('/webrtc/config');
      
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('iceServers');
      expect(Array.isArray(res.body.data.iceServers)).toBe(true);
      expect(res.body.data.iceServers.length).toBeGreaterThan(0);

      // Verify STUN support is present
      const stunServer = res.body.data.iceServers.find((server: { urls: string }) =>
        server.urls.startsWith('stun:')
      );
      expect(stunServer).toBeDefined();

      // Verify TURN placeholder is present
      const turnServer = res.body.data.iceServers.find((server: { urls: string }) =>
        server.urls.startsWith('turn:')
      );
      expect(turnServer).toBeDefined();
      expect(turnServer).toHaveProperty('username');
      expect(turnServer).toHaveProperty('credential');
    });
  });
});
