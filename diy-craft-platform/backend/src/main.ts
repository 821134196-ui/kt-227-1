import 'reflect-metadata';
import { Express } from 'express';
import app from './app';
import { config } from './config';
import { initializeDatabase } from './config/database';
import { startSchedules } from './modules/common/schedules/stock-sync.schedule';

export const bootstrap = async (startScheds = true): Promise<Express> => {
  const dataSource = await initializeDatabase();
  if (startScheds && config.env !== 'test') {
    startSchedules(dataSource);
  }
  return app;
};

export default bootstrap;
