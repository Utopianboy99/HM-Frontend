// pages/CompleteProfilePage.tsx
import { useState, type FormEvent } from 'react';
import { apiRequest, ApiError } from '../api/httpClient';
import type { UserRole } from '../hooks/useAuth';

interface CompleteProfilePageProps {
  onSuccess: () => void;
}

export default function CompleteProfilePage({ onSuccess }: CompleteProfilePageProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Exclude<UserRole, 'admin'>>('freelancer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      // /auth/complete-profile verifies the Firebase ID token itself and
      // creates the missing Mongo record — this is the exact endpoint that
      // fills the gap useAuth's 404 branch detects.
      await apiRequest('/auth/complete-profile', {
        method: 'POST',
        body: JSON.stringify({ full_name: fullName, role, phone: phone || undefined }),
      });
      onSuccess();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.status === 409 ? 'Your account already has a profile — try refreshing.' : err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-ink flex items-center justify-center px-4 font-body">
      <div className="relative z-10 w-full max-w-md bg-card border border-white/5 rounded-2xl p-8 shadow-2xl">
        <p className="font-mono text-xs tracking-widest text-teal uppercase mb-2">HustleMatch</p>
        <h1 className="font-display text-3xl text-bone mb-1">Finish setting up</h1>
        <p className="text-slate text-sm mb-6">
          You're signed in, but we're missing a few details to get your account ready.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="full_name" className="block text-sm text-bone mb-1">Full name</label>
            <input
              id="full_name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
              placeholder="Lerato Ndlovu"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm text-bone mb-1">Phone (optional)</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
              placeholder="+27 82 123 4567"
            />
          </div>

          <div>
            <span className="block text-sm text-bone mb-2">I'm here to</span>
            <div className="grid grid-cols-2 gap-2">
              {(['freelancer', 'client'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-lg py-2.5 text-sm font-medium border transition-colors ${
                    role === r
                      ? 'bg-teal/20 border-teal text-teal'
                      : 'bg-ink border-white/10 text-slate hover:border-white/20'
                  }`}
                >
                  {r === 'freelancer' ? 'Find work' : 'Hire talent'}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-amber text-ink font-display font-semibold py-3 mt-2 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? 'Saving…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}