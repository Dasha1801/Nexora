import type { Request, Response } from 'express';

import { AuthService } from './auth.service.js';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  login = async (req: Request, res: Response): Promise<void> => {
    const { login, password } = req.body;

    const result = await this.authService.login(login, password);

    res.status(200).json({
      status: 'success',
      data: result,
    });
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    const result = await this.authService.refresh(refreshToken);

    res.status(200).json({
      status: 'success',
      data: result,
    });
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    await this.authService.logout(refreshToken);

    res.status(204).send();
  };

  me = async (_req: Request, res: Response): Promise<void> => {
    const userId = res.locals.userId as string;

    const user = await this.authService.getCurrentUser(userId);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  };
}
