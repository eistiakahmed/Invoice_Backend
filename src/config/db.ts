import mongoose from 'mongoose';
import { env } from './env.config';
import { logger } from '../common/utils/logger';
import dns from 'dns';

try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch {
  // Ignore DNS setServers error in restricted serverless environments
}

export const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState >= 1) {
    return;
  }

  try {
    const conn = await mongoose.connect(env.DATABASE_URL);
    logger.info(`🍃 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error('❌ Error connecting to MongoDB:', error);
    if (process.env.NODE_ENV !== 'production') {
      process.exit(1);
    } else {
      throw error;
    }
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    logger.info('🍃 MongoDB connection closed.');
  } catch (error) {
    logger.error('❌ Error disconnecting from MongoDB:', error);
  }
};

