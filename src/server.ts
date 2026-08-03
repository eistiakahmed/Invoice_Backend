import app from './app';
import { env } from './config/env.config';
import { logger } from './common/utils/logger';
import { connectDB, disconnectDB } from './config/db';

const PORT = env.PORT;

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(`🚀 Server running in [${env.NODE_ENV}] mode on port ${PORT}`);
    logger.info(`🔗 Health check available at http://localhost:${PORT}/api/v1/health`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`⚠️ Received ${signal}. Starting graceful shutdown...`);
    
    server.close(async () => {
      logger.info('HTTP server closed.');
      try {
        await disconnectDB();
        process.exit(0);
      } catch (err) {
        logger.error('Error during database disconnect:', err);
        process.exit(1);
      }
    });

    setTimeout(() => {
      logger.error('Could not close connections in time, forcing process exit');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer();

process.on('unhandledRejection', (reason: Error) => {
  logger.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});
