import prisma from '../config/db.js';

const logAudit = async (tx, { userId, action, entityType, entityId, details = null }) => {
  if (!userId) return;
  const client = tx ?? prisma;
  if (!client.auditLog?.create) return;
  try {
    await client.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId: entityId ?? null,
        details: details ?? undefined,
      },
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
};

export { logAudit };
