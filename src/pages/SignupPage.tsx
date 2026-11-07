// pages/SignupPage.tsx
import { useState, type FormEvent } from 'react';
import { useSignup } from '../hooks/useSignup';
import MatchTicker from '../components/MatchTicker';
import downloadImage from '../assets/download.jpeg';
import type { UserRole } from '../api/authClient';

interface SignupPageProps {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}

export default function SignupPage({ onSuccess, onSwitchToLogin }: SignupPageProps) {
  const { isSubmitting, error, fieldErrors, submit } = useSignup();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('freelancer');
  const [agreed, setAgreed] = useState(true);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const success = await submit({ full_name: fullName, email, password, role });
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
        style={{ backgroundImage: `url(${downloadImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
        <div className="absolute bottom-10 left-10 right-10">
          <p className="font-mono text-[11px] tracking-[0.25em] text-lime-300 uppercase mb-2">
            HustleMatch
          </p>
          <p className="font-display text-2xl text-white font-semibold leading-snug max-w-sm">
            Find work, or find the person who'll do it.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="relative flex-1 flex items-center justify-center px-4 overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -right-32 h-[26rem] w-[26rem] rounded-full bg-lime-400/20 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-[-8rem] left-[-6rem] h-[22rem] w-[22rem] rounded-full bg-white/10 blur-[110px]" />

        <div className="relative z-10 w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.06] backdrop-blur-2xl p-8 shadow-[0_8px_60px_rgba(0,0,0,0.6)]">
          <p className="font-mono text-[11px] tracking-[0.25em] text-lime-300 uppercase mb-3 lg:hidden">
            HustleMatch
          </p>
          <h1 className="font-display text-3xl font-semibold text-white leading-tight mb-1">
            Create<br />your account
          </h1>
          <p className="text-white/50 text-sm mb-8">
            Find work, or find the person who'll do it.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div>
              <label htmlFor="full_name" className="block text-sm text-white/70 mb-1">
                Name
              </label>
              <input
                id="full_name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                placeholder="Lerato Ndlovu"
              />
              {fieldErrors.full_name && (
                <p className="text-red-400 text-xs mt-1">{fieldErrors.full_name}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm text-white/70 mb-1">
                Email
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
              <label htmlFor="password" className="block text-sm text-white/70 mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                placeholder="At least 8 characters"
              />
              {fieldErrors.password && (
                <p className="text-red-400 text-xs mt-1">{fieldErrors.password}</p>
              )}
            </div>

            <div>
              <span className="block text-sm text-white/70 mb-2">I'm here to</span>
              <div className="grid grid-cols-2 gap-2">
                {(['freelancer', 'client'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`rounded-full py-2.5 text-sm font-medium border transition-colors ${
                      role === r
                        ? 'bg-lime-300 border-lime-300 text-black'
                        : 'bg-white/5 border-white/15 text-white/60 hover:border-white/30'
                    }`}
                  >
                    {r === 'freelancer' ? 'Find work' : 'Hire talent'}
                  </button>
                ))}
              </div>
              {fieldErrors.role && <p className="text-red-400 text-xs mt-1">{fieldErrors.role}</p>}
            </div>

            <label className="flex items-start gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="peer sr-only"
              />
              <span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-white/30 bg-white/5 flex items-center justify-center peer-checked:bg-lime-300 peer-checked:border-lime-300 transition-colors">
                {agreed && (
                  <svg viewBox="0 0 12 10" className="h-2.5 w-2.5 fill-none stroke-black stroke-[2]">
                    <path d="M1 5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span className="text-xs text-white/50 leading-snug">
                By signing up you agree to the terms and conditions of service and privacy policy
              </span>
            </label>

            {error && (
              <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !agreed}
              className="w-full rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isSubmitting ? 'Creating account…' : 'Sign Up'}
            </button>

            <button
              type="button"
              className="w-full flex items-center justify-center gap-2 rounded-full bg-white text-black font-medium py-3.5 hover:bg-white/90 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-black">
                <path d="M13.5 21v-8.06h2.7l.4-3.14h-3.1V7.87c0-.91.25-1.53 1.56-1.53h1.66V3.53C15.97 3.47 15 3.4 13.9 3.4c-2.3 0-3.87 1.4-3.87 3.98v2.42H7.32v3.14h2.71V21h3.47z" />
              </svg>
              Sign up with Facebook
            </button>
          </form>

          <p className="text-center text-sm text-white/50 mt-8">
            Already have an account?{' '}
            <button onClick={onSwitchToLogin} className="text-lime-300 hover:underline">
              Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}