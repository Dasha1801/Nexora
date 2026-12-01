import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import express, { type Request, type Response } from 'express';
import request from 'supertest';
import { errorMiddleware } from '../../common/errors/error.middleware.js';

// Mock controller methods
const controllerMock = {
  create: jest.fn((req: Request, res: Response) => {
    res.status(201).json({ route: 'create', body: req.body });
  }),

  findAll: jest.fn((_req: Request, res: Response) => {
    res.status(200).json({ route: 'findAll' });
  }),

  findById: jest.fn((req: Request, res: Response) => {
    res.status(200).json({
      route: 'findById',
      id: req.params.id,
    });
  }),

  update: jest.fn((req: Request, res: Response) => {
    res.status(200).json({
      route: 'update',
      id: req.params.userId,
      body: req.body,
    });
  }),

  delete: jest.fn((req: Request, res: Response) => {
    res.status(204).json({
      route: 'delete',
      id: req.params.userId,
    });
  }),
};

// Mock database
jest.unstable_mockModule('../../config/database.js', () => ({
  AppDataSource: {},
}));

// Mock controller class
jest.unstable_mockModule('../../modules/users/users.controller.js', () => ({
  UsersController: jest.fn().mockImplementation(() => controllerMock),
}));

// Import router after registering mocks
const { default: usersRouter } =
  await import('../../modules/users/users.routes.js');

// Create test application
const app = express();

app.use(express.json());
app.use('/api/users', usersRouter);

app.use(errorMiddleware);

describe('Users routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/users', () => {
    it('should create a user', async () => {
      const response = await request(app).post('/api/users').send({
        firstName: 'Test',
        lastName: 'User',
        login: 'testuser',
        password: 'Test1234!',
      });

      expect(response.status).toBe(201);
      expect(response.body.route).toBe('create');
      expect(controllerMock.create).toHaveBeenCalledTimes(1);
    });

    it('should trim string fields before passing data to controller', async () => {
      const response = await request(app).post('/api/users').send({
        firstName: '  Test  ',
        lastName: '  User  ',
        login: '  testuser  ',
        password: 'Test1234!',
      });

      expect(response.status).toBe(201);
      expect(response.body.body).toEqual({
        firstName: 'Test',
        lastName: 'User',
        login: 'testuser',
        password: 'Test1234!',
      });
    });

    it('should reject invalid user data', async () => {
      const response = await request(app).post('/api/users').send({
        firstName: '',
        lastName: 'User',
        login: 'testuser',
        password: 'Test1234!',
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Validation failed');
      expect(controllerMock.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/users', () => {
    it('should return users', async () => {
      const response = await request(app).get('/api/users');

      expect(response.status).toBe(200);
      expect(response.body.route).toBe('findAll');
      expect(controllerMock.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('GET /api/users/:id', () => {
    it('should return a user by ID', async () => {
      const userId = '123';

      const response = await request(app).get(`/api/users/${userId}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        route: 'findById',
        id: userId,
      });

      expect(controllerMock.findById).toHaveBeenCalledTimes(1);
    });
  });

  describe('PUT /api/users/:userId', () => {
    it('should update a user', async () => {
      const userId = '123';

      const response = await request(app).put(`/api/users/${userId}`).send({
        firstName: 'Updated',
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        route: 'update',
        id: userId,
        body: {
          firstName: 'Updated',
        },
      });

      expect(controllerMock.update).toHaveBeenCalledTimes(1);
    });

    it('should reject an empty update object', async () => {
      const response = await request(app).put('/api/users/123').send({});

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Validation failed');
      expect(controllerMock.update).not.toHaveBeenCalled();
    });

    it('should reject invalid update data', async () => {
      const response = await request(app).put('/api/users/123').send({
        firstName: '',
      });

      expect(response.status).toBe(400);
      expect(controllerMock.update).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /api/users/:userId', () => {
    it('should delete a user', async () => {
      const userId = '123';

      const response = await request(app).delete(`/api/users/${userId}`);

      expect(response.status).toBe(204);
      expect(controllerMock.delete).toHaveBeenCalledTimes(1);
    });
  });
});
