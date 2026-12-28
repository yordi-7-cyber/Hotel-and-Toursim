import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../database/connection.js';
import { successResponse } from '../../shared/response.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';
import { upload } from '../../config/multer.js';
import { validatePdfUpload } from '../../middleware/fileUpload.js';

const router = Router();

const applicationSchema = z.object({
  opportunityId: z.string().uuid(),
  coverNote: z.string().optional(),
  phone: z.string().min(10, 'Phone number required'),
  yearOfStudy: z.number().min(1).max(4),
});

const placementSchema = z.object({
  title: z.string().trim().min(3).max(500),
  host_organization: z.string().trim().min(2).max(255),
  location: z.string().trim().min(2).max(255),
  sector: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10),
  eligibility: z.string().trim().min(5),
  status: z.enum(['draft', 'published', 'closed', 'archived']),
});

const eligibilityApplicationSchema = z.object({
  applicantName: z.string().trim().min(2).max(255),
  applicantEmail: z.string().trim().email(),
  yearOfStudy: z.number().int().min(3).max(4),
  cgpa: z.number().min(0).max(4),
  preferredDepartment: z.string().trim().min(2).max(255),
  motivationNote: z.string().trim().min(10).max(3000),
});

// Get all published internships
router.get('/', async (req, res, next) => {
  try {
    const internships = await db
      .selectFrom('internship_opportunities')
      .selectAll()
      .where('status', '=', 'published')
      .orderBy('created_at', 'desc')
      .execute();

    // Check if each internship is expired
    const now = new Date();
    const enriched = internships.map((intern) => ({
      ...intern,
      is_expired: intern.deadline ? new Date(intern.deadline) < now : false,
    }));

    res.json(successResponse(enriched));
  } catch (error) {
    next(error);
  }
});

router.get('/admin/all', authenticate, requireRole('admin'), async (_req: AuthRequest, res, next) => {
  try {
    const internships = await db
      .selectFrom('internship_opportunities')
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();
    return res.json(successResponse(internships));
  } catch (error) {
    return next(error);
  }
});

router.post('/admin', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    const input = placementSchema.parse(req.body);
    const placement = await db
      .insertInto('internship_opportunities')
      .values({
        ...input,
        created_by: req.user!.userId,
        verification_status: input.status === 'published' ? 'verified' : 'pending',
        verified_by: input.status === 'published' ? req.user!.userId : null,
        verified_at: input.status === 'published' ? new Date() : null,
      })
      .returningAll()
      .executeTakeFirstOrThrow();
    return res.status(201).json(successResponse(placement));
  } catch (error) {
    return next(error);
  }
});

router.patch('/admin/:id', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    const input = placementSchema.parse(req.body);
    const placement = await db
      .updateTable('internship_opportunities')
      .set({
        ...input,
        verification_status: input.status === 'published' ? 'verified' : 'pending',
        verified_by: input.status === 'published' ? req.user!.userId : null,
        verified_at: input.status === 'published' ? new Date() : null,
        updated_at: new Date(),
      })
      .where('opportunity_id', '=', req.params.id)
      .returningAll()
      .executeTakeFirst();
    if (!placement) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Internship placement not found' },
      });
    }
    return res.json(successResponse(placement));
  } catch (error) {
    return next(error);
  }
});

router.delete('/admin/:id', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    const placement = await db
      .updateTable('internship_opportunities')
      .set({ status: 'archived', updated_at: new Date() })
      .where('opportunity_id', '=', req.params.id)
      .returning(['opportunity_id'])
      .executeTakeFirst();
    if (!placement) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Internship placement not found' },
      });
    }
    return res.json(successResponse({ archived: true }));
  } catch (error) {
    return next(error);
  }
});

// Get internship details
router.get('/:id', async (req, res, next) => {
  try {
    const internship = await db
      .selectFrom('internship_opportunities')
      .selectAll()
      .where('opportunity_id', '=', req.params.id)
      .where('status', '=', 'published')
      .executeTakeFirst();

    if (!internship) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Internship not found' },
      });
    }

    const now = new Date();
    const enriched = {
      ...internship,
      is_expired: internship.deadline ? new Date(internship.deadline) < now : false,
    };

    return res.json(successResponse(enriched));
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/eligibility-application', authenticate, requireRole('student', 'verified_student'), async (req: AuthRequest, res, next) => {
  try {
    const input = eligibilityApplicationSchema.parse(req.body);
    const user = req.user!;
    if (input.applicantEmail.toLowerCase() !== user.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        error: { code: 'EMAIL_MISMATCH', message: 'Use the email address on your student account' },
      });
    }

    const internship = await db
      .selectFrom('internship_opportunities')
      .select(['opportunity_id', 'status'])
      .where('opportunity_id', '=', req.params.id)
      .where('status', '=', 'published')
      .executeTakeFirst();
    if (!internship) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Internship placement not found or no longer available' },
      });
    }

    const existing = await db
      .selectFrom('internship_eligibility_applications')
      .select('application_id')
      .where('opportunity_id', '=', internship.opportunity_id)
      .where('student_id', '=', user.userId)
      .executeTakeFirst();
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 'DUPLICATE_APPLICATION', message: 'You have already submitted an application for this placement' },
      });
    }

    const application = await db
      .insertInto('internship_eligibility_applications')
      .values({
        opportunity_id: internship.opportunity_id,
        student_id: user.userId,
        applicant_name: input.applicantName,
        applicant_email: user.email,
        year_of_study: input.yearOfStudy,
        cgpa: input.cgpa,
        preferred_department: input.preferredDepartment,
        motivation_note: input.motivationNote,
      })
      .returning(['application_id', 'opportunity_id', 'status', 'created_at'])
      .executeTakeFirstOrThrow();
    return res.status(201).json(successResponse(application));
  } catch (error) {
    return next(error);
  }
});

// Check if student has already applied
router.get('/:id/check-application', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const existing = await db
      .selectFrom('internship_applications')
      .select(['application_id', 'status', 'created_at'])
      .where('opportunity_id', '=', req.params.id)
      .where('student_id', '=', req.user.userId)
      .executeTakeFirst();

    return res.json(successResponse({ hasApplied: !!existing, application: existing || null }));
  } catch (error) {
    return next(error);
  }
});

router.get('/applications/:applicationId/cv', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const application = await db
      .selectFrom('internship_applications')
      .select(['student_id', 'cv_path'])
      .where('application_id', '=', req.params.applicationId)
      .executeTakeFirst();

    if (!application) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Application not found' },
      });
    }
    if (application.student_id !== req.user.userId && !req.user.roles.includes('admin')) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You cannot download this application file' },
      });
    }

    const mediaId = application.cv_path.split('/').pop();
    const file = await db
      .selectFrom('media_files')
      .select(['file_data', 'mime_type', 'original_filename'])
      .where('media_id', '=', mediaId ?? '')
      .where('collection', '=', 'internship_cv')
      .executeTakeFirst();

    if (!file) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Application file not found' },
      });
    }

    const safeFilename = file.original_filename.replace(/[\r\n"]/g, '_');
    res.setHeader('Content-Type', file.mime_type);
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodeURIComponent(file.original_filename)}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.send(file.file_data);
  } catch (error) {
    return next(error);
  }
});

// Apply for internship
router.post(
  '/:id/apply',
  authenticate,
  requireRole('student', 'verified_student'),
  upload.single('cv'),
  validatePdfUpload,
  async (req: AuthRequest, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      const file = req.file;
      const user = req.user;
      if (!file) throw new Error('Validated CV file is missing');
      if (!user) throw new Error('Authenticated user was not loaded');

      const input = applicationSchema.parse({
        opportunityId: req.params.id,
        coverNote: req.body.coverNote,
        phone: req.body.phone,
        yearOfStudy: parseInt(req.body.yearOfStudy, 10),
      });

      // Check if already applied
      const existing = await db
        .selectFrom('internship_applications')
        .select('application_id')
        .where('opportunity_id', '=', input.opportunityId)
        .where('student_id', '=', user.userId)
        .executeTakeFirst();

      if (existing) {
        return res.status(409).json({
          success: false,
          error: { code: 'DUPLICATE_APPLICATION', message: 'You have already applied to this internship' },
        });
      }

      // Check internship exists and is open
      const internship = await db
        .selectFrom('internship_opportunities')
        .select(['opportunity_id', 'deadline', 'status'])
        .where('opportunity_id', '=', input.opportunityId)
        .where('status', '=', 'published')
        .executeTakeFirst();

      if (!internship) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Internship not found or no longer available' },
        });
      }

      if (internship.deadline && new Date(internship.deadline) < new Date()) {
        return res.status(400).json({
          success: false,
          error: { code: 'EXPIRED', message: 'Application deadline has passed' },
        });
      }

      const application = await db.transaction().execute(async transaction => {
        const media = await transaction
          .insertInto('media_files')
          .values({
            collection: 'internship_cv',
            original_filename: file.originalname,
            mime_type: file.mimetype,
            file_size: file.size,
            file_data: file.buffer,
            title: file.originalname,
            description: null,
            folder_name: null,
            uploaded_by: user.userId,
          })
          .returning('media_id')
          .executeTakeFirstOrThrow();

        return transaction
          .insertInto('internship_applications')
          .values({
            opportunity_id: input.opportunityId,
            student_id: user.userId,
            cover_note: input.coverNote || null,
            phone: input.phone,
            year_of_study: input.yearOfStudy,
            cv_path: `/api/v1/files/media/${media.media_id}`,
            cv_filename: file.originalname,
            cv_mime_type: file.mimetype,
            cv_size: file.size,
            status: 'pending',
          })
          .returningAll()
          .executeTakeFirstOrThrow();
      });

      return res.status(201).json(successResponse(application));
    } catch (error) {
      return next(error);
    }
  }
);

// Get student's applications (authenticated)
router.get('/my/applications', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const applications = await db
      .selectFrom('internship_applications as ia')
      .innerJoin('internship_opportunities as io', 'io.opportunity_id', 'ia.opportunity_id')
      .select([
        'ia.application_id',
        'ia.opportunity_id',
        'ia.status',
        'ia.created_at',
        'ia.reviewed_at',
        'ia.review_notes',
        'io.title',
        'io.host_organization',
        'io.location',
      ])
      .where('ia.student_id', '=', req.user.userId)
      .orderBy('ia.created_at', 'desc')
      .execute();

    return res.json(successResponse(applications));
  } catch (error) {
    return next(error);
  }
});

export default router;
