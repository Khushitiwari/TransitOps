import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import prisma from '../../config/db.js';

const getAuditLogs = async (filters, pagination) => {
  const where = {};
  if (filters.entityType) where.entityType = filters.entityType;
  if (filters.userId) where.userId = filters.userId;
  if (filters.search) {
    where.OR = [
      { action: { contains: filters.search, mode: 'insensitive' } },
      { entityType: { contains: filters.search, mode: 'insensitive' } },
      { user: { name: { contains: filters.search, mode: 'insensitive' } } },
    ];
  }

  const { page, limit, skip } = pagination;

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { logs, meta: buildPaginationMeta(total, page, limit) };
};

export { getAuditLogs };
