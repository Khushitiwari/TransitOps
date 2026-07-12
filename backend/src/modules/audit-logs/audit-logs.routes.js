import { Router } from 'express';
import { USER_ROLES } from '../../utils/constants.js';
import { auditLogQuerySchema } from './audit-logs.validation.js';
import asyncHandler from '../../utils/asyncHandler.js';
import validate from '../../middlewares/validate.js';
import authMiddleware from '../../middlewares/auth.js';
import rbac from '../../middlewares/rbac.js';
import * as auditLogsController from './audit-logs.controller.js';

const router = Router();

router.use(authMiddleware);
router.use(rbac(USER_ROLES.FLEET_MANAGER, USER_ROLES.SAFETY_OFFICER));

router.get('/', validate(auditLogQuerySchema, 'query'), asyncHandler(auditLogsController.getAuditLogs));

export default router;
