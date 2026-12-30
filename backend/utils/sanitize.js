import fs from 'fs';
import path from 'path';

export const escapeRegex = (str = '') =>
  String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item));
  }
  const clean = {};
  for (const [key, value] of Object.entries(obj)) {
    // Strip MongoDB operators and dotted keys to prevent NoSQL injection
    if (key.startsWith('$') || key.includes('.')) {
      continue;
    }
    clean[key] = sanitizeObject(value);
  }
  return clean;
};

export const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObject(req.params);
  }
  next();
};

export const safeDeleteUploadedFile = (profileImagePath) => {
  if (!profileImagePath || !profileImagePath.startsWith('/uploads/')) return;
  const filename = path.basename(profileImagePath);
  const fullPath = path.resolve('uploads', filename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};
