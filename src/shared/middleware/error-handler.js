const env = require('../../config/env');

function notFound(req, res, next) {
  const error = new Error(`Page not found: ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  let status = error.status || 500;
  if (error.name === 'SequelizeValidationError') status = 400;
  if (error.name === 'SequelizeUniqueConstraintError') status = 409;
  if (error.name === 'MulterError') status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
  const message = status >= 500 && env.isProduction ? 'Something went wrong. Please try again.' : (status === 413 ? 'The uploaded file is too large. Maximum size is 15 MB.' : error.message);

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({
      success: false,
      message,
      ...(error.details ? { details: error.details } : {}),
      ...(env.isProduction ? {} : { stack: error.stack })
    });
  }

  if (req.accepts('html')) {
    return res.status(status).render('pages/error', { title: `${status} · ${env.appName}`, status, message });
  }
  return res.status(status).send(message);
}

module.exports = { notFound, errorHandler };
