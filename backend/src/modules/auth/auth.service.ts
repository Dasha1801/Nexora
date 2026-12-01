import { createHash } from 'node:crypto';

import { AppError } from '../../common/errors/app-error.js';
import { comparePassword } from '../../common/utils/password.js';
import { User } from '../users/user.entity.js';
import { UsersRepository } from '../users/users.repository.js';
import { generateTokenPair, verifyRefreshToken } from './auth.utils.js';
import { RefreshTokensRepository } from './refresh-tokens.repository.js';

export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly refreshTokensRepository: RefreshTokensRepository,
  ) {}

  async validateCredentials(
    login: string,
    password: string,
  ): Promise<Omit<User, 'password'> | null> {
    const user = await this.usersRepository.findByLoginWithPassword(login);

    if (!user) {
      return null;
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    const { password: passwordHash, ...userWithoutPassword } = user;
    void passwordHash;

    return userWithoutPassword;
  }

  private async validateRefreshToken(token: string) {
    let payload;

    try {
      payload = verifyRefreshToken(token);
    } catch {
      throw new AppError(401, 'Invalid or expired refresh token');
    }

    const storedToken = await this.refreshTokensRepository.findById(
      payload.jti,
    );

    if (!storedToken) {
      throw new AppError(401, 'Invalid refresh token');
    }

    const tokenHash = createHash('sha256').update(token).digest('hex');

    if (
      storedToken.tokenHash !== tokenHash ||
      storedToken.user.id !== payload.sub ||
      storedToken.revokedAt !== null ||
      storedToken.expiresAt <= new Date()
    ) {
      throw new AppError(401, 'Refresh token is no longer valid');
    }

    return storedToken;
  }

  private async issueTokens(user: Pick<User, 'id'>) {
    const tokens = generateTokenPair(user.id);

    await this.refreshTokensRepository.create(
      tokens.tokenId,
      tokens.tokenHash,
      user.id,
      tokens.expiresAt,
    );

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(login: string, password: string) {
    const user = await this.validateCredentials(login, password);

    if (!user) {
      throw new AppError(401, 'Invalid login or password');
    }

    const tokens = await this.issueTokens(user);

    return {
      ...tokens,
      user,
    };
  }

  async logout(token: string): Promise<void> {
    const storedToken = await this.validateRefreshToken(token);

    await this.refreshTokensRepository.revoke(storedToken.id);
  }

  async refresh(token: string) {
    const storedToken = await this.validateRefreshToken(token);

    const tokens = generateTokenPair(storedToken.user.id);

    const isRotated = await this.refreshTokensRepository.rotate(
      storedToken.id,
      {
        id: tokens.tokenId,
        tokenHash: tokens.tokenHash,
        userId: storedToken.user.id,
        expiresAt: tokens.expiresAt,
      },
    );

    if (!isRotated) {
      throw new AppError(401, 'Refresh token is no longer valid');
    }

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }
  async getCurrentUser(userId: string) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      login: user.login,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
