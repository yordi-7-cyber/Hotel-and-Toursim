import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../shared/errors.js';

const mimeByExtension: Record<string, string> = {
  pdf: 'application/pdf',
  epub: 'application/epub+zip',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
};

export function getMediaMimeType(filename: string) {
  const extension = filename.split('.').pop()?.toLowerCase() ?? '';
  return mimeByExtension[extension] ?? 'application/octet-stream';
}

function extensionOf(file: Express.Multer.File) {
  return file.originalname.split('.').pop()?.toLowerCase() ?? '';
}

function hasExpectedSignature(file: Express.Multer.File, extension: string) {
  const bytes = file.buffer;
  switch (extension) {
    case 'pdf':
      return bytes.subarray(0, 5).toString('ascii') === '%PDF-';
    case 'jpg':
    case 'jpeg':
      return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'png':
      return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'webp':
      return bytes.subarray(0, 4).toString('ascii') === 'RIFF'
        && bytes.subarray(8, 12).toString('ascii') === 'WEBP';
    case 'mp4':
      return bytes.length >= 8 && bytes.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'webm':
      return bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
    case 'mp3':
      return bytes.subarray(0, 3).toString('ascii') === 'ID3'
        || (bytes.length > 1 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
    case 'wav':
      return bytes.subarray(0, 4).toString('ascii') === 'RIFF'
        && bytes.subarray(8, 12).toString('ascii') === 'WAVE';
    case 'ogg':
      return bytes.subarray(0, 4).toString('ascii') === 'OggS';
    case 'm4a':
      return bytes.length >= 8 && bytes.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'docx':
    case 'epub':
      return bytes.subarray(0, 4).toString('ascii') === 'PK\u0003\u0004';
    case 'doc':
      return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
    default:
      return false;
  }
}

function validateFile(file: Express.Multer.File | undefined, allowedExtensions: string[]) {
  if (!file) throw new ValidationError('File is required');

  const extension = extensionOf(file);
  if (!allowedExtensions.includes(extension)) {
    throw new ValidationError(`File type .${extension || ''} is not allowed`);
  }

  const expectedMime = mimeByExtension[extension];
  if (expectedMime && file.mimetype !== expectedMime && file.mimetype !== 'application/octet-stream') {
    throw new ValidationError('File content type does not match its extension');
  }
  if (!hasExpectedSignature(file, extension)) {
    throw new ValidationError('File contents do not match the declared file type');
  }
}

function validator(allowedExtensions: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      validateFile(req.file, allowedExtensions);
      next();
    } catch (error) {
      next(error);
    }
  };
}

const imageExtensions = ['jpg', 'jpeg', 'png', 'webp'];
const mediaExtensions = ['pdf', 'doc', 'docx', ...imageExtensions, 'mp4', 'webm'];
const languageHubExtensions = ['pdf', 'epub', 'doc', 'docx', ...imageExtensions, 'mp3', 'wav', 'ogg', 'm4a'];

export const validateMediaUpload = validator(mediaExtensions);
export const validatePdfUpload = validator(['pdf']);
export const validateImageUpload = validator(imageExtensions);
export const validateLanguageHubUpload = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.file) {
    next();
    return;
  }
  try {
    validateFile(req.file, languageHubExtensions);
    next();
  } catch (error) {
    next(error);
  }
};
