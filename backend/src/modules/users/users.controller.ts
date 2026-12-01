import type { Request, Response } from 'express';

import { AppError } from '../../common/errors/app-error.js';
import { UsersService } from './users.service.js';

export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const user = await this.usersService.create(req.body);

    res.status(201).json({
      status: 'success',
      data: user,
    });
  };

  findById = async (req: Request, res: Response): Promise<void> => {
    const userId = req.params.id;

    if (typeof userId !== 'string') {
      throw new AppError(400, 'Invalid user ID');
    }

    const user = await this.usersService.findById(userId);

    if (!user) throw new AppError(404, 'User not found');

    res.status(200).json({
      status: 'success',
      data: user,
    });
  };

  findAll = async (_req: Request, res: Response): Promise<void> => {
    const users = await this.usersService.findAll();

    res.status(200).json({
      status: 'success',
      data: users,
    });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const userId = req.params.userId;

    if (typeof userId !== 'string') {
      throw new AppError(400, 'Invalid user ID');
    }

    const user = await this.usersService.update(userId, req.body);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const userId = req.params.userId;

    if (typeof userId !== 'string') {
      throw new AppError(400, 'Invalid user ID');
    }

    await this.usersService.delete(userId);

    res.status(204).send();
  };
}
