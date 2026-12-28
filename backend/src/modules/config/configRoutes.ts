import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../database/connection.js';
import { successResponse } from '../../shared/response.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';

const router = Router();

const configSchema = z.object({
  configKey: z.string().min(1),
  configValue: z.string().min(1),
  description: z.string().optional(),
});

// Get all department config (public)
router.get('/', async (req, res, next) => {
  try {
    const configs = await db
      .selectFrom('department_config')
      .selectAll()
      .execute();

    // Convert to object format
    const configObj = configs.reduce((acc, config) => {
      acc[config.config_key] = {
        value: config.config_value,
        description: config.description,
        updated_at: config.updated_at,
      };
      return acc;
    }, {} as Record<string, any>);

    return res.json(successResponse(configObj));
  } catch (error) {
    return next(error);
  }
});

// Get specific config value
router.get('/:key', async (req, res, next) => {
  try {
    const config = await db
      .selectFrom('department_config')
      .selectAll()
      .where('config_key', '=', req.params.key)
      .executeTakeFirst();

    if (!config) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Config key not found' },
      });
    }

    return res.json(successResponse(config));
  } catch (error) {
    return next(error);
  }
});

// Update config (admin only)
router.put('/:key', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const { configValue, description } = z.object({
      configValue: z.string().min(1),
      description: z.string().optional(),
    }).parse(req.body);

    const config = await db
      .updateTable('department_config')
      .set({
        config_value: configValue,
        ...(description !== undefined && { description }),
        updated_at: new Date(),
      })
      .where('config_key', '=', req.params.key)
      .returningAll()
      .executeTakeFirst();

    if (!config) {
      // Create if doesn't exist
      const newConfig = await db
        .insertInto('department_config')
        .values({
          config_key: req.params.key,
          config_value: configValue,
          description: description || null,
        })
        .returningAll()
        .executeTakeFirstOrThrow();

      return res.status(201).json(successResponse(newConfig));
    }

    return res.json(successResponse(config));
  } catch (error) {
    return next(error);
  }
});

export default router;
