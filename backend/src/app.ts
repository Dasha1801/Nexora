import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { AppError } from './common/errors/app-error.js';
import { errorMiddleware } from './common/errors/error.middleware.js';
import { env } from './config/env.js';
import { openApiDocument } from './config/openapi.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';

const app = express();

app.use(cookieParser());

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(pinoHttp());
app.use(express.json());

app.use('/api/users', usersRoutes);
app.use('/api/auth', authRoutes);

app.get('/api/openapi.json', (_req, res) => {
  res.json(openApiDocument);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.use((_req, _res, next) => {
  next(new AppError(404, 'Route not found'));
});

app.use(errorMiddleware);

export default app;
