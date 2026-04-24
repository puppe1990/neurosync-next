import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '@/db/client';
import { authPasswords, sessions, users } from '@/db/schema/auth';
import { setSessionCookie } from '@/lib/auth/cookies';
import { verifyPassword } from '@/lib/auth/password';
import { buildSessionExpiry, createSessionId } from '@/lib/auth/session';
import { loginSchema } from '@/lib/validation/auth';

export async function POST(request: Request) {
  const db = getDb();
  const body = await request.json();
  const result = loginSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: 'Invalid login data' }, { status: 400 });
  }

  const rows = await db
    .select({
      userId: users.id,
      passwordHash: authPasswords.passwordHash,
    })
    .from(users)
    .innerJoin(authPasswords, eq(authPasswords.userId, users.id))
    .where(eq(users.email, result.data.email))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const validPassword = await verifyPassword(result.data.password, row.passwordHash);
  if (!validPassword) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const sessionId = createSessionId();
  const expiresAt = buildSessionExpiry();

  await db.insert(sessions).values({
    id: sessionId,
    userId: row.userId,
    expiresAt,
    lastSeenAt: new Date(),
  });

  await setSessionCookie(sessionId, expiresAt);

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  return NextResponse.json({ ok: true });
}
