import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { createExpenseSchema,
  updateExpenseSchema,
  expenseQuerySchema, } from './expenses.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as expensesController from './expenses.controller.js';

const router = Router();

router.use(authMiddleware);

const expenseRoles = [USER_ROLES.FINANCIAL_ANALYST, USER_ROLES.FLEET_MANAGER];

router.get(
  '/',
  validate(expenseQuerySchema, 'query'),
  asyncHandler(expensesController.getExpenses)
);

router.get('/:id', asyncHandler(expensesController.getExpenseById));

router.post(
  '/',
  rbac(...expenseRoles),
  validate(createExpenseSchema),
  asyncHandler(expensesController.createExpense)
);

router.patch(
  '/:id',
  rbac(...expenseRoles),
  validate(updateExpenseSchema),
  asyncHandler(expensesController.updateExpense)
);

router.delete(
  '/:id',
  rbac(...expenseRoles),
  asyncHandler(expensesController.deleteExpense)
);

export default router;
