import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { Request, Response } from 'express';

import { env } from '../../config/env.js';
import { AuthController } from '../../modules/auth/auth.controller.js';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  accessCookieOptions,
  refreshCookieOptions,
} from '../../modules/auth/auth.cookies.js';
import type { AuthService } from '../../modules/auth/auth.service.js';

describe('AuthController', () => {
  let authController: AuthController;

  const mockLoginResult = {
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: {
      id: 'user-id',
      firstName: 'Test',
      lastName: 'User',
      login: 'testuser',
    },
  };

  const mockTokens = {
    accessToken: 'new-access-token',
    refreshToken: 'new-refresh-token',
  };

  const mockUser = {
    id: 'user-id',
    firstName: 'Test',
    lastName: 'User',
    login: 'testuser',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
  };

  const authServiceMock = {
    login:
      jest.fn<
        (login: string, password: string) => Promise<typeof mockLoginResult>
      >(),

    refresh: jest.fn<(refreshToken: string) => Promise<typeof mockTokens>>(),

    logout: jest.fn<(refreshToken: string) => Promise<void>>(),

    getCurrentUser: jest.fn<(userId: string) => Promise<typeof mockUser>>(),
  };

  const createMockResponse = () => {
    const res = {
      status: jest.fn(),
      json: jest.fn(),
      send: jest.fn(),
      cookie: jest.fn(),
      clearCookie: jest.fn(),
      locals: {},
    };

    res.status.mockReturnValue(res);
    res.json.mockReturnValue(res);
    res.send.mockReturnValue(res);
    res.cookie.mockReturnValue(res);
    res.clearCookie.mockReturnValue(res);

    return res as unknown as Response;
  };

  beforeEach(() => {
    jest.clearAllMocks();

    authServiceMock.login.mockResolvedValue(mockLoginResult);
    authServiceMock.refresh.mockResolvedValue(mockTokens);
    authServiceMock.logout.mockResolvedValue(undefined);
    authServiceMock.getCurrentUser.mockResolvedValue(mockUser);

    authController = new AuthController(
      authServiceMock as unknown as AuthService,
    );
  });

  describe('login', () => {
    it('should login user, set auth cookies and return user data', async () => {
      const req = {
        body: {
          login: 'testuser',
          password: 'Test1234!',
        },
      } as Request;

      const res = createMockResponse();

      await authController.login(req, res);

      expect(authServiceMock.login).toHaveBeenCalledWith(
        'testuser',
        'Test1234!',
      );

      expect(res.cookie).toHaveBeenNthCalledWith(
        1,
        ACCESS_COOKIE_NAME,
        mockLoginResult.accessToken,
        {
          ...accessCookieOptions,
          maxAge: env.JWT_ACCESS_EXPIRES_IN * 1000,
        },
      );

      expect(res.cookie).toHaveBeenNthCalledWith(
        2,
        REFRESH_COOKIE_NAME,
        mockLoginResult.refreshToken,
        {
          ...refreshCookieOptions,
          maxAge: env.JWT_REFRESH_EXPIRES_IN * 1000,
        },
      );

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: {
          user: mockLoginResult.user,
        },
      });
    });
  });

  describe('refresh', () => {
    it('should refresh tokens using refresh cookie', async () => {
      const req = {
        cookies: {
          [REFRESH_COOKIE_NAME]: 'refresh-token',
        },
      } as unknown as Request;

      const res = createMockResponse();

      await authController.refresh(req, res);

      expect(authServiceMock.refresh).toHaveBeenCalledWith('refresh-token');

      expect(res.cookie).toHaveBeenCalledTimes(2);

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
      });
    });

    it('should clear cookies when refresh cookie is missing', async () => {
      const req = {
        cookies: {},
      } as Request;

      const res = createMockResponse();

      await expect(authController.refresh(req, res)).rejects.toThrow(
        'Refresh token is required',
      );

      expect(authServiceMock.refresh).not.toHaveBeenCalled();
      expect(res.clearCookie).toHaveBeenCalledTimes(2);
    });
  });

  describe('logout', () => {
    it('should logout user, clear cookies and return 204 status', async () => {
      const req = {
        cookies: {
          [REFRESH_COOKIE_NAME]: 'refresh-token',
        },
      } as unknown as Request;

      const res = createMockResponse();

      await authController.logout(req, res);

      expect(authServiceMock.logout).toHaveBeenCalledWith('refresh-token');

      expect(res.clearCookie).toHaveBeenNthCalledWith(
        1,
        ACCESS_COOKIE_NAME,
        accessCookieOptions,
      );

      expect(res.clearCookie).toHaveBeenNthCalledWith(
        2,
        REFRESH_COOKIE_NAME,
        refreshCookieOptions,
      );

      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalledTimes(1);
      expect(res.json).not.toHaveBeenCalled();
    });

    it('should clear cookies even when refresh cookie is missing', async () => {
      const req = {
        cookies: {},
      } as Request;

      const res = createMockResponse();

      await authController.logout(req, res);

      expect(authServiceMock.logout).not.toHaveBeenCalled();
      expect(res.clearCookie).toHaveBeenCalledTimes(2);
      expect(res.status).toHaveBeenCalledWith(204);
    });
  });

  describe('me', () => {
    it('should return current user data', async () => {
      const req = {} as Request;

      const res = createMockResponse();
      res.locals.userId = 'user-id';

      await authController.me(req, res);

      expect(authServiceMock.getCurrentUser).toHaveBeenCalledWith('user-id');

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: mockUser,
      });
    });
  });
});
