import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { RefreshToken } from '../../modules/auth/refresh-token.entity.js';
import type { RefreshTokensRepository } from '../../modules/auth/refresh-tokens.repository.js';
import type { User } from '../../modules/users/user.entity.js';
import type { UsersRepository } from '../../modules/users/users.repository.js';

const comparePasswordMock =
  jest.fn<(password: string, hash: string) => Promise<boolean>>();

jest.unstable_mockModule('../../common/utils/password.js', () => ({
  comparePassword: comparePasswordMock,
}));

const { AuthService } = await import('../../modules/auth/auth.service.js');

const { generateTokenPair, verifyRefreshToken } =
  await import('../../modules/auth/auth.utils.js');

describe('AuthService', () => {
  let authService: InstanceType<typeof AuthService>;

  const usersRepositoryMock = {
    findByLoginWithPassword: jest.fn<(login: string) => Promise<User | null>>(),
    findById: jest.fn<(id: string) => Promise<User | null>>(),
  };

  const refreshTokensRepositoryMock = {
    findById: jest.fn<(id: string) => Promise<RefreshToken | null>>(),
    create:
      jest.fn<
        (
          id: string,
          tokenHash: string,
          userId: string,
          expiresAt: Date,
        ) => Promise<RefreshToken>
      >(),
    revoke: jest.fn<(id: string) => Promise<void>>(),
    rotate: jest.fn<
      (
        oldTokenId: string,
        newToken: {
          id: string;
          tokenHash: string;
          userId: string;
          expiresAt: Date;
        },
      ) => Promise<boolean>
    >(),
  };

  const mockUser = {
    id: 'user-id',
    firstName: 'Test',
    lastName: 'User',
    login: 'testuser',
    password: 'hashed-password',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
  } as User;

  beforeEach(() => {
    jest.clearAllMocks();

    comparePasswordMock.mockResolvedValue(true);

    usersRepositoryMock.findByLoginWithPassword.mockResolvedValue(mockUser);
    usersRepositoryMock.findById.mockResolvedValue(mockUser);

    refreshTokensRepositoryMock.findById.mockResolvedValue(null);
    refreshTokensRepositoryMock.create.mockResolvedValue({} as RefreshToken);
    refreshTokensRepositoryMock.revoke.mockResolvedValue(undefined);
    refreshTokensRepositoryMock.rotate.mockResolvedValue(true);

    authService = new AuthService(
      usersRepositoryMock as unknown as UsersRepository,
      refreshTokensRepositoryMock as unknown as RefreshTokensRepository,
    );
  });

  const createValidRefreshToken = () => {
    const tokens = generateTokenPair(mockUser.id);
    const payload = verifyRefreshToken(tokens.refreshToken);

    const storedToken = {
      id: payload.jti,
      tokenHash: tokens.tokenHash,
      user: mockUser,
      revokedAt: null,
      expiresAt: tokens.expiresAt,
    } as RefreshToken;

    refreshTokensRepositoryMock.findById.mockResolvedValue(storedToken);

    return tokens.refreshToken;
  };

  describe('validateCredentials', () => {
    it('should return user without password when credentials are valid', async () => {
      const result = await authService.validateCredentials(
        'testuser',
        'Test1234!',
      );

      expect(result).toEqual({
        id: mockUser.id,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        login: mockUser.login,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });

      expect(result).not.toHaveProperty('password');

      expect(usersRepositoryMock.findByLoginWithPassword).toHaveBeenCalledWith(
        'testuser',
      );

      expect(comparePasswordMock).toHaveBeenCalledWith(
        'Test1234!',
        mockUser.password,
      );
    });

    it('should return null when user does not exist', async () => {
      usersRepositoryMock.findByLoginWithPassword.mockResolvedValue(null);

      const result = await authService.validateCredentials(
        'unknown',
        'password',
      );

      expect(result).toBeNull();
      expect(comparePasswordMock).not.toHaveBeenCalled();
    });

    it('should return null when password is incorrect', async () => {
      comparePasswordMock.mockResolvedValue(false);

      const result = await authService.validateCredentials(
        'testuser',
        'wrong-password',
      );

      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should login user and issue tokens', async () => {
      const result = await authService.login('testuser', 'Test1234!');

      expect(result.user).toEqual({
        id: mockUser.id,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        login: mockUser.login,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });

      expect(result.user).not.toHaveProperty('password');
      expect(typeof result.accessToken).toBe('string');
      expect(typeof result.refreshToken).toBe('string');

      const payload = verifyRefreshToken(result.refreshToken);

      expect(refreshTokensRepositoryMock.create).toHaveBeenCalledWith(
        payload.jti,
        expect.any(String),
        mockUser.id,
        expect.any(Date),
      );
    });

    it('should throw an error when login is invalid', async () => {
      usersRepositoryMock.findByLoginWithPassword.mockResolvedValue(null);

      await expect(authService.login('unknown', 'password')).rejects.toThrow(
        'Invalid login or password',
      );

      expect(refreshTokensRepositoryMock.create).not.toHaveBeenCalled();
    });

    it('should throw an error when password is incorrect', async () => {
      comparePasswordMock.mockResolvedValue(false);

      await expect(
        authService.login('testuser', 'wrong-password'),
      ).rejects.toThrow('Invalid login or password');

      expect(refreshTokensRepositoryMock.create).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should revoke a valid refresh token', async () => {
      const refreshToken = createValidRefreshToken();

      await authService.logout(refreshToken);

      const payload = verifyRefreshToken(refreshToken);

      expect(refreshTokensRepositoryMock.findById).toHaveBeenCalledWith(
        payload.jti,
      );

      expect(refreshTokensRepositoryMock.revoke).toHaveBeenCalledWith(
        payload.jti,
      );
    });

    it('should reject an invalid refresh token', async () => {
      await expect(authService.logout('invalid-token')).rejects.toThrow(
        'Invalid or expired refresh token',
      );

      expect(refreshTokensRepositoryMock.revoke).not.toHaveBeenCalled();
    });

    it('should reject a token that does not exist in database', async () => {
      const refreshToken = generateTokenPair(mockUser.id).refreshToken;

      refreshTokensRepositoryMock.findById.mockResolvedValue(null);

      await expect(authService.logout(refreshToken)).rejects.toThrow(
        'Invalid refresh token',
      );

      expect(refreshTokensRepositoryMock.revoke).not.toHaveBeenCalled();
    });

    it('should reject a token with an incorrect hash', async () => {
      const refreshToken = createValidRefreshToken();

      const storedToken = await refreshTokensRepositoryMock.findById(
        verifyRefreshToken(refreshToken).jti,
      );

      refreshTokensRepositoryMock.findById.mockResolvedValue({
        ...storedToken!,
        tokenHash: 'incorrect-hash',
      } as RefreshToken);

      await expect(authService.logout(refreshToken)).rejects.toThrow(
        'Refresh token is no longer valid',
      );

      expect(refreshTokensRepositoryMock.revoke).not.toHaveBeenCalled();
    });

    it('should reject a token belonging to another user', async () => {
      const refreshToken = createValidRefreshToken();

      const storedToken = await refreshTokensRepositoryMock.findById(
        verifyRefreshToken(refreshToken).jti,
      );

      refreshTokensRepositoryMock.findById.mockResolvedValue({
        ...storedToken!,
        user: { id: 'another-user-id' },
      } as RefreshToken);

      await expect(authService.logout(refreshToken)).rejects.toThrow(
        'Refresh token is no longer valid',
      );
    });

    it('should reject a revoked token', async () => {
      const refreshToken = createValidRefreshToken();

      const storedToken = await refreshTokensRepositoryMock.findById(
        verifyRefreshToken(refreshToken).jti,
      );

      refreshTokensRepositoryMock.findById.mockResolvedValue({
        ...storedToken!,
        revokedAt: new Date(),
      } as RefreshToken);

      await expect(authService.logout(refreshToken)).rejects.toThrow(
        'Refresh token is no longer valid',
      );
    });

    it('should reject an expired stored token', async () => {
      const refreshToken = createValidRefreshToken();

      const storedToken = await refreshTokensRepositoryMock.findById(
        verifyRefreshToken(refreshToken).jti,
      );

      refreshTokensRepositoryMock.findById.mockResolvedValue({
        ...storedToken!,
        expiresAt: new Date(Date.now() - 1000),
      } as RefreshToken);

      await expect(authService.logout(refreshToken)).rejects.toThrow(
        'Refresh token is no longer valid',
      );
    });
  });

  describe('refresh', () => {
    it('should rotate a valid refresh token', async () => {
      const refreshToken = createValidRefreshToken();

      const result = await authService.refresh(refreshToken);

      expect(typeof result.accessToken).toBe('string');
      expect(typeof result.refreshToken).toBe('string');

      const oldPayload = verifyRefreshToken(refreshToken);
      const newPayload = verifyRefreshToken(result.refreshToken);

      expect(newPayload.sub).toBe(mockUser.id);
      expect(newPayload.jti).not.toBe(oldPayload.jti);

      expect(refreshTokensRepositoryMock.rotate).toHaveBeenCalledWith(
        oldPayload.jti,
        {
          id: newPayload.jti,
          tokenHash: expect.any(String),
          userId: mockUser.id,
          expiresAt: expect.any(Date),
        },
      );
    });

    it('should reject an invalid refresh token', async () => {
      await expect(authService.refresh('invalid-token')).rejects.toThrow(
        'Invalid or expired refresh token',
      );

      expect(refreshTokensRepositoryMock.rotate).not.toHaveBeenCalled();
    });

    it('should reject a token that does not exist in database', async () => {
      const refreshToken = generateTokenPair(mockUser.id).refreshToken;

      refreshTokensRepositoryMock.findById.mockResolvedValue(null);

      await expect(authService.refresh(refreshToken)).rejects.toThrow(
        'Invalid refresh token',
      );

      expect(refreshTokensRepositoryMock.rotate).not.toHaveBeenCalled();
    });

    it('should reject a token when rotation fails', async () => {
      const refreshToken = createValidRefreshToken();

      refreshTokensRepositoryMock.rotate.mockResolvedValue(false);

      await expect(authService.refresh(refreshToken)).rejects.toThrow(
        'Refresh token is no longer valid',
      );
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user without password', async () => {
      const result = await authService.getCurrentUser(mockUser.id);

      expect(result).toEqual({
        id: mockUser.id,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        login: mockUser.login,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });

      expect(result).not.toHaveProperty('password');

      expect(usersRepositoryMock.findById).toHaveBeenCalledWith(mockUser.id);
    });

    it('should throw an error when user does not exist', async () => {
      usersRepositoryMock.findById.mockResolvedValue(null);

      await expect(
        authService.getCurrentUser('unknown-user-id'),
      ).rejects.toThrow('User not found');
    });
  });
});
