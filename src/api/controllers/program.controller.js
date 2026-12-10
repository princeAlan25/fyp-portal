const programService = require('../../application/services/program.service');
const projectService = require('../../application/services/project.service');
const asyncHandler = require('../../shared/utils/async-handler');

const dashboard = asyncHandler(async (req, res) => {
  const [projects, supervisors] = await Promise.all([projectService.listAllProjects(), programService.listSupervisors()]);
  res.json({ success: true, data: { projects, supervisors } });
});

const createSupervisor = asyncHandler(async (req, res) => {
  const supervisor = await programService.createSupervisor(req.body);
  res.status(201).json({ success: true, message: 'Supervisor account created.', data: { supervisor } });
});

const assignSupervisor = asyncHandler(async (req, res) => {
  const project = await programService.assignSupervisor(req.params.projectCode, req.body.supervisorEmail);
  res.json({ success: true, message: 'Supervisor assigned.', data: { project } });
});

const updateStatus = asyncHandler(async (req, res) => {
  const project = await programService.updateProjectStatus(req.params.projectCode, req.body.status, req.body.reviewNotes);
  res.json({ success: true, message: 'Project status updated.', data: { project } });
});

module.exports = { dashboard, createSupervisor, assignSupervisor, updateStatus };
