import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

import { AppError } from '../errors/app-error.js';

export const validate = (schema: z.ZodType) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(new AppError(400, 'Validation failed', result.error.issues));

      return;
    }

    req.body = result.data;
    next();
  };
};
