import { z } from 'zod';

export const gameAttemptSchema = z.object({
  gameSlug: z.string().min(1),
  difficulty: z.enum(['EASY', 'NORMAL', 'HARD', 'CHAMPION']),
  score: z.number().int().min(0),
  accuracy: z.number().min(0).max(1),
  timeSpentMs: z.number().int().min(0),
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
