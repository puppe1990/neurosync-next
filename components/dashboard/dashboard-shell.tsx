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
    <div className="page-shell">
      <div className="dashboard-shell">
        <header className="dashboard-header">
          <div className="dashboard-topline">
            <span className="section-kicker">Cockpit cognitivo</span>
            <span className="dashboard-email">{email}</span>
          </div>

          <div>
            <h1 className="dashboard-brand">NeuroSync</h1>
            <p className="dashboard-subtle">Seu hub protegido para progresso, jogos e evolução persistida.</p>
          </div>

          <nav className="dashboard-nav" aria-label="Navegação principal">
            <Link href="/app">Início</Link>
            <Link href="/app/historico">Histórico</Link>
            <Link href="/app/perfis">Perfis</Link>
            <Link href="/app/ranking">Ranking</Link>
          </nav>
        </header>

        <main className="dashboard-main">{children}</main>
      </div>
    </div>
  );
}
