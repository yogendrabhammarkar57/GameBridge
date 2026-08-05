import { Router } from 'express';
import { getStatus, connectDevice, disconnectDevice } from '../controllers/device.controller';

const router = Router();

router.get('/status', getStatus);
router.post('/connect', connectDevice);
router.post('/disconnect', disconnectDevice);

export default router;
