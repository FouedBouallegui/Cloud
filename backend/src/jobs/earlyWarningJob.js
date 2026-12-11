import cron from 'node-cron';
import { getRiskAlerts } from '../services/analyticsService.js';
import { createRecord, listRecords } from '../utils/repository.js';
import { logger } from '../config/logger.js';

export async function generateRiskAlerts() {
  const schools = await listRecords('schools');
  const existingAlerts = await listRecords('alerts');
  for (const school of schools) {
    const risks = await getRiskAlerts(school.id);
    for (const risk of risks.filter((item) => item.severity !== 'low')) {
      const alreadyExists = existingAlerts.some(
        (alert) => alert.studentId === risk.studentId && alert.status === 'open'
      );
      if (!alreadyExists) {
        await createRecord('alerts', {
          schoolId: school.id,
          studentId: risk.studentId,
          title: `Early warning: ${risk.studentName}`,
          severity: risk.severity,
          score: risk.score,
          reasons: risk.reasons,
          status: 'open'
        });
      }
    }
  }
}

export function scheduleRiskAlerts() {
  return cron.schedule('0 6 * * *', () => {
    generateRiskAlerts().catch((error) => logger.error('Risk alert job failed', error));
  });
}
