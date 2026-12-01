import { describe, expect, it, jest } from '@jest/globals';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

import { AppError } from '../../../common/errors/app-error.js';
import { validate } from '../../../common/middleware/validate.middleware.js';

describe('validate middleware', () => {
  const schema = z.object({
    name: z.string().trim().min(1),
    age: z.number().int().positive(),
  });

  const createMocks = (body: unknown) => {
    const req = { body } as Request;
    const res = {} as Response;
    const next = jest.fn((_error?: unknown): void => {});

    return { req, res, next };
  };

  it('should pass valid data to the next middleware', () => {
    const { req, res, next } = createMocks({
      name: '  John  ',
      age: 25,
    });

    validate(schema)(req, res, next as unknown as NextFunction);

    expect(req.body).toEqual({
      name: 'John',
      age: 25,
    });

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it('should pass AppError when validation fails', () => {
    const { req, res, next } = createMocks({
      name: '',
      age: -1,
    });

    validate(schema)(req, res, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledTimes(1);

    const error = next.mock.calls[0][0];

    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({
      statusCode: 400,
      message: 'Validation failed',
    });

    expect(req.body).toEqual({
      name: '',
      age: -1,
    });
  });

  it('should return validation issues in AppError', () => {
    const { req, res, next } = createMocks({
      name: '',
      age: -1,
    });

    validate(schema)(req, res, next as unknown as NextFunction);

    const error = next.mock.calls[0][0] as AppError;

    expect(error.details).toHaveLength(2);
  });
});
