import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import cookieParser from 'cookie-parser';
import type { Request, Response } from 'express';
import express from 'express';
import request from 'supertest';

import { ACCESS_COOKIE_NAME } from '../../modules/auth/auth.cookies.js';

const verifyAccessTokenMock = jest.fn<(token: string) => { sub: string }>();

const loginMock = jest.fn<(req: Request, res: Response) => void>();

const refreshMock = jest.fn<(req: Request, res: Response) => void>();

const logoutMock = jest.fn<(req: Request, res: Response) => void>();

const meMock = jest.fn<(req: Request, res: Response) => void>();

jest.unstable_mockModule('../../config/database.js', () => ({
  AppDataSource: {},
}));

jest.unstable_mockModule('../../modules/auth/auth.utils.js', () => ({
  verifyAccessToken: verifyAccessTokenMock,
  verifyRefreshToken: jest.fn(),
  generateTokenPair: jest.fn(),
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
}));

jest.unstable_mockModule('../../modules/auth/auth.controller.js', () => ({
  AuthController: jest.fn().mockImplementation(() => ({
    login: loginMock,
    refresh: refreshMock,
    logout: logoutMock,
    me: meMock,
  })),
}));

const { default: authRoutes } =
  await import('../../modules/auth/auth.routes.js');

const createApp = () => {
  const app = express();
  app.use(cookieParser());
  app.use(express.json());
  app.use('/api/auth', authRoutes);

  return app;
};

describe('auth routes', () => {
  beforeEach(() => {
    verifyAccessTokenMock.mockReset();

    loginMock.mockReset().mockImplementation((_req, res) => {
      res.status(200).json({ status: 'success' });
    });

    refreshMock.mockReset().mockImplementation((_req, res) => {
      res.status(200).json({ status: 'success' });
    });

    logoutMock.mockReset().mockImplementation((_req, res) => {
      res.status(204).send();
    });

    meMock.mockReset().mockImplementation((_req, res) => {
      res.status(200).json({
        status: 'success',
        data: { id: res.locals.userId },
      });
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /login', () => {
    it('should call login controller with valid data', async () => {
      const response = await request(createApp()).post('/api/auth/login').send({
        login: 'testuser',
        password: 'Password123!',
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: 'success' });
      expect(loginMock).toHaveBeenCalledTimes(1);
    });

    it('should reject invalid login data', async () => {
      const response = await request(createApp()).post('/api/auth/login').send({
        login: 'ab',
        password: '',
      });

      expect(response.status).toBe(400);
      expect(loginMock).not.toHaveBeenCalled();
    });
  });

  describe('POST /refresh', () => {
    it('should call refresh controller without refresh token in body', async () => {
      const response = await request(createApp()).post('/api/auth/refresh');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: 'success' });
      expect(refreshMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('POST /logout', () => {
    it('should call logout controller without refresh token in body', async () => {
      const response = await request(createApp()).post('/api/auth/logout');

      expect(response.status).toBe(204);
      expect(logoutMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('GET /me', () => {
    it('should call me controller with a valid access cookie', async () => {
      verifyAccessTokenMock.mockReturnValue({ sub: 'user-id' });

      const response = await request(createApp())
        .get('/api/auth/me')
        .set('Cookie', `${ACCESS_COOKIE_NAME}=valid-access-token`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: 'success',
        data: { id: 'user-id' },
      });
      expect(verifyAccessTokenMock).toHaveBeenCalledWith('valid-access-token');
      expect(meMock).toHaveBeenCalledTimes(1);
    });

    it('should reject a request without access cookie', async () => {
      const response = await request(createApp()).get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(meMock).not.toHaveBeenCalled();
    });

    it('should reject an invalid access cookie', async () => {
      verifyAccessTokenMock.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const response = await request(createApp())
        .get('/api/auth/me')
        .set('Cookie', `${ACCESS_COOKIE_NAME}=invalid-token`);

      expect(response.status).toBe(401);
      expect(meMock).not.toHaveBeenCalled();
    });
  });
});
