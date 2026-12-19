import app from './src/app.js';
import { initializeDatabase } from './src/config/db.js';
import { env } from './src/config/env.js';
import { logger } from './src/config/logger.js';
import { scheduleRiskAlerts } from './src/jobs/earlyWarningJob.js';
import { restoreDemoEnvironment } from './src/seeders/index.js';

try {
  await initializeDatabase();
  if (env.restoreDemoAccounts) {
    const result = await restoreDemoEnvironment();
    logger.info('Demo data recovery completed', result);
  }
  app.listen(env.port, () => {
    logger.info(`Server listening on port ${env.port}`);
    scheduleRiskAlerts();
  });
} catch (error) {
  logger.error('Failed to start server', error);
  process.exitCode = 1;
}
