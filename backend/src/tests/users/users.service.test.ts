import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { comparePassword } from '../../common/utils/password.js';
import { User } from '../../modules/users/user.entity.js';
import { UsersRepository } from '../../modules/users/users.repository.js';
import { UsersService } from '../../modules/users/users.service.js';

const repositoryMock = {
  findById: jest.fn<UsersRepository['findById']>(),
  findAll: jest.fn<UsersRepository['findAll']>(),
  findByLogin: jest.fn<UsersRepository['findByLogin']>(),
  findByLoginWithPassword:
    jest.fn<UsersRepository['findByLoginWithPassword']>(),
  create: jest.fn<UsersRepository['create']>(),
  update: jest.fn<UsersRepository['update']>(),
  delete: jest.fn<UsersRepository['delete']>(),
};

const usersService = new UsersService(
  repositoryMock as unknown as UsersRepository,
);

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
});

describe('UsersService', () => {
  describe('create', () => {
    it('should create a user and return it without password', async () => {
      const input = {
        firstName: 'Test',
        lastName: 'User',
        login: 'testuser',
        password: 'Test1234!',
      };

      repositoryMock.findByLogin.mockResolvedValue(null);
      repositoryMock.create.mockImplementation(async (data) => ({
        ...mockUser,
        ...data,
      }));

      const result = await usersService.create(input);

      expect(repositoryMock.findByLogin).toHaveBeenCalledWith(input.login);
      expect(repositoryMock.create).toHaveBeenCalledTimes(1);

      const savedData = repositoryMock.create.mock.calls[0][0];

      expect(await comparePassword(input.password, savedData.password)).toBe(
        true,
      );

      expect(result).not.toHaveProperty('password');
      expect(result.login).toBe(input.login);
    });

    it('should throw an error if login already exists', async () => {
      repositoryMock.findByLogin.mockResolvedValue(mockUser);

      await expect(
        usersService.create({
          firstName: 'Another',
          lastName: 'User',
          login: 'testuser',
          password: 'Test1234!',
        }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: 'User with this login already exists',
      });

      expect(repositoryMock.create).not.toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should return a user by ID', async () => {
      repositoryMock.findById.mockResolvedValue(mockUser);

      const result = await usersService.findById(mockUser.id);

      expect(repositoryMock.findById).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual(mockUser);
    });

    it('should return null if user does not exist', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      const result = await usersService.findById('unknown-id');

      expect(repositoryMock.findById).toHaveBeenCalledWith('unknown-id');
      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [
        mockUser,
        {
          ...mockUser,
          id: 'another-user-uuid',
          login: 'anotheruser',
        },
      ];

      repositoryMock.findAll.mockResolvedValue(users);

      const result = await usersService.findAll();

      expect(repositoryMock.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(users);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array if no users exist', async () => {
      repositoryMock.findAll.mockResolvedValue([]);

      const result = await usersService.findAll();

      expect(repositoryMock.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual([]);
    });
  });

  describe('update', () => {
    it('should update user data', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
      };

      const updatedUser = {
        ...mockUser,
        ...updateData,
      };

      repositoryMock.findById.mockResolvedValue(mockUser);
      repositoryMock.update.mockResolvedValue(updatedUser);

      const result = await usersService.update(mockUser.id, updateData);

      expect(repositoryMock.findById).toHaveBeenCalledWith(mockUser.id);
      expect(repositoryMock.update).toHaveBeenCalledWith(
        mockUser.id,
        updateData,
      );
      expect(result).toEqual(updatedUser);
    });

    it('should throw 404 if user does not exist', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(
        usersService.update('unknown-id', { firstName: 'Updated' }),
      ).rejects.toMatchObject({
        statusCode: 404,
        message: 'User not found',
      });

      expect(repositoryMock.update).not.toHaveBeenCalled();
    });

    it('should throw 409 if login belongs to another user', async () => {
      const anotherUser = {
        ...mockUser,
        id: 'another-user-uuid',
        login: 'anotheruser',
      };

      repositoryMock.findById.mockResolvedValue(mockUser);
      repositoryMock.findByLogin.mockResolvedValue(anotherUser);

      await expect(
        usersService.update(mockUser.id, { login: 'anotheruser' }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: 'User with this login already exists',
      });

      expect(repositoryMock.update).not.toHaveBeenCalled();
    });

    it('should allow keeping the current login', async () => {
      const updateData = { login: mockUser.login };
      const updatedUser = { ...mockUser };

      repositoryMock.findById.mockResolvedValue(mockUser);
      repositoryMock.findByLogin.mockResolvedValue(mockUser);
      repositoryMock.update.mockResolvedValue(updatedUser);

      const result = await usersService.update(mockUser.id, updateData);

      expect(result).toEqual(updatedUser);
      expect(repositoryMock.update).toHaveBeenCalledWith(
        mockUser.id,
        updateData,
      );
    });

    it('should hash a new password before updating', async () => {
      const newPassword = 'NewPassword123!';
      const updatedUser = {
        ...mockUser,
        password: 'new-hashed-password',
      };

      repositoryMock.findById.mockResolvedValue(mockUser);
      repositoryMock.update.mockResolvedValue(updatedUser);

      await usersService.update(mockUser.id, { password: newPassword });

      const updateCall = repositoryMock.update.mock.calls[0];
      const savedData = updateCall[1];

      expect(savedData.password).not.toBe(newPassword);
      expect(await comparePassword(newPassword, savedData.password!)).toBe(
        true,
      );
    });

    it('should throw 404 if user disappears during update', async () => {
      repositoryMock.findById.mockResolvedValue(mockUser);
      repositoryMock.update.mockResolvedValue(null);

      await expect(
        usersService.update(mockUser.id, { firstName: 'Updated' }),
      ).rejects.toMatchObject({
        statusCode: 404,
        message: 'User not found',
      });
    });
  });

  describe('delete', () => {
    it('should delete an existing user', async () => {
      repositoryMock.delete.mockResolvedValue(true);

      await expect(usersService.delete(mockUser.id)).resolves.toBeUndefined();

      expect(repositoryMock.delete).toHaveBeenCalledWith(mockUser.id);
      expect(repositoryMock.delete).toHaveBeenCalledTimes(1);
    });

    it('should throw 404 if user does not exist', async () => {
      repositoryMock.delete.mockResolvedValue(false);

      await expect(usersService.delete('unknown-id')).rejects.toMatchObject({
        statusCode: 404,
        message: 'User not found',
      });

      expect(repositoryMock.delete).toHaveBeenCalledWith('unknown-id');
    });
  });
});
