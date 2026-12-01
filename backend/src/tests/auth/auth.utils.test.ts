import { describe, expect, it } from '@jest/globals';
import { createHash } from 'crypto';
import jwt from 'jsonwebtoken';

import { env } from '../../config/env.js';
import {
  generateAccessToken,
  generateRefreshToken,
  generateTokenPair,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../modules/auth/auth.utils.js';

describe('auth.utils', () => {
  describe('generateAccessToken', () => {
    it('should generate a valid access token', () => {
      const userId = 'user-id';

      const token = generateAccessToken(userId);
      const payload = verifyAccessToken(token);

      expect(typeof token).toBe('string');
      expect(payload.sub).toBe(userId);
    });

    it('should generate a token signed with access secret', () => {
      const token = generateAccessToken('user-id');

      expect(() => jwt.verify(token, env.JWT_ACCESS_SECRET)).not.toThrow();
      expect(() => jwt.verify(token, 'wrong-secret')).toThrow();
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a valid refresh token', () => {
      const userId = 'user-id';
      const tokenId = 'token-id';

      const token = generateRefreshToken(userId, tokenId);
      const payload = verifyRefreshToken(token);

      expect(typeof token).toBe('string');
      expect(payload.sub).toBe(userId);
      expect(payload.jti).toBe(tokenId);
    });

    it('should generate a token signed with refresh secret', () => {
      const token = generateRefreshToken('user-id', 'token-id');

      expect(() => jwt.verify(token, env.JWT_REFRESH_SECRET)).not.toThrow();
      expect(() => jwt.verify(token, 'wrong-secret')).toThrow();
    });
  });

  describe('verifyAccessToken', () => {
    it('should reject an invalid token', () => {
      expect(() => verifyAccessToken('invalid-token')).toThrow();
    });

    it('should reject a token signed with another secret', () => {
      const token = jwt.sign({ sub: 'user-id' }, 'wrong-secret');

      expect(() => verifyAccessToken(token)).toThrow();
    });

    it('should reject an expired token', () => {
      const token = jwt.sign({ sub: 'user-id' }, env.JWT_ACCESS_SECRET, {
        expiresIn: -1,
      });

      expect(() => verifyAccessToken(token)).toThrow();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should reject an invalid token', () => {
      expect(() => verifyRefreshToken('invalid-token')).toThrow();
    });

    it('should reject a token signed with another secret', () => {
      const token = jwt.sign(
        { sub: 'user-id', jti: 'token-id' },
        'wrong-secret',
      );

      expect(() => verifyRefreshToken(token)).toThrow();
    });

    it('should reject an expired token', () => {
      const token = jwt.sign(
        { sub: 'user-id', jti: 'token-id' },
        env.JWT_REFRESH_SECRET,
        { expiresIn: -1 },
      );

      expect(() => verifyRefreshToken(token)).toThrow();
    });
  });

  describe('generateTokenPair', () => {
    it('should generate access and refresh tokens', () => {
      const userId = 'user-id';

      const result = generateTokenPair(userId);

      expect(typeof result.accessToken).toBe('string');
      expect(typeof result.refreshToken).toBe('string');

      expect(verifyAccessToken(result.accessToken).sub).toBe(userId);
      expect(verifyRefreshToken(result.refreshToken).sub).toBe(userId);
    });

    it('should generate a unique token ID', () => {
      const firstPair = generateTokenPair('user-id');
      const secondPair = generateTokenPair('user-id');

      expect(firstPair.tokenId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );

      expect(firstPair.tokenId).not.toBe(secondPair.tokenId);
    });

    it('should include token ID in refresh token payload', () => {
      const result = generateTokenPair('user-id');
      const payload = verifyRefreshToken(result.refreshToken);

      expect(payload.jti).toBe(result.tokenId);
    });

    it('should generate SHA-256 hash of refresh token', () => {
      const result = generateTokenPair('user-id');

      const expectedHash = createHash('sha256')
        .update(result.refreshToken)
        .digest('hex');

      expect(result.tokenHash).toBe(expectedHash);
      expect(result.tokenHash).toHaveLength(64);
    });

    it('should calculate refresh token expiration date', () => {
      const beforeGeneration = Date.now();

      const result = generateTokenPair('user-id');

      const afterGeneration = Date.now();

      const expectedExpiration = env.JWT_REFRESH_EXPIRES_IN * 1000;

      expect(result.expiresAt.getTime()).toBeGreaterThanOrEqual(
        beforeGeneration + expectedExpiration,
      );

      expect(result.expiresAt.getTime()).toBeLessThanOrEqual(
        afterGeneration + expectedExpiration,
      );
    });
  });
});
