import { Response } from 'express';

export interface PaginationMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiResponseEnvelope<T = any> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  error?: {
    code: string;
    details?: any;
  };
}

export class ResponseUtil {
  static success<T>(
    res: Response,
    {
      statusCode = 200,
      message = 'Success',
      data,
      meta,
    }: {
      statusCode?: number;
      message?: string;
      data?: T;
      meta?: PaginationMeta;
    }
  ): Response {
    const responseBody: ApiResponseEnvelope<T> = {
      success: true,
      message,
      ...(data !== undefined && { data }),
      ...(meta && { meta }),
    };
    return res.status(statusCode).json(responseBody);
  }

  static error(
    res: Response,
    {
      statusCode = 500,
      message = 'An error occurred',
      errorCode = 'INTERNAL_SERVER_ERROR',
      details,
    }: {
      statusCode?: number;
      message?: string;
      errorCode?: string;
      details?: any;
    }
  ): Response {
    const responseBody: ApiResponseEnvelope = {
      success: false,
      message,
      error: {
        code: errorCode,
        ...(details && { details }),
      },
    };
    return res.status(statusCode).json(responseBody);
  }
}
