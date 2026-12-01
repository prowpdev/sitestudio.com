import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';

interface AdminAuthGateProps {
  onAuthenticated: (token: string) => void;
  onBack: () => void;
}

type AuthMode = 'loading' | 'unclaimed' | 'claimed' | 'env';

export function AdminAuthGate({ onAuthenticated, onBack }: AdminAuthGateProps) {
  const [mode, setMode] = useState<AuthMode>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.mode) {
          setMode(data.mode);
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to reach server authentication status.');
          setMode('env');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (mode === 'unclaimed') {
      if (password.length < 6) {
        setError('Please choose a passcode of at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passcodes do not match.');
        return;
      }
    } else if (!password) {
      setError('Enter your admin passcode to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setPassword('');
      setConfirmPassword('');
      onAuthenticated(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Site</span>
          </button>
          <span className="text-xs text-slate-500 font-medium">Admin Studio</span>
        </div>

        <div className="space-y-2">
          <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
            {mode === 'unclaimed' ? (
              <KeyRound className="w-5 h-5" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            {mode === 'unclaimed'
              ? 'Set Admin Studio Passcode'
              : 'Sign In to Admin Studio'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {mode === 'unclaimed'
              ? 'First-run setup: create a secure passcode to lock page editing, SEO updates, and analytics access. You can also set ADMIN_PASSCODE in project secrets.'
              : 'Enter your Admin Studio passcode to manage industry pages, content blocks, SEO metadata, and traffic analytics.'}
          </p>
        </div>

        {mode === 'loading' ? (
          <div className="space-y-3 py-4">
            <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
            <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">
                {mode === 'unclaimed' ? 'New Admin Passcode (min 6 chars)' : 'Admin Passcode'}
              </span>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </label>

            {mode === 'unclaimed' && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700">Confirm Passcode</span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </label>
            )}

            {error && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Verifying...'
                  : mode === 'unclaimed'
                  ? 'Save Passcode & Enter Studio'
                  : 'Unlock Admin Studio'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
