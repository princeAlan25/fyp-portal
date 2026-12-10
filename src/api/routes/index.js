const router = require('express').Router();
router.use('/auth', require('./auth.routes'));
router.use('/projects', require('./projects.routes'));
router.use('/program', require('./program.routes'));
module.exports = router;
