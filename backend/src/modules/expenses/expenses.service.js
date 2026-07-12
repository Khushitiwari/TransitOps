import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import prisma from '../../config/db.js';
import ApiError from '../../utils/ApiError.js';

const createExpense = async (data) => {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: data.vehicleId } });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  return prisma.expense.create({ data });
};

const getExpenses = async (filters, pagination) => {
  const where = {};
  if (filters.vehicleId) where.vehicleId = filters.vehicleId;
  if (filters.type) where.type = filters.type;

  const { page, limit, skip } = pagination;

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      skip,
      take: limit,
      orderBy: { date: 'desc' },
      include: {
        vehicle: { select: { id: true, name: true, registrationNumber: true } },
      },
    }),
    prisma.expense.count({ where }),
  ]);

  return { expenses, meta: buildPaginationMeta(total, page, limit) };
};

const getExpenseById = async (id) => {
  const expense = await prisma.expense.findUnique({
    where: { id },
    include: { vehicle: true },
  });
  if (!expense) throw new ApiError(404, 'Expense not found');
  return expense;
};

const updateExpense = async (id, data) => {
  await getExpenseById(id);
  return prisma.expense.update({ where: { id }, data });
};

const deleteExpense = async (id) => {
  await getExpenseById(id);
  await prisma.expense.delete({ where: { id } });
};

export { createExpense, getExpenses, getExpenseById, updateExpense, deleteExpense };
