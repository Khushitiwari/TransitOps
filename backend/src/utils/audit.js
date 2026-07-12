import prisma from '../config/db.js';

const logAudit = async (tx, { userId, action, entityType, entityId, details = null }) => {
  if (!userId) return;
  const client = tx ?? prisma;
  await client.auditLog.create({
    data: {
      userId,
      action,
      entityType,
      entityId: entityId ?? null,
      details: details ?? undefined,
    },
  });
};

export { logAudit };
