import { sendSuccess } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import * as expensesService from './expenses.service.js';

const createExpense = async (req, res) => {
  const expense = await expensesService.createExpense(req.body);
  sendSuccess(res, expense, 'Expense created', 201);
};

const getExpenses = async (req, res) => {
  const pagination = parsePagination(req.query);
  const result = await expensesService.getExpenses(req.query, pagination);
  sendSuccess(res, result);
};

const getExpenseById = async (req, res) => {
  const expense = await expensesService.getExpenseById(req.params.id);
  sendSuccess(res, expense);
};

const updateExpense = async (req, res) => {
  const expense = await expensesService.updateExpense(req.params.id, req.body);
  sendSuccess(res, expense, 'Expense updated');
};

const deleteExpense = async (req, res) => {
  await expensesService.deleteExpense(req.params.id);
  sendSuccess(res, null, 'Expense deleted');
};

export { createExpense, getExpenses, getExpenseById, updateExpense, deleteExpense };
