import type { RequestHandler } from 'express';

import { AppError } from '../../common/errors/app-error.js';
import { ACCESS_COOKIE_NAME } from './auth.cookies.js';
import { verifyAccessToken } from './auth.utils.js';

export const authenticate: RequestHandler = (req, res, next) => {
  const token = req.cookies?.[ACCESS_COOKIE_NAME];

  if (!token) {
    next(new AppError(401, 'Access token is required'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);

    if (typeof payload.sub !== 'string' || !payload.sub) {
      next(new AppError(401, 'Invalid access token'));
      return;
    }

    res.locals.userId = payload.sub;
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired access token'));
  }
};
