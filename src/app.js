const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const session = require('express-session');
const SequelizeStoreFactory = require('connect-session-sequelize');
const rateLimit = require('express-rate-limit');
const sequelize = require('./config/database');
const env = require('./config/env');
const apiRoutes = require('./api/routes');
const clientRoutes = require('./client/routes');
const { statusLabel } = require('./shared/utils/format');
const roles = require('./shared/constants/roles');
const { notFound, errorHandler } = require('./shared/middleware/error-handler');

const app = express();

// Use the lightweight in-memory store during local development. It avoids
// making every login depend on an additional Sessions-table write. For a
// deployed multi-instance application, keep sessions in MySQL.
let sessionStore = null;
if (env.isProduction) {
  const SequelizeStore = SequelizeStoreFactory(session.Store);
  sessionStore = new SequelizeStore({
    db: sequelize,
    tableName: 'Sessions',
    checkExpirationInterval: 15 * 60 * 1000,
    expiration: 24 * 60 * 60 * 1000
  });
}

if (env.isProduction) app.set('trust proxy', 1);
app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'client', 'views'));

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'self'"]
    }
  }
}));
app.use(morgan(env.isProduction ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: env.isProduction ? '1d' : 0 }));
app.use(session({
  name: 'fyp.sid',
  secret: env.sessionSecret,
  ...(sessionStore ? { store: sessionStore } : {}),
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: 24 * 60 * 60 * 1000
  }
}));
app.use((req, res, next) => {
  req.user = req.session.user || null;
  res.locals.appName = env.appName;
  res.locals.currentUser = req.user;
  res.locals.flash = req.session.flash || null;
  res.locals.statusLabel = statusLabel;
  res.locals.roles = roles;
  if (req.session.flash) delete req.session.flash;
  next();
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please wait a little before trying again.' }
});
app.use(['/login', '/register', '/api/v1/auth/login', '/api/v1/auth/register'], authLimiter);
app.get('/health', (req, res) => res.json({ success: true, status: 'ok', service: 'fyp-portal' }));
app.get('/health/database', async (req, res, next) => {
  try {
    await sequelize.authenticate();
    return res.json({ success: true, status: 'ok', database: 'connected' });
  } catch (error) {
    return next(error);
  }
});
app.use('/api/v1', apiRoutes);
app.use('/', clientRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = { app, sessionStore };
