const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');

const Student = sequelize.define('Student', {
  studentRegNumber: { type: DataTypes.STRING(30), primaryKey: true, allowNull: false },
  studentFirstName: { type: DataTypes.STRING(80), allowNull: false },
  studentLastName: { type: DataTypes.STRING(80), allowNull: false },
  studentGender: { type: DataTypes.ENUM('Male', 'Female', 'Other', 'Prefer not to say'), allowNull: false },
  studentEmail: { type: DataTypes.STRING(160), allowNull: false, unique: true, validate: { isEmail: true } },
  studentPhoneNumber: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false },
  optionCode: { type: DataTypes.STRING(20), allowNull: false }
}, { tableName: 'Student' });

module.exports = Student;
