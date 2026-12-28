import { Request, Response, NextFunction } from 'express';
import { AppError } from '../shared/errors.js';
import { errorResponse } from '../shared/response.js';
import { logger } from '../shared/logger.js';
import { env } from '../config/env.js';
import { ZodError } from 'zod';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  logger.error('Request error:', {
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack,
  });

  if (err instanceof AppError) {
    res.status(err.statusCode).json(
      errorResponse(
        err.code || 'ERROR',
        err.message,
        env.isDevelopment ? err.details : undefined
      )
    );
    return;
  }

  // Validation errors from Zod
  if (err instanceof ZodError) {
    res.status(400).json(
      errorResponse(
        'VALIDATION_ERROR',
        'Please check your input',
        env.isDevelopment ? err.errors : undefined
      )
    );
    return;
  }

  // Default server error
  res.status(500).json(
    errorResponse(
      'INTERNAL_SERVER_ERROR',
      env.isDevelopment ? err.message : 'An unexpected error occurred',
      env.isDevelopment ? { stack: err.stack } : undefined
    )
  );
}
