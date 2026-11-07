// pages/ForgotPasswordPage.tsx
import { useState, type FormEvent } from 'react';
import { sendPasswordResetEmail } from '../api/authClient';
import MatchTicker from '../components/MatchTicker';
import authVisual from '../assets/auth-visual.jpg';

interface ForgotPasswordPageProps {
  onBackToLogin: () => void;
}

export default function ForgotPasswordPage({ onBackToLogin }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await sendPasswordResetEmail(email);
      setSuccessMessage('Password reset link has been sent to your email.');
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send password reset link. Please try again.');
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
            Reset your password and get back to hustling.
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
                Check your email
              </h1>
              <p className="text-white/50 text-sm mb-6">
                We've sent a password reset link to <strong className="text-white">{email}</strong>.
              </p>

              <div className="rounded-lg bg-lime-400/10 border border-lime-300/30 p-4 mb-6 text-sm text-lime-200">
                <p className="mb-2">
                  Click the link in your email to reset your password. The link expires in 1 hour.
                </p>
                <p className="text-xs text-lime-200/70">
                  If you don't see the email, check your spam folder or request a new link.
                </p>
              </div>

              <button
                type="button"
                onClick={onBackToLogin}
                className="w-full rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 transition-all duration-200"
              >
                Back to Log In
              </button>

              <button
                type="button"
                onClick={() => {
                  setSuccessMessage(null);
                  setEmail('');
                }}
                className="w-full mt-3 rounded-full border border-white/10 text-white/70 font-medium py-3.5 hover:text-white hover:border-white/30 transition-colors"
              >
                Send Another Link
              </button>
            </>
          ) : (
            <>
              <h1 className="font-display text-3xl font-semibold text-white leading-tight mb-1">
                Forgot your<br />password?
              </h1>
              <p className="text-white/50 text-sm mb-8">
                Enter your email address and we'll send you a link to reset your password.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm text-white/70 mb-1">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="you@example.co.za"
                  />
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
                  {isSubmitting ? 'Sending…' : 'Send Reset Link'}
                </button>
              </form>

              <button
                type="button"
                onClick={onBackToLogin}
                className="w-full mt-4 rounded-full border border-white/10 text-white/70 font-medium py-3.5 hover:text-white hover:border-white/30 transition-colors"
              >
                Back to Log In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
