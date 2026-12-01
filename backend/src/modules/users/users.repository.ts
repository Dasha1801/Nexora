import { DataSource } from 'typeorm';

import { User } from './user.entity.js';
import { CreateUserInput, UpdateUserInput } from './users.schemas.js';

export class UsersRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findById(id: string): Promise<User | null> {
    return this.dataSource.getRepository(User).findOneBy({ id });
  }

  async findAll(): Promise<User[]> {
    return this.dataSource.getRepository(User).find();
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

  async create(data: CreateUserInput): Promise<User> {
    const repository = this.dataSource.getRepository(User);

    const user = repository.create(data);

    return repository.save(user);
  }

  async update(id: string, data: UpdateUserInput): Promise<User | null> {
    const repository = this.dataSource.getRepository(User);

    await repository.update(id, data);

    return repository.findOneBy({ id });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.dataSource.getRepository(User).delete(id);

    return result.affected !== 0;
  }
}
