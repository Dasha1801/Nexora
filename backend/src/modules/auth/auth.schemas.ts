import { z } from 'zod';

export const loginSchema = z.object({
  login: z.string().trim().min(3).max(100),
  password: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});
