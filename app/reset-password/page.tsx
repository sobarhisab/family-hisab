'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [checking, setChecking] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setError('Supabase configuration is missing.');
      setChecking(false);
      return;
    }

    let active = true;
    let redirectTimer: ReturnType<typeof setTimeout> | null = null;

    const init = async () => {
      const url = new URL(window.location.href);
      const code = url.searchParams.get('code');

      if (code) {
        const { error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
        if (active && exchangeErr) {
          setError('Invalid or expired reset link. Please request a new one.');
        }
      }

      const { data } = await supabase.auth.getSession();
      if (active) {
        setHasSession(Boolean(data.session));
        if (!data.session && !code) {
          setError('Open this page from the password reset link sent to your email.');
        }
        setChecking(false);
      }
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || Boolean(session)) {
        setHasSession(true);
        setError('');
        setMsg('Enter your new password below.');
      }
    });

    return () => {
      active = false;
      if (redirectTimer) clearTimeout(redirectTimer);
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setError('');
    setMsg('');

    if (!hasSession) {
      setError('No active recovery session found. Please use a fresh reset link.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    if (err) {
      setLoading(false);
      setError(err.message);
      return;
    }

    await supabase.auth.signOut();
    setLoading(false);
    setHasSession(false);
    setMsg('Password updated! Redirecting to login...');
    setTimeout(() => {
      window.location.href = '/';
    }, 1500);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-4">
      <form
        onSubmit={handleUpdate}
        className="w-full max-w-sm space-y-3 bg-slate-900 p-6 rounded-2xl border border-slate-800"
      >
        <h1 className="text-lg font-bold">Reset Password</h1>
        {checking && <p className="text-xs text-slate-400">Verifying reset link...</p>}
        {msg && <p className="text-xs text-emerald-400">{msg}</p>}
        {error && <p className="text-xs text-rose-400">{error}</p>}
        <input
          type="password"
          placeholder="New password (min 8 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          required
        />
        <input
          type="password"
          placeholder="Confirm new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          required
        />
        <button
          type="submit"
          disabled={loading || checking || !hasSession}
          className="w-full py-2.5 rounded-xl bg-indigo-600 font-semibold text-sm disabled:opacity-50"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
