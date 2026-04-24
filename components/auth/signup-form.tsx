'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: form.get('email'),
        password: form.get('password'),
        profileName: form.get('profileName'),
      }),
    });

    if (!response.ok) {
      setError('Não foi possível criar a conta.');
      return;
    }

    router.push('/app');
    router.refresh();
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="field-group">
        <label className="field-label" htmlFor="signup-profile-name">
          Perfil
        </label>
        <input className="field-input" id="signup-profile-name" name="profileName" type="text" placeholder="Seu nome no jogo" required />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="signup-email">
          Email
        </label>
        <input className="field-input" id="signup-email" name="email" type="email" placeholder="voce@exemplo.com" required />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="signup-password">
          Senha
        </label>
        <input className="field-input" id="signup-password" name="password" type="password" placeholder="No mínimo 8 caracteres" required />
      </div>

      {error ? <p className="auth-error">{error}</p> : null}

      <button className="brutalist-button auth-submit" type="submit">
        Criar conta
      </button>
    </form>
  );
}
