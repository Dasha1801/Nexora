import type { ErrorRequestHandler } from 'express';

import { AppError } from './app-error.js';

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      status: 'error',
      message: error.message,
      ...(error.details ? { errors: error.details } : {}),
    });

    return;
  }

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
};
