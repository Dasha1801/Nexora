import jwt from 'jsonwebtoken';

import { createHash, randomUUID } from 'node:crypto';
import { env } from '../../config/env.js';

interface AccessTokenPayload {
  sub: string;
}

interface RefreshTokenPayload {
  sub: string;
  jti: string;
}

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ sub: userId }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
};

export const generateRefreshToken = (
  userId: string,
  tokenId: string,
): string => {
  return jwt.sign({ sub: userId, jti: tokenId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
};

export const generateTokenPair = (userId: string) => {
  const accessToken = generateAccessToken(userId);

  const tokenId = randomUUID();

  const refreshToken = generateRefreshToken(userId, tokenId);

  const tokenHash = createHash('sha256').update(refreshToken).digest('hex');

  const expiresAt = new Date(Date.now() + env.JWT_REFRESH_EXPIRES_IN * 1000);

  return {
    accessToken,
    refreshToken,
    tokenId,
    tokenHash,
    expiresAt,
  };
};
