import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { Request, Response } from 'express';

import type { AuthService } from '../../modules/auth/auth.service.js';
import { AuthController } from '../../modules/auth/auth.controller.js';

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
      locals: {},
    };

    res.status.mockReturnValue(res);
    res.json.mockReturnValue(res);
    res.send.mockReturnValue(res);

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
    it('should login user and return tokens with user data', async () => {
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

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: mockLoginResult,
      });
    });
  });

  describe('refresh', () => {
    it('should refresh tokens and return them', async () => {
      const req = {
        body: {
          refreshToken: 'refresh-token',
        },
      } as Request;

      const res = createMockResponse();

      await authController.refresh(req, res);

      expect(authServiceMock.refresh).toHaveBeenCalledWith('refresh-token');

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: mockTokens,
      });
    });
  });

  describe('logout', () => {
    it('should logout user and return 204 status', async () => {
      const req = {
        body: {
          refreshToken: 'refresh-token',
        },
      } as Request;

      const res = createMockResponse();

      await authController.logout(req, res);

      expect(authServiceMock.logout).toHaveBeenCalledWith('refresh-token');

      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalledTimes(1);
      expect(res.json).not.toHaveBeenCalled();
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
