const router = require('express').Router();
const controller = require('../controllers/program.controller');
const { requireAuth, requireRole } = require('../../shared/middleware/auth');
const ROLES = require('../../shared/constants/roles');

router.use(requireAuth, requireRole(ROLES.PROGRAM));
router.get('/dashboard', controller.dashboard);
router.post('/supervisors', controller.createSupervisor);
router.post('/projects/:projectCode/assign', controller.assignSupervisor);
router.patch('/projects/:projectCode/status', controller.updateStatus);

module.exports = router;
