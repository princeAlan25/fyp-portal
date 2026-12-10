const bcrypt = require('bcryptjs');
const HttpError = require('../../shared/utils/http-error');
const { PROJECT_STATUS } = require('../../shared/constants/project-status');
const { Project, Supervisor } = require('../../infrastructure/database/models');
const repository = require('../../infrastructure/repositories/project.repository');

async function createSupervisor(input) {
  const email = String(input.supervisorEmail || '').trim().toLowerCase();
  const firstName = String(input.supervisorFirstName || '').trim();
  const lastName = String(input.supervisorLastName || '').trim();
  const phone = String(input.supervisorPhoneNumber || '').trim();
  const password = String(input.password || '');
  if (!email || !firstName || !lastName || !phone || !password) throw new HttpError(400, 'Complete all supervisor account fields.');
  if (password.length < 8) throw new HttpError(400, 'Supervisor password must contain at least 8 characters.');
  if (await Supervisor.findByPk(email)) throw new HttpError(409, 'A supervisor account already exists for that email.');
  const supervisor = await Supervisor.create({
    supervisorEmail: email,
    supervisorFirstName: firstName,
    supervisorLastName: lastName,
    supervisorPhoneNumber: phone,
    passwordHash: await bcrypt.hash(password, 12),
    projectCode: null
  });
  return {
    supervisorEmail: supervisor.supervisorEmail,
    supervisorFirstName: supervisor.supervisorFirstName,
    supervisorLastName: supervisor.supervisorLastName,
    supervisorPhoneNumber: supervisor.supervisorPhoneNumber,
    projectCode: supervisor.projectCode
  };
}

async function listSupervisors() {
  return Supervisor.findAll({
    attributes: ['supervisorEmail', 'supervisorFirstName', 'supervisorLastName', 'projectCode'],
    order: [['supervisorLastName', 'ASC']]
  });
}

async function assignSupervisor(projectCode, supervisorEmail) {
  const project = await Project.findByPk(projectCode);
  if (!project) throw new HttpError(404, 'Project was not found.');
  if ([PROJECT_STATUS.APPROVED, PROJECT_STATUS.COMPLETED].includes(project.status)) throw new HttpError(409, 'This project is already approved or completed.');
  const supervisor = await Supervisor.findByPk(String(supervisorEmail || '').toLowerCase());
  if (!supervisor) throw new HttpError(404, 'Supervisor account was not found.');
  if (supervisor.projectCode && supervisor.projectCode !== projectCode) {
    const existingProject = await Project.findByPk(supervisor.projectCode);
    if (existingProject && ![PROJECT_STATUS.COMPLETED, PROJECT_STATUS.REJECTED].includes(existingProject.status)) {
      throw new HttpError(409, 'That supervisor is already assigned to another active project.');
    }
  }
  await Supervisor.update({ projectCode: null }, { where: { projectCode } });
  supervisor.projectCode = projectCode;
  await supervisor.save();
  project.status = PROJECT_STATUS.ASSIGNED;
  await project.save();
  return repository.findByCode(projectCode);
}

async function updateProjectStatus(projectCode, status, reviewNotes = '') {
  const allowed = [PROJECT_STATUS.UNDER_REVIEW, PROJECT_STATUS.APPROVED, PROJECT_STATUS.REJECTED, PROJECT_STATUS.COMPLETED];
  if (!allowed.includes(status)) throw new HttpError(400, 'Choose a valid review status.');
  const project = await Project.findByPk(projectCode);
  if (!project) throw new HttpError(404, 'Project was not found.');
  if (status === PROJECT_STATUS.COMPLETED && project.status !== PROJECT_STATUS.APPROVED && project.status !== PROJECT_STATUS.ASSIGNED) {
    throw new HttpError(409, 'Only an approved or assigned project can be marked completed.');
  }
  project.status = status;
  project.reviewNotes = String(reviewNotes || '').trim() || null;
  if (status === PROJECT_STATUS.APPROVED) project.approvedAt = new Date();
  await project.save();
  return repository.findByCode(projectCode);
}

module.exports = { createSupervisor, listSupervisors, assignSupervisor, updateProjectStatus };
