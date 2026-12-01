import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type {
  DataSource,
  DeepPartial,
  DeleteResult,
  UpdateResult,
} from 'typeorm';

import { User } from '../../modules/users/user.entity.js';
import { UsersRepository } from '../../modules/users/users.repository.js';
import type {
  CreateUserInput,
  UpdateUserInput,
} from '../../modules/users/users.schemas.js';

type QueryBuilderMock = {
  addSelect: jest.Mock<(selection: string) => QueryBuilderMock>;
  where: jest.Mock<
    (condition: string, parameters: { login: string }) => QueryBuilderMock
  >;
  getOne: jest.Mock<() => Promise<User | null>>;
};

const queryBuilderMock: QueryBuilderMock = {
  addSelect: jest.fn<(selection: string) => QueryBuilderMock>(),
  where:
    jest.fn<
      (condition: string, parameters: { login: string }) => QueryBuilderMock
    >(),
  getOne: jest.fn<() => Promise<User | null>>(),
};

const repositoryMock = {
  findOneBy:
    jest.fn<
      (criteria: { id?: string; login?: string }) => Promise<User | null>
    >(),
  find: jest.fn<() => Promise<User[]>>(),
  createQueryBuilder: jest.fn<(alias: string) => QueryBuilderMock>(),
  create: jest.fn<(data: DeepPartial<User>) => User>(),
  save: jest.fn<(user: User) => Promise<User>>(),
  update:
    jest.fn<(id: string, data: UpdateUserInput) => Promise<UpdateResult>>(),
  delete: jest.fn<(id: string) => Promise<DeleteResult>>(),
};

const dataSourceMock = {
  getRepository: jest.fn().mockReturnValue(repositoryMock),
} as unknown as DataSource;

const usersRepository = new UsersRepository(dataSourceMock);

const mockUser: User = {
  id: 'user-uuid',
  firstName: 'Test',
  lastName: 'User',
  login: 'testuser',
  password: 'hashed-password',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

beforeEach(() => {
  jest.clearAllMocks();

  queryBuilderMock.addSelect.mockReturnValue(queryBuilderMock);
  queryBuilderMock.where.mockReturnValue(queryBuilderMock);
  repositoryMock.createQueryBuilder.mockReturnValue(queryBuilderMock);
});

describe('UsersRepository', () => {
  describe('findById', () => {
    it('should return a user by ID', async () => {
      repositoryMock.findOneBy.mockResolvedValue(mockUser);

      const result = await usersRepository.findById(mockUser.id);

      expect(dataSourceMock.getRepository).toHaveBeenCalledWith(User);
      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({
        id: mockUser.id,
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user does not exist', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      const result = await usersRepository.findById('unknown-id');

      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({
        id: 'unknown-id',
      });
      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      repositoryMock.find.mockResolvedValue([mockUser]);

      const result = await usersRepository.findAll();

      expect(dataSourceMock.getRepository).toHaveBeenCalledWith(User);
      expect(repositoryMock.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual([mockUser]);
    });

    it('should return an empty array if no users exist', async () => {
      repositoryMock.find.mockResolvedValue([]);

      const result = await usersRepository.findAll();

      expect(repositoryMock.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual([]);
    });
  });

  describe('findByLogin', () => {
    it('should return a user by login', async () => {
      repositoryMock.findOneBy.mockResolvedValue(mockUser);

      const result = await usersRepository.findByLogin(mockUser.login);

      expect(dataSourceMock.getRepository).toHaveBeenCalledWith(User);
      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({
        login: mockUser.login,
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user with login does not exist', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      const result = await usersRepository.findByLogin('unknown');

      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({
        login: 'unknown',
      });
      expect(result).toBeNull();
    });
  });

  describe('findByLoginWithPassword', () => {
    it('should return a user with password selected', async () => {
      queryBuilderMock.getOne.mockResolvedValue(mockUser);

      const result = await usersRepository.findByLoginWithPassword(
        mockUser.login,
      );

      expect(dataSourceMock.getRepository).toHaveBeenCalledWith(User);
      expect(repositoryMock.createQueryBuilder).toHaveBeenCalledWith('user');
      expect(queryBuilderMock.addSelect).toHaveBeenCalledWith('user.password');
      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'user.login = :login',
        { login: mockUser.login },
      );
      expect(queryBuilderMock.getOne).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockUser);
    });

    it('should return null if user does not exist', async () => {
      queryBuilderMock.getOne.mockResolvedValue(null);

      const result = await usersRepository.findByLoginWithPassword('unknown');

      expect(queryBuilderMock.getOne).toHaveBeenCalledTimes(1);
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and save a user', async () => {
      const input: CreateUserInput = {
        firstName: 'Test',
        lastName: 'User',
        login: 'testuser',
        password: 'hashed-password',
      };

      repositoryMock.create.mockReturnValue(mockUser);
      repositoryMock.save.mockResolvedValue(mockUser);

      const result = await usersRepository.create(input);

      expect(dataSourceMock.getRepository).toHaveBeenCalledWith(User);
      expect(repositoryMock.create).toHaveBeenCalledWith(input);
      expect(repositoryMock.save).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockUser);
    });
  });

  describe('update', () => {
    it('should update a user and return the updated user', async () => {
      const input: UpdateUserInput = {
        firstName: 'Updated',
      };

      const updatedUser = {
        ...mockUser,
        firstName: 'Updated',
      };

      repositoryMock.update.mockResolvedValue({
        affected: 1,
        raw: [],
        generatedMaps: [],
      });
      repositoryMock.findOneBy.mockResolvedValue(updatedUser);

      const result = await usersRepository.update(mockUser.id, input);

      expect(dataSourceMock.getRepository).toHaveBeenCalledWith(User);
      expect(repositoryMock.update).toHaveBeenCalledWith(mockUser.id, input);
      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({
        id: mockUser.id,
      });
      expect(result).toEqual(updatedUser);
    });

    it('should return null if user does not exist after update', async () => {
      const input: UpdateUserInput = {
        firstName: 'Updated',
      };

      repositoryMock.update.mockResolvedValue({
        affected: 0,
        raw: [],
        generatedMaps: [],
      });
      repositoryMock.findOneBy.mockResolvedValue(null);

      const result = await usersRepository.update('unknown-id', input);

      expect(repositoryMock.update).toHaveBeenCalledWith('unknown-id', input);
      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({
        id: 'unknown-id',
      });
      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should return true if a user was deleted', async () => {
      repositoryMock.delete.mockResolvedValue({
        affected: 1,
        raw: [],
      });

      const result = await usersRepository.delete(mockUser.id);

      expect(dataSourceMock.getRepository).toHaveBeenCalledWith(User);
      expect(repositoryMock.delete).toHaveBeenCalledWith(mockUser.id);
      expect(result).toBe(true);
    });

    it('should return false if no user was deleted', async () => {
      repositoryMock.delete.mockResolvedValue({
        affected: 0,
        raw: [],
      });

      const result = await usersRepository.delete('unknown-id');

      expect(repositoryMock.delete).toHaveBeenCalledWith('unknown-id');
      expect(result).toBe(false);
    });
  });
});
