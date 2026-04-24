import { randomUUID } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'neurosync_session';
export const SESSION_TTL_DAYS = 30;

export function createSessionId(): string {
  return randomUUID();
}

export function buildSessionExpiry(now = new Date()): Date {
  return new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
}
