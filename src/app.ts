import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.config';
import { logger } from './common/utils/logger';
import { ResponseUtil } from './common/utils/response.util';
import { NotFoundError } from './common/errors/app.error';
import { errorHandlerMiddleware } from './common/middlewares/error.middleware';
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/user/user.routes';
import businessRoutes from './modules/business/business.routes';
import clientRoutes from './modules/client/client.routes';
import templateRoutes from './modules/template/template.routes';
import invoiceRoutes from './modules/invoice/invoice.routes';
import salesRoutes from './modules/sales/sales.routes';
import uploadRoutes from './modules/upload/upload.routes';
import pdfRoutes from './modules/pdf/pdf.routes';

import { connectDB } from './config/db';
import { globalRateLimiter } from './common/middlewares/rate-limiter.middleware';

const app: Express = express();

// Ensure MongoDB database connection
app.use(async (req: Request, res: Response, next: NextFunction) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Security Middlewares
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowedOrigins = env.CORS_ORIGIN ? env.CORS_ORIGIN.split(',').map((o) => o.trim()) : [];
      if (env.CORS_ORIGIN === '*' || allowedOrigins.includes(origin) || env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  })
);
app.use(globalRateLimiter);

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Request HTTP Logger Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.http(`${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/sales', salesRoutes);
app.use('/api/v1/pdf', pdfRoutes);
app.use('/api/v1/businesses', businessRoutes);
app.use('/api/v1/businesses/:businessId/clients', clientRoutes);
app.use('/api/v1/businesses/:businessId/template', templateRoutes);
app.use('/api/v1/businesses/:businessId/invoices', invoiceRoutes);
app.use('/api/v1/businesses/:businessId/media', uploadRoutes);
app.use('/api/v1/businesses/:businessId/pdf', pdfRoutes);

// Root & Health Check Endpoint
app.all('/', (req: Request, res: Response) => {
  return ResponseUtil.success(res, {
    message: 'NTechEdge Invoice Generator SaaS API is live!',
    data: { status: 'healthy', version: '1.0.0' }
  });
});

app.get('/api/v1/health', (req: Request, res: Response) => {
  return ResponseUtil.success(res, {
    message: 'Invoice Generator SaaS API is fully operational',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
    },
  });
});

// 404 Route Handler
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new NotFoundError(`Cannot ${req.method} ${req.originalUrl}`));
});

// Global Error Handler
app.use(errorHandlerMiddleware);

export default app;

