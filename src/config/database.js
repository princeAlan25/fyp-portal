const { Sequelize } = require('sequelize');
const env = require('./env');

const sequelize = new Sequelize(env.database.name, env.database.user, env.database.password, {
  host: env.database.host,
  port: env.database.port,
  dialect: 'mysql',
  logging: env.database.logging ? console.log : false,
  define: { underscored: false, freezeTableName: true },
  pool: { max: 10, min: 0, acquire: 10000, idle: 10000 },
  dialectOptions: { connectTimeout: 10000 },
  timezone: '+02:00'
});

module.exports = sequelize;
