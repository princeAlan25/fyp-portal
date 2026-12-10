const authService = require('../../application/services/auth.service');
const projectService = require('../../application/services/project.service');
const programService = require('../../application/services/program.service');
const messageService = require('../../application/services/message.service');
const asyncHandler = require('../../shared/utils/async-handler');
const HttpError = require('../../shared/utils/http-error');
const ROLES = require('../../shared/constants/roles');
const { PROJECT_STATUS } = require('../../shared/constants/project-status');
const { Student, Option, Supervisor, Project } = require('../../infrastructure/database/models');
const env = require('../../config/env');

function flash(req, type, message) {
  req.session.flash = { type, message };
}

function dashboardPath(user) {
  if (user.role === ROLES.PROGRAM) return '/program';
  if (user.role === ROLES.SUPERVISOR) return '/supervisor';
  return '/dashboard';
}

const home = (req, res) => req.user ? res.redirect(dashboardPath(req.user)) : res.render('pages/home', { title: env.appName });

const loginPage = (req, res) => {
  if (req.user) return res.redirect(dashboardPath(req.user));
  res.render('pages/login', { title: 'Sign in' });
};

const registerPage = asyncHandler(async (req, res) => {
  if (req.user) return res.redirect(dashboardPath(req.user));
  const options = await Option.findAll({ order: [['optionName', 'ASC']] });
  res.render('pages/register', { title: 'Create student account', options });
});

function runSessionOperation(session, operation, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      const error = new Error(`Session ${operation} timed out. Check the session store and database connection.`);
      error.status = 503;
      reject(error);
    }, timeoutMs);

    session[operation]((error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) return reject(error);
      resolve();
    });
  });
}

const login = asyncHandler(async (req, res) => {
  // Authenticate before rotating the session, then explicitly persist the new
  // session before redirecting. This prevents a browser from waiting on an
  // unacknowledged session-store write after a successful sign-in.
  const user = await authService.login(req.body.identity, req.body.password);
  const destination = req.session.returnTo;

  await runSessionOperation(req.session, 'regenerate');
  req.session.user = user;
  await runSessionOperation(req.session, 'save');

  res.redirect(destination && destination.startsWith('/') && !destination.startsWith('//')
    ? destination
    : dashboardPath(user));
});

const register = asyncHandler(async (req, res) => {
  const user = await authService.registerStudent(req.body);
  req.session.user = user;
  flash(req, 'success', 'Your student account is ready. Welcome to the portal.');
  res.redirect('/dashboard');
});

const logout = asyncHandler(async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy((error) => error ? reject(error) : resolve()));
  res.clearCookie('fyp.sid');
  res.redirect('/');
});

const studentDashboard = asyncHandler(async (req, res) => {
  const projects = await projectService.listStudentProjects(req.user.identifier);
  const approvedCount = projects.filter((project) => project.status === PROJECT_STATUS.APPROVED || project.status === PROJECT_STATUS.COMPLETED).length;
  res.render('pages/dashboard-student', { title: 'Student workspace', projects, approvedCount });
});

const programDashboard = asyncHandler(async (req, res) => {
  const [projects, supervisors] = await Promise.all([projectService.listAllProjects(), programService.listSupervisors()]);
  const counts = {
    total: projects.length,
    submitted: projects.filter((p) => [PROJECT_STATUS.SUBMITTED, PROJECT_STATUS.UNDER_REVIEW].includes(p.status)).length,
    assigned: projects.filter((p) => p.status === PROJECT_STATUS.ASSIGNED).length,
    approved: projects.filter((p) => [PROJECT_STATUS.APPROVED, PROJECT_STATUS.COMPLETED].includes(p.status)).length
  };
  res.render('pages/dashboard-program', { title: 'Program workspace', projects, supervisors, counts });
});

const supervisorDashboard = asyncHandler(async (req, res) => {
  const supervisor = await Supervisor.findByPk(req.user.identifier, { include: [{ model: Project, as: 'project', include: [{ model: Student, as: 'student' }] }] });
  const projects = supervisor && supervisor.project ? [supervisor.project] : [];
  res.render('pages/dashboard-supervisor', { title: 'Supervisor workspace', projects });
});

const projectSearch = asyncHandler(async (req, res) => {
  const projects = req.user.role === ROLES.PROGRAM
    ? await projectService.listAllProjects()
    : await projectService.searchProjects(req.query.q || '');
  res.render('pages/projects', { title: 'Project library', projects, query: req.query.q || '' });
});

const newProjectPage = asyncHandler(async (req, res) => {
  const student = await Student.findByPk(req.user.identifier, { include: [{ model: Option, as: 'option' }] });
  if (!student) throw new HttpError(404, 'Student account could not be found.');
  res.render('pages/project-form', { title: 'New project proposal', project: null, student });
});

const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.user, req.body, req.files);
  flash(req, 'success', 'Your proposal has been saved as a draft. Review it, then submit it when ready.');
  res.redirect(`/projects/${project.projectCode}`);
});

const editProjectPage = asyncHandler(async (req, res) => {
  const { project } = await projectService.getProjectForUser(req.params.projectCode, req.user);
  if (req.user.role !== ROLES.STUDENT || project.studentRegNumber !== req.user.identifier) throw new HttpError(403, 'You can only edit your own proposal.');
  if ([PROJECT_STATUS.APPROVED, PROJECT_STATUS.COMPLETED].includes(project.status)) throw new HttpError(409, 'This project can no longer be edited.');
  const student = await Student.findByPk(req.user.identifier, { include: [{ model: Option, as: 'option' }] });
  res.render('pages/project-form', { title: 'Edit project proposal', project, student });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.projectCode, req.user, req.body, req.files);
  flash(req, 'success', 'Your proposal has been updated and saved as a draft.');
  res.redirect(`/projects/${project.projectCode}`);
});

const projectDetail = asyncHandler(async (req, res) => {
  const data = await projectService.getProjectForUser(req.params.projectCode, req.user);
  const supervisors = req.user.role === ROLES.PROGRAM ? await programService.listSupervisors() : [];
  const canEdit = req.user.role === ROLES.STUDENT && data.project.studentRegNumber === req.user.identifier && ![PROJECT_STATUS.APPROVED, PROJECT_STATUS.COMPLETED].includes(data.project.status);
  const canMessage = data.project.status !== PROJECT_STATUS.DRAFT && (
    req.user.role === ROLES.PROGRAM ||
    (req.user.role === ROLES.STUDENT && data.project.studentRegNumber === req.user.identifier) ||
    (req.user.role === ROLES.SUPERVISOR && data.project.supervisors.some((s) => s.supervisorEmail === req.user.identifier))
  );
  res.render('pages/project-detail', { title: data.project.projectName, ...data, canEdit, canMessage, supervisors });
});

const submitProject = asyncHandler(async (req, res) => {
  await projectService.submitProject(req.params.projectCode, req.user);
  flash(req, 'success', 'Proposal submitted. The program team can now review it.');
  res.redirect(`/projects/${req.params.projectCode}`);
});

const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.projectCode, req.user);
  flash(req, 'success', 'The proposal has been deleted.');
  res.redirect('/dashboard');
});

const sendMessage = asyncHandler(async (req, res) => {
  await messageService.sendMessage(req.params.projectCode, req.user, req.body.body);
  flash(req, 'success', 'Your message has been sent.');
  res.redirect(`/projects/${req.params.projectCode}#discussion`);
});

const createSupervisor = asyncHandler(async (req, res) => {
  await programService.createSupervisor(req.body);
  flash(req, 'success', 'Supervisor account created. Share the login details securely with the supervisor.');
  res.redirect('/program');
});

const assignSupervisor = asyncHandler(async (req, res) => {
  await programService.assignSupervisor(req.params.projectCode, req.body.supervisorEmail);
  flash(req, 'success', 'Supervisor assigned to the project.');
  res.redirect('/program');
});

const updateStatus = asyncHandler(async (req, res) => {
  await programService.updateProjectStatus(req.params.projectCode, req.body.status, req.body.reviewNotes);
  flash(req, 'success', 'Project review status updated.');
  res.redirect(`/projects/${req.params.projectCode}`);
});

const protectedFile = asyncHandler(async (req, res) => {
  const filePath = await projectService.getProtectedFile(req.params.projectCode, req.params.kind, req.user);
  res.download(filePath);
});

module.exports = {
  home, loginPage, registerPage, login, register, logout,
  studentDashboard, programDashboard, supervisorDashboard,
  projectSearch, newProjectPage, createProject, editProjectPage, updateProject,
  projectDetail, submitProject, deleteProject, sendMessage,
  createSupervisor, assignSupervisor, updateStatus, protectedFile
};
