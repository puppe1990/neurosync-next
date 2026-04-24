import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { gameAttempts, games, profiles } from './game.ts';

export const achievements = sqliteTable('achievements', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  gameId: text('game_id').references(() => games.id, { onDelete: 'set null' }),
  ruleType: text('rule_type').notNull(),
  ruleConfigJson: text('rule_config_json').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const profileAchievements = sqliteTable('profile_achievements', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  achievementId: text('achievement_id').notNull().references(() => achievements.id, { onDelete: 'cascade' }),
  unlockedAt: integer('unlocked_at', { mode: 'timestamp_ms' }).notNull(),
  progressJson: text('progress_json'),
});

export const leaderboards = sqliteTable('leaderboards', {
  id: text('id').primaryKey(),
  gameId: text('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  scope: text('scope').notNull(),
  difficulty: text('difficulty'),
  periodKey: text('period_key'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const leaderboardEntries = sqliteTable('leaderboard_entries', {
  id: text('id').primaryKey(),
  leaderboardId: text('leaderboard_id').notNull().references(() => leaderboards.id, { onDelete: 'cascade' }),
  profileId: text('profile_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  score: integer('score').notNull(),
  rank: integer('rank').notNull(),
  attemptId: text('attempt_id').references(() => gameAttempts.id, { onDelete: 'set null' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});
