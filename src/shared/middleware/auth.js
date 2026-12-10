const ROLES = require('../constants/roles');
const HttpError = require('../utils/http-error');

function requireAuth(req, res, next) {
  if (req.user) return next();
  if (req.originalUrl.startsWith('/api/')) {
    return next(new HttpError(401, 'Please sign in to continue.'));
  }
  req.session.returnTo = req.originalUrl;
  return res.redirect('/login');
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return requireAuth(req, res, next);
    if (!allowedRoles.includes(req.user.role)) {
      if (req.originalUrl.startsWith('/api/')) {
        return next(new HttpError(403, 'You do not have permission to perform this action.'));
      }
      req.session.flash = { type: 'error', message: 'You do not have permission to access that page.' };
      return res.redirect('/dashboard');
    }
    return next();
  };
}

function attachCurrentUser(req, res, next) {
  res.locals.currentUser = req.user || null;
  res.locals.roles = ROLES;
  next();
}

module.exports = { requireAuth, requireRole, attachCurrentUser };
