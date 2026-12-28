import { Router } from 'express';
import { z } from 'zod';
import { authService } from './authService.js';
import { successResponse } from '../../shared/response.js';
import { authRateLimiter } from '../../middleware/rateLimiter.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Register
router.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const result = await authService.register(input);
    res.status(201).json(successResponse(result));
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const result = await authService.login(input);
    res.json(successResponse(result));
  } catch (error) {
    next(error);
  }
});

router.get('/admin/pending-verifications', authenticate, requireRole('admin'), async (_req, res, next) => {
  try {
    const students = await authService.getPendingVerifications();
    res.json(successResponse(students));
  } catch (error) {
    next(error);
  }
});

router.post('/admin/users/:userId/verify', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    const userId = z.string().uuid().parse(req.params.userId);
    if (!req.user) throw new Error('Authenticated administrator was not loaded');
    const user = await authService.approveVerification(userId, req.user.userId);
    res.json(successResponse(user));
  } catch (error) {
    next(error);
  }
});

// Get current user
router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new Error('User not found');
    }

    const user = await authService.getUserById(req.user.userId);
    res.json(successResponse(user));
  } catch (error) {
    next(error);
  }
});

// Logout (client-side token removal, but can log audit event)
router.post('/logout', authenticate, async (req: AuthRequest, res, next) => {
  try {
    // In a real implementation, you might want to blacklist the token
    // or record logout in audit log
    res.json(successResponse({ message: 'Logged out successfully' }));
  } catch (error) {
    next(error);
  }
});

export default router;
