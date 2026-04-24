import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME } from './session';

export async function setSessionCookie(sessionId: string, expiresAt: Date) {
  const store = await cookies();

  store.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();

  store.delete(SESSION_COOKIE_NAME);
}
