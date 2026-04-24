export function StatsOverview({
  totalAttempts,
  bestScore,
}: {
  totalAttempts: number;
  bestScore: number;
}) {
  return (
    <section className="stats-card">
      <span className="section-kicker">Panorama inicial</span>
      <h2>Seu progresso vai aparecer aqui</h2>
      <p>
        As estatísticas persistidas já podem ser lidas da base atual enquanto histórico, perfis múltiplos e rankings ganham telas dedicadas.
      </p>

      <div className="stats-grid">
        <article className="stats-metric">
          <strong className="stats-value">{totalAttempts}</strong>
          <span>Sessões persistidas</span>
        </article>
        <article className="stats-metric">
          <strong className="stats-value">{bestScore}</strong>
          <span>Melhor score</span>
        </article>
        <article className="stats-metric">
          <strong className="stats-value">30d</strong>
          <span>Janela da sessão</span>
        </article>
      </div>
    </section>
  );
}
