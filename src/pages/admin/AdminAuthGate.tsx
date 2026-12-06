import React, { useState } from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { apiRequest } from '../../lib/api';

interface AdminAuthGateProps {
  authorizedEmail: string;
  needsSetup: boolean;
  onAuthenticated: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  authorizedEmail,
  needsSetup,
  onAuthenticated,
}) => {
  const [email, setEmail] = useState(authorizedEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 10) {
      setError('Administrator password must be at least 10 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/api/admin/auth/setup', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F5] flex flex-col items-center justify-center p-4" dir="ltr">
      <div className="w-full max-w-md bg-white border border-zinc-200 p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-5">
          <BrandLogo variant="light" className="w-32 h-8" />
          <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
            Admin Console
          </span>
        </div>

        {needsSetup ? (
          <form onSubmit={handleSetup} className="space-y-4">
            <div className="p-3.5 bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 space-y-1">
              <p className="font-bold text-[#111113] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#9B1C31]" />
                <span>First-Run Administrator Setup</span>
              </p>
              <p>
                Set the initial password for <strong>{authorizedEmail}</strong>. Once claimed, this
                setup route locks permanently and hashes your password on the server.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Authorized Admin Email
              </label>
              <input
                type="email"
                required
                readOnly
                value={email}
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 bg-zinc-50 text-zinc-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                New Admin Password (min 10 chars)
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-medium text-[#9B1C31]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9B1C31] transition-colors disabled:opacity-50"
            >
              {submitting ? 'Securing Account...' : 'Initialize Admin Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#111113]">
              <Lock className="w-4 h-4" />
              <span>Authorized Administrator Sign In</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-medium text-[#9B1C31]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9B1C31] transition-colors disabled:opacity-50"
            >
              {submitting ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-zinc-200 text-center">
          <Link to="/" className="text-xs text-zinc-500 hover:text-[#111113] underline">
            Return to ATHLOTEX Storefront
          </Link>
        </div>
      </div>
    </div>
  );
};
