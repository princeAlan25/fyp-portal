const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');

const Supervisor = sequelize.define('Supervisor', {
  supervisorEmail: { type: DataTypes.STRING(160), primaryKey: true, allowNull: false, validate: { isEmail: true } },
  supervisorFirstName: { type: DataTypes.STRING(80), allowNull: false },
  supervisorLastName: { type: DataTypes.STRING(80), allowNull: false },
  supervisorPhoneNumber: { type: DataTypes.STRING(30), allowNull: false },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false },
  projectCode: { type: DataTypes.STRING(40), allowNull: true, unique: true }
}, { tableName: 'Supervisor' });

module.exports = Supervisor;
