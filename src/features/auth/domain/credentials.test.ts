import { nameSchema, signInSchema, signUpSchema } from './credentials';

describe('signInSchema', () => {
  it('trims the email and accepts any non-empty password', () => {
    const result = signInSchema.safeParse({
      email: '  worker@example.com  ',
      password: 'x',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('worker@example.com');
    }
  });

  it('rejects invalid email and empty password', () => {
    expect(signInSchema.safeParse({ email: 'not-an-email', password: 'secret' }).success).toBe(
      false,
    );
    expect(signInSchema.safeParse({ email: 'worker@example.com', password: '' }).success).toBe(
      false,
    );
  });
});

describe('signUpSchema', () => {
  it('trims the email and requires at least 8 characters and matching confirmation', () => {
    const result = signUpSchema.safeParse({
      name: '  Ana ',
      email: '  worker@example.com ',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('worker@example.com');
      expect(result.data.name).toBe('Ana');
    }
  });

  it('rejects short passwords', () => {
    const result = signUpSchema.safeParse({
      name: '',
      email: 'worker@example.com',
      password: 'short',
      confirmPassword: 'short',
    });
    expect(result.success).toBe(false);
  });

  it('rejects mismatched password confirmation', () => {
    const result = signUpSchema.safeParse({
      name: '',
      email: 'worker@example.com',
      password: 'password123',
      confirmPassword: 'password456',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['confirmPassword']);
    }
  });
});

describe('nameSchema', () => {
  it('trims and allows an empty name', () => {
    expect(nameSchema.parse('  Ana ')).toBe('Ana');
    expect(nameSchema.safeParse('').success).toBe(true);
  });

  it('rejects names over 50 characters', () => {
    const result = nameSchema.safeParse('a'.repeat(51));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Name must be 50 characters or less.');
    }
    expect(nameSchema.safeParse('a'.repeat(50)).success).toBe(true);
  });
});
