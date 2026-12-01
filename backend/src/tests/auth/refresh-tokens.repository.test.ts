import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { DataSource, EntityManager } from 'typeorm';

import { RefreshToken } from '../../modules/auth/refresh-token.entity.js';
import { RefreshTokensRepository } from '../../modules/auth/refresh-tokens.repository.js';

describe('RefreshTokensRepository', () => {
  let repository: RefreshTokensRepository;

  let dataSource: {
    transaction: ReturnType<typeof jest.fn>;
    getRepository: ReturnType<typeof jest.fn>;
  };

  let manager: {
    getRepository: ReturnType<typeof jest.fn>;
  };

  let tokenRepository: {
    create: ReturnType<typeof jest.fn>;
    save: ReturnType<typeof jest.fn>;
    findOne: ReturnType<typeof jest.fn>;
    insert: ReturnType<typeof jest.fn>;
    createQueryBuilder: ReturnType<typeof jest.fn>;
  };

  let queryBuilder: {
    update: ReturnType<typeof jest.fn>;
    set: ReturnType<typeof jest.fn>;
    where: ReturnType<typeof jest.fn>;
    andWhere: ReturnType<typeof jest.fn>;
    execute: ReturnType<typeof jest.fn>;
  };

  const mockToken = {
    id: 'token-id',
    tokenHash: 'token-hash',
    expiresAt: new Date('2027-01-01T00:00:00.000Z'),
    user: { id: 'user-id' },
  };

  const newToken = {
    id: 'new-token-id',
    tokenHash: 'new-token-hash',
    userId: 'user-id',
    expiresAt: new Date('2027-01-08T00:00:00.000Z'),
  };

  beforeEach(() => {
    queryBuilder = {
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      execute: jest.fn(),
    };

    tokenRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      insert: jest.fn(),
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
    };

    manager = {
      getRepository: jest.fn().mockReturnValue(tokenRepository),
    };

    dataSource = {
      transaction: jest.fn(
        async (callback: (manager: EntityManager) => Promise<boolean>) =>
          callback(manager as unknown as EntityManager),
      ),
      getRepository: jest.fn().mockReturnValue(tokenRepository),
    };

    repository = new RefreshTokensRepository(
      dataSource as unknown as DataSource,
    );
  });

  describe('rotate', () => {
    it('should revoke the old token and insert a new token', async () => {
      queryBuilder.execute.mockResolvedValue({ affected: 1 });
      tokenRepository.insert.mockResolvedValue(undefined);

      const result = await repository.rotate('old-token-id', newToken);

      expect(result).toBe(true);

      expect(dataSource.transaction).toHaveBeenCalledTimes(1);
      expect(manager.getRepository).toHaveBeenCalledWith(RefreshToken);

      expect(queryBuilder.update).toHaveBeenCalledWith(RefreshToken);
      expect(queryBuilder.set).toHaveBeenCalledWith({
        revokedAt: expect.any(Date),
      });
      expect(queryBuilder.where).toHaveBeenCalledWith('id = :id', {
        id: 'old-token-id',
      });
      expect(queryBuilder.andWhere).toHaveBeenNthCalledWith(
        1,
        'revoked_at IS NULL',
      );
      expect(queryBuilder.andWhere).toHaveBeenNthCalledWith(
        2,
        'expires_at > CURRENT_TIMESTAMP',
      );

      expect(tokenRepository.insert).toHaveBeenCalledWith({
        id: newToken.id,
        tokenHash: newToken.tokenHash,
        user: { id: newToken.userId },
        expiresAt: newToken.expiresAt,
      });
    });

    it('should return false when the old token cannot be revoked', async () => {
      queryBuilder.execute.mockResolvedValue({ affected: 0 });

      const result = await repository.rotate('old-token-id', newToken);

      expect(result).toBe(false);
      expect(tokenRepository.insert).not.toHaveBeenCalled();
    });

    it('should not insert a new token when the old token is not found', async () => {
      queryBuilder.execute.mockResolvedValue({ affected: undefined });

      const result = await repository.rotate('old-token-id', newToken);

      expect(result).toBe(false);
      expect(tokenRepository.insert).not.toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should create and save a refresh token', async () => {
      tokenRepository.create.mockReturnValue(mockToken);
      tokenRepository.save.mockResolvedValue(mockToken);

      const result = await repository.create(
        newToken.id,
        newToken.tokenHash,
        newToken.userId,
        newToken.expiresAt,
      );

      expect(result).toEqual(mockToken);

      expect(dataSource.getRepository).toHaveBeenCalledWith(RefreshToken);

      expect(tokenRepository.create).toHaveBeenCalledWith({
        id: newToken.id,
        tokenHash: newToken.tokenHash,
        user: { id: newToken.userId },
        expiresAt: newToken.expiresAt,
      });

      expect(tokenRepository.save).toHaveBeenCalledWith(mockToken);
    });
  });

  describe('findById', () => {
    it('should find a refresh token by ID with its user relation', async () => {
      tokenRepository.findOne.mockResolvedValue(mockToken);

      const result = await repository.findById('token-id');

      expect(result).toEqual(mockToken);

      expect(tokenRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'token-id' },
        relations: { user: true },
      });
    });

    it('should return null when the token does not exist', async () => {
      tokenRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById('unknown-token-id');

      expect(result).toBeNull();

      expect(tokenRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'unknown-token-id' },
        relations: { user: true },
      });
    });
  });

  describe('revoke', () => {
    it('should revoke a token that has not been revoked yet', async () => {
      queryBuilder.execute.mockResolvedValue({ affected: 1 });

      await repository.revoke('token-id');

      expect(dataSource.getRepository).toHaveBeenCalledWith(RefreshToken);
      expect(tokenRepository.createQueryBuilder).toHaveBeenCalledTimes(1);

      expect(queryBuilder.update).toHaveBeenCalledWith(RefreshToken);
      expect(queryBuilder.set).toHaveBeenCalledWith({
        revokedAt: expect.any(Date),
      });
      expect(queryBuilder.where).toHaveBeenCalledWith('id = :id', {
        id: 'token-id',
      });
      expect(queryBuilder.andWhere).toHaveBeenCalledWith('revoked_at IS NULL');
      expect(queryBuilder.execute).toHaveBeenCalledTimes(1);
    });

    it('should complete without error when the token is already revoked', async () => {
      queryBuilder.execute.mockResolvedValue({ affected: 0 });

      await expect(repository.revoke('token-id')).resolves.toBeUndefined();

      expect(queryBuilder.execute).toHaveBeenCalledTimes(1);
    });
  });
});
