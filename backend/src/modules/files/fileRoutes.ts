import { NextFunction, Response, Router } from 'express';
import { z } from 'zod';
import { db } from '../../database/connection.js';
import { upload } from '../../config/multer.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';
import { getMediaMimeType, validateMediaUpload, validatePdfUpload } from '../../middleware/fileUpload.js';
import { NotFoundError, UnauthorizedError, ValidationError } from '../../shared/errors.js';
import { successResponse } from '../../shared/response.js';
import { logger } from '../../shared/logger.js';

const router = Router();
const curriculumPaperTerms = new Set(['Y2S1', 'Y2S2', 'Y3S1', 'Y3S2', 'Y4S1']);

const listFields = [
  'media.media_id',
  'media.collection',
  'media.original_filename',
  'media.mime_type',
  'media.file_size',
  'media.title',
  'media.description',
  'media.folder_name',
  'media.created_at',
  'uploader.display_name as uploaded_by',
] as const;

const metadataSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  description: z.string().max(5000).nullable().optional(),
  folder: z.string().trim().min(1).max(120).nullable().optional(),
}).refine(value => Object.keys(value).length > 0, 'At least one field is required');

function toMediaResponse(row: {
  media_id: string;
  collection: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  title: string;
  description: string | null;
  folder_name: string | null;
  created_at: Date;
  uploaded_by: string;
}) {
  return {
    id: row.media_id,
    filename: row.original_filename,
    path: `/api/v1/files/media/${row.media_id}`,
    size: row.file_size,
    title: row.title,
    description: row.description ?? '',
    category: row.folder_name ?? row.collection,
    folder: row.folder_name ?? 'Uploaded Photos',
    uploadedBy: row.uploaded_by,
    uploadedAt: row.created_at.toISOString(),
    type: row.collection,
    mimeType: row.mime_type,
  };
}

async function saveUpload(req: AuthRequest, res: Response, next: NextFunction, collection: string) {
  try {
    if (!req.file) throw new ValidationError('File is required');
    if (!req.user) throw new UnauthorizedError();

    const record = await db
      .insertInto('media_files')
      .values({
        collection,
        original_filename: req.file.originalname,
        mime_type: getMediaMimeType(req.file.originalname),
        file_size: req.file.size,
        file_data: req.file.buffer,
        title: typeof req.body.title === 'string' && req.body.title.trim()
          ? req.body.title.trim().slice(0, 255)
          : req.file.originalname,
        description: typeof req.body.description === 'string' && req.body.description.trim()
          ? req.body.description.trim()
          : null,
        folder_name: typeof req.body.category === 'string' && req.body.category.trim()
          ? req.body.category.trim().slice(0, 120)
          : null,
        uploaded_by: req.user.userId,
      })
      .returning([
        'media_id',
        'collection',
        'original_filename',
        'mime_type',
        'file_size',
        'title',
        'description',
        'folder_name',
        'created_at',
      ])
      .executeTakeFirstOrThrow();

    const uploader = await db
      .selectFrom('users')
      .select('display_name')
      .where('user_id', '=', req.user.userId)
      .executeTakeFirstOrThrow();

    logger.info('Media uploaded', { mediaId: record.media_id, userId: req.user.userId, collection });
    return res.status(201).json(successResponse(toMediaResponse({ ...record, uploaded_by: uploader.display_name })));
  } catch (error) {
    return next(error);
  }
}

const adminUpload = [authenticate, requireRole('admin')];

router.post(
  '/language-hub/upload',
  ...adminUpload,
  upload.single('pdf'),
  validatePdfUpload,
  (req: AuthRequest, res, next) => saveUpload(req, res, next, 'language_resource'),
);

router.get('/language-hub/files', authenticate, async (_req, res, next) => {
  try {
    const files = await db
      .selectFrom('media_files as media')
      .innerJoin('users as uploader', 'uploader.user_id', 'media.uploaded_by')
      .select(listFields)
      .where('media.collection', '=', 'language_resource')
      .orderBy('media.created_at', 'desc')
      .execute();

    res.json(successResponse(files.map(toMediaResponse)));
  } catch (error) {
    next(error);
  }
});

router.post(
  '/senior-docs/upload',
  ...adminUpload,
  upload.single('photo'),
  validateMediaUpload,
  (req: AuthRequest, res, next) => saveUpload(req, res, next, 'senior_document'),
);

router.get('/senior-docs/photos', authenticate, async (_req, res, next) => {
  try {
    const photos = await db
      .selectFrom('media_files as media')
      .innerJoin('users as uploader', 'uploader.user_id', 'media.uploaded_by')
      .select(listFields)
      .where('media.collection', '=', 'senior_document')
      .orderBy('media.created_at', 'desc')
      .execute();

    res.json(successResponse(photos.map(toMediaResponse)));
  } catch (error) {
    next(error);
  }
});

router.post(
  '/curriculum/papers/upload',
  ...adminUpload,
  upload.single('pdf'),
  validatePdfUpload,
  (req: AuthRequest, res, next) => {
    if (typeof req.body.category !== 'string' || !curriculumPaperTerms.has(req.body.category)) {
      return next(new ValidationError('A valid semester paper term is required'));
    }
    return saveUpload(req, res, next, 'curriculum_paper');
  },
);

router.get('/curriculum/papers', async (_req, res, next) => {
  try {
    const papers = await db
      .selectFrom('media_files as media')
      .innerJoin('users as uploader', 'uploader.user_id', 'media.uploaded_by')
      .select(listFields)
      .where('media.collection', '=', 'curriculum_paper')
      .orderBy('media.created_at', 'desc')
      .execute();

    res.json(successResponse(papers.map(toMediaResponse)));
  } catch (error) {
    next(error);
  }
});

router.get('/media/:id', async (req, res, next) => {
  try {
    const file = await db
      .selectFrom('media_files')
      .select(['file_data', 'mime_type', 'original_filename', 'collection'])
      .where('media_id', '=', req.params.id)
      .executeTakeFirst();

    if (!file || file.collection === 'internship_cv') throw new NotFoundError('File not found');

    const safeFilename = file.original_filename.replace(/[\r\n"]/g, '_');
    const disposition = file.mime_type.startsWith('image/') || file.mime_type.startsWith('video/') || file.mime_type.startsWith('audio/') || file.mime_type === 'application/pdf'
      ? 'inline'
      : 'attachment';
    res.setHeader('Content-Type', file.mime_type);
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeFilename}"; filename*=UTF-8''${encodeURIComponent(file.original_filename)}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(file.file_data);
  } catch (error) {
    next(error);
  }
});

router.patch('/media/:id', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    const input = metadataSchema.parse(req.body);
    const updated = await db
      .updateTable('media_files')
      .set({
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.folder !== undefined && { folder_name: input.folder }),
      })
      .where('media_id', '=', req.params.id)
      .where('collection', '!=', 'internship_cv')
      .returning('media_id')
      .executeTakeFirst();

    if (!updated) throw new NotFoundError('File not found');
    res.json(successResponse({ id: updated.media_id }));
  } catch (error) {
    next(error);
  }
});

router.delete('/media/:id', authenticate, requireRole('admin'), async (req: AuthRequest, res, next) => {
  try {
    const deleted = await db
      .deleteFrom('media_files')
      .where('media_id', '=', req.params.id)
      .where('collection', '!=', 'internship_cv')
      .returning('media_id')
      .executeTakeFirst();

    if (!deleted) throw new NotFoundError('File not found');
    logger.info('Media deleted', { mediaId: deleted.media_id, userId: req.user?.userId });
    res.json(successResponse({ id: deleted.media_id }));
  } catch (error) {
    next(error);
  }
});

export default router;
