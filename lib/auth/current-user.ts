import { and, eq, gt } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { getDb } from '@/db/client';
import { sessions, users } from '@/db/schema/auth';
import { profiles } from '@/db/schema/game';
import { SESSION_COOKIE_NAME } from './session';

export async function getCurrentSession() {
  const store = await cookies();
  const sessionId = store.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionId) {
    return null;
  }

  const now = new Date();
  const rows = await getDb()
    .select({
      sessionId: sessions.id,
      userId: users.id,
      email: users.email,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, sessionId), gt(sessions.expiresAt, now)))
    .limit(1);

  return rows[0] ?? null;
}

export async function getCurrentProfile(userId: string) {
  const rows = await getDb()
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);

  return rows[0] ?? null;
}
