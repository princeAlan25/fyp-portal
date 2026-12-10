const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');

const Department = sequelize.define('Department', {
  departmentCode: { type: DataTypes.STRING(20), primaryKey: true, allowNull: false },
  departmentName: { type: DataTypes.STRING(120), allowNull: false },
  optionCode: { type: DataTypes.STRING(20), allowNull: false }
}, { tableName: 'Department' });

module.exports = Department;
