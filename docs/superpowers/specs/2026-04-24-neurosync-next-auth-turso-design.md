# NeuroSync Next/Auth/Turso Design

## Context

The current `neurosync` application is a single-page React/Vite app with no real backend. User progress is stored in `localStorage`, there is no authentication layer, and game results are transient application state until they are serialized locally.

The requested change is larger than a feature patch. It is a product-architecture migration:

- move the app to `Next.js`
- add authentication with `email + password`
- persist game data in a real database
- use `Turso` with `Drizzle`
- deploy on `Netlify`
- leave the data model ready for future ranking, achievements, and multiple profiles per account

## Goals

- Replace the current SPA shell with a `Next.js` application using the App Router.
- Add account creation and login with `email + password`.
- Persist users, sessions, profiles, game attempts, and aggregate stats in `Turso`.
- Preserve and reuse the existing game logic where possible by moving the minigames into client components.
- Prepare the schema for future ranking, achievements, and multi-profile support without forcing all future product logic into the first delivery.

## Non-Goals

- No OAuth providers in the first version.
- No passkeys, MFA, or magic-link login.
- No full competitive ranking product in the first version.
- No complete achievements engine UI in the first version.
- No attempt to keep `localStorage` as a source of truth after migration.

## Recommended Approach

Use `Next.js` App Router as the single application runtime, with custom minimal authentication implemented directly in the app. Use `Turso` as the primary database and `Drizzle` for schema, migrations, and typed access.

This approach is preferred over adding a separate `Express` API because the request already includes a framework migration and the main requirement is tight integration between UI, auth, and persistence. It is also preferred over introducing a large authentication abstraction because the product only needs `email + password`, session cookies, and predictable server-side route protection.

## Architecture

The application will be split into three layers:

1. UI layer: `Next.js` pages, layouts, and client game components.
2. Server layer: auth functions, protected route access, result ingestion, profile loading, and stat aggregation.
3. Data layer: `Drizzle` schema and queries on top of `Turso`.

The client will hold only transient gameplay state during a session. Any user identity, profile selection, progress history, streak, best score, and challenge completion status will be loaded from the server and persisted to the database.

## Application Structure

Target structure:

- `app/`
- `components/`
- `components/games/`
- `db/`
- `db/schema/`
- `lib/`
- `lib/auth/`
- `lib/game/`
- `lib/validation/`

Suggested route map:

- `/login`
- `/cadastro`
- `/app`
- `/app/jogos/[gameSlug]`
- `/app/perfis`
- `/app/historico`
- `/app/ranking`

Suggested responsibility split:

- `app/*`: route composition, layout, loading, error boundaries
- `components/games/*`: existing puzzle gameplay adapted for client rendering in Next.js
- `lib/auth/*`: password hashing, session creation, cookie helpers, current-user lookup
- `lib/game/*`: game catalog, submission validation, score/stat update rules
- `db/schema/*`: table definitions
- `db/*`: client and migration config

## Authentication Design

Authentication will be implemented as first-party session auth with database-backed sessions and a secure cookie.

### Sign Up

- user submits `email`, `password`, and initial profile name
- server validates input
- server creates `users` row
- server creates `auth_passwords` row with password hash
- server creates initial `profiles` row linked to the user
- server creates a session
- server sets a secure `httpOnly` session cookie

### Sign In

- user submits `email` and `password`
- server loads credentials by email
- server verifies password hash
- server creates a new session row
- server sets the session cookie

### Sign Out

- server invalidates the session row
- cookie is deleted

### Session Model

- sessions are database-backed, not JWT-backed
- cookie stores a session identifier only
- session expiration is renewable on active use
- cookie should be `httpOnly`, `secure` in production, and `sameSite=lax`

### Password Storage

Use a strong password hashing function such as `argon2id` or `scrypt`. The implementation choice must be compatible with the Netlify runtime selected for the app. Raw passwords are never logged, stored, or echoed back to the client.

## Data Model

The schema should support current needs and future growth.

### Core Tables

#### `users`

Global account identity.

Fields:

- `id`
- `email` unique
- `email_verified_at` nullable
- `created_at`
- `updated_at`

#### `auth_passwords`

Local credential record for email/password login.

Fields:

- `user_id` primary and foreign key to `users`
- `password_hash`
- `password_updated_at`
- `created_at`

#### `sessions`

Persistent sessions for cookie authentication.

Fields:

- `id`
- `user_id`
- `expires_at`
- `last_seen_at`
- `created_at`
- `ip_address` nullable
- `user_agent` nullable

#### `profiles`

Profiles attached to one account. This enables future multiple profiles per user.

Fields:

- `id`
- `user_id`
- `name`
- `avatar_seed` nullable
- `is_default`
- `created_at`
- `updated_at`

#### `games`

Catalog of available games.

Fields:

- `id`
- `slug` unique
- `name`
- `category`
- `description`
- `is_active`
- `created_at`

### Gameplay Tables

#### `game_attempts`

One completed game run.

Fields:

- `id`
- `profile_id`
- `game_id`
- `difficulty`
- `score`
- `accuracy`
- `time_spent_ms`
- `started_at`
- `completed_at`
- `metadata_json` nullable

#### `game_attempt_events`

Optional granular event stream for future analytics, replay, or deeper scoring logic.

Fields:

- `id`
- `attempt_id`
- `event_type`
- `event_index`
- `payload_json`
- `created_at`

#### `profile_game_stats`

Materialized aggregates for fast reads.

Fields:

- `id`
- `profile_id`
- `game_id`
- `best_score`
- `total_attempts`
- `total_play_time_ms`
- `average_accuracy`
- `current_streak`
- `last_played_at`
- `updated_at`

### Progression Tables

#### `achievements`

Achievement definitions.

Fields:

- `id`
- `code` unique
- `name`
- `description`
- `game_id` nullable
- `rule_type`
- `rule_config_json`
- `created_at`

#### `profile_achievements`

Achievement unlocks by profile.

Fields:

- `id`
- `profile_id`
- `achievement_id`
- `unlocked_at`
- `progress_json` nullable

### Ranking Tables

#### `leaderboards`

Leaderboard definitions by game and time scope.

Fields:

- `id`
- `game_id`
- `scope`
- `difficulty` nullable
- `period_key` nullable
- `created_at`

#### `leaderboard_entries`

Computed or stored leaderboard rows.

Fields:

- `id`
- `leaderboard_id`
- `profile_id`
- `score`
- `rank`
- `attempt_id` nullable
- `created_at`

## Data Flow

### Loading the App

- request arrives with session cookie
- server resolves current session
- server loads user and default or selected profile
- server renders authenticated app routes with user/profile context

### Completing a Game

- client game component runs locally for responsiveness
- on completion, client submits a typed payload to a server endpoint or server action
- server validates the payload
- server writes `game_attempts`
- server updates `profile_game_stats`
- server optionally evaluates achievements
- server returns updated summary state for the UI

### Ranking

Ranking is not a first-delivery UI priority, but the schema supports it. The first implementation may either defer population entirely or populate minimal leaderboard rows at attempt completion time if the query cost is acceptable.

## Migration Strategy

This should be treated as a structured migration, not a direct file-by-file port.

### Frontend

- move away from the current single `App.tsx` view state model
- create real route boundaries in `Next.js`
- extract current game components into `components/games/*`
- keep the interactive game logic in client components
- convert surrounding menu, stats, and profile areas into server-driven screens

### Persistence

- remove `localStorage` as the source of truth for stats and streaks
- allow temporary client state only during live gameplay
- fetch profile stats, history, and best scores from the database

### Seed Data

Seed the `games` table with the catalog currently represented in `src/types.ts`, keeping stable slugs and categories so gameplay components can map to persisted records.

## Error Handling

Auth and gameplay writes must fail predictably.

- invalid email/password returns a generic auth failure
- duplicate email on sign-up returns a user-safe validation message
- invalid or expired session redirects to login
- invalid game submission payload is rejected server-side
- database write failures return a safe failure state and do not leave partial UI assumptions on the client

Game result writes should be atomic enough that an attempt and its aggregate stat update do not diverge. If the database/client combination does not support the desired transaction semantics for a given flow, the write path must be designed to remain idempotent and repairable.

## Validation

Validate at both boundaries:

- auth forms: email shape, password minimum policy, profile name constraints
- gameplay submissions: known game slug/id, difficulty enum, numeric ranges for score/accuracy/time, metadata schema where present

Use shared schemas so client and server agree on payload shape.

## Testing Strategy

Testing must cover the migration-critical paths:

- auth: sign up, sign in, sign out, invalid password, protected route access
- session handling: cookie issuance, expiry behavior, invalidation
- db: schema migrations and core queries
- game persistence: attempt submission updates history and aggregate stats
- route protection: unauthenticated users cannot access app routes
- regression checks: current games still run and submit valid results

## Deployment and Environment

The target deploy platform is `Netlify`.

Required environment variables:

- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `SESSION_SECRET`
- `NEXT_PUBLIC_APP_NAME` optional
- `APP_URL` if needed for canonical URL or cookie behavior

The implementation must remain compatible with the chosen Netlify Next.js runtime. Any password hashing library or session helper used in the app must work in that runtime without requiring unsupported native assumptions.

## Open Design Decisions Resolved

- auth method: `email + password` only
- framework direction: migrate to `Next.js`
- database: `Turso`
- ORM/migrations: `Drizzle`
- future-proofing: schema should support ranking, achievements, and multiple profiles
- deploy target: `Netlify`
- auth abstraction: no `Lucia`

## Final Recommendation

Build a new `Next.js` App Router application structure in this repository, reuse the existing game components as client modules, implement first-party session auth with `email + password`, and move all durable state to `Turso` via `Drizzle`.

The first delivery should ship:

- sign up
- sign in
- sign out
- protected app area
- profile creation and default profile selection
- persisted game attempts
- persisted best scores and profile stats
- database-ready support for leaderboards and achievements

This gives the project a clean server-backed foundation without overcommitting the initial release to every future feature.
