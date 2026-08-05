import { Request, Response } from 'express';

export const getWebRtcConfig = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    data: {
      iceServers: [
        // Free STUN server configuration for testing
        {
          urls: 'stun:stun.l.google.com:19302',
        },
        {
          urls: 'stun:stun1.l.google.com:19302',
        },
        // TURN server placeholder configuration for production relays
        {
          urls: 'turn:your-turn-server.com:3478',
          username: 'placeholder-username',
          credential: 'placeholder-password',
        },
      ],
    },
  });
};
export default getWebRtcConfig;
