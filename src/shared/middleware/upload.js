const multer = require('multer');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const env = require('../../config/env');
const HttpError = require('../utils/http-error');

fs.mkdirSync(env.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, env.uploadDir),
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${crypto.randomBytes(5).toString('hex')}${extension}`);
  }
});

const allowedExtensions = new Set(['.pdf', '.zip']);
const upload = multer({
  storage,
  limits: { fileSize: env.maxUploadBytes, files: 2 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const fieldExtensionIsValid =
      (file.fieldname === 'dissertation' && extension === '.pdf') ||
      (file.fieldname === 'sourceCodes' && extension === '.zip');
    if (!allowedExtensions.has(extension) || !fieldExtensionIsValid) {
      return callback(new HttpError(400, 'Upload a PDF dissertation and/or a ZIP source-code archive in the matching fields.'));
    }
    callback(null, true);
  }
});

module.exports = upload;
