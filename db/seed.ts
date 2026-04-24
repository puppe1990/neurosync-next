import { randomUUID } from 'node:crypto';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { getDb } from './client';
import { games } from './schema/game';
import { GAME_CATALOG } from '@/lib/game/catalog';

await migrate(getDb(), { migrationsFolder: './drizzle' });

for (const game of GAME_CATALOG) {
  await getDb()
    .insert(games)
    .values({
      id: randomUUID(),
      slug: game.slug,
      name: game.name,
      category: game.category,
      description: game.description,
    })
    .onConflictDoNothing({ target: games.slug });
}

console.log(`Seeded ${GAME_CATALOG.length} games`);
