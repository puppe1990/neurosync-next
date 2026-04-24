import Link from 'next/link';
import { LoginForm } from '@/components/auth/login-form';

export default function LoginPage() {
  return (
    <main className="page-shell">
      <div className="auth-grid">
        <section className="auth-hero" aria-label="Introdução ao NeuroSync">
          <span className="auth-kicker">Treino cognitivo persistido</span>
          <h1>Entre no cockpit do seu cérebro.</h1>
          <p>
            Continue sua rotina de jogos com progresso salvo, histórico de sessões e uma base pronta para perfis, achievements e ranking.
          </p>

          <div className="auth-badges" aria-label="Destaques da plataforma">
            <div className="auth-badge">
              <strong>6</strong>
              <span>módulos preparados</span>
            </div>
            <div className="auth-badge">
              <strong>Turso</strong>
              <span>persistência pronta</span>
            </div>
            <div className="auth-badge">
              <strong>App Router</strong>
              <span>base Next.js ativa</span>
            </div>
          </div>
        </section>

        <section className="auth-card" aria-labelledby="login-title">
          <div className="auth-card-header">
            <span className="section-kicker">Acesso</span>
            <h1 id="login-title">Entrar no NeuroSync</h1>
            <p>Use seu email e senha para abrir a área protegida de treino.</p>
          </div>

          <LoginForm />

          <p className="auth-switch">
            Não tem conta? <Link href="/cadastro">Criar conta</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
