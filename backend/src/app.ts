import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { AppError } from './common/errors/app-error.js';
import { errorMiddleware } from './common/errors/error.middleware.js';
import usersRoutes from './modules/users/users.routes.js';

const app = express();

// Security and common middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(pinoHttp());

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Server is running',
  });
});

app.use('/api/users', usersRoutes);

app.use((_req, _res, next) => {
  next(new AppError(404, 'Route not found'));
});

app.use(errorMiddleware);

export default app;
