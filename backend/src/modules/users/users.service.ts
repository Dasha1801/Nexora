import { AppError } from '../../common/errors/app-error.js';
import { comparePassword, hashPassword } from '../../common/utils/password.js';
import { User } from './user.entity.js';
import { UsersRepository } from './users.repository.js';
import { CreateUserInput, UpdateUserInput } from './users.schemas.js';

export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async validateCredentials(
    login: string,
    password: string,
  ): Promise<Omit<User, 'password'> | null> {
    const user = await this.usersRepository.findByLoginWithPassword(login);

    if (!user) return null;

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) return null;

    const { password: _, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.findAll();
  }

  async create(data: CreateUserInput): Promise<Omit<User, 'password'>> {
    const existingUser = await this.usersRepository.findByLogin(data.login);

    if (existingUser) {
      throw new AppError(409, 'User with this login already exists');
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await this.usersRepository.create({
      ...data,
      password: hashedPassword,
    });

    const { password: _, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }

  async update(
    id: string,
    data: UpdateUserInput,
  ): Promise<Omit<User, 'password'> | null> {
    const user = await this.usersRepository.findById(id);

    if (!user) throw new AppError(404, 'User not found');

    if (data.login) {
      const existingUser = await this.usersRepository.findByLogin(data.login);

      if (existingUser && existingUser.id !== id) {
        throw new AppError(409, 'User with this login already exists');
      }
    }

    if (data.password) {
      data.password = await hashPassword(data.password);
    }

    const updatedUser = await this.usersRepository.update(id, data);

    if (!updatedUser) throw new AppError(404, 'User not found');

    return updatedUser;
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.usersRepository.delete(id);

    if (!isDeleted) {
      throw new AppError(404, 'User not found');
    }
  }
}
