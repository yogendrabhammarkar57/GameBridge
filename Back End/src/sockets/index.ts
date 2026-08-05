import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { handleDeviceSocket } from './device.socket';
import { deviceService } from '../services/device.service';
import { sessionService } from '../services/session.service';
import { logger } from '../utils/logger';
import { env } from '../config/env.config';

let io: Server | null = null;

export const initSocketServer = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(','),
      methods: ['GET', 'POST'],
      credentials: true,
    },
    // Production setting details
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  logger.info('Socket.IO server initialized successfully');

  // Bind status update hook to broadcast state changes to all clients
  deviceService.onStatusChange = (stats) => {
    if (io) {
      logger.debug('Broadcasting status-update event to all connected clients');
      io.emit('status-update', stats);
    }
  };

  // Bind session update hook to broadcast session-updated to all connected clients
  sessionService.onSessionUpdate = (payload) => {
    if (io) {
      logger.info('Broadcasting session-updated event to all connected clients');
      io.emit('session-updated', payload);
    }
  };

  io.on('connection', (socket: Socket) => {
    console.log("==================================");
    console.log("NEW CLIENT CONNECTED");
    console.log("Socket ID:", socket.id);
    console.log("Handshake Query:", socket.handshake.query);
    console.log("Handshake Auth:", socket.handshake.auth);
    console.log("==================================");
    handleDeviceSocket(socket, io!);
  });

  return io;
};

export const getSocketServer = (): Server => {
  if (!io) {
    throw new Error('Socket.IO has not been initialized. Please call initSocketServer first.');
  }
  return io;
};
