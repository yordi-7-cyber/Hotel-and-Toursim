import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { logger } from './shared/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { globalRateLimiter } from './middleware/rateLimiter.js';
import { successResponse } from './shared/response.js';
import authRoutes from './modules/auth/authRoutes.js';
import fileRoutes from './modules/files/fileRoutes.js';
import internshipRoutes from './modules/internships/internshipRoutes.js';
import calendarRoutes from './modules/calendar/calendarRoutes.js';
import configRoutes from './modules/config/configRoutes.js';
import curriculumRoutes from './modules/curriculum/curriculumRoutes.js';
import languageHubRoutes from './modules/languageHub/languageHubRoutes.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || env.corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error('Origin is not allowed by CORS'));
  },
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use(globalRateLimiter);

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    query: req.query,
    ip: req.ip,
  });
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json(successResponse({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: env.nodeEnv,
  }));
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/files', fileRoutes);
app.use('/api/v1/internships', internshipRoutes);
app.use('/api/v1/calendar', calendarRoutes);
app.use('/api/v1/config', configRoutes);
app.use('/api/v1/curriculum', curriculumRoutes);
app.use('/api/v1/language-hub', languageHubRoutes);

// Static file serving for uploads
app.use(
  '/uploads',
  express.static(resolve(fileURLToPath(new URL('../', import.meta.url)), env.uploadStoragePath)),
);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Cannot ${req.method} ${req.path}`,
    },
  });
});

// Error handler (must be last)
app.use(errorHandler);

export default app;
