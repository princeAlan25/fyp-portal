const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');

const ProgramStaff = sequelize.define('ProgramStaff', {
  staffEmail: { type: DataTypes.STRING(160), primaryKey: true, allowNull: false, validate: { isEmail: true } },
  fullName: { type: DataTypes.STRING(140), allowNull: false },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'program' }
}, { tableName: 'ProgramStaff' });

module.exports = ProgramStaff;
