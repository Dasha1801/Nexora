import type { Request, Response } from 'express';

import { AppError } from '../../common/errors/app-error.js';
import { env } from '../../config/env.js';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  accessCookieOptions,
  refreshCookieOptions,
} from './auth.cookies.js';
import { AuthService } from './auth.service.js';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setAuthCookies(
    res: Response,
    tokens: { accessToken: string; refreshToken: string },
  ) {
    res.cookie(ACCESS_COOKIE_NAME, tokens.accessToken, {
      ...accessCookieOptions,
      maxAge: env.JWT_ACCESS_EXPIRES_IN * 1000,
    });

    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, {
      ...refreshCookieOptions,
      maxAge: env.JWT_REFRESH_EXPIRES_IN * 1000,
    });
  }

  private clearAuthCookies(res: Response) {
    res.clearCookie(ACCESS_COOKIE_NAME, accessCookieOptions);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
  }

  login = async (req: Request, res: Response): Promise<void> => {
    const { login, password } = req.body;

    const result = await this.authService.login(login, password);

    this.setAuthCookies(res, result);

    res.status(200).json({
      status: 'success',
      data: {
        user: result.user,
      },
    });
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!refreshToken) {
      this.clearAuthCookies(res);
      throw new AppError(401, 'Refresh token is required');
    }

    try {
      const tokens = await this.authService.refresh(refreshToken);

      this.setAuthCookies(res, tokens);

      res.status(200).json({
        status: 'success',
      });
    } catch (error) {
      this.clearAuthCookies(res);
      throw error;
    }
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    try {
      if (refreshToken) {
        await this.authService.logout(refreshToken);
      }
    } finally {
      this.clearAuthCookies(res);
    }

    res.status(204).send();
  };

  me = async (_req: Request, res: Response): Promise<void> => {
    const userId = res.locals.userId as string;

    const user = await this.authService.getCurrentUser(userId);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  };
}
