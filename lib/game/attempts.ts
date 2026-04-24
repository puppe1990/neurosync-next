import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { gameAttempts, games, profileGameStats } from '@/db/schema/game';
import { calculateNextAverageAccuracy } from './stats';

export async function persistGameAttempt(input: {
  profileId: string;
  gameSlug: string;
  difficulty: string;
  score: number;
  accuracy: number;
  timeSpentMs: number;
  startedAt: string;
  completedAt: string;
  metadata?: Record<string, unknown>;
}) {
  const db = getDb();
  const gameRows = await db.select().from(games).where(eq(games.slug, input.gameSlug)).limit(1);
  const game = gameRows[0];

  if (!game) {
    throw new Error('Unknown game');
  }

  const attemptId = randomUUID();

  await db.insert(gameAttempts).values({
    id: attemptId,
    profileId: input.profileId,
    gameId: game.id,
    difficulty: input.difficulty,
    score: input.score,
    accuracy: input.accuracy,
    timeSpentMs: input.timeSpentMs,
    startedAt: new Date(input.startedAt),
    completedAt: new Date(input.completedAt),
    metadataJson: input.metadata ? JSON.stringify(input.metadata) : null,
  });

  const existingRows = await db
    .select()
    .from(profileGameStats)
    .where(and(eq(profileGameStats.profileId, input.profileId), eq(profileGameStats.gameId, game.id)))
    .limit(1);

  const existing = existingRows[0];

  if (!existing) {
    await db.insert(profileGameStats).values({
      id: randomUUID(),
      profileId: input.profileId,
      gameId: game.id,
      bestScore: input.score,
      totalAttempts: 1,
      totalPlayTimeMs: input.timeSpentMs,
      averageAccuracy: input.accuracy,
      currentStreak: 1,
      lastPlayedAt: new Date(input.completedAt),
    });
    return;
  }

  await db
    .update(profileGameStats)
    .set({
      bestScore: Math.max(existing.bestScore, input.score),
      totalAttempts: existing.totalAttempts + 1,
      totalPlayTimeMs: existing.totalPlayTimeMs + input.timeSpentMs,
      averageAccuracy: calculateNextAverageAccuracy({
        currentAverage: existing.averageAccuracy,
        currentAttempts: existing.totalAttempts,
        nextAccuracy: input.accuracy,
      }),
      currentStreak: existing.currentStreak + 1,
      lastPlayedAt: new Date(input.completedAt),
      updatedAt: new Date(),
    })
    .where(eq(profileGameStats.id, existing.id));
}
