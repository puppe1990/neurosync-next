'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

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
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="field-group">
        <label className="field-label" htmlFor="login-email">
          Email
        </label>
        <input className="field-input" id="login-email" name="email" type="email" placeholder="voce@exemplo.com" required />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="login-password">
          Senha
        </label>
        <input className="field-input" id="login-password" name="password" type="password" placeholder="Sua senha" required />
      </div>

      {error ? <p className="auth-error">{error}</p> : null}

      <button className="brutalist-button auth-submit" type="submit">
        Entrar no treino
      </button>
    </form>
  );
}
