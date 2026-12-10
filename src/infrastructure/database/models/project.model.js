const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');
const { PROJECT_STATUS } = require('../../../shared/constants/project-status');

const Project = sequelize.define('Project', {
  projectCode: { type: DataTypes.STRING(40), primaryKey: true, allowNull: false },
  projectName: { type: DataTypes.STRING(180), allowNull: false },
  projectProblems: { type: DataTypes.TEXT('long'), allowNull: false },
  projectSolutions: { type: DataTypes.TEXT('long'), allowNull: false },
  projectAbstract: { type: DataTypes.TEXT('long'), allowNull: false },
  projectDissertation: { type: DataTypes.STRING(255), allowNull: true },
  projectSourceCodes: { type: DataTypes.STRING(255), allowNull: true },
  optionCode: { type: DataTypes.STRING(20), allowNull: false },
  studentRegNumber: { type: DataTypes.STRING(30), allowNull: false },
  status: {
    type: DataTypes.ENUM(...Object.values(PROJECT_STATUS)),
    allowNull: false,
    defaultValue: PROJECT_STATUS.DRAFT
  },
  reviewNotes: { type: DataTypes.TEXT, allowNull: true },
  submittedAt: { type: DataTypes.DATE, allowNull: true },
  approvedAt: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'Project' });

module.exports = Project;
