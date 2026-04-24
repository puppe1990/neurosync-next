import { notFound } from 'next/navigation';
import { GameRunner } from '@/components/games/game-runner';
import { getGameBySlug } from '@/lib/game/catalog';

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

  return (
    <section className="stats-card">
      <span className="section-kicker">{game.category}</span>
      <h2>{game.name}</h2>
      <p>{game.description}</p>
      <GameRunner category={game.category} gameSlug={game.slug as never} tutorial={game.tutorial} />
    </section>
  );
}
