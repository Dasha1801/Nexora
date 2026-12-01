import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import type { Request, Response } from 'express';

const verifyAccessTokenMock = jest.fn<(token: string) => { sub: string }>();

jest.unstable_mockModule('../../modules/auth/auth.utils.js', () => ({
  verifyAccessToken: verifyAccessTokenMock,
}));

const { authenticate } = await import('../../modules/auth/auth.middleware.js');
const { AppError } = await import('../../common/errors/app-error.js');

const createMocks = (authorization?: string) => {
  const req = {
    headers: authorization === undefined ? {} : { authorization },
  } as Request;

  const res = {
    locals: {},
  } as Response;

  const next = jest.fn((_error?: unknown): void => {});

  return { req, res, next };
};

describe('authenticate middleware', () => {
  beforeEach(() => {
    verifyAccessTokenMock.mockReset();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return an error when authorization header is missing', () => {
    const { req, res, next } = createMocks();

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Access token is required',
      }),
    );
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(verifyAccessTokenMock).not.toHaveBeenCalled();
  });

  it.each([
    ['Basic token', 'Basic token'],
    ['Bearer without token', 'Bearer'],
    ['Bearer with extra parts', 'Bearer token extra'],
    ['Bearer with empty token', 'Bearer  '],
    ['lowercase bearer scheme', 'bearer token'],
  ])(
    'should reject invalid authorization header: %s',
    (_description, authorization) => {
      const { req, res, next } = createMocks(authorization);

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Invalid authorization header',
        }),
      );
      expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
      expect(verifyAccessTokenMock).not.toHaveBeenCalled();
    },
  );

  it('should authenticate a user with a valid access token', () => {
    verifyAccessTokenMock.mockReturnValue({ sub: 'user-id' });

    const { req, res, next } = createMocks('Bearer valid-token');

    authenticate(req, res, next);

    expect(verifyAccessTokenMock).toHaveBeenCalledWith('valid-token');
    expect(res.locals.userId).toBe('user-id');
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it('should reject an access token with an empty subject', () => {
    verifyAccessTokenMock.mockReturnValue({ sub: '' });

    const { req, res, next } = createMocks('Bearer valid-token');

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Invalid access token',
      }),
    );
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(res.locals.userId).toBeUndefined();
  });

  it('should reject an access token with a non-string subject', () => {
    verifyAccessTokenMock.mockReturnValue({
      sub: 123,
    } as unknown as { sub: string });

    const { req, res, next } = createMocks('Bearer valid-token');

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Invalid access token',
      }),
    );
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(res.locals.userId).toBeUndefined();
  });

  it('should reject an invalid or expired access token', () => {
    verifyAccessTokenMock.mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const { req, res, next } = createMocks('Bearer invalid-token');

    authenticate(req, res, next);

    expect(verifyAccessTokenMock).toHaveBeenCalledWith('invalid-token');
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Invalid or expired access token',
      }),
    );
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(res.locals.userId).toBeUndefined();
  });
});
