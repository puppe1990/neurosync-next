import Link from 'next/link';
import { SignupForm } from '@/components/auth/signup-form';

export default function SignupPage() {
  return (
    <main className="page-shell">
      <div className="auth-grid">
        <section className="auth-hero" aria-label="Criar conta no NeuroSync">
          <span className="auth-kicker">Nova conta</span>
          <h1>Monte seu perfil de treinamento.</h1>
          <p>
            Crie seu acesso para destravar sessões persistidas, acompanhar evolução e preparar o terreno para perfis múltiplos e tabelas de ranking.
          </p>

          <div className="auth-badges" aria-label="Benefícios da conta">
            <div className="auth-badge">
              <strong>Perfil</strong>
              <span>identidade no jogo</span>
            </div>
            <div className="auth-badge">
              <strong>Streak</strong>
              <span>evolução contínua</span>
            </div>
            <div className="auth-badge">
              <strong>Histórico</strong>
              <span>sessões futuras</span>
            </div>
          </div>
        </section>

        <section className="auth-card" aria-labelledby="signup-title">
          <div className="auth-card-header">
            <span className="section-kicker">Cadastro</span>
            <h1 id="signup-title">Criar conta</h1>
            <p>Escolha um nome de perfil, informe seu email e defina uma senha forte.</p>
          </div>

          <SignupForm />

          <p className="auth-switch">
            Já tem conta? <Link href="/login">Entrar</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
