const Student = require('./student.model');
const Option = require('./option.model');
const Department = require('./department.model');
const Project = require('./project.model');
const Supervisor = require('./supervisor.model');
const ProgramStaff = require('./program-staff.model');
const ProjectMessage = require('./project-message.model');

// Academic relationships. Students select one option; a department and its projects
// are associated with the option as described in the practical-work brief.
Option.hasMany(Student, { foreignKey: 'optionCode', as: 'students' });
Student.belongsTo(Option, { foreignKey: 'optionCode', as: 'option' });
Option.hasMany(Department, { foreignKey: 'optionCode', as: 'departments' });
Department.belongsTo(Option, { foreignKey: 'optionCode', as: 'option' });
Option.hasMany(Project, { foreignKey: 'optionCode', as: 'projects' });
Project.belongsTo(Option, { foreignKey: 'optionCode', as: 'option' });

Student.hasMany(Project, { foreignKey: 'studentRegNumber', as: 'projects' });
Project.belongsTo(Student, { foreignKey: 'studentRegNumber', as: 'student' });
Project.hasMany(ProjectMessage, { foreignKey: 'projectCode', as: 'messages' });
ProjectMessage.belongsTo(Project, { foreignKey: 'projectCode', as: 'project' });
Project.hasMany(Supervisor, { foreignKey: 'projectCode', as: 'supervisors' });
Supervisor.belongsTo(Project, { foreignKey: 'projectCode', as: 'project' });

module.exports = { Student, Option, Department, Project, Supervisor, ProgramStaff, ProjectMessage };
