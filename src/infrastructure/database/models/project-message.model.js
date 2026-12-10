const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');

const ProjectMessage = sequelize.define('ProjectMessage', {
  messageId: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
  projectCode: { type: DataTypes.STRING(40), allowNull: false },
  senderRole: { type: DataTypes.ENUM('student', 'supervisor', 'program'), allowNull: false },
  senderId: { type: DataTypes.STRING(160), allowNull: false },
  senderName: { type: DataTypes.STRING(160), allowNull: false },
  body: { type: DataTypes.TEXT, allowNull: false }
}, { tableName: 'ProjectMessage' });

module.exports = ProjectMessage;
