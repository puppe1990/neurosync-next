# NeuroSync

## Local development

1. `npm install`
2. Copy `.env.local.example` to `.env.local`
3. Fill `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and `SESSION_SECRET`
4. Run `npm run db:generate`
5. Run `npm run db:migrate`
6. Run `npm run db:seed`
7. Run `npm run dev`

If you do not provide `TURSO_DATABASE_URL` locally, the app falls back to `file:./neurosync.local.db` for development-only database commands.

## Production

Deploy as a `Next.js` app on Netlify with the same environment variables.
