const path = require('node:path');
require('dotenv').config({ path: path.resolve(process.cwd(), '.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 3000),
  appName: process.env.APP_NAME || 'RP Musanze FYP Portal',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  sessionSecret: process.env.SESSION_SECRET || 'development-only-change-this-secret',
  database: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || 'FYP',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    logging: process.env.DB_LOGGING === 'true'
  },
  seedAdmin: {
    name: process.env.SEED_ADMIN_NAME || 'Portal Administrator',
    email: (process.env.SEED_ADMIN_EMAIL || 'admin@fyp.local').toLowerCase(),
    password: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!'
  },
  uploadDir: path.resolve(process.cwd(), 'uploads'),
  maxUploadBytes: 15 * 1024 * 1024
};

if (env.isProduction && env.sessionSecret === 'development-only-change-this-secret') {
  throw new Error('SESSION_SECRET must be set to a strong value in production.');
}

module.exports = env;
