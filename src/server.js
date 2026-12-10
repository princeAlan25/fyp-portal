const { app, sessionStore } = require('./app');
const sequelize = require('./config/database');
const env = require('./config/env');
const seedDatabase = require('./infrastructure/database/seed');

async function start() {
  try {
    await sequelize.authenticate();
    console.log('MySQL connection established.');
    await sequelize.sync();
    if (sessionStore) await sessionStore.sync();
    else console.log('Development session store: in-memory (sessions reset when the server restarts).');
    await seedDatabase();

    const server = app.listen(env.port, () => {
      console.log(`${env.appName} running at ${env.appUrl}`);
      if (!env.isProduction) console.log(`Program account: ${env.seedAdmin.email} / ${env.seedAdmin.password}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Closing server...`);
      server.close(async () => {
        if (sessionStore) await sessionStore.stopExpiringSessions();
        await sequelize.close();
        process.exit(0);
      });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Unable to start the FYP Portal:', error);
    process.exit(1);
  }
}

start();
