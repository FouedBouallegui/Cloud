import { successResponse } from '../utils/ApiResponse.js';

export function getHealth(req, res) {
  res.json(successResponse({
    message: 'Service is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString()
    }
  }));
}
