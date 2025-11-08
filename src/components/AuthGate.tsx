import { FormEvent, useEffect, useState } from 'react';

import { useAuth } from '../hooks';

type AuthMode = 'signin' | 'signup';

const AuthScreen = ({ initialMode }: { initialMode: AuthMode }) => {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const toggleModeLabel = mode === 'signin' ? 'Create an account' : 'Already have an account?';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === 'signup') {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Unable to complete request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-slate-900/80 p-8 shadow-lg">
        <h1 className="text-2xl font-semibold text-white">House Wage</h1>
        <p className="mt-1 text-sm text-slate-400">
          {mode === 'signin'
            ? 'Sign in to access your household budgets.'
            : 'Create an account to start tracking budgets.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm text-slate-300">
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="block text-sm text-slate-300">
            Password
            <input
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
              placeholder="••••••••"
              required
            />
          </label>

          {mode === 'signup' && (
            <label className="block text-sm text-slate-300">
              Confirm password
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                placeholder="••••••••"
                required
              />
            </label>
          )}

          {error && (
            <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-xs text-rose-300">{error}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-3xl bg-brand-primary px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode(mode === 'signin' ? 'signup' : 'signin');
            }}
            className="font-semibold uppercase tracking-wider text-brand-primary hover:text-brand-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          >
            {toggleModeLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const { status, isAuthenticated } = useAuth();
  const initialMode: AuthMode = 'signup';

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200">
        <p>Loading…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen initialMode={initialMode} />;
  }

  return <>{children}</>;
};
