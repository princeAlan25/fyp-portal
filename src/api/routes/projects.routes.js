const router = require('express').Router();
const controller = require('../controllers/projects.controller');
const upload = require('../../shared/middleware/upload');
const { requireAuth, requireRole } = require('../../shared/middleware/auth');
const ROLES = require('../../shared/constants/roles');

router.use(requireAuth);
router.get('/', controller.list);
router.get('/mine', requireRole(ROLES.STUDENT), controller.mine);
router.post('/', requireRole(ROLES.STUDENT), upload.fields([{ name: 'dissertation', maxCount: 1 }, { name: 'sourceCodes', maxCount: 1 }]), controller.create);
router.get('/:projectCode', controller.detail);
router.put('/:projectCode', requireRole(ROLES.STUDENT), upload.fields([{ name: 'dissertation', maxCount: 1 }, { name: 'sourceCodes', maxCount: 1 }]), controller.update);
router.post('/:projectCode/submit', requireRole(ROLES.STUDENT), controller.submit);
router.delete('/:projectCode', requireRole(ROLES.STUDENT), controller.remove);
router.post('/:projectCode/messages', controller.sendMessage);

module.exports = router;
