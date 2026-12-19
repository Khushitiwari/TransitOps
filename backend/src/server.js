
import app from './app.js';
import env from './config/env.js';
import prisma from './config/db.js';
import cron from 'node-cron';
import { checkLicenseExpiry } from './modules/notifications/notifications.service.js';

const startServer = async () => {
  try {
    // 1. Connect to PostgreSQL
    await prisma.$connect();

    // 2. Start HTTP server
    const server = app.listen(env.port, '0.0.0.0', () => {
      console.log(`TransitOps API running on port ${env.port}`);
    });

    // 3. Schedule daily license expiry check
    cron.schedule('0 8 * * *', () => {
      checkLicenseExpiry().catch((err) => {
        console.error('License expiry cron failed:', err);
      });
    });

    // 4. Graceful shutdown function
    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down...`);

      // Stop accepting new requests
      server.close(async () => {
        try {
          // Close database connection
          await prisma.$disconnect();

          console.log('Server shut down successfully.');
          process.exit(0);
        } catch (err) {
          console.error('Shutdown failed:', err);
          process.exit(1);
        }
      });
    };

    // 5. Listen for shutdown signals
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

  } catch (err) {
    console.error('Failed to start server:', err);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
