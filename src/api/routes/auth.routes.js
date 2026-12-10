const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const { requireAuth } = require('../../shared/middleware/auth');

router.post('/register', controller.register);
router.post('/login', controller.login);
router.post('/logout', requireAuth, controller.logout);
router.get('/me', controller.me);

module.exports = router;
