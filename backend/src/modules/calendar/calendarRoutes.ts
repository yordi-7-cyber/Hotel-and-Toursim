import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../database/connection.js';
import { successResponse } from '../../shared/response.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';

const router = Router();

const eventSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  eventType: z.enum(['Registration', 'Classes', 'Mid-Exam', 'Final Exam', 'Internship', 'Holiday', 'Department Event']),
  startDate: z.string().transform((val) => new Date(val)),
  endDate: z.string().optional().transform((val) => val ? new Date(val) : null),
  targetYear: z.string().optional(),
  departmentNotes: z.string().optional(),
});
const eventTypeSchema = z.enum(['Registration', 'Classes', 'Mid-Exam', 'Final Exam', 'Internship', 'Holiday', 'Department Event']);

// Get all calendar events
router.get('/', async (req, res, next) => {
  try {
    const { startDate, endDate, eventType, targetYear } = req.query;

    let query = db.selectFrom('calendar_events').selectAll().orderBy('start_date', 'asc');

    if (startDate) {
      query = query.where('start_date', '>=', new Date(startDate as string));
    }

    if (endDate) {
      query = query.where('start_date', '<=', new Date(endDate as string));
    }

    if (eventType) {
      query = query.where('event_type', '=', eventTypeSchema.parse(eventType));
    }

    if (targetYear && targetYear !== 'All') {
      query = query.where((eb) =>
        eb.or([
          eb('target_year', '=', targetYear as string),
          eb('target_year', '=', 'All'),
          eb('target_year', 'is', null),
        ])
      );
    }

    const events = await query.execute();

    return res.json(successResponse(events));
  } catch (error) {
    return next(error);
  }
});

// Get event by ID
router.get('/:id', async (req, res, next) => {
  try {
    const event = await db
      .selectFrom('calendar_events')
      .selectAll()
      .where('event_id', '=', req.params.id)
      .executeTakeFirst();

    if (!event) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Event not found' },
      });
    }

    return res.json(successResponse(event));
  } catch (error) {
    return next(error);
  }
});

// Create event (admin only - simplified for now, add role check in production)
router.post('/', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const input = eventSchema.parse(req.body);

    const event = await db
      .insertInto('calendar_events')
      .values({
        title: input.title,
        description: input.description || null,
        event_type: input.eventType,
        start_date: input.startDate,
        end_date: input.endDate || null,
        target_year: input.targetYear || null,
        department_notes: input.departmentNotes || null,
        created_by: req.user.userId,
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    return res.status(201).json(successResponse(event));
  } catch (error) {
    return next(error);
  }
});

// Update event
router.patch('/:id', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const input = eventSchema.partial().parse(req.body);

    const event = await db
      .updateTable('calendar_events')
      .set({
        ...(input.title && { title: input.title }),
        ...(input.description !== undefined && { description: input.description || null }),
        ...(input.eventType && { event_type: input.eventType }),
        ...(input.startDate && { start_date: input.startDate }),
        ...(input.endDate !== undefined && { end_date: input.endDate || null }),
        ...(input.targetYear !== undefined && { target_year: input.targetYear || null }),
        ...(input.departmentNotes !== undefined && { department_notes: input.departmentNotes || null }),
        updated_at: new Date(),
      })
      .where('event_id', '=', req.params.id)
      .returningAll()
      .executeTakeFirst();

    if (!event) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Event not found' },
      });
    }

    return res.json(successResponse(event));
  } catch (error) {
    return next(error);
  }
});

// Delete event
router.delete('/:id', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const deleted = await db
      .deleteFrom('calendar_events')
      .where('event_id', '=', req.params.id)
      .returningAll()
      .executeTakeFirst();

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Event not found' },
      });
    }

    return res.json(successResponse({ message: 'Event deleted successfully' }));
  } catch (error) {
    return next(error);
  }
});

export default router;
