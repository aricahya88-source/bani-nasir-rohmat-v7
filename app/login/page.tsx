import { redirect } from 'next/navigation';
import { LogIn } from 'lucide-react';
import { loginAction } from '@/app/actions/auth';
import { getCurrentUser } from '@/lib/session';
import { ThemeToggle } from '@/components/ThemeToggle';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect('/dashboard');
  const params = await searchParams;

  return (
    <main className="login-page">
      <div className="login-theme-toggle"><ThemeToggle /></div>
      <form action={loginAction} className="card login-card">
        <div className="brand login-brand" style={{ color: 'var(--text)' }}>
          <span className="brand-mark brand-mark-text" aria-hidden="true">NR</span>
          <span>
            <strong>Bani Nasir & Rohmat</strong>
            <small style={{ color: 'var(--muted)' }}>Sistem silsilah keluarga</small>
          </span>
        </div>
        <div>
          <h1>Masuk</h1>
          <p style={{ color: 'var(--muted)' }}>Gunakan username/email admin atau anggota keluarga.</p>
        </div>
        {params.error ? <div className="alert">Email atau password tidak sesuai.</div> : null}
        <label>
          Username / Email
          <input name="email" required autoComplete="username" />
        </label>
        <label>
          Password
          <input type="password" name="password" required autoComplete="current-password" />
        </label>
        <button className="button primary" type="submit">
          <LogIn size={17} strokeWidth={2.2} aria-hidden="true" />
          Masuk
        </button>
      </form>
    </main>
  );
}
