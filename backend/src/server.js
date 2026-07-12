import app from './app.js';
import env from './config/env.js';
import prisma from './config/db.js';

const startServer = async () => {
  try {
    await prisma.$connect();
    app.listen(env.port, () => {
      console.log(`TransitOps API running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
