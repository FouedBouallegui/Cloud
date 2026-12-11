import { successResponse } from '../utils/ApiResponse.js';
import { getOverview, getRiskAlerts, getRoleDashboard } from '../services/analyticsService.js';

export async function overviewController(req, res) {
  res.json(successResponse({ data: await getOverview(req.schoolId) }));
}

export async function risksController(req, res) {
  res.json(successResponse({ data: await getRiskAlerts(req.schoolId) }));
}

export async function roleDashboardController(req, res) {
  res.json(successResponse({ data: await getRoleDashboard(req.user) }));
}
