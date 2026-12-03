import type { CookieOptions } from 'express';
import { env } from '../../config/env.js';

const isProduction = env.NODE_ENV === 'production';

export const ACCESS_COOKIE_NAME = 'accessToken';
export const REFRESH_COOKIE_NAME = 'refreshToken';

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
};

export const accessCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: '/',
};

export const refreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: '/api/auth',
};
