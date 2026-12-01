import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { AppError } from './common/errors/app-error.js';
import { errorMiddleware } from './common/errors/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';

const app = express();

// Security and common middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(pinoHttp());

app.use('/api/users', usersRoutes);
app.use('/api/auth', authRoutes);

app.use((_req, _res, next) => {
  next(new AppError(404, 'Route not found'));
});

app.use(errorMiddleware);

export default app;
