import http from 'http';
import app from './app';
import { initSocketServer } from './sockets';
import { env } from './config/env.config';
import { logger } from './utils/logger';

const server = http.createServer(app);

// Initialize Socket.IO server
initSocketServer(server);

const PORT = env.port;

server.listen(PORT, () => {
  logger.info(`GameBridge backend is running in [${env.nodeEnv}] mode on port ${PORT}`);
});

// Handle graceful shutdowns
const gracefulShutdown = (signal: string) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  server.close(() => {
    logger.info('HTTP server closed.');
    process.exit(0);
  });

  // Force exit after 10 seconds if not closed
  setTimeout(() => {
    logger.error('Forceful shutdown triggered.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
