import { sendSuccess } from '../../utils/response.js';
import * as dashboardService from './dashboard.service.js';

const getKpis = async (req, res) => {
  const kpis = await dashboardService.getDashboardKpis(req.query);
  sendSuccess(res, kpis);
};

export { getKpis };
