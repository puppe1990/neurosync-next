import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { profiles } from '@/db/schema/game';
import { getCurrentSession } from '@/lib/auth/current-user';
import { createProfileSchema } from '@/lib/validation/profile';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rows = await getDb().select().from(profiles).where(eq(profiles.userId, session.userId));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const result = createProfileSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: 'Invalid profile data' }, { status: 400 });
  }

  await getDb().insert(profiles).values({
    id: randomUUID(),
    userId: session.userId,
    name: result.data.name,
    isDefault: false,
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
