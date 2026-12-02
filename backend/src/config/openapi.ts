import {
  loginResponseSchema,
  loginSchema,
  refreshTokenSchema,
  tokenPairSchema,
} from '../modules/auth/auth.schemas.js';

import {
  createUserSchema,
  updateUserSchema,
  userListResponseSchema,
  userResponseSchema,
} from '../modules/users/users.schemas.js';

import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';

import { z } from 'zod';

extendZodWithOpenApi(z);
export const registry = new OpenAPIRegistry();

// ============================================
// Security
// ============================================

registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'Enter your access token',
});

// ============================================
// Schemas
// ============================================

const LoginRequest = registry.register('LoginRequest', loginSchema);

const RefreshTokenRequest = registry.register(
  'RefreshTokenRequest',
  refreshTokenSchema,
);

const CreateUserRequest = registry.register(
  'CreateUserRequest',
  createUserSchema,
);

const UpdateUserRequest = registry.register(
  'UpdateUserRequest',
  updateUserSchema,
);

const UserResponse = registry.register('User', userResponseSchema);

const UserListResponse = registry.register('UserList', userListResponseSchema);

const TokenPairResponse = registry.register('TokenPair', tokenPairSchema);

const LoginResponse = registry.register('LoginResponse', loginResponseSchema);

const SuccessUserResponse = registry.register(
  'SuccessUserResponse',
  z.object({
    status: z.literal('success'),
    data: UserResponse,
  }),
);

const SuccessUserListResponse = registry.register(
  'SuccessUserListResponse',
  z.object({
    status: z.literal('success'),
    data: UserListResponse,
  }),
);

const SuccessLoginResponse = registry.register(
  'SuccessLoginResponse',
  z.object({
    status: z.literal('success'),
    data: LoginResponse,
  }),
);

const SuccessTokenResponse = registry.register(
  'SuccessTokenResponse',
  z.object({
    status: z.literal('success'),
    data: TokenPairResponse,
  }),
);

const ErrorResponse = registry.register(
  'ErrorResponse',
  z.object({
    status: z.literal('error'),
    message: z.string(),
    errors: z.unknown().optional(),
  }),
);

// ============================================
// Reusable responses
// ============================================

const errorResponses = {
  400: {
    description: 'Bad request',
    content: {
      'application/json': {
        schema: ErrorResponse,
      },
    },
  },
  401: {
    description: 'Unauthorized',
    content: {
      'application/json': {
        schema: ErrorResponse,
      },
    },
  },
  404: {
    description: 'Resource not found',
    content: {
      'application/json': {
        schema: ErrorResponse,
      },
    },
  },
  409: {
    description: 'Conflict',
    content: {
      'application/json': {
        schema: ErrorResponse,
      },
    },
  },
  500: {
    description: 'Internal server error',
    content: {
      'application/json': {
        schema: ErrorResponse,
      },
    },
  },
};

// ============================================
// AUTH ROUTES
// ============================================

// POST /auth/login

registry.registerPath({
  method: 'post',
  path: '/auth/login',
  tags: ['Auth'],
  summary: 'Login',
  description: 'Authenticate user and receive JWT tokens',

  request: {
    body: {
      content: {
        'application/json': {
          schema: LoginRequest,
        },
      },
    },
  },

  responses: {
    200: {
      description: 'Successful login',
      content: {
        'application/json': {
          schema: SuccessLoginResponse,
        },
      },
    },
    ...errorResponses,
  },
});

// POST /auth/refresh

registry.registerPath({
  method: 'post',
  path: '/auth/refresh',
  tags: ['Auth'],
  summary: 'Refresh tokens',
  description: 'Refresh access and refresh tokens',

  request: {
    body: {
      content: {
        'application/json': {
          schema: RefreshTokenRequest,
        },
      },
    },
  },

  responses: {
    200: {
      description: 'Tokens refreshed',
      content: {
        'application/json': {
          schema: SuccessTokenResponse,
        },
      },
    },
    ...errorResponses,
  },
});

// POST /auth/logout

registry.registerPath({
  method: 'post',
  path: '/auth/logout',
  tags: ['Auth'],
  summary: 'Logout',
  description: 'Revoke refresh token',

  request: {
    body: {
      content: {
        'application/json': {
          schema: RefreshTokenRequest,
        },
      },
    },
  },

  responses: {
    204: {
      description: 'Successfully logged out',
    },
    ...errorResponses,
  },
});

// GET /auth/me

registry.registerPath({
  method: 'get',
  path: '/auth/me',
  tags: ['Auth'],
  summary: 'Get current user',
  description: 'Get information about authenticated user',

  security: [{ bearerAuth: [] }],

  responses: {
    200: {
      description: 'Current user',
      content: {
        'application/json': {
          schema: SuccessUserResponse,
        },
      },
    },
    401: errorResponses[401],
    404: errorResponses[404],
    500: errorResponses[500],
  },
});

// ============================================
// USERS ROUTES
// ============================================

// POST /users

registry.registerPath({
  method: 'post',
  path: '/users',
  tags: ['Users'],
  summary: 'Create user',

  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateUserRequest,
        },
      },
    },
  },

  responses: {
    201: {
      description: 'User created',
      content: {
        'application/json': {
          schema: SuccessUserResponse,
        },
      },
    },
    400: errorResponses[400],
    409: errorResponses[409],
    500: errorResponses[500],
  },
});

// GET /users

registry.registerPath({
  method: 'get',
  path: '/users',
  tags: ['Users'],
  summary: 'Get all users',

  responses: {
    200: {
      description: 'List of users',
      content: {
        'application/json': {
          schema: SuccessUserListResponse,
        },
      },
    },
    500: errorResponses[500],
  },
});

// GET /users/{id}

registry.registerPath({
  method: 'get',
  path: '/users/{id}',
  tags: ['Users'],
  summary: 'Get user by ID',

  request: {
    params: z.object({
      id: z.uuid(),
    }),
  },

  responses: {
    200: {
      description: 'User found',
      content: {
        'application/json': {
          schema: SuccessUserResponse,
        },
      },
    },
    400: errorResponses[400],
    404: errorResponses[404],
    500: errorResponses[500],
  },
});

// PUT /users/{userId}

registry.registerPath({
  method: 'put',
  path: '/users/{userId}',
  tags: ['Users'],
  summary: 'Update user',

  request: {
    params: z.object({
      userId: z.uuid(),
    }),
    body: {
      content: {
        'application/json': {
          schema: UpdateUserRequest,
        },
      },
    },
  },

  responses: {
    200: {
      description: 'User updated',
      content: {
        'application/json': {
          schema: SuccessUserResponse,
        },
      },
    },
    400: errorResponses[400],
    404: errorResponses[404],
    409: errorResponses[409],
    500: errorResponses[500],
  },
});

// DELETE /users/{userId}

registry.registerPath({
  method: 'delete',
  path: '/users/{userId}',
  tags: ['Users'],
  summary: 'Delete user',

  request: {
    params: z.object({
      userId: z.uuid(),
    }),
  },

  responses: {
    204: {
      description: 'User deleted',
    },
    400: errorResponses[400],
    404: errorResponses[404],
    500: errorResponses[500],
  },
});

// ============================================
// OpenAPI document
// ============================================

const generator = new OpenApiGeneratorV31(registry.definitions);

export const openApiDocument = generator.generateDocument({
  openapi: '3.1.0',

  info: {
    title: 'Nexora API',
    version: '1.0.0',
    description: 'Backend API documentation',
  },

  servers: [
    {
      url: '/api',
      description: 'Backend API',
    },
  ],
});
