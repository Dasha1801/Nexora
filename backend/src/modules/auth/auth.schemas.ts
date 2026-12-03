import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

import { userResponseSchema } from '../users/users.schemas.js';

extendZodWithOpenApi(z);

export const loginSchema = z.object({
  login: z.string().trim().min(3).max(100),
  password: z.string().min(1),
});

export const loginResponseSchema = z.object({
  user: userResponseSchema,
});
