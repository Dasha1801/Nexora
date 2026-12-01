import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { Request, Response } from 'express';

import { User } from '../../modules/users/user.entity.js';
import { UsersController } from '../../modules/users/users.controller.js';
import { UsersService } from '../../modules/users/users.service.js';

const usersServiceMock = {
  create: jest.fn<UsersService['create']>(),
  findById: jest.fn<UsersService['findById']>(),
  findAll: jest.fn<UsersService['findAll']>(),
  update: jest.fn<UsersService['update']>(),
  delete: jest.fn<UsersService['delete']>(),
};

const usersController = new UsersController(
  usersServiceMock as unknown as UsersService,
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

const createMockResponse = () => {
  const res = {
    status: jest.fn<(code: number) => Response>(),
    json: jest.fn<(body: unknown) => Response>(),
    send: jest.fn<() => Response>(),
  } as unknown as Response;

  jest.mocked(res.status).mockReturnValue(res);
  jest.mocked(res.json).mockReturnValue(res);
  jest.mocked(res.send).mockReturnValue(res);

  return res;
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('UsersController', () => {
  describe('create', () => {
    it('should create a user and return 201', async () => {
      const req = {
        body: {
          firstName: 'Test',
          lastName: 'User',
          login: 'testuser',
          password: 'Test1234!',
        },
      } as Request;

      const res = createMockResponse();

      const { password: _, ...userWithoutPassword } = mockUser;

      usersServiceMock.create.mockResolvedValue(userWithoutPassword);

      await usersController.create(req, res);

      expect(usersServiceMock.create).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: {
          ...mockUser,
          password: undefined,
        },
      });
    });
  });

  describe('findById', () => {
    it('should return a user and status 200', async () => {
      const req = {
        params: { id: mockUser.id },
      } as unknown as Request;

      const res = createMockResponse();

      usersServiceMock.findById.mockResolvedValue(mockUser);

      await usersController.findById(req, res);

      expect(usersServiceMock.findById).toHaveBeenCalledWith(mockUser.id);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: mockUser,
      });
    });

    it('should throw 404 if user does not exist', async () => {
      const req = {
        params: { id: 'unknown-id' },
      } as unknown as Request;

      const res = createMockResponse();

      usersServiceMock.findById.mockResolvedValue(null);

      await expect(usersController.findById(req, res)).rejects.toMatchObject({
        statusCode: 404,
        message: 'User not found',
      });

      expect(usersServiceMock.findById).toHaveBeenCalledWith('unknown-id');
    });

    it('should throw 400 if user ID is invalid', async () => {
      const req = {
        params: { id: ['invalid-id'] },
      } as unknown as Request;

      const res = createMockResponse();

      await expect(usersController.findById(req, res)).rejects.toMatchObject({
        statusCode: 400,
        message: 'Invalid user ID',
      });

      expect(usersServiceMock.findById).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all users and status 200', async () => {
      const req = {} as Request;
      const res = createMockResponse();

      const users = [mockUser];

      usersServiceMock.findAll.mockResolvedValue(users);

      await usersController.findAll(req, res);

      expect(usersServiceMock.findAll).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: users,
      });
    });

    it('should return an empty array and status 200 if no users exist', async () => {
      const req = {} as Request;
      const res = createMockResponse();

      usersServiceMock.findAll.mockResolvedValue([]);

      await usersController.findAll(req, res);

      expect(usersServiceMock.findAll).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: [],
      });
    });
  });

  describe('update', () => {
    it('should update a user and return status 200', async () => {
      const input = {
        firstName: 'Updated',
        lastName: 'User',
      };

      const req = {
        params: { userId: mockUser.id },
        body: input,
      } as unknown as Request;

      const res = createMockResponse();

      const updatedUser = {
        ...mockUser,
        ...input,
      };

      const { password: _, ...userWithoutPassword } = updatedUser;

      usersServiceMock.update.mockResolvedValue(userWithoutPassword);

      await usersController.update(req, res);

      expect(usersServiceMock.update).toHaveBeenCalledWith(mockUser.id, input);

      expect(usersServiceMock.update).toHaveBeenCalledTimes(1);

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: userWithoutPassword,
      });
    });

    it('should throw 400 if user ID is invalid', async () => {
      const req = {
        params: { userId: ['invalid-id'] },
        body: {},
      } as unknown as Request;

      const res = createMockResponse();

      await expect(usersController.update(req, res)).rejects.toMatchObject({
        statusCode: 400,
        message: 'Invalid user ID',
      });

      expect(usersServiceMock.update).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete a user and return status 204', async () => {
      const req = {
        params: { userId: mockUser.id },
      } as unknown as Request;

      const res = createMockResponse();

      usersServiceMock.delete.mockResolvedValue(undefined);

      await usersController.delete(req, res);

      expect(usersServiceMock.delete).toHaveBeenCalledWith(mockUser.id);
      expect(usersServiceMock.delete).toHaveBeenCalledTimes(1);

      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalledTimes(1);
    });

    it('should throw 400 if user ID is invalid', async () => {
      const req = {
        params: { userId: ['invalid-id'] },
      } as unknown as Request;

      const res = createMockResponse();

      await expect(usersController.delete(req, res)).rejects.toMatchObject({
        statusCode: 400,
        message: 'Invalid user ID',
      });

      expect(usersServiceMock.delete).not.toHaveBeenCalled();
    });
  });
});
