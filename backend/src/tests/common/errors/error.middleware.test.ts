import { describe, expect, it, jest } from '@jest/globals';
import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  Response,
} from 'express';

import { AppError } from '../../../common/errors/app-error.js';
import { errorMiddleware } from '../../../common/errors/error.middleware.js';

describe('errorMiddleware', () => {
  const createMocks = (headersSent = false) => {
    const req = {} as Request;

    const res = {
      headersSent,
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    } as unknown as Response;

    const next = jest.fn((_error?: unknown): void => {});

    return { req, res, next };
  };

  const callMiddleware = (
    error: unknown,
    req: Request,
    res: Response,
    next: ReturnType<typeof jest.fn>,
  ) => {
    (errorMiddleware as ErrorRequestHandler)(
      error,
      req,
      res,
      next as unknown as NextFunction,
    );
  };

  it('should pass error to next when headers have already been sent', () => {
    const error = new Error('Something went wrong');
    const { req, res, next } = createMocks(true);

    callMiddleware(error, req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('should handle AppError with details', () => {
    const details = [
      {
        path: ['login'],
        message: 'Login is required',
      },
    ];

    const error = new AppError(400, 'Validation failed', details);
    const { req, res, next } = createMocks();

    callMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'Validation failed',
      errors: details,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should handle AppError without details', () => {
    const error = new AppError(404, 'User not found');
    const { req, res, next } = createMocks();

    callMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'User not found',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 500 for an unexpected error', () => {
    const error = new Error('Database connection failed');
    const { req, res, next } = createMocks();

    callMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      message: 'Internal server error',
    });
    expect(next).not.toHaveBeenCalled();
  });
});
