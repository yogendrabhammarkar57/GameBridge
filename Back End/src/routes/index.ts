import { Router } from 'express';
import healthRoutes from './health.routes';
import { getStatus, connectDevice, disconnectDevice } from '../controllers/device.controller';
import { getWebRtcConfig } from '../controllers/webrtc.controller';

const router = Router();

// Health route
router.use('/health', healthRoutes);

// Root level endpoints as per requirements
router.get('/status', getStatus);
router.post('/connect', connectDevice);
router.post('/disconnect', disconnectDevice);

// WebRTC endpoints
router.get('/webrtc/config', getWebRtcConfig);

export default router;
