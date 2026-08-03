import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/app.error';
import { ResponseUtil } from '../utils/response.util';
import { logger } from '../utils/logger';
import { env } from '../../config/env.config';

export const errorHandlerMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): Response => {
  logger.error(`[${req.method}] ${req.url} - Error: ${err.message}`, {
    details: (err as any).details,
    stack: err.stack,
  });

  if (err instanceof AppError) {
    return ResponseUtil.error(res, {
      statusCode: err.statusCode,
      message: err.message,
      errorCode: err.errorCode,
      details: err.details,
    });
  }

  // Handle Mongoose Duplicate Key Error (Code 11000)
  if ((err as any).code === 11000) {
    const keys = Object.keys((err as any).keyValue || {}).join(', ');
    return ResponseUtil.error(res, {
      statusCode: 409,
      message: `Duplicate entry for ${keys || 'field'}`,
      errorCode: 'DUPLICATE_ENTRY',
    });
  }

  // Handle Mongoose CastError (Invalid ObjectId)
  if (err.name === 'CastError') {
    return ResponseUtil.error(res, {
      statusCode: 400,
      message: `Invalid ID format: ${(err as any).value}`,
      errorCode: 'INVALID_ID_FORMAT',
    });
  }

  // Unhandled Errors
  const isDev = env.NODE_ENV === 'development';
  return ResponseUtil.error(res, {
    statusCode: 500,
    message: isDev ? err.message : 'Internal Server Error',
    errorCode: 'INTERNAL_SERVER_ERROR',
    details: isDev ? { stack: err.stack } : undefined,
  });
};
