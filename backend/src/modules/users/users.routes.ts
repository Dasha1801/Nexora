import { Router } from 'express';

import { validate } from '../../common/middleware/validate.middleware.js';
import { AppDataSource } from '../../config/database.js';

import { UsersController } from './users.controller.js';
import { UsersRepository } from './users.repository.js';
import { createUserSchema, updateUserSchema } from './users.schemas.js';
import { UsersService } from './users.service.js';

const router = Router();

// Dependencies
const usersRepository = new UsersRepository(AppDataSource);
const usersService = new UsersService(usersRepository);
const usersController = new UsersController(usersService);

// Routes
router.post('/', validate(createUserSchema), usersController.create);

router.get('/', usersController.findAll);

router.get('/:id', usersController.findById);

router.put('/:userId', validate(updateUserSchema), usersController.update);

router.delete('/:userId', usersController.delete);

export default router;
