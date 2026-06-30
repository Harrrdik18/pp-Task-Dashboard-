import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import taskRoutes from './routes/tasks';
import { errorHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/auth', authRoutes);
  app.use('/tasks', taskRoutes);

  app.use(errorHandler);

  return app;
}
