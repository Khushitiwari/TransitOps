import prisma from '../../config/db.js';
import { isLicenseExpired } from '../drivers/drivers.service.js';

// Email mode: CONSOLE (demo) — logs to server console instead of sending via SMTP.
// To enable real email, set EMAIL_MODE=smtp and configure SMTP_* env vars with nodemailer.
const EMAIL_MODE = process.env.EMAIL_MODE || 'console';

const LICENSE_ALERT_DAYS = 30;

const sendEmail = async (subject, body) => {
  if (EMAIL_MODE === 'console') {
    console.log(`[TransitOps Email Demo] ${subject}\n${body}\n---`);
    return;
  }
  // SMTP path reserved for production setup
  const nodemailer = await import('nodemailer');
  const transporter = nodemailer.default.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'noreply@transitops.com',
    to: process.env.ALERT_EMAIL || 'safety@transitops.com',
    subject,
    text: body,
  });
};

const checkLicenseExpiry = async () => {
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + LICENSE_ALERT_DAYS);

  const drivers = await prisma.driver.findMany({
    where: { licenseExpiryDate: { lte: threshold } },
    orderBy: { licenseExpiryDate: 'asc' },
  });

  const logs = [];

  for (const driver of drivers) {
    const expired = isLicenseExpired(driver.licenseExpiryDate);
    const message = expired
      ? `License EXPIRED for ${driver.name} (${driver.licenseNumber})`
      : `License expiring within ${LICENSE_ALERT_DAYS} days for ${driver.name} (${driver.licenseNumber}) — expires ${driver.licenseExpiryDate.toDateString()}`;

    await sendEmail('TransitOps License Compliance Alert', message);

    const existing = await prisma.notificationLog.findFirst({
      where: {
        driverId: driver.id,
        type: 'LICENSE_EXPIRY',
        sentAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    if (!existing) {
      const log = await prisma.notificationLog.create({
        data: { driverId: driver.id, type: 'LICENSE_EXPIRY', message },
        include: { driver: { select: { id: true, name: true, licenseNumber: true, licenseExpiryDate: true } } },
      });
      logs.push(log);
    }
  }

  return logs;
};

const getNotificationLogs = async (limit = 50) => prisma.notificationLog.findMany({
  take: limit,
  orderBy: { sentAt: 'desc' },
  include: {
    driver: { select: { id: true, name: true, licenseNumber: true, licenseExpiryDate: true, status: true } },
  },
});

const getComplianceAlerts = async () => {
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + LICENSE_ALERT_DAYS);

  return prisma.driver.findMany({
    where: { licenseExpiryDate: { lte: threshold } },
    orderBy: { licenseExpiryDate: 'asc' },
    select: {
      id: true,
      name: true,
      licenseNumber: true,
      licenseExpiryDate: true,
      status: true,
    },
  });
};

export { checkLicenseExpiry, getNotificationLogs, getComplianceAlerts };
