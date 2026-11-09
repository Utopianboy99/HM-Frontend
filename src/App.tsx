// App.tsx
import { useState } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { signOutUser } from './firebase/firebaseAuth';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import CompleteProfilePage from './pages/CompleteProfilePage';
import OnboardingWizard from './pages/OnboardingWizard';
import HomeDashboard from './pages/HomeDashboard';
import FindAHustle from './pages/FindAHustle';
import ApplyForJob from './pages/ApplyForJob';
import Notifications from './pages/Notifications';
import Payment from './pages/Payment';
import PaymentCallback from './pages/PaymentCallback';
import Messages from './pages/Messages';
import PostJobPage from './pages/PostJobPage';
import SettingsPage from './pages/SettingsPage';
import VerificationPage from './pages/VerificationPage';
import Wallet from './pages/Wallet';
import Reviews from './pages/Reviews';

export default function App() {
  const location = useLocation();
  const { firebaseUser, onboarding, isLoading, refreshOnboarding } = useAuth();
  const [view, setView] = useState<'signup' | 'login' | 'forgot-password' | 'reset-password'>('signup');
  // App-level route state must be declared unconditionally (Rules of Hooks).
  // Routes are handled by react-router now; NavLink supplies active state.

  if (isLoading) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <p className="text-slate font-mono text-sm">Loading…</p>
      </div>
    );
  }

  // Handle password reset via email link (no auth required)
  if (location.pathname === '/reset-password') {
    return <ResetPasswordPage onSuccess={() => setView('login')} />;
  }

  // Email verification check - redirect unverified users
  if (firebaseUser && !firebaseUser.emailVerified) {
    return (
      <VerificationPage
        onBack={() => signOutUser()}
        onVerified={() => window.location.reload()} // simplest correct option — see note below
      />
    );
  }

  // Not signed in at all — show signup/login/password-reset.
  if (!firebaseUser) {
    if (view === 'signup') {
      return <SignupPage onSuccess={refreshOnboarding} onSwitchToLogin={() => setView('login')} />;
    } else if (view === 'forgot-password') {
      return <ForgotPasswordPage onBackToLogin={() => setView('login')} />;
    } else {
      return (
        <LoginPage
          onSuccess={refreshOnboarding}
          onSwitchToSignup={() => setView('signup')}
          onForgotPassword={() => setView('forgot-password')}
        />
      );
    }
  }

  // Signed in with Firebase, but no matching Mongo record — the account
  // creation path (e.g. a Firebase-only signup or /auth/complete-profile
  // never finished) is incomplete. Route to profile completion rather than
  // crashing or silently dropping them into a wizard with no role/user doc
  // for the backend to attach onboarding state to.
  if (!onboarding) {
    return <CompleteProfilePage onSuccess={refreshOnboarding} />;
  }

  // Signed in, Mongo record exists, onboarding not yet complete.
  if (!onboarding.completed) {
    return (
      <OnboardingWizard
        startStep={onboarding.step}
        role={onboarding.role}
        onStepComplete={refreshOnboarding}
      />
    );
  }

  // Fully onboarded — show the app shell with nav so the new pages are reachable.

  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="sticky top-0 z-20 backdrop-blur-2xl bg-black/60 border-b border-white/6 p-3">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <NavLink to="/" end className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'text-lime-300' : 'text-white/80'}`}>
              Dashboard
            </NavLink>
            <NavLink to="/find" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'text-lime-300' : 'text-white/80'}`}>
              Find a Hustle
            </NavLink>
            <NavLink to="/apply" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'text-lime-300' : 'text-white/80'}`}>
              Apply
            </NavLink>
            <NavLink to="/messages" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'text-lime-300' : 'text-white/80'}`}>
              Messages
            </NavLink>
            <NavLink to="/notifications" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'text-lime-300' : 'text-white/80'}`}>
              Notifications
            </NavLink>
          </div>
          <div className="flex items-center gap-3">
            <NavLink to="/payment" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'bg-lime-300 text-black' : 'text-white/80'}`}>
              Payment
            </NavLink>
            <NavLink to="/wallet" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'bg-lime-300 text-black' : 'text-white/80'}`}>
              Wallet
            </NavLink>
            {onboarding.role === 'client' && (
              <NavLink to="/post-job" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'bg-lime-300 text-black' : 'text-white/80'}`}>
                Post Job
              </NavLink>
            )}
            {onboarding.role && (
              <NavLink to="/settings" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'bg-lime-300 text-black' : 'text-white/80'}`}>
                Settings
              </NavLink>
            )}
            <NavLink to="/reviews" className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-medium ${isActive ? 'bg-lime-300 text-black' : 'text-white/80'}`}>
              Reviews
            </NavLink>
            <button onClick={async () => { try { await signOutUser(); } catch (err) { console.error('Sign out failed', err); } }} className="rounded-full px-3 py-2 text-sm font-medium text-white/60">Sign out</button>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl">
<Routes>
            <Route path="/" element={<HomeDashboard />} />
            <Route path="/find" element={<FindAHustle />} />
            <Route path="/apply" element={<ApplyForJob />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/payment/callback" element={<PaymentCallback />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/reviews" element={<Reviews />} />
            {onboarding.role === 'client' && <Route path="/post-job" element={<PostJobPage />} />}
            {onboarding.role && <Route path="/settings" element={<SettingsPage />} />}
            <Route path="*" element={<HomeDashboard />} />
          </Routes>
      </div>
    </div>
  );
}
