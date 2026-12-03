import { describe, expect, it } from '@jest/globals';

import { loginSchema } from '../../modules/auth/auth.schemas.js';

describe('loginSchema', () => {
  it('should accept valid login data', () => {
    const result = loginSchema.safeParse({
      login: 'testuser',
      password: 'Test1234!',
    });

    expect(result.success).toBe(true);
  });

  it('should trim whitespace from login', () => {
    const result = loginSchema.safeParse({
      login: '  testuser  ',
      password: 'Test1234!',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.login).toBe('testuser');
    }
  });

  it('should reject login shorter than 3 characters', () => {
    const result = loginSchema.safeParse({
      login: 'ab',
      password: 'Test1234!',
    });

    expect(result.success).toBe(false);
  });

  it('should reject login longer than 100 characters', () => {
    const result = loginSchema.safeParse({
      login: 'a'.repeat(101),
      password: 'Test1234!',
    });

    expect(result.success).toBe(false);
  });

  it('should reject empty login', () => {
    const result = loginSchema.safeParse({
      login: '',
      password: 'Test1234!',
    });

    expect(result.success).toBe(false);
  });

  it('should reject missing login', () => {
    const result = loginSchema.safeParse({
      password: 'Test1234!',
    });

    expect(result.success).toBe(false);
  });

  it('should reject empty password', () => {
    const result = loginSchema.safeParse({
      login: 'testuser',
      password: '',
    });

    expect(result.success).toBe(false);
  });

  it('should reject missing password', () => {
    const result = loginSchema.safeParse({
      login: 'testuser',
    });

    expect(result.success).toBe(false);
  });
});
