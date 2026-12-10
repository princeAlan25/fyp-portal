const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');

const Option = sequelize.define('Option', {
  optionCode: { type: DataTypes.STRING(20), primaryKey: true, allowNull: false },
  optionName: { type: DataTypes.STRING(120), allowNull: false, unique: true }
}, { tableName: 'Option' });

module.exports = Option;
