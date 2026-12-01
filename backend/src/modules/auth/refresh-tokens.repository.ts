import { DataSource } from 'typeorm';

import { RefreshToken } from './refresh-token.entity.js';

export class RefreshTokensRepository {
  constructor(private readonly dataSource: DataSource) {}
  async rotate(
    oldTokenId: string,
    newToken: {
      id: string;
      tokenHash: string;
      userId: string;
      expiresAt: Date;
    },
  ): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const result = await manager
        .getRepository(RefreshToken)
        .createQueryBuilder()
        .update(RefreshToken)
        .set({ revokedAt: new Date() })
        .where('id = :id', { id: oldTokenId })
        .andWhere('revoked_at IS NULL')
        .andWhere('expires_at > CURRENT_TIMESTAMP')
        .execute();

      if (result.affected !== 1) {
        return false;
      }

      await manager.getRepository(RefreshToken).insert({
        id: newToken.id,
        tokenHash: newToken.tokenHash,
        user: { id: newToken.userId },
        expiresAt: newToken.expiresAt,
      });

      return true;
    });
  }
  async create(
    id: string,
    tokenHash: string,
    userId: string,
    expiresAt: Date,
  ): Promise<RefreshToken> {
    const repository = this.dataSource.getRepository(RefreshToken);

    const refreshToken = repository.create({
      id,
      tokenHash,
      user: { id: userId },
      expiresAt,
    });

    return repository.save(refreshToken);
  }

  async findById(id: string): Promise<RefreshToken | null> {
    return this.dataSource.getRepository(RefreshToken).findOne({
      where: { id },
      relations: { user: true },
    });
  }

  async revoke(id: string): Promise<void> {
    await this.dataSource
      .getRepository(RefreshToken)
      .createQueryBuilder()
      .update(RefreshToken)
      .set({ revokedAt: new Date() })
      .where('id = :id', { id })
      .andWhere('revoked_at IS NULL')
      .execute();
  }
}
