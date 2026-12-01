import bcrypt from 'bcrypt';

import { User } from './user.entity.js';
import { UsersRepository } from './users.repository.js';
import { CreateUserInput } from './users.schemas.js';

export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async validateCredentials(
    login: string,
    password: string,
  ): Promise<Omit<User, 'password'> | null> {
    const user = await this.usersRepository.findByLoginWithPassword(login);

    if (!user) return null;

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) return null;

    const { password: _, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  async create(data: CreateUserInput): Promise<Omit<User, 'password'>> {
    const existingUser = await this.usersRepository.findByLogin(data.login);

    if (existingUser) {
      throw new Error('User with this login already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await this.usersRepository.create({
      ...data,
      password: hashedPassword,
    });

    const { password: _, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }
}
