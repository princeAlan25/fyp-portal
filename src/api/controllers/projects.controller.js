const projectService = require('../../application/services/project.service');
const messageService = require('../../application/services/message.service');
const asyncHandler = require('../../shared/utils/async-handler');
const ROLES = require('../../shared/constants/roles');

const list = asyncHandler(async (req, res) => {
  const projects = req.user.role === ROLES.PROGRAM
    ? await projectService.listAllProjects()
    : await projectService.searchProjects(req.query.q || '');
  res.json({ success: true, data: { projects } });
});

const mine = asyncHandler(async (req, res) => {
  const projects = await projectService.listStudentProjects(req.user.identifier);
  res.json({ success: true, data: { projects } });
});

const detail = asyncHandler(async (req, res) => {
  const data = await projectService.getProjectForUser(req.params.projectCode, req.user);
  res.json({ success: true, data });
});

const create = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.user, req.body, req.files);
  res.status(201).json({ success: true, message: 'Proposal saved as a draft.', data: { project } });
});

const update = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.projectCode, req.user, req.body, req.files);
  res.json({ success: true, message: 'Proposal updated.', data: { project } });
});

const submit = asyncHandler(async (req, res) => {
  const project = await projectService.submitProject(req.params.projectCode, req.user);
  res.json({ success: true, message: 'Proposal submitted for review.', data: { project } });
});

const remove = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.projectCode, req.user);
  res.json({ success: true, message: 'Proposal deleted.' });
});

const sendMessage = asyncHandler(async (req, res) => {
  const message = await messageService.sendMessage(req.params.projectCode, req.user, req.body.body);
  res.status(201).json({ success: true, message: 'Message sent.', data: { message } });
});

module.exports = { list, mine, detail, create, update, submit, remove, sendMessage };
