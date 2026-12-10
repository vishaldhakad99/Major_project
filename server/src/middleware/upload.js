import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import ImageKit from 'imagekit';
import { env, hasImageKitConfig } from '../config/env.js';

const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, os.tmpdir());
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)
      ? ext
      : '.jpg';
    cb(null, `kb-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error('Only JPEG, PNG, WEBP, or GIF images are allowed'));
    }
    cb(null, true);
  },
});

let imageKitClient = null;
function getImageKit() {
  if (!imageKitClient && hasImageKitConfig()) {
    imageKitClient = new ImageKit({
      publicKey: env.imageKit.publicKey,
      privateKey: env.imageKit.privateKey,
      urlEndpoint: env.imageKit.urlEndpoint,
    });
  }
  return imageKitClient;
}

export const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

export async function persistUploadedFile(file, folder = 'kachara-bazar') {
  if (!file) return null;

  try {
    const ik = getImageKit();
    if (ik) {
      const buffer = await fs.promises.readFile(file.path);
      const uploaded = await ik.upload({
        file: buffer,
        fileName: file.filename,
        folder: `/${folder}`,
      });
      return uploaded.url;
    }

    // Local writable /uploads fallback (non-serverless)
    try {
      await fs.promises.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
      const targetPath = path.join(LOCAL_UPLOADS_DIR, file.filename);
      await fs.promises.copyFile(file.path, targetPath);
      return `/uploads/${file.filename}`;
    } catch {
      // Read-only filesystem fallback (serverless without ImageKit keys)
      const buffer = await fs.promises.readFile(file.path);
      const base64 = buffer.toString('base64');
      return `data:${file.mimetype};base64,${base64}`;
    }
  } finally {
    fs.promises.unlink(file.path).catch(() => {});
  }
}
