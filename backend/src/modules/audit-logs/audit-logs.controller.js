import { parsePagination } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/response.js';
import * as auditLogsService from './audit-logs.service.js';

const getAuditLogs = async (req, res) => {
  const pagination = parsePagination(req.query);
  const result = await auditLogsService.getAuditLogs(req.query, pagination);
  sendSuccess(res, result);
};

export { getAuditLogs };
