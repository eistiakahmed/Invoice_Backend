import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../errors/app.error';
import { TokenUtil } from '../utils/token.util';

export const authenticateUser = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query.token && typeof req.query.token === 'string') {
    token = req.query.token;
  }

  if (!token) {
    throw new UnauthorizedError('Authentication token is missing');
  }

  try {
    const payload = TokenUtil.verifyAccessToken(token);
    req.user = {
      id: payload.id,
      email: payload.email,
    };
    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      throw new UnauthorizedError('Token has expired', 'TOKEN_EXPIRED');
    }
    throw new UnauthorizedError('Invalid authentication token');
  }
};

export const optionalAuthenticateUser = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query.token && typeof req.query.token === 'string') {
    token = req.query.token;
  }

  if (token) {
    try {
      const payload = TokenUtil.verifyAccessToken(token);
      req.user = {
        id: payload.id,
        email: payload.email,
      };
    } catch {
      // Ignore invalid token for optional auth routes
    }
  }
  next();
};

