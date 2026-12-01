import { Router } from 'express';

import { validate } from '../../common/middleware/validate.middleware.js';
import { AppDataSource } from '../../config/database.js';
import { UsersRepository } from '../users/users.repository.js';
import { AuthController } from './auth.controller.js';
import { loginSchema, refreshTokenSchema } from './auth.schemas.js';
import { AuthService } from './auth.service.js';
import { RefreshTokensRepository } from './refresh-tokens.repository.js';
import { authenticate } from './auth.middleware.js';

const router = Router();

const usersRepository = new UsersRepository(AppDataSource);
const refreshTokensRepository = new RefreshTokensRepository(AppDataSource);

const authService = new AuthService(usersRepository, refreshTokensRepository);
const authController = new AuthController(authService);

router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshTokenSchema), authController.refresh);
router.post('/logout', validate(refreshTokenSchema), authController.logout);
router.get('/me', authenticate, authController.me);

export default router;
