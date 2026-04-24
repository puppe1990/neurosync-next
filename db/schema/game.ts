import { sql } from 'drizzle-orm';
import { integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { users } from './auth.ts';

export const profiles = sqliteTable('profiles', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  avatarSeed: text('avatar_seed'),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
}, (table) => ({
  defaultProfileByUser: uniqueIndex('profiles_default_profile_by_user').on(table.userId, table.isDefault),
}));

export const games = sqliteTable('games', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const gameAttempts = sqliteTable('game_attempts', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  gameId: text('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  difficulty: text('difficulty').notNull(),
  score: integer('score').notNull(),
  accuracy: real('accuracy').notNull(),
  timeSpentMs: integer('time_spent_ms').notNull(),
  startedAt: integer('started_at', { mode: 'timestamp_ms' }).notNull(),
  completedAt: integer('completed_at', { mode: 'timestamp_ms' }).notNull(),
  metadataJson: text('metadata_json'),
});

export const gameAttemptEvents = sqliteTable('game_attempt_events', {
  id: text('id').primaryKey(),
  attemptId: text('attempt_id').notNull().references(() => gameAttempts.id, { onDelete: 'cascade' }),
  eventType: text('event_type').notNull(),
  eventIndex: integer('event_index').notNull(),
  payloadJson: text('payload_json').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const profileGameStats = sqliteTable('profile_game_stats', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  gameId: text('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  bestScore: integer('best_score').notNull().default(0),
  totalAttempts: integer('total_attempts').notNull().default(0),
  totalPlayTimeMs: integer('total_play_time_ms').notNull().default(0),
  averageAccuracy: real('average_accuracy').notNull().default(0),
  currentStreak: integer('current_streak').notNull().default(0),
  lastPlayedAt: integer('last_played_at', { mode: 'timestamp_ms' }),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});
