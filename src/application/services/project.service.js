const crypto = require('node:crypto');
const localStorage = require('../../infrastructure/storage/local-storage');
const HttpError = require('../../shared/utils/http-error');
const ROLES = require('../../shared/constants/roles');
const { PROJECT_STATUS } = require('../../shared/constants/project-status');
const { Student, Project, Option, Supervisor, ProjectMessage } = require('../../infrastructure/database/models');
const repository = require('../../infrastructure/repositories/project.repository');

function cleanProjectInput(input) {
  const data = {
    projectName: String(input.projectName || '').trim(),
    projectProblems: String(input.projectProblems || '').trim(),
    projectSolutions: String(input.projectSolutions || '').trim(),
    projectAbstract: String(input.projectAbstract || '').trim()
  };
  for (const [key, value] of Object.entries(data)) {
    if (!value) throw new HttpError(400, `${key} is required.`);
  }
  if (data.projectName.length > 180) throw new HttpError(400, 'Project name must be 180 characters or fewer.');
  return data;
}

function uploadedName(files, field) {
  return files && files[field] && files[field][0] ? files[field][0].filename : undefined;
}

async function safeRemove(filename) {
  return localStorage.removeStoredFile(filename);
}

async function createProject(user, input, files = {}) {
  if (user.role !== ROLES.STUDENT) throw new HttpError(403, 'Only students can create a proposal.');
  const student = await Student.findByPk(user.identifier);
  if (!student) throw new HttpError(404, 'Student account could not be found.');
  const data = cleanProjectInput(input);
  const project = await Project.create({
    projectCode: `FYP-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    ...data,
    projectDissertation: uploadedName(files, 'dissertation') || null,
    projectSourceCodes: uploadedName(files, 'sourceCodes') || null,
    studentRegNumber: student.studentRegNumber,
    optionCode: student.optionCode,
    status: PROJECT_STATUS.DRAFT
  });
  return repository.findByCode(project.projectCode);
}

async function getProject(projectCode) {
  const project = await repository.findByCode(projectCode);
  if (!project) throw new HttpError(404, 'Project was not found.');
  return project;
}

function mayView(project, user) {
  if (!user) return false;
  if (user.role === ROLES.PROGRAM) return true;
  if (user.role === ROLES.STUDENT) return project.studentRegNumber === user.identifier || project.status === PROJECT_STATUS.APPROVED || project.status === PROJECT_STATUS.COMPLETED;
  if (user.role === ROLES.SUPERVISOR) return project.supervisors.some((supervisor) => supervisor.supervisorEmail === user.identifier);
  return false;
}

async function getProjectForUser(projectCode, user) {
  const project = await getProject(projectCode);
  if (!mayView(project, user)) throw new HttpError(403, 'You cannot view this project.');
  const messages = await repository.findMessages(projectCode);
  return { project, messages };
}

async function listStudentProjects(registrationNumber) {
  return repository.findStudentProjects(registrationNumber);
}

async function searchProjects(query = '') {
  return repository.searchApprovedProjects(query);
}

async function listAllProjects() {
  return repository.findAllProjects();
}

async function updateProject(projectCode, user, input, files = {}) {
  const project = await Project.findByPk(projectCode);
  if (!project) throw new HttpError(404, 'Project was not found.');
  if (user.role !== ROLES.STUDENT || project.studentRegNumber !== user.identifier) throw new HttpError(403, 'You can only edit your own proposal.');
  if ([PROJECT_STATUS.APPROVED, PROJECT_STATUS.COMPLETED].includes(project.status)) {
    throw new HttpError(409, 'Approved or completed projects can no longer be changed by the student.');
  }
  const data = cleanProjectInput(input);
  const oldDissertation = project.projectDissertation;
  const oldSource = project.projectSourceCodes;
  project.set({ ...data, status: PROJECT_STATUS.DRAFT, reviewNotes: null });
  const newDissertation = uploadedName(files, 'dissertation');
  const newSource = uploadedName(files, 'sourceCodes');
  if (newDissertation) project.projectDissertation = newDissertation;
  if (newSource) project.projectSourceCodes = newSource;
  await project.save();
  if (newDissertation && oldDissertation) await safeRemove(oldDissertation);
  if (newSource && oldSource) await safeRemove(oldSource);
  return repository.findByCode(projectCode);
}

async function submitProject(projectCode, user) {
  const project = await Project.findByPk(projectCode);
  if (!project) throw new HttpError(404, 'Project was not found.');
  if (user.role !== ROLES.STUDENT || project.studentRegNumber !== user.identifier) throw new HttpError(403, 'You can only submit your own proposal.');
  if ([PROJECT_STATUS.APPROVED, PROJECT_STATUS.COMPLETED].includes(project.status)) throw new HttpError(409, 'This project is already approved or completed.');
  project.status = PROJECT_STATUS.SUBMITTED;
  project.submittedAt = new Date();
  await project.save();
  return repository.findByCode(projectCode);
}

async function deleteProject(projectCode, user) {
  const project = await Project.findByPk(projectCode);
  if (!project) throw new HttpError(404, 'Project was not found.');
  if (user.role !== ROLES.STUDENT || project.studentRegNumber !== user.identifier) throw new HttpError(403, 'You can only delete your own proposal.');
  if ([PROJECT_STATUS.APPROVED, PROJECT_STATUS.COMPLETED].includes(project.status)) throw new HttpError(409, 'Approved or completed projects cannot be deleted.');
  await ProjectMessage.destroy({ where: { projectCode } });
  await Supervisor.update({ projectCode: null }, { where: { projectCode } });
  await project.destroy();
  await Promise.all([safeRemove(project.projectDissertation), safeRemove(project.projectSourceCodes)]);
}

async function getProtectedFile(projectCode, kind, user) {
  const project = await getProject(projectCode);
  if (!mayView(project, user)) throw new HttpError(403, 'You cannot access this project file.');
  const field = kind === 'dissertation' ? project.projectDissertation : kind === 'source-codes' ? project.projectSourceCodes : null;
  if (!field) throw new HttpError(404, 'The requested file is not available.');
  return localStorage.resolveStoredFile(field);
}

module.exports = {
  createProject, getProject, getProjectForUser, listStudentProjects, searchProjects,
  listAllProjects, updateProject, submitProject, deleteProject, getProtectedFile
};
