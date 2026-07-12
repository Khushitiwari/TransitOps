import { sendSuccess } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import * as dashboardService from './dashboard.service.js';

const getKpis = async (req, res) => {
  const kpis = await dashboardService.getDashboardKpis(req.query);
  sendSuccess(res, kpis);
};

const getLeaderboard = async (_req, res) => {
  const leaderboard = await dashboardService.getDriverLeaderboard();
  sendSuccess(res, leaderboard);
};

const getComplianceStats = async (_req, res) => {
  const stats = await dashboardService.getComplianceStats();
  sendSuccess(res, stats);
};

const getAnalytics = async (req, res) => {
  const analytics = await dashboardService.getDashboardAnalytics(req.query);
  sendSuccess(res, analytics);
};

export { getKpis, getLeaderboard, getComplianceStats, getAnalytics };
