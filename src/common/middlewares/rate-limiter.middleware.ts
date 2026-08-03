import rateLimit from 'express-rate-limit';
import { ResponseUtil } from '../utils/response.util';

// Global Rate Limiter: 100 requests per 15 minutes
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return ResponseUtil.error(res, {
      statusCode: 429,
      message: 'Too many requests from this IP, please try again after 15 minutes',
      errorCode: 'RATE_LIMIT_EXCEEDED',
    });
  },
});

// Strict Rate Limiter for Authentication: 5 attempts per 15 minutes
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return ResponseUtil.error(res, {
      statusCode: 429,
      message: 'Too many authentication attempts. Please try again after 15 minutes',
      errorCode: 'AUTH_RATE_LIMIT_EXCEEDED',
    });
  },
});
