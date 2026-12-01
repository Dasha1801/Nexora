import { DataSource } from 'typeorm';

import { User } from './user.entity.js';

export class UsersRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findById(id: string): Promise<User | null> {
    return this.dataSource.getRepository(User).findOneBy({ id });
  }

  async findByLogin(login: string): Promise<User | null> {
    return this.dataSource.getRepository(User).findOneBy({ login });
  }

  async findByLoginWithPassword(login: string): Promise<User | null> {
    return this.dataSource
      .getRepository(User)
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.login = :login', { login })
      .getOne();
  }

  async create(
    data: Pick<User, 'firstName' | 'lastName' | 'login' | 'password'>,
  ): Promise<User> {
    const repository = this.dataSource.getRepository(User);

    const user = repository.create(data);

    return repository.save(user);
  }
}
