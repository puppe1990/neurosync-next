import { describe, expect, it } from 'vitest';
import { buildSessionExpiry } from '@/lib/auth/session';

describe('session expiry', () => {
  it('creates a future expiration time', () => {
    const now = new Date('2026-04-24T12:00:00.000Z');
    const expiresAt = buildSessionExpiry(now);

    expect(expiresAt.getTime()).toBeGreaterThan(now.getTime());
  });
});
