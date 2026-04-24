import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

function getDatabaseUrl() {
  const databaseUrl = process.env.TURSO_DATABASE_URL;

  if (!databaseUrl) {
    return 'file:./neurosync.local.db';
  }

  return databaseUrl;
}

export function getTursoClient() {
  const databaseUrl = getDatabaseUrl();
  return createClient({
    url: databaseUrl,
    authToken: databaseUrl.startsWith('file:') ? undefined : process.env.TURSO_AUTH_TOKEN,
  });
}

export function getDb() {
  return drizzle(getTursoClient());
}
