import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getDb } from '@/db/client';
import { sessions } from '@/db/schema/auth';
import { clearSessionCookie } from '@/lib/auth/cookies';
import { SESSION_COOKIE_NAME } from '@/lib/auth/session';

export async function POST() {
  const db = getDb();
  const store = await cookies();
  const sessionId = store.get(SESSION_COOKIE_NAME)?.value;

  if (sessionId) {
    await db.delete(sessions).where(eq(sessions.id, sessionId));
  }

  await clearSessionCookie();

  return NextResponse.json({ ok: true });
}
