// pages/LoginPage.tsx
import { useState, type FormEvent } from 'react';
import { useLogin } from '../hooks/useLogin';
import MatchTicker from '../components/MatchTicker';
import authVisual from '../assets/auth-visual.jpg';

interface LoginPageProps {
  onSuccess: () => void;
  onSwitchToSignup: () => void;
  onForgotPassword?: () => void;
}

export default function LoginPage({ onSuccess, onSwitchToSignup, onForgotPassword }: LoginPageProps) {
  const { isSubmitting, error, fieldErrors, submit } = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const success = await submit({ email, password });
    if (success) onSuccess();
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
            Where hustle meets opportunity.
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
          <h1 className="font-display text-3xl font-semibold text-white leading-tight mb-1">
            Log into<br />your account
          </h1>
          <p className="text-white/50 text-sm mb-8">Log in to pick up where you left off.</p>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm text-white/70 mb-1">
                Username/Email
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
              {fieldErrors.email && <p className="text-red-400 text-xs mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="password" className="block text-sm text-white/70">
                  Password
                </label>
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-xs text-white/50 hover:text-lime-300 transition-colors"
                >
                  Forgot?
                </button>
              </div>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                placeholder="••••••••"
              />
              {fieldErrors.password && (
                <p className="text-red-400 text-xs mt-1">{fieldErrors.password}</p>
              )}
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="peer sr-only"
              />
              <span className="h-4 w-4 rounded border border-white/30 bg-white/5 flex items-center justify-center peer-checked:bg-lime-300 peer-checked:border-lime-300 transition-colors">
                {rememberMe && (
                  <svg viewBox="0 0 12 10" className="h-2.5 w-2.5 fill-none stroke-black stroke-[2]">
                    <path d="M1 5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span className="text-xs text-white/60">Remember me</span>
            </label>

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
              {isSubmitting ? 'Logging in…' : 'Log in'}
            </button>

            <button
              type="button"
              className="w-full flex items-center justify-center gap-2 rounded-full bg-white text-black font-medium py-3.5 hover:bg-white/90 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-black">
                <path d="M13.5 21v-8.06h2.7l.4-3.14h-3.1V7.87c0-.91.25-1.53 1.56-1.53h1.66V3.53C15.97 3.47 15 3.4 13.9 3.4c-2.3 0-3.87 1.4-3.87 3.98v2.42H7.32v3.14h2.71V21h3.47z" />
              </svg>
              Log in with Facebook
            </button>
          </form>

          <p className="text-center text-sm text-white/50 mt-8">
            Don't have an account?{' '}
            <button onClick={onSwitchToSignup} className="text-lime-300 hover:underline">
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}