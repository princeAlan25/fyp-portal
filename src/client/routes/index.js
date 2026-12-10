const router = require('express').Router();
const controller = require('../controllers/page.controller');
const upload = require('../../shared/middleware/upload');
const { requireAuth, requireRole } = require('../../shared/middleware/auth');
const ROLES = require('../../shared/constants/roles');

router.get('/', controller.home);
router.get('/login', controller.loginPage);
router.post('/login', controller.login);
router.get('/register', controller.registerPage);
router.post('/register', controller.register);
router.post('/logout', requireAuth, controller.logout);

router.get('/dashboard', requireAuth, requireRole(ROLES.STUDENT), controller.studentDashboard);
router.get('/program', requireAuth, requireRole(ROLES.PROGRAM), controller.programDashboard);
router.get('/supervisor', requireAuth, requireRole(ROLES.SUPERVISOR), controller.supervisorDashboard);

router.get('/projects', requireAuth, controller.projectSearch);
router.get('/projects/new', requireAuth, requireRole(ROLES.STUDENT), controller.newProjectPage);
router.post('/projects', requireAuth, requireRole(ROLES.STUDENT), upload.fields([{ name: 'dissertation', maxCount: 1 }, { name: 'sourceCodes', maxCount: 1 }]), controller.createProject);
router.get('/projects/:projectCode', requireAuth, controller.projectDetail);
router.get('/projects/:projectCode/edit', requireAuth, requireRole(ROLES.STUDENT), controller.editProjectPage);
router.post('/projects/:projectCode/edit', requireAuth, requireRole(ROLES.STUDENT), upload.fields([{ name: 'dissertation', maxCount: 1 }, { name: 'sourceCodes', maxCount: 1 }]), controller.updateProject);
router.post('/projects/:projectCode/submit', requireAuth, requireRole(ROLES.STUDENT), controller.submitProject);
router.post('/projects/:projectCode/delete', requireAuth, requireRole(ROLES.STUDENT), controller.deleteProject);
router.post('/projects/:projectCode/messages', requireAuth, controller.sendMessage);
router.get('/files/:projectCode/:kind', requireAuth, controller.protectedFile);

router.post('/program/supervisors', requireAuth, requireRole(ROLES.PROGRAM), controller.createSupervisor);
router.post('/program/projects/:projectCode/assign', requireAuth, requireRole(ROLES.PROGRAM), controller.assignSupervisor);
router.post('/program/projects/:projectCode/status', requireAuth, requireRole(ROLES.PROGRAM), controller.updateStatus);

module.exports = router;
