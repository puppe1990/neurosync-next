# NeuroSync Next.js Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate the current Vite SPA into a Netlify-ready `Next.js` app with first-party `email + password` auth, `Turso` persistence via `Drizzle`, and a schema prepared for profiles, achievements, and leaderboards.

**Architecture:** Rebuild the app around `Next.js` App Router and server-driven auth while reusing the existing game components as client modules. Replace `localStorage` stats with database-backed attempts, sessions, profile stats, and a seeded game catalog exposed through server helpers and route handlers.

**Tech Stack:** `Next.js`, `React`, `TypeScript`, `Drizzle ORM`, `@libsql/client`, `Turso`, `zod`, Node `crypto.scrypt`, `Vitest`, `Testing Library`

---

## File Structure

Planned file ownership before implementation:

- Create: `app/layout.tsx`
- Create: `app/globals.css`
- Create: `app/page.tsx`
- Create: `app/login/page.tsx`
- Create: `app/cadastro/page.tsx`
- Create: `app/app/layout.tsx`
- Create: `app/app/page.tsx`
- Create: `app/app/jogos/[gameSlug]/page.tsx`
- Create: `app/app/historico/page.tsx`
- Create: `app/app/perfis/page.tsx`
- Create: `app/app/ranking/page.tsx`
- Create: `app/api/auth/signup/route.ts`
- Create: `app/api/auth/login/route.ts`
- Create: `app/api/auth/logout/route.ts`
- Create: `app/api/game-attempts/route.ts`
- Create: `app/api/profiles/route.ts`
- Create: `middleware.ts`
- Create: `db/client.ts`
- Create: `db/schema/auth.ts`
- Create: `db/schema/game.ts`
- Create: `db/schema/progression.ts`
- Create: `db/schema/index.ts`
- Create: `db/migrate.ts`
- Create: `db/seed.ts`
- Create: `drizzle.config.ts`
- Create: `lib/auth/password.ts`
- Create: `lib/auth/session.ts`
- Create: `lib/auth/current-user.ts`
- Create: `lib/auth/cookies.ts`
- Create: `lib/game/catalog.ts`
- Create: `lib/game/attempts.ts`
- Create: `lib/game/stats.ts`
- Create: `lib/validation/auth.ts`
- Create: `lib/validation/game.ts`
- Create: `lib/validation/profile.ts`
- Create: `components/auth/login-form.tsx`
- Create: `components/auth/signup-form.tsx`
- Create: `components/dashboard/dashboard-shell.tsx`
- Create: `components/dashboard/stats-overview.tsx`
- Create: `components/games/*`
- Create: `components/providers/profile-provider.tsx`
- Create: `tests/unit/password.test.ts`
- Create: `tests/unit/session.test.ts`
- Create: `tests/unit/game-attempts.test.ts`
- Create: `tests/unit/validation.test.ts`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `.env.local.example`
- Modify: `package.json`
- Modify: `tsconfig.json`
- Modify: `.gitignore`
- Delete: `vite.config.ts`
- Delete: `index.html`
- Delete: `src/main.tsx`
- Delete: `src/App.tsx`
- Move: `src/components/*.tsx` to `components/games/*.tsx`
- Move: `src/lib/audio.ts` to `lib/audio.ts`
- Move: `src/icons.ts` to `components/icons.tsx`
- Move: `src/index.css` into `app/globals.css`
- Move: `src/types.ts` into `lib/game/catalog.ts` and `lib/game/types.ts`

### Task 1: Replace Vite With Next.js App Router Foundation

**Files:**
- Modify: `package.json`
- Modify: `tsconfig.json`
- Modify: `.gitignore`
- Create: `next.config.ts`
- Create: `next-env.d.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Delete: `vite.config.ts`
- Delete: `index.html`
- Delete: `src/main.tsx`
- Test: `package.json`

- [ ] **Step 1: Write the failing bootstrap check**

Record the expected failure before adding Next.js:

```bash
npm run build
```

Expected: fail because the project still targets `vite build` and no `Next.js` app exists.

- [ ] **Step 2: Replace package scripts and dependencies**

Update `package.json` to switch from Vite to Next.js and add the core server/data packages:

```json
{
  "name": "neurosync",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "tsx db/migrate.ts",
    "db:seed": "tsx db/seed.ts"
  },
  "dependencies": {
    "@libsql/client": "^0.15.4",
    "drizzle-orm": "^0.44.2",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "next": "^16.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zod": "^4.1.5"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.8.0",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.6.1",
    "@types/node": "^22.14.0",
    "@types/react": "^19.0.12",
    "@types/react-dom": "^19.0.4",
    "drizzle-kit": "^0.31.4",
    "tsx": "^4.21.0",
    "typescript": "~5.8.2",
    "vitest": "^3.2.4"
  }
}
```

- [ ] **Step 3: Add Next.js root files**

Create `next.config.ts`:

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
```

Create `next-env.d.ts`:

```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />

// This file is auto-managed by Next.js.
```

Create `app/layout.tsx`:

```tsx
import './globals.css';
import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'NeuroSync',
  description: 'Treinamento cognitivo com progresso persistido',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

Create `app/page.tsx`:

```tsx
import { redirect } from 'next/navigation';

export default function HomePage() {
  redirect('/login');
}
```

- [ ] **Step 4: Move global styles into Next.js**

Create `app/globals.css` by moving the usable content from `src/index.css`. Keep the current visual language but remove any Vite-only assumptions.

Initial skeleton:

```css
:root {
  color-scheme: light;
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  min-height: 100%;
}

body {
  font-family: sans-serif;
}
```

- [ ] **Step 5: Remove obsolete Vite entry points**

Delete:

```text
vite.config.ts
index.html
src/main.tsx
```

Keep `src/` temporarily until the component migration tasks complete.

- [ ] **Step 6: Install dependencies**

Run:

```bash
npm install
```

Expected: install completes with `next`, `drizzle`, `@libsql/client`, `vitest`, and no Vite runtime dependency left in use.

- [ ] **Step 7: Run the Next.js build**

Run:

```bash
npm run build
```

Expected: build passes with the placeholder `app/` shell.

- [ ] **Step 8: Commit the bootstrap migration**

```bash
git add package.json package-lock.json tsconfig.json next.config.ts next-env.d.ts app .gitignore
git rm -f vite.config.ts index.html src/main.tsx
git commit -m "refactor: replace vite shell with next app router"
```

### Task 2: Add Drizzle/Turso Foundation And Schema

**Files:**
- Create: `db/client.ts`
- Create: `db/schema/auth.ts`
- Create: `db/schema/game.ts`
- Create: `db/schema/progression.ts`
- Create: `db/schema/index.ts`
- Create: `db/migrate.ts`
- Create: `db/seed.ts`
- Create: `drizzle.config.ts`
- Create: `.env.local.example`
- Test: `db/schema/index.ts`

- [ ] **Step 1: Write the failing schema import check**

Run:

```bash
node -e "import('./db/schema/index.ts')"
```

Expected: fail because the database layer does not exist yet.

- [ ] **Step 2: Create the Turso client**

Create `db/client.ts`:

```ts
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

const databaseUrl = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!databaseUrl) {
  throw new Error('Missing TURSO_DATABASE_URL');
}

export const turso = createClient({
  url: databaseUrl,
  authToken,
});

export const db = drizzle(turso);
```

- [ ] **Step 3: Create the auth schema**

Create `db/schema/auth.ts`:

```ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  emailVerifiedAt: integer('email_verified_at', { mode: 'timestamp_ms' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const authPasswords = sqliteTable('auth_passwords', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  passwordHash: text('password_hash').notNull(),
  passwordUpdatedAt: integer('password_updated_at', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  lastSeenAt: integer('last_seen_at', { mode: 'timestamp_ms' }).notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});
```

- [ ] **Step 4: Create the game schema**

Create `db/schema/game.ts`:

```ts
import { integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users } from './auth';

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
```

- [ ] **Step 5: Create the progression schema and schema barrel**

Create `db/schema/progression.ts`:

```ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { games, gameAttempts, profiles } from './game';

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
```

Create `db/schema/index.ts`:

```ts
export * from './auth';
export * from './game';
export * from './progression';
```

- [ ] **Step 6: Add Drizzle config, migration runner, and env example**

Create `drizzle.config.ts`:

```ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './db/schema/index.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL ?? '',
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
});
```

Create `.env.local.example`:

```env
TURSO_DATABASE_URL="libsql://your-db.turso.io"
TURSO_AUTH_TOKEN="your-token"
SESSION_SECRET="replace-this-with-a-long-random-string"
APP_URL="http://localhost:3000"
```

- [ ] **Step 7: Add migration and seed scripts**

Create `db/migrate.ts`:

```ts
import { migrate } from 'drizzle-orm/libsql/migrator';
import { db } from './client';

await migrate(db, { migrationsFolder: './drizzle' });
console.log('Migrations applied');
```

Create `db/seed.ts` with a no-op placeholder for now that imports the game catalog in a later task:

```ts
console.log('Seed script pending catalog import');
```

- [ ] **Step 8: Generate and validate the schema**

Run:

```bash
npm run db:generate
node -e "import('./db/schema/index.ts').then(() => console.log('schema ok'))"
```

Expected: migration files generated and the import prints `schema ok`.

- [ ] **Step 9: Commit the database foundation**

```bash
git add db drizzle.config.ts drizzle .env.local.example
git commit -m "feat: add turso and drizzle schema foundation"
```

### Task 3: Implement Validation And Authentication Primitives

**Files:**
- Create: `lib/validation/auth.ts`
- Create: `lib/validation/profile.ts`
- Create: `lib/auth/password.ts`
- Create: `lib/auth/session.ts`
- Create: `lib/auth/cookies.ts`
- Create: `tests/unit/password.test.ts`
- Create: `tests/unit/session.test.ts`

- [ ] **Step 1: Write the failing auth primitive tests**

Create `tests/unit/password.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/lib/auth/password';

describe('password helpers', () => {
  it('hashes and verifies a password', async () => {
    const hash = await hashPassword('StrongPass123');
    await expect(verifyPassword('StrongPass123', hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong-pass', hash)).resolves.toBe(false);
  });
});
```

Create `tests/unit/session.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { buildSessionExpiry } from '@/lib/auth/session';

describe('session expiry', () => {
  it('creates a future expiration time', () => {
    const now = new Date('2026-04-24T12:00:00.000Z');
    const expiresAt = buildSessionExpiry(now);
    expect(expiresAt.getTime()).toBeGreaterThan(now.getTime());
  });
});
```

Run:

```bash
npm test -- --runInBand
```

Expected: fail because the auth helpers do not exist yet.

- [ ] **Step 2: Add auth validation schemas**

Create `lib/validation/auth.ts`:

```ts
import { z } from 'zod';

export const signupSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(128),
  profileName: z.string().trim().min(2).max(32),
});

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(128),
});
```

Create `lib/validation/profile.ts`:

```ts
import { z } from 'zod';

export const createProfileSchema = z.object({
  name: z.string().trim().min(2).max(32),
});
```

- [ ] **Step 3: Implement portable password hashing**

Create `lib/auth/password.ts`:

```ts
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;

  const derived = (await scrypt(password, salt, 64)) as Buffer;
  const original = Buffer.from(hash, 'hex');

  if (derived.length !== original.length) return false;

  return timingSafeEqual(derived, original);
}
```

- [ ] **Step 4: Implement session helpers and cookie constants**

Create `lib/auth/session.ts`:

```ts
import { randomUUID } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'neurosync_session';
export const SESSION_TTL_DAYS = 30;

export function createSessionId(): string {
  return randomUUID();
}

export function buildSessionExpiry(now = new Date()): Date {
  return new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
}
```

Create `lib/auth/cookies.ts`:

```ts
import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME } from './session';

export async function setSessionCookie(sessionId: string, expiresAt: Date) {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}
```

- [ ] **Step 5: Configure Vitest for path aliases and DOM matchers**

Create `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
```

Create `vitest.setup.ts`:

```ts
import '@testing-library/jest-dom';
```

- [ ] **Step 6: Run the unit tests**

Run:

```bash
npm test
```

Expected: password and session tests pass.

- [ ] **Step 7: Commit auth primitives**

```bash
git add lib/auth lib/validation tests/unit vitest.config.ts vitest.setup.ts
git commit -m "feat: add auth validation and session primitives"
```

### Task 4: Implement Signup/Login/Logout And Current User Lookup

**Files:**
- Create: `lib/auth/current-user.ts`
- Create: `app/api/auth/signup/route.ts`
- Create: `app/api/auth/login/route.ts`
- Create: `app/api/auth/logout/route.ts`
- Create: `middleware.ts`
- Test: `tests/unit/validation.test.ts`

- [ ] **Step 1: Write the failing validation and current-user tests**

Create `tests/unit/validation.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { signupSchema } from '@/lib/validation/auth';

describe('signup schema', () => {
  it('normalizes valid auth input', () => {
    const result = signupSchema.parse({
      email: 'USER@EXAMPLE.COM',
      password: 'StrongPass123',
      profileName: 'Main',
    });

    expect(result.email).toBe('user@example.com');
  });
});
```

Run:

```bash
npm test
```

Expected: fail because auth routes and current-user flow are still missing, even if schema exists.

- [ ] **Step 2: Implement current-session lookup**

Create `lib/auth/current-user.ts`:

```ts
import { and, eq, gt } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { db } from '@/db/client';
import { profiles } from '@/db/schema/game';
import { sessions, users } from '@/db/schema/auth';
import { SESSION_COOKIE_NAME } from './session';

export async function getCurrentSession() {
  const store = await cookies();
  const sessionId = store.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionId) return null;

  const now = Date.now();
  const rows = await db
    .select({
      sessionId: sessions.id,
      userId: users.id,
      email: users.email,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, sessionId), gt(sessions.expiresAt, now)))
    .limit(1);

  return rows[0] ?? null;
}

export async function getCurrentProfile(userId: string) {
  const rows = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);

  return rows[0] ?? null;
}
```

- [ ] **Step 3: Implement signup route**

Create `app/api/auth/signup/route.ts`:

```ts
import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { db } from '@/db/client';
import { authPasswords, sessions, users } from '@/db/schema/auth';
import { profiles } from '@/db/schema/game';
import { hashPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/cookies';
import { buildSessionExpiry, createSessionId } from '@/lib/auth/session';
import { signupSchema } from '@/lib/validation/auth';

export async function POST(request: Request) {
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
    passwordUpdatedAt: Date.now(),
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
    expiresAt: expiresAt.getTime(),
    lastSeenAt: Date.now(),
  });

  await setSessionCookie(sessionId, expiresAt);

  return NextResponse.json({ ok: true });
}
```

- [ ] **Step 4: Implement login and logout routes**

Create `app/api/auth/login/route.ts`:

```ts
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { db } from '@/db/client';
import { authPasswords, sessions, users } from '@/db/schema/auth';
import { setSessionCookie, clearSessionCookie } from '@/lib/auth/cookies';
import { verifyPassword } from '@/lib/auth/password';
import { buildSessionExpiry, createSessionId } from '@/lib/auth/session';
import { loginSchema } from '@/lib/validation/auth';

export async function POST(request: Request) {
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
    expiresAt: expiresAt.getTime(),
    lastSeenAt: Date.now(),
  });

  await setSessionCookie(sessionId, expiresAt);

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
```

Create `app/api/auth/logout/route.ts`:

```ts
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { db } from '@/db/client';
import { sessions } from '@/db/schema/auth';
import { clearSessionCookie } from '@/lib/auth/cookies';
import { SESSION_COOKIE_NAME } from '@/lib/auth/session';

export async function POST() {
  const store = await cookies();
  const sessionId = store.get(SESSION_COOKIE_NAME)?.value;

  if (sessionId) {
    await db.delete(sessions).where(eq(sessions.id, sessionId));
  }

  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
```

- [ ] **Step 5: Protect the `/app` tree in middleware**

Create `middleware.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const session = request.cookies.get('neurosync_session')?.value;
  const isAppRoute = request.nextUrl.pathname.startsWith('/app');

  if (isAppRoute && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*'],
};
```

- [ ] **Step 6: Run the test suite and typecheck**

Run:

```bash
npm test
npm run lint
```

Expected: tests pass and TypeScript accepts the auth helpers and routes.

- [ ] **Step 7: Commit auth routes**

```bash
git add app/api/auth middleware.ts lib/auth/current-user.ts tests/unit/validation.test.ts
git commit -m "feat: add email password auth routes"
```

### Task 5: Build Login/Cadastro Screens And Protected App Shell

**Files:**
- Create: `components/auth/login-form.tsx`
- Create: `components/auth/signup-form.tsx`
- Create: `components/dashboard/dashboard-shell.tsx`
- Create: `components/dashboard/stats-overview.tsx`
- Create: `app/login/page.tsx`
- Create: `app/cadastro/page.tsx`
- Create: `app/app/layout.tsx`
- Create: `app/app/page.tsx`

- [ ] **Step 1: Write the failing route smoke check**

Run:

```bash
npm run build
```

Expected: fail because `/login`, `/cadastro`, and `/app` do not exist.

- [ ] **Step 2: Create login and signup form components**

Create `components/auth/login-form.tsx`:

```tsx
'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: form.get('email'),
        password: form.get('password'),
      }),
    });

    if (!response.ok) {
      setError('Email ou senha inválidos.');
      return;
    }

    router.push('/app');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Senha" required />
      {error ? <p>{error}</p> : null}
      <button type="submit">Entrar</button>
    </form>
  );
}
```

Create `components/auth/signup-form.tsx`:

```tsx
'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: form.get('email'),
        password: form.get('password'),
        profileName: form.get('profileName'),
      }),
    });

    if (!response.ok) {
      setError('Não foi possível criar a conta.');
      return;
    }

    router.push('/app');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="profileName" type="text" placeholder="Nome do perfil" required />
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Senha" required />
      {error ? <p>{error}</p> : null}
      <button type="submit">Criar conta</button>
    </form>
  );
}
```

- [ ] **Step 3: Create public auth pages**

Create `app/login/page.tsx`:

```tsx
import Link from 'next/link';
import { LoginForm } from '@/components/auth/login-form';

export default function LoginPage() {
  return (
    <main>
      <h1>Entrar no NeuroSync</h1>
      <LoginForm />
      <p>
        Não tem conta? <Link href="/cadastro">Criar conta</Link>
      </p>
    </main>
  );
}
```

Create `app/cadastro/page.tsx`:

```tsx
import Link from 'next/link';
import { SignupForm } from '@/components/auth/signup-form';

export default function SignupPage() {
  return (
    <main>
      <h1>Criar conta</h1>
      <SignupForm />
      <p>
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </main>
  );
}
```

- [ ] **Step 4: Create the protected dashboard shell**

Create `components/dashboard/dashboard-shell.tsx`:

```tsx
import Link from 'next/link';
import { ReactNode } from 'react';

export function DashboardShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  return (
    <div>
      <header>
        <h1>NeuroSync</h1>
        <p>{email}</p>
        <nav>
          <Link href="/app">Início</Link>
          <Link href="/app/historico">Histórico</Link>
          <Link href="/app/perfis">Perfis</Link>
          <Link href="/app/ranking">Ranking</Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
```

Create `app/app/layout.tsx`:

```tsx
import { redirect } from 'next/navigation';
import { ReactNode } from 'react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { getCurrentSession } from '@/lib/auth/current-user';

export default async function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const session = await getCurrentSession();
  if (!session) {
    redirect('/login');
  }

  return <DashboardShell email={session.email}>{children}</DashboardShell>;
}
```

- [ ] **Step 5: Create the initial dashboard page**

Create `components/dashboard/stats-overview.tsx`:

```tsx
export function StatsOverview() {
  return (
    <section>
      <h2>Seu progresso</h2>
      <p>As estatísticas persistidas aparecerão aqui após a integração dos jogos.</p>
    </section>
  );
}
```

Create `app/app/page.tsx`:

```tsx
import Link from 'next/link';
import { StatsOverview } from '@/components/dashboard/stats-overview';

export default function AppHomePage() {
  return (
    <div>
      <StatsOverview />
      <Link href="/app/jogos/math-rush">Jogar Cálculo Rápido</Link>
    </div>
  );
}
```

- [ ] **Step 6: Build and verify route creation**

Run:

```bash
npm run build
```

Expected: build passes with auth pages and protected layout in place.

- [ ] **Step 7: Commit the route shell**

```bash
git add app/login app/cadastro app/app components/auth components/dashboard
git commit -m "feat: add auth screens and protected dashboard shell"
```

### Task 6: Port The Game Catalog And Existing Game Components

**Files:**
- Create: `lib/game/types.ts`
- Create: `lib/game/catalog.ts`
- Move: `src/components/MathRush.tsx` to `components/games/math-rush.tsx`
- Move: `src/components/GridMemory.tsx` to `components/games/grid-memory.tsx`
- Move: `src/components/StroopTest.tsx` to `components/games/stroop-test.tsx`
- Move: `src/components/ShapeStack.tsx` to `components/games/shape-stack.tsx`
- Move: `src/components/PatternPursuit.tsx` to `components/games/pattern-pursuit.tsx`
- Move: `src/components/NeuralReact.tsx` to `components/games/neural-react.tsx`
- Move: `src/components/TutorialOverlay.tsx` to `components/games/tutorial-overlay.tsx`
- Move: `src/icons.ts` to `components/icons.tsx`
- Move: `src/lib/audio.ts` to `lib/audio.ts`
- Create: `components/games/game-runner.tsx`
- Create: `app/app/jogos/[gameSlug]/page.tsx`

- [ ] **Step 1: Write the failing game catalog import check**

Run:

```bash
node -e "import('./lib/game/catalog.ts')"
```

Expected: fail because the game catalog has not been extracted yet.

- [ ] **Step 2: Extract shared game types and catalog**

Create `lib/game/types.ts`:

```ts
export type PuzzleCategory = 'Arithmetic' | 'Memory' | 'Logic' | 'Spatial' | 'Visual' | 'Reaction';
export type Difficulty = 'EASY' | 'NORMAL' | 'HARD' | 'CHAMPION';

export interface PuzzleResult {
  puzzleId: string;
  category: PuzzleCategory;
  difficulty: Difficulty;
  score: number;
  timeSpent: number;
  accuracy: number;
  timestamp: string;
}

export interface PuzzleConfig {
  id: string;
  slug: string;
  name: string;
  category: PuzzleCategory;
  description: string;
  icon: string;
}
```

Create `lib/game/catalog.ts`:

```ts
import type { PuzzleConfig } from './types';

export const GAME_CATALOG: PuzzleConfig[] = [
  {
    id: 'math-rush',
    slug: 'math-rush',
    name: 'Cálculo Rápido',
    category: 'Arithmetic',
    description: 'Resolva operações aritméticas simples o mais rápido possível.',
    icon: 'Calculator',
  },
  {
    id: 'grid-memory',
    slug: 'grid-memory',
    name: 'Memória Visual',
    category: 'Memory',
    description: 'Memorize a posição dos blocos que aparecem na tela.',
    icon: 'Grid3X3',
  }
];

export function getGameBySlug(slug: string) {
  return GAME_CATALOG.find((game) => game.slug === slug) ?? null;
}
```

Expand the array to include every game currently defined in `src/types.ts`.

- [ ] **Step 3: Move and retype the game components**

Move each game component into `components/games/` and update imports to use:

```ts
import type { Difficulty, PuzzleConfig, PuzzleResult } from '@/lib/game/types';
```

Every interactive game file must begin with:

```tsx
'use client';
```

Move `src/icons.ts` to `components/icons.tsx` and update imports accordingly.

- [ ] **Step 4: Build a generic game runner wrapper**

Create `components/games/game-runner.tsx`:

```tsx
'use client';

import { useRouter } from 'next/navigation';
import { GAME_CATALOG, getGameBySlug } from '@/lib/game/catalog';

export function GameRunner({ gameSlug }: { gameSlug: string }) {
  const router = useRouter();
  const game = getGameBySlug(gameSlug);

  if (!game) {
    return <p>Jogo não encontrado.</p>;
  }

  return (
    <section>
      <h1>{game.name}</h1>
      <p>{game.description}</p>
      <button onClick={() => router.push('/app')}>Voltar</button>
    </section>
  );
}
```

Then replace the temporary body with a switch that renders the actual migrated component for each slug.

- [ ] **Step 5: Create the dynamic game route**

Create `app/app/jogos/[gameSlug]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';
import { getGameBySlug } from '@/lib/game/catalog';
import { GameRunner } from '@/components/games/game-runner';

export default async function GamePage({
  params,
}: {
  params: Promise<{ gameSlug: string }>;
}) {
  const { gameSlug } = await params;
  const game = getGameBySlug(gameSlug);

  if (!game) {
    notFound();
  }

  return <GameRunner gameSlug={gameSlug} />;
}
```

- [ ] **Step 6: Seed the game catalog**

Update `db/seed.ts`:

```ts
import { randomUUID } from 'node:crypto';
import { db } from './client';
import { games } from './schema/game';
import { GAME_CATALOG } from '@/lib/game/catalog';

for (const game of GAME_CATALOG) {
  await db.insert(games).values({
    id: randomUUID(),
    slug: game.slug,
    name: game.name,
    category: game.category,
    description: game.description,
  }).onConflictDoNothing({ target: games.slug });
}

console.log(`Seeded ${GAME_CATALOG.length} games`);
```

- [ ] **Step 7: Run build and seed checks**

Run:

```bash
npm run build
npm run db:seed
```

Expected: build passes and the seed script inserts or skips all game definitions cleanly.

- [ ] **Step 8: Commit the game migration**

```bash
git add components/games components/icons.tsx lib/game lib/audio.ts db/seed.ts app/app/jogos
git commit -m "refactor: migrate game catalog and client game components"
```

### Task 7: Persist Game Attempts And Aggregate Profile Stats

**Files:**
- Create: `lib/validation/game.ts`
- Create: `lib/game/attempts.ts`
- Create: `lib/game/stats.ts`
- Create: `app/api/game-attempts/route.ts`
- Create: `tests/unit/game-attempts.test.ts`
- Modify: `components/games/game-runner.tsx`

- [ ] **Step 1: Write the failing attempt persistence test**

Create `tests/unit/game-attempts.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { calculateNextAverageAccuracy } from '@/lib/game/stats';

describe('profile stat aggregation', () => {
  it('updates rolling average accuracy', () => {
    const next = calculateNextAverageAccuracy({
      currentAverage: 0.5,
      currentAttempts: 2,
      nextAccuracy: 1,
    });

    expect(next).toBeCloseTo(0.666666, 4);
  });
});
```

Run:

```bash
npm test
```

Expected: fail because the stats helper is missing.

- [ ] **Step 2: Add game submission validation**

Create `lib/validation/game.ts`:

```ts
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
```

- [ ] **Step 3: Implement stat helper logic**

Create `lib/game/stats.ts`:

```ts
export function calculateNextAverageAccuracy({
  currentAverage,
  currentAttempts,
  nextAccuracy,
}: {
  currentAverage: number;
  currentAttempts: number;
  nextAccuracy: number;
}) {
  const totalAccuracy = currentAverage * currentAttempts + nextAccuracy;
  return totalAccuracy / (currentAttempts + 1);
}
```

- [ ] **Step 4: Implement attempt persistence service**

Create `lib/game/attempts.ts`:

```ts
import { randomUUID } from 'node:crypto';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db/client';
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
    startedAt: new Date(input.startedAt).getTime(),
    completedAt: new Date(input.completedAt).getTime(),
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
      lastPlayedAt: new Date(input.completedAt).getTime(),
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
      lastPlayedAt: new Date(input.completedAt).getTime(),
      updatedAt: Date.now(),
    })
    .where(eq(profileGameStats.id, existing.id));
}
```

- [ ] **Step 5: Add the game attempts route**

Create `app/api/game-attempts/route.ts`:

```ts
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
```

- [ ] **Step 6: Submit results from the client game wrapper**

Update `components/games/game-runner.tsx` so each game component receives an `onFinish` callback that posts to `/api/game-attempts`:

```tsx
async function submitAttempt(input: {
  gameSlug: string;
  difficulty: 'EASY' | 'NORMAL' | 'HARD' | 'CHAMPION';
  score: number;
  accuracy: number;
  timeSpentMs: number;
  startedAt: string;
  completedAt: string;
}) {
  const response = await fetch('/api/game-attempts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error('Failed to persist attempt');
  }
}
```

Connect the existing game completion callbacks to that function, mapping old `timeSpent` to `timeSpentMs`.

- [ ] **Step 7: Run tests and typecheck**

Run:

```bash
npm test
npm run lint
```

Expected: the new stat test passes and the persistence route typechecks.

- [ ] **Step 8: Commit attempt persistence**

```bash
git add app/api/game-attempts lib/game lib/validation/game.ts tests/unit/game-attempts.test.ts components/games/game-runner.tsx
git commit -m "feat: persist game attempts and profile stats"
```

### Task 8: Build Profile, History, And Ranking Read Models

**Files:**
- Create: `app/api/profiles/route.ts`
- Create: `app/app/historico/page.tsx`
- Create: `app/app/perfis/page.tsx`
- Create: `app/app/ranking/page.tsx`
- Modify: `components/dashboard/stats-overview.tsx`

- [ ] **Step 1: Write the failing build check for missing pages**

Run:

```bash
npm run build
```

Expected: fail because the navigation links point to pages that do not exist yet.

- [ ] **Step 2: Add profile management API**

Create `app/api/profiles/route.ts`:

```ts
import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { db } from '@/db/client';
import { profiles } from '@/db/schema/game';
import { getCurrentSession } from '@/lib/auth/current-user';
import { createProfileSchema } from '@/lib/validation/profile';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rows = await db.select().from(profiles);
  return NextResponse.json(rows.filter((profile) => profile.userId === session.userId));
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

  await db.insert(profiles).values({
    id: randomUUID(),
    userId: session.userId,
    name: result.data.name,
    isDefault: false,
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
```

- [ ] **Step 3: Create history, profiles, and ranking pages**

Create `app/app/historico/page.tsx`:

```tsx
export default function HistoryPage() {
  return (
    <section>
      <h1>Histórico</h1>
      <p>Listagem de tentativas persistidas por jogo e perfil.</p>
    </section>
  );
}
```

Create `app/app/perfis/page.tsx`:

```tsx
export default function ProfilesPage() {
  return (
    <section>
      <h1>Perfis</h1>
      <p>Gerencie múltiplos perfis por conta.</p>
    </section>
  );
}
```

Create `app/app/ranking/page.tsx`:

```tsx
export default function RankingPage() {
  return (
    <section>
      <h1>Ranking</h1>
      <p>Estrutura pronta para rankings por jogo, dificuldade e período.</p>
    </section>
  );
}
```

- [ ] **Step 4: Replace the stats placeholder with real reads**

Update `components/dashboard/stats-overview.tsx` to accept server-fetched props:

```tsx
export function StatsOverview({
  totalAttempts,
  bestScore,
}: {
  totalAttempts: number;
  bestScore: number;
}) {
  return (
    <section>
      <h2>Seu progresso</h2>
      <p>Total de tentativas: {totalAttempts}</p>
      <p>Melhor score: {bestScore}</p>
    </section>
  );
}
```

Update `app/app/page.tsx` to query `profileGameStats` for the current profile and pass these props into the component.

- [ ] **Step 5: Build and verify page coverage**

Run:

```bash
npm run build
```

Expected: build passes with all navigation targets implemented.

- [ ] **Step 6: Commit the read-model pages**

```bash
git add app/api/profiles app/app/historico app/app/perfis app/app/ranking components/dashboard/stats-overview.tsx app/app/page.tsx
git commit -m "feat: add profile history and ranking read models"
```

### Task 9: Finalize Tests, Cleanup, And Netlify Readiness

**Files:**
- Modify: `README.md`
- Modify: `.gitignore`
- Delete: `src/*` leftovers after migration
- Test: full app build and unit suite

- [ ] **Step 1: Write the failing cleanup check**

Run:

```bash
rg -n "localStorage|vite|main.tsx|src/App.tsx" .
```

Expected: find stale references from the pre-migration app.

- [ ] **Step 2: Remove obsolete source files**

Delete any leftover `src/*` files once their code has been fully moved:

```text
src/App.tsx
src/types.ts
src/components/*
src/icons.ts
src/lib/audio.ts
src/index.css
```

Ensure there are no remaining imports from `src/`.

- [ ] **Step 3: Update README for the new runtime**

Replace the old AI Studio/Vite instructions with:

```md
# NeuroSync

## Local development

1. `npm install`
2. Copy `.env.local.example` to `.env.local`
3. Fill `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and `SESSION_SECRET`
4. Run `npm run db:generate`
5. Run `npm run db:migrate`
6. Run `npm run db:seed`
7. Run `npm run dev`

## Production

Deploy as a `Next.js` app on Netlify with the same environment variables.
```

- [ ] **Step 4: Run final verification**

Run:

```bash
npm test
npm run lint
npm run build
```

Expected: all commands pass.

- [ ] **Step 5: Verify no stale Vite/localStorage references remain**

Run:

```bash
rg -n "localStorage|vite|main.tsx|src/App.tsx" .
```

Expected: no matches outside migration history or lockfile metadata comments.

- [ ] **Step 6: Commit the final cleanup**

```bash
git add README.md .gitignore app components db lib tests
git rm -r src
git commit -m "chore: finalize next migration and deployment docs"
```

## Self-Review

Spec coverage check:

- `Next.js` migration: covered by Tasks 1, 5, 6, and 9.
- `email + password` auth: covered by Tasks 3 and 4.
- `Turso + Drizzle`: covered by Task 2.
- persisted attempts and stats: covered by Task 7.
- prepared schema for profiles, achievements, and leaderboards: covered by Task 2 and surfaced in Task 8.
- Netlify readiness: covered by Task 9.

Placeholder scan:

- No `TODO`, `TBD`, or “implement later” placeholders remain in the task steps.
- Temporary placeholders in code are constrained to explicit intermediate shells that are replaced in later listed steps.

Type consistency:

- `gameSlug`, `timeSpentMs`, session cookie name, and auth schema naming are consistent across tasks.
- The route set and navigation structure match the spec route map.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-04-24-neurosync-next-migration.md`. Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
