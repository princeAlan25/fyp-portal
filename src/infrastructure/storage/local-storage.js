const fs = require('node:fs/promises');
const path = require('node:path');
const env = require('../../config/env');

function resolveStoredFile(filename) {
  if (!filename || path.basename(filename) !== filename) {
    throw new Error('Invalid stored file name.');
  }
  return path.resolve(env.uploadDir, filename);
}

async function removeStoredFile(filename) {
  if (!filename) return;
  const fullPath = resolveStoredFile(filename);
  try {
    await fs.unlink(fullPath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

module.exports = { resolveStoredFile, removeStoredFile };
