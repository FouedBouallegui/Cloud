import app from './src/app.js';
import { initializeDatabase } from './src/config/db.js';
import { env } from './src/config/env.js';
import { logger } from './src/config/logger.js';
import { scheduleRiskAlerts } from './src/jobs/earlyWarningJob.js';

try {
  await initializeDatabase();
  app.listen(env.port, () => {
    logger.info(`Server listening on port ${env.port}`);
    scheduleRiskAlerts();
  });
} catch (error) {
  logger.error('Failed to start server', error);
  process.exitCode = 1;
}
