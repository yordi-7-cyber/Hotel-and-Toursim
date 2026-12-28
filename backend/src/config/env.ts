import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3001'),
  DATABASE_URL: z.string(),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  CORS_ORIGIN: z.string().optional(),
  JWT_SECRET: z.string().min(32),
  SESSION_SECRET: z.string().min(32),
  UPLOAD_STORAGE_PATH: z.string().default('./uploads'),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100'),
  MAX_FILE_SIZE_MB: z.string().default('10'),
  ALLOWED_FILE_TYPES: z.string().default('pdf,epub,doc,docx,jpg,jpeg,png,webp,mp3,wav,ogg,m4a,mp4,webm'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = {
  nodeEnv: parsed.data.NODE_ENV,
  port: parseInt(parsed.data.PORT, 10),
  databaseUrl: parsed.data.DATABASE_URL,
  frontendUrl: parsed.data.FRONTEND_URL,
  corsOrigins: (parsed.data.CORS_ORIGIN ?? parsed.data.FRONTEND_URL)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
  jwtSecret: parsed.data.JWT_SECRET,
  sessionSecret: parsed.data.SESSION_SECRET,
  uploadStoragePath: parsed.data.UPLOAD_STORAGE_PATH,
  rateLimitWindowMs: parseInt(parsed.data.RATE_LIMIT_WINDOW_MS, 10),
  rateLimitMaxRequests: parseInt(parsed.data.RATE_LIMIT_MAX_REQUESTS, 10),
  maxFileSizeMb: parseInt(parsed.data.MAX_FILE_SIZE_MB, 10),
  allowedFileTypes: parsed.data.ALLOWED_FILE_TYPES.split(',').map(type => type.trim().toLowerCase()).filter(Boolean),
  logLevel: parsed.data.LOG_LEVEL,
  isDevelopment: parsed.data.NODE_ENV === 'development',
  isProduction: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
};
