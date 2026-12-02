import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { userResponseSchema } from '../users/users.schemas.js';

extendZodWithOpenApi(z);

export const loginSchema = z.object({
  login: z.string().trim().min(3).max(100),
  password: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const tokenPairSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});

export const loginResponseSchema = tokenPairSchema.extend({
  user: userResponseSchema,
});
