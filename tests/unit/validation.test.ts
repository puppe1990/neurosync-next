import { describe, expect, it } from 'vitest';
import { signupSchema } from '@/lib/validation/auth';

describe('signup schema', () => {
  it('normalizes valid auth input', () => {
    const result = signupSchema.parse({
      email: 'USER@EXAMPLE.COM',
      password: 'StrongPass123',
      profileName: 'Main',
    });

    expect(result.email).toBe('user@example.com');
  });
});
