// pages/VerificationPage.tsx
import { useState, useEffect } from 'react';
import { sendEmailVerification, reload } from 'firebase/auth';
import { auth } from '../firebase/firebaseAuth';

interface VerificationPageProps {
  onBack: () => void;
  onVerified: () => void; // called once we detect the user has actually verified
}

export default function VerificationPage({ onBack, onVerified }: VerificationPageProps) {
  const [resending, setResending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  // Fire the real verification email once, on mount.
  useEffect(() => {
    async function sendInitial() {
      if (!auth.currentUser) return;
      try {
        await sendEmailVerification(auth.currentUser);
        setSent(true);
      } catch (err) {
        console.error('sendEmailVerification failed:', err);
        setError('Could not send verification email. Try resending below.');
      }
    }
    sendInitial();
  }, []);

  async function resendVerification() {
    if (!auth.currentUser) return;
    setResending(true);
    setError(null);
    try {
      await sendEmailVerification(auth.currentUser);
      setSent(true);
    } catch (err) {
      // Firebase rate-limits this — surface that specifically rather than a generic error.
      const code = (err as { code?: string })?.code;
      if (code === 'auth/too-many-requests') {
        setError('Too many requests — wait a few minutes before resending.');
      } else {
        setError('Failed to resend. Try again shortly.');
      }
    } finally {
      setResending(false);
    }
  }

  // "I've verified" — reload the Firebase user to pick up the new emailVerified flag,
  // since the SDK doesn't push this to us automatically.
  async function checkVerified() {
    if (!auth.currentUser) return;
    setChecking(true);
    try {
      await reload(auth.currentUser);
      if (auth.currentUser.emailVerified) {
        onVerified();
      } else {
        setError('Still not verified — check your inbox and click the link, then try again.');
      }
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="px-4 py-8 rounded-[2rem] border border-white/10 bg-white/[0.04] backdrop-blur-2xl">
          <h1 className="font-display text-3xl font-semibold text-white mb-4">
            Email Verification
          </h1>

          <p className="mb-6 text-white/60">
            {sent
              ? 'A verification email has been sent to your registered email address. Click the link inside, then come back and press "I\'ve verified."'
              : "We're sending a verification email to your registered address."}
          </p>

          {error && (
            <div className="rounded-lg bg-red-400/10 border border-red-300/30 p-3 mb-4 text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              onClick={checkVerified}
              disabled={checking}
              className="w-full rounded-full bg-lime-300 text-black font-display font-semibold py-3.5 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {checking ? 'Checking…' : "I've verified — continue"}
            </button>

            <button
              onClick={resendVerification}
              disabled={resending}
              className="w-full rounded-full border border-white/15 text-white font-medium py-3.5 hover:border-lime-300 hover:text-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {resending ? 'Sending…' : 'Resend verification link'}
            </button>

            <button
              onClick={onBack}
              className="w-full rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-white/10 transition-all duration-200"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}