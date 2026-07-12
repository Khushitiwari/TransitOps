import app from './app.js';
import env from './config/env.js';
import prisma from './config/db.js';
import cron from 'node-cron';
import { checkLicenseExpiry } from './modules/notifications/notifications.service.js';

const startServer = async () => {
  try {
    await prisma.$connect();
    app.listen(env.port, () => {
      console.log(`TransitOps API running on http://localhost:${env.port}`);
    });

    // Daily license expiry check at 8:00 AM
    cron.schedule('0 8 * * *', () => {
      checkLicenseExpiry().catch((err) => console.error('License expiry cron failed:', err));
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
