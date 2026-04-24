import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/db/client';
import { authPasswords, sessions, users } from '@/db/schema/auth';
import { profiles } from '@/db/schema/game';
import { setSessionCookie } from '@/lib/auth/cookies';
import { hashPassword } from '@/lib/auth/password';
import { buildSessionExpiry, createSessionId } from '@/lib/auth/session';
import { signupSchema } from '@/lib/validation/auth';

export async function POST(request: Request) {
  const db = getDb();
  const body = await request.json();
  const result = signupSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: 'Invalid signup data' }, { status: 400 });
  }

  const userId = randomUUID();
  const profileId = randomUUID();
  const sessionId = createSessionId();
  const expiresAt = buildSessionExpiry();
  const passwordHash = await hashPassword(result.data.password);

  await db.insert(users).values({
    id: userId,
    email: result.data.email,
  });

  await db.insert(authPasswords).values({
    userId,
    passwordHash,
    passwordUpdatedAt: new Date(),
  });

  await db.insert(profiles).values({
    id: profileId,
    userId,
    name: result.data.profileName,
    isDefault: true,
  });

  await db.insert(sessions).values({
    id: sessionId,
    userId,
    expiresAt,
    lastSeenAt: new Date(),
  });

  await setSessionCookie(sessionId, expiresAt);

  return NextResponse.json({ ok: true });
}
