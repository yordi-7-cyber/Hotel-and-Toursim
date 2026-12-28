import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { errorResponse } from '../shared/response.js';

export const globalRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMaxRequests,
  message: errorResponse(
    'RATE_LIMIT_EXCEEDED',
    'Too many requests, please try again later'
  ),
  standardHeaders: true,
  legacyHeaders: false,
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: errorResponse(
    'RATE_LIMIT_EXCEEDED',
    'Too many authentication attempts, please try again later'
  ),
  standardHeaders: true,
  legacyHeaders: false,
});
