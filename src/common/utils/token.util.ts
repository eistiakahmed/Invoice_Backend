import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../../config/env.config';
import { JwtPayloadUser } from '../types/express';

export class TokenUtil {
  static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(12); // Increased to 12 for better security
    return bcrypt.hash(password, salt);
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  static generateAccessToken(payload: JwtPayloadUser): string {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      algorithm: 'HS256',
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as any,
    });
  }

  static generateRefreshToken(payload: JwtPayloadUser): string {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      algorithm: 'HS256',
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as any,
    });
  }

  static verifyAccessToken(token: string): JwtPayloadUser {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ['HS256'],
    }) as JwtPayloadUser;
  }

  static verifyRefreshToken(token: string): JwtPayloadUser {
    return jwt.verify(token, env.JWT_REFRESH_SECRET, {
      algorithms: ['HS256'],
    }) as JwtPayloadUser;
  }
}
