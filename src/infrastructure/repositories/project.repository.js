const { Op } = require('sequelize');
const { Project, Student, Option, Supervisor, ProjectMessage } = require('../database/models');

const projectIncludes = [
  { model: Student, as: 'student', attributes: ['studentRegNumber', 'studentFirstName', 'studentLastName'] },
  { model: Option, as: 'option', attributes: ['optionCode', 'optionName'] },
  { model: Supervisor, as: 'supervisors', attributes: ['supervisorEmail', 'supervisorFirstName', 'supervisorLastName'] }
];

async function findByCode(projectCode, options = {}) {
  return Project.findByPk(projectCode, {
    include: options.include === false ? [] : projectIncludes,
    ...options
  });
}

async function findStudentProjects(studentRegNumber) {
  return Project.findAll({
    where: { studentRegNumber },
    include: [
      { model: Option, as: 'option', attributes: ['optionName'] },
      { model: Supervisor, as: 'supervisors', attributes: ['supervisorEmail', 'supervisorFirstName', 'supervisorLastName'] }
    ],
    order: [['updatedAt', 'DESC']]
  });
}

async function searchApprovedProjects(search = '') {
  const where = { status: 'APPROVED' };
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    where[Op.or] = [
      { projectName: { [Op.like]: term } },
      { projectProblems: { [Op.like]: term } },
      { projectSolutions: { [Op.like]: term } },
      { projectAbstract: { [Op.like]: term } }
    ];
  }
  return Project.findAll({ where, include: projectIncludes, order: [['approvedAt', 'DESC']] });
}

async function findAllProjects() {
  return Project.findAll({ include: projectIncludes, order: [['updatedAt', 'DESC']] });
}

async function findMessages(projectCode) {
  return ProjectMessage.findAll({ where: { projectCode }, order: [['createdAt', 'ASC']] });
}

module.exports = { findByCode, findStudentProjects, searchApprovedProjects, findAllProjects, findMessages };
