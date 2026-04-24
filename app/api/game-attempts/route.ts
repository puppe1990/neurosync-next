import { NextResponse } from 'next/server';
import { getCurrentProfile, getCurrentSession } from '@/lib/auth/current-user';
import { persistGameAttempt } from '@/lib/game/attempts';
import { gameAttemptSchema } from '@/lib/validation/game';

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const profile = await getCurrentProfile(session.userId);
  if (!profile) {
    return NextResponse.json({ error: 'No profile available' }, { status: 400 });
  }

  const body = await request.json();
  const result = gameAttemptSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: 'Invalid game attempt payload' }, { status: 400 });
  }

  await persistGameAttempt({
    profileId: profile.id,
    ...result.data,
  });

  return NextResponse.json({ ok: true });
}
