import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, Loader2, LogIn, Mail, ShieldCheck, UserPlus, X } from 'lucide-react';
import { api } from '../services/api';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from './ToastProvider';

export function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    login,
    signup,
  } = useSlideCraftStore();
  const { addToast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [issuedCodeHint, setIssuedCodeHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const close = () => {
    setAuthModalOpen(false);
    setError('');
  };

  const handleSubmitLogin = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login({ identifier, password });
      addToast(`Welcome back, ${user.displayName}!`, 'success');
      close();
    } catch (err) {
      setError(err.message || 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitSignup = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await signup({ displayName, username, email, password });
      addToast(`Account created! Your presentations are synced to ${user.username}.`, 'success');
      close();
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRequestReset = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await api.authRequestReset(resetEmail);
      setIssuedCodeHint(res.verificationCode || '');
      addToast(res.message || 'Recovery code generated.', 'info');
    } catch (err) {
      setError(err.message || 'Could not issue recovery code.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.authConfirmReset({
        email: resetEmail,
        verificationCode: resetCode,
        newPassword,
      });
      addToast('Password updated! You can now sign in.', 'success');
      setAuthModalMode('login');
      setIdentifier(resetEmail);
    } catch (err) {
      setError(err.message || 'Reset failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-full max-w-md rounded-2xl border border-[#E5E0D5] bg-white p-7 shadow-2xl text-[#151629]"
        >
          <button
            onClick={close}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[#6E6D7A] hover:bg-[#F6F3EC] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#FF705B] mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>SlideCraft Studio Account</span>
          </div>

          <h2 className="font-display text-2xl font-bold">
            {authModalMode === 'signup'
              ? 'Create your account'
              : authModalMode === 'recover'
              ? 'Recover password'
              : 'Sign in to SlideCraft AI'}
          </h2>
          <p className="text-xs text-[#6E6D7A] mt-1">
            {authModalMode === 'signup'
              ? 'Your existing guest presentations are automatically preserved and synced.'
              : 'Access your saved presentations, profile settings, and creative defaults.'}
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          {authModalMode === 'login' && (
            <form onSubmit={handleSubmitLogin} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Email or Username</label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@university.edu or username"
                  className="w-full rounded-lg border border-[#E5E0D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#151629]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#E5E0D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#151629]"
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setAuthModalMode('recover')}
                  className="text-[#37346F] hover:underline font-medium cursor-pointer"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="text-[#6E6D7A] hover:text-[#151629] cursor-pointer"
                >
                  Continue as Guest →
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#151629] hover:bg-[#37346F] text-white py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                <span>Sign in</span>
              </button>

              <p className="text-center text-xs text-[#6E6D7A] pt-2">
                New to SlideCraft?{' '}
                <button
                  type="button"
                  onClick={() => setAuthModalMode('signup')}
                  className="font-semibold text-[#FF705B] hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            </form>
          )}

          {authModalMode === 'signup' && (
            <form onSubmit={handleSubmitSignup} className="mt-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Full / Display Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., Stuti Saxena"
                  className="w-full rounded-lg border border-[#E5E0D5] px-3.5 py-2 text-sm outline-none focus:border-[#151629]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="stuti_saxena"
                  className="w-full rounded-lg border border-[#E5E0D5] px-3.5 py-2 text-sm outline-none focus:border-[#151629]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full rounded-lg border border-[#E5E0D5] px-3.5 py-2 text-sm outline-none focus:border-[#151629]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password (min 6 chars)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full rounded-lg border border-[#E5E0D5] px-3.5 py-2 text-sm outline-none focus:border-[#151629]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF705B] hover:bg-[#e85d49] text-white py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                <span>Create Account & Sync Decks</span>
              </button>

              <p className="text-center text-xs text-[#6E6D7A] pt-2">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setAuthModalMode('login')}
                  className="font-semibold text-[#151629] hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </p>
            </form>
          )}

          {authModalMode === 'recover' && (
            <form onSubmit={handleConfirmReset} className="mt-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Account Email</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="flex-1 rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleRequestReset}
                    disabled={busy || !resetEmail}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#151629] px-3 py-2 text-xs font-semibold hover:bg-[#F6F3EC] cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Get Code</span>
                  </button>
                </div>
              </div>

              {issuedCodeHint && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                  Local studio verification code: <strong className="font-mono">{issuedCodeHint}</strong>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">6-Digit Code</label>
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Enter code"
                  className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#151629] text-white py-2.5 text-sm font-semibold cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Reset Password</span>
              </button>

              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="w-full text-center text-xs text-[#6E6D7A] hover:underline cursor-pointer"
              >
                Back to Sign in
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
