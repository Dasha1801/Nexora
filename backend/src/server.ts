import 'reflect-metadata';

import pino from 'pino';

import app from './app.js';
import { AppDataSource } from './config/database.js';
import { env } from './config/env.js';

const logger = pino();

const bootstrap = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();

    logger.info('Database connection established');

    const server = app.listen(env.PORT, () => {
      logger.info(`Server is running on port ${env.PORT}`);
    });

    server.on('error', (error: NodeJS.ErrnoException) => {
      logger.error({ err: error }, 'HTTP server failed');
      process.exit(1);
    });
  } catch (error) {
    logger.error({ err: error }, 'Application startup failed');
    process.exit(1);
  }
};

void bootstrap();
