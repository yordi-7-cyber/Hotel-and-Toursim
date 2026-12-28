import { NextFunction, Response, Router } from 'express';
import { z } from 'zod';
import { upload } from '../../config/multer.js';
import { db } from '../../database/connection.js';
import { AuthRequest, authenticate, requireRole } from '../../middleware/auth.js';
import { getMediaMimeType, validateLanguageHubUpload } from '../../middleware/fileUpload.js';
import { NotFoundError, ValidationError } from '../../shared/errors.js';
import { successResponse } from '../../shared/response.js';

const router = Router();

const categorySchema = z.enum(['book', 'website', 'youtube', 'telegram']);
const languageSchema = z.enum(['en', 'am', 'fr', 'so', 'om', 'multi']);

const resourceSchema = z.object({
  category: categorySchema,
  language: languageSchema,
  title: z.string().trim().min(2).max(255),
  notes: z.string().trim().max(5000).optional().default(''),
  resourceUrl: z.preprocess(
    value => value === '' || value === null ? undefined : value,
    z.string().trim().url().refine(value => new URL(value).protocol === 'https:', 'Resource URLs must use HTTPS').optional(),
  ),
  isSample: z.preprocess(value => value === true || value === 'true', z.boolean()),
  isVerified: z.preprocess(value => value === true || value === 'true', z.boolean()),
  isActive: z.preprocess(value => value === undefined || value === true || value === 'true', z.boolean()),
});

function requireLanguageHubAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  return authenticate(req, res, error => {
    if (error) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Administrator access is required' },
      });
    }
    return requireRole('admin')(req, res, next);
  });
}

async function getResources(includeInactive: boolean) {
  let query = db
    .selectFrom('language_hub_resources as resource')
    .leftJoin('media_files as media', 'media.media_id', 'resource.file_media_id')
    .select([
      'resource.resource_id as id',
      'resource.category',
      'resource.language',
      'resource.title',
      'resource.notes',
      'resource.resource_url as resourceUrl',
      'resource.is_sample as isSample',
      'resource.is_verified as isVerified',
      'resource.is_active as isActive',
      'resource.created_at as createdAt',
      'media.media_id as fileMediaId',
      'media.original_filename as filename',
      'media.mime_type as mimeType',
      'media.file_size as fileSize',
    ]);

  if (!includeInactive) query = query.where('resource.is_active', '=', true);

  const rows = await query.orderBy('resource.category').orderBy('resource.title').execute();
  return rows.map(row => ({
    ...row,
    filePath: row.fileMediaId ? `/api/v1/files/media/${row.fileMediaId}` : null,
    filename: row.filename ?? null,
    mimeType: row.mimeType ?? null,
    fileSize: row.fileSize ?? null,
  }));
}

function validateHasSource(input: z.infer<typeof resourceSchema>, hasFile: boolean) {
  if (!input.isSample && !hasFile && !input.resourceUrl) {
    throw new ValidationError('Add a file or HTTPS resource URL, or mark this card as a sample placeholder');
  }
  if (!input.resourceUrl && input.isVerified) {
    throw new ValidationError('Only a resource with a URL can be marked as a verified link');
  }
}

router.get('/', async (_req, res, next) => {
  try {
    return res.json(successResponse(await getResources(false)));
  } catch (error) {
    return next(error);
  }
});

router.get('/admin', requireLanguageHubAdmin, async (_req, res, next) => {
  try {
    return res.json(successResponse(await getResources(true)));
  } catch (error) {
    return next(error);
  }
});

router.post(
  '/resources',
  requireLanguageHubAdmin,
  upload.single('file'),
  validateLanguageHubUpload,
  async (req: AuthRequest, res, next) => {
    try {
      const input = resourceSchema.parse(req.body);
      validateHasSource(input, Boolean(req.file));

      const created = await db.transaction().execute(async transaction => {
        let fileMediaId: string | null = null;
        if (req.file) {
          const media = await transaction
            .insertInto('media_files')
            .values({
              collection: 'language_hub',
              original_filename: req.file.originalname,
              mime_type: getMediaMimeType(req.file.originalname),
              file_size: req.file.size,
              file_data: req.file.buffer,
              title: input.title,
              description: input.notes || null,
              folder_name: input.category,
              uploaded_by: req.user!.userId,
            })
            .returning('media_id')
            .executeTakeFirstOrThrow();
          fileMediaId = media.media_id;
        }

        return transaction
          .insertInto('language_hub_resources')
          .values({
            category: input.category,
            language: input.language,
            title: input.title,
            notes: input.notes,
            resource_url: input.resourceUrl ?? null,
            file_media_id: fileMediaId,
            is_sample: input.isSample,
            is_verified: Boolean(input.resourceUrl) && input.isVerified,
            is_active: input.isActive,
            created_by: req.user!.userId,
          })
          .returning('resource_id')
          .executeTakeFirstOrThrow();
      });

      const createdResource = (await getResources(true)).find(resource => resource.id === created.resource_id);
      return res.status(201).json(successResponse(createdResource));
    } catch (error) {
      return next(error);
    }
  },
);

router.patch(
  '/resources/:id',
  requireLanguageHubAdmin,
  upload.single('file'),
  validateLanguageHubUpload,
  async (req: AuthRequest, res, next) => {
    try {
      const input = resourceSchema.parse(req.body);
      const updatedId = await db.transaction().execute(async transaction => {
        const existing = await transaction
          .selectFrom('language_hub_resources')
          .select(['resource_id', 'file_media_id'])
          .where('resource_id', '=', req.params.id)
          .executeTakeFirst();
        if (!existing) return null;

        validateHasSource(input, Boolean(req.file || existing.file_media_id));
        let fileMediaId = existing.file_media_id;
        if (req.file) {
          const media = await transaction
            .insertInto('media_files')
            .values({
              collection: 'language_hub',
              original_filename: req.file.originalname,
              mime_type: getMediaMimeType(req.file.originalname),
              file_size: req.file.size,
              file_data: req.file.buffer,
              title: input.title,
              description: input.notes || null,
              folder_name: input.category,
              uploaded_by: req.user!.userId,
            })
            .returning('media_id')
            .executeTakeFirstOrThrow();
          fileMediaId = media.media_id;
        }

        await transaction
          .updateTable('language_hub_resources')
          .set({
            category: input.category,
            language: input.language,
            title: input.title,
            notes: input.notes,
            resource_url: input.resourceUrl ?? null,
            file_media_id: fileMediaId,
            is_sample: input.isSample,
            is_verified: Boolean(input.resourceUrl) && input.isVerified,
            is_active: input.isActive,
            updated_at: new Date(),
          })
          .where('resource_id', '=', existing.resource_id)
          .execute();
        return existing.resource_id;
      });

      if (!updatedId) throw new NotFoundError('Language resource not found');
      const updatedResource = (await getResources(true)).find(resource => resource.id === updatedId);
      return res.json(successResponse(updatedResource));
    } catch (error) {
      return next(error);
    }
  },
);

router.delete('/resources/:id', requireLanguageHubAdmin, async (req, res, next) => {
  try {
    const archived = await db
      .updateTable('language_hub_resources')
      .set({ is_active: false, updated_at: new Date() })
      .where('resource_id', '=', req.params.id)
      .returning('resource_id')
      .executeTakeFirst();
    if (!archived) throw new NotFoundError('Language resource not found');
    return res.json(successResponse({ archived: true }));
  } catch (error) {
    return next(error);
  }
});

export default router;
