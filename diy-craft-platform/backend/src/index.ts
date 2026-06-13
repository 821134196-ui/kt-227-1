import 'reflect-metadata';
import app from './app';
import { config } from './config';
import { initializeDatabase, AppDataSource } from './config/database';
import { startSchedules } from './modules/common/schedules/stock-sync.schedule';

const startServer = async () => {
  try {
    const dataSource = await initializeDatabase();

    if (config.env !== 'test') {
      startSchedules(dataSource);
      console.log('Scheduled tasks started');
    }

    app.listen(config.port, () => {
      console.log(`Server is running on http://localhost:${config.port}`);
      console.log(`API docs available at http://localhost:${config.port}/api/docs`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
