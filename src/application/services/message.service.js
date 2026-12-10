const HttpError = require('../../shared/utils/http-error');
const ROLES = require('../../shared/constants/roles');
const { Project, Supervisor, ProjectMessage } = require('../../infrastructure/database/models');
const { PROJECT_STATUS } = require('../../shared/constants/project-status');
const projectService = require('./project.service');

async function sendMessage(projectCode, user, body) {
  const text = String(body || '').trim();
  if (!text) throw new HttpError(400, 'Write a message before sending.');
  if (text.length > 4000) throw new HttpError(400, 'Messages must be 4,000 characters or fewer.');
  const { project } = await projectService.getProjectForUser(projectCode, user);
  if (user.role === ROLES.STUDENT && project.studentRegNumber !== user.identifier) throw new HttpError(403, 'Only the project owner can send messages as the student.');
  if (user.role === ROLES.SUPERVISOR) {
    const assigned = await Supervisor.findOne({ where: { supervisorEmail: user.identifier, projectCode } });
    if (!assigned) throw new HttpError(403, 'You are not assigned to this project.');
  }
  if (project.status === PROJECT_STATUS.DRAFT) throw new HttpError(409, 'Submit the proposal before starting a project discussion.');
  return ProjectMessage.create({
    projectCode,
    senderRole: user.role,
    senderId: user.identifier,
    senderName: user.displayName,
    body: text
  });
}

module.exports = { sendMessage };
