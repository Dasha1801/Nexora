import { describe, expect, it } from '@jest/globals';

import {
  createUserSchema,
  updateUserSchema,
} from '../../modules/users/users.schemas.js';

describe('createUserSchema', () => {
  const validUser = {
    firstName: 'Test',
    lastName: 'User',
    login: 'testuser',
    password: 'Test1234!',
  };

  it('should accept valid user data', () => {
    const result = createUserSchema.safeParse(validUser);

    expect(result.success).toBe(true);
  });

  it('should trim whitespace from string fields', () => {
    const result = createUserSchema.safeParse({
      firstName: '  Test  ',
      lastName: '  User  ',
      login: '  testuser  ',
      password: 'Test1234!',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toEqual({
        firstName: 'Test',
        lastName: 'User',
        login: 'testuser',
        password: 'Test1234!',
      });
    }
  });

  it('should reject empty firstName', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      firstName: '   ',
    });

    expect(result.success).toBe(false);
  });

  it('should reject firstName longer than 100 characters', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      firstName: 'a'.repeat(101),
    });

    expect(result.success).toBe(false);
  });

  it('should reject empty lastName', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      lastName: '',
    });

    expect(result.success).toBe(false);
  });

  it('should reject lastName longer than 100 characters', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      lastName: 'a'.repeat(101),
    });

    expect(result.success).toBe(false);
  });

  it('should reject login shorter than 3 characters', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      login: 'ab',
    });

    expect(result.success).toBe(false);
  });

  it('should reject login longer than 100 characters', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      login: 'a'.repeat(101),
    });

    expect(result.success).toBe(false);
  });

  it('should reject password shorter than 8 characters', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      password: 'Ab1!',
    });

    expect(result.success).toBe(false);
  });

  it('should reject password longer than 32 characters', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      password: `Ab1!${'a'.repeat(29)}`,
    });

    expect(result.success).toBe(false);
  });

  it('should reject password without letters', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      password: '1234567!',
    });

    expect(result.success).toBe(false);
  });

  it('should reject password without digits', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      password: 'TestPass!',
    });

    expect(result.success).toBe(false);
  });

  it('should reject password without special characters', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      password: 'TestPass123',
    });

    expect(result.success).toBe(false);
  });

  it('should reject missing required fields', () => {
    const result = createUserSchema.safeParse({
      firstName: 'Test',
      lastName: 'User',
    });

    expect(result.success).toBe(false);
  });

  it('should reject password without an uppercase letter', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      password: 'test1234!',
    });

    expect(result.success).toBe(false);
  });

  it('should reject password without a lowercase letter', () => {
    const result = createUserSchema.safeParse({
      ...validUser,
      password: 'TEST1234!',
    });

    expect(result.success).toBe(false);
  });
});

describe('updateUserSchema', () => {
  it('should accept valid partial data', () => {
    const result = updateUserSchema.safeParse({
      firstName: 'Updated',
    });

    expect(result.success).toBe(true);
  });

  it('should accept multiple fields', () => {
    const result = updateUserSchema.safeParse({
      firstName: 'Updated',
      lastName: 'User',
    });

    expect(result.success).toBe(true);
  });

  it('should accept an update with only password', () => {
    const result = updateUserSchema.safeParse({
      password: 'NewPass123!',
    });

    expect(result.success).toBe(true);
  });

  it('should reject an empty object', () => {
    const result = updateUserSchema.safeParse({});

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'At least one field must be provided',
      );
    }
  });

  it('should reject invalid fields in partial data', () => {
    const result = updateUserSchema.safeParse({
      login: 'ab',
    });

    expect(result.success).toBe(false);
  });

  it('should reject invalid password in partial data', () => {
    const result = updateUserSchema.safeParse({
      password: 'weak',
    });

    expect(result.success).toBe(false);
  });
});
