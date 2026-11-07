// pages/ResetPasswordPage.tsx
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { resetPassword } from '../api/authClient';
import MatchTicker from '../components/MatchTicker';
import authVisual from '../assets/auth-visual.jpg';

interface ResetPasswordPageProps {
  onSuccess: () => void;
}

export default function ResetPasswordPage({ onSuccess }: ResetPasswordPageProps) {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(() => {
    if (!oobCode) {
      return 'Invalid or missing password reset link. Please request a new one.';
    }
    return null;
  });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ newPassword?: string; confirmPassword?: string }>({});

  function validatePasswords(): boolean {
    const errors: typeof fieldErrors = {};

    if (!newPassword) {
      errors.newPassword = 'Password is required.';
    } else if (newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!validatePasswords()) {
      return;
    }

    if (!oobCode) {
      setError('Invalid reset link. Please request a new one.');
      return;
    }

    setIsSubmitting(true);

    try {
      await resetPassword(oobCode, newPassword);
      setSuccessMessage('Password has been reset successfully.');
      setNewPassword('');
      setConfirmPassword('');

      // Redirect to login after a short delay
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-black flex font-body">
      <div className="lg:hidden">
        <MatchTicker />
      </div>

      {/* Left visual panel — desktop/large screens only */}
      <div
        className="hidden lg:block lg:w-1/2 xl:w-[45%] relative bg-cover bg-center"
        style={{ backgroundImage: `url(${authVisual})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
        <div className="absolute bottom-10 left-10 right-10">
          <p className="font-mono text-[11px] tracking-[0.25em] text-lime-300 uppercase mb-2">
            HustleMatch
          </p>
          <p className="font-display text-2xl text-white font-semibold leading-snug max-w-sm">
            Create a new password to secure your account.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="relative flex-1 flex items-center justify-center px-4 overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-lime-400/25 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-[-8rem] right-[-6rem] h-[22rem] w-[22rem] rounded-full bg-white/10 blur-[110px]" />

        <div className="relative z-10 w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.06] backdrop-blur-2xl p-8 shadow-[0_8px_60px_rgba(0,0,0,0.6)]">
          <p className="font-mono text-[11px] tracking-[0.25em] text-lime-300 uppercase mb-3 lg:hidden">
            HustleMatch
          </p>

          {successMessage ? (
            <>
              <h1 className="font-display text-3xl font-semibold text-white leading-tight mb-1">
                Password reset
              </h1>
              <p className="text-white/50 text-sm mb-6">
                Your password has been successfully changed.
              </p>

              <div className="rounded-lg bg-lime-400/10 border border-lime-300/30 p-4 mb-6 text-sm text-lime-200">
                You can now log in with your new password. Redirecting you to the login page…
              </div>

              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-lime-300 border-t-transparent" />
              </div>
            </>
          ) : error === 'Invalid or missing password reset link. Please request a new one.' ||
            error === 'Invalid reset link. Please request a new one.' ||
            (error && error.includes('invalid') && error.toLowerCase().includes('link')) ? (
            <>
              <h1 className="font-display text-3xl font-semibold text-white leading-tight mb-1">
                Link expired
              </h1>
              <p className="text-white/50 text-sm mb-6">
                This password reset link is no longer valid or has expired.
              </p>

              <div className="rounded-lg bg-red-400/10 border border-red-300/30 p-4 mb-6 text-sm text-red-200">
                <p className="mb-2">{error}</p>
                <p className="text-xs text-red-200/70">
                  Please request a new password reset link.
                </p>
              </div>

              <button
                type="button"
                onClick={() => window.location.href = '/login?view=forgot'}
                className="w-full rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 transition-all duration-200"
              >
                Request New Link
              </button>
            </>
          ) : (
            <>
              <h1 className="font-display text-3xl font-semibold text-white leading-tight mb-1">
                Create a new<br />password
              </h1>
              <p className="text-white/50 text-sm mb-8">
                Enter a new password for your HustleMatch account.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <label htmlFor="newPassword" className="block text-sm text-white/70 mb-1">
                    New password
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (fieldErrors.newPassword) setFieldErrors({ ...fieldErrors, newPassword: undefined });
                    }}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="••••••••"
                  />
                  {fieldErrors.newPassword && (
                    <p className="text-red-400 text-xs mt-1">{fieldErrors.newPassword}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm text-white/70 mb-1">
                    Confirm password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword)
                        setFieldErrors({ ...fieldErrors, confirmPassword: undefined });
                    }}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="••••••••"
                  />
                  {fieldErrors.confirmPassword && (
                    <p className="text-red-400 text-xs mt-1">{fieldErrors.confirmPassword}</p>
                  )}
                </div>

                <div className="rounded-lg bg-white/5 p-3 text-xs text-white/60">
                  <p className="font-medium text-white/70 mb-2">Password requirements:</p>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>At least 8 characters long</li>
                    <li>Mix of uppercase, lowercase, and numbers</li>
                    <li>Avoid using personal information</li>
                  </ul>
                </div>

                {error && (
                  <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isSubmitting ? 'Resetting…' : 'Reset Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
