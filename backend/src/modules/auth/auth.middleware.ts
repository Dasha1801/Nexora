import type { RequestHandler } from 'express';

import { AppError } from '../../common/errors/app-error.js';
import { verifyAccessToken } from './auth.utils.js';

export const authenticate: RequestHandler = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    next(new AppError(401, 'Access token is required'));
    return;
  }

  const [scheme, token, ...extra] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token || extra.length > 0) {
    next(new AppError(401, 'Invalid authorization header'));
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
