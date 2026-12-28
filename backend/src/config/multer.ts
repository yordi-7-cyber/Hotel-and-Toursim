import multer from 'multer';
import { env } from './env.js';
import { ValidationError } from '../shared/errors.js';

const supportedExtensions = new Set([
  'pdf',
  'epub',
  'doc',
  'docx',
  'jpg',
  'jpeg',
  'png',
  'webp',
  'mp3',
  'wav',
  'ogg',
  'm4a',
  'mp4',
  'webm',
]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxFileSizeMb * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    const extension = file.originalname.split('.').pop()?.toLowerCase();
    if (!extension || !supportedExtensions.has(extension) || !env.allowedFileTypes.includes(extension)) {
      callback(new ValidationError(`File type .${extension || ''} is not allowed`));
      return;
    }
    callback(null, true);
  },
});
