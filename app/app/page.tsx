import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { StatsOverview } from '@/components/dashboard/stats-overview';
import { getDb } from '@/db/client';
import { profileGameStats } from '@/db/schema/game';
import { getCurrentProfile, getCurrentSession } from '@/lib/auth/current-user';
import { redirect } from 'next/navigation';

export default async function AppHomePage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect('/login');
  }

  const profile = await getCurrentProfile(session.userId);
  const stats = profile
    ? await getDb().select().from(profileGameStats).where(eq(profileGameStats.profileId, profile.id))
    : [];

  const totalAttempts = stats.reduce((sum, item) => sum + item.totalAttempts, 0);
  const bestScore = stats.reduce((max, item) => Math.max(max, item.bestScore), 0);

  return (
    <div>
      <StatsOverview totalAttempts={totalAttempts} bestScore={bestScore} />
      <Link className="dashboard-link" href="/app/jogos/math-rush">
        Jogar cálculo rápido
      </Link>
    </div>
  );
}
