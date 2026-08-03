import mongoose from 'mongoose';
import { env } from './env.config';
import { logger } from '../common/utils/logger';
import dns from 'dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(env.DATABASE_URL);
    logger.info(`🍃 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error('❌ Error connecting to MongoDB:', error);
    process.exit(1);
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

