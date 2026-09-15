// pages/HomePage.tsx
import { useEffect, useState } from 'react';
import { apiRequest } from '../api/httpClient';
import { signOut } from '../api/authClient';
import type { UserRole } from '../hooks/useAuth';

interface Job {
  _id: string;
  title: string;
  budget: number;
  currency: string;
  payment_type: string;
  location_city: string | null;
  is_remote: boolean;
  userId: string;
  status?: string;
}

interface EnrichState {
  profile_strength: number;
}

interface HomePageProps {
  email: string | null;
  displayName: string | null;
  role: UserRole;
  mongoId: string;
  onLoggedOut: () => void;
}

export default function HomePage({ email, displayName, role, mongoId, onLoggedOut }: HomePageProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [profileStrength, setProfileStrength] = useState<number | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [jobsRes, enrichRes] = await Promise.all([
          apiRequest<Job[]>('/jobs'),
          apiRequest<EnrichState>('/enrich'),
        ]);
        if (!cancelled) {
          setJobs(jobsRes);
          setProfileStrength(enrichRes.profile_strength);
        }
      } catch (err) {
        console.error('HomePage data load failed:', err);
        if (!cancelled) setJobs([]);
      } finally {
        if (!cancelled) setIsLoadingData(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await signOut();
      onLoggedOut();
    } catch (err) {
      console.error('Logout failed:', err);
      setIsLoggingOut(false);
    }
  }

  const firstName = displayName?.split(' ')[0] || 'there';
  const openJobs = (jobs || []).filter((j) => j.status !== 'cancelled');
  const myListings = role === 'client' ? openJobs.filter((j) => j.userId === mongoId) : [];
  const browsableJobs = role === 'freelancer' ? openJobs.slice(0, 5) : [];

  return (
    <div className="relative min-h-screen bg-black px-4 py-10 font-body overflow-hidden">
      <div className="pointer-events-none absolute -top-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-lime-400/25 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-[-8rem] right-[-6rem] h-[22rem] w-[22rem] rounded-full bg-white/10 blur-[110px]" />

      <div className="relative z-10 max-w-2xl mx-auto space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.25em] text-lime-300 uppercase mb-2">
              HustleMatch
            </p>
            <h1 className="font-display text-3xl font-semibold text-white leading-tight">
              Welcome back, {firstName}
            </h1>
            <p className="text-white/40 text-xs mt-1">{email}</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="shrink-0 rounded-full bg-black border border-white/15 text-white text-sm font-medium px-5 py-2.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isLoggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </div>

        {/* Profile strength */}
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] backdrop-blur-2xl p-6 shadow-[0_8px_60px_rgba(0,0,0,0.6)]">
          <div className="flex justify-between items-center mb-2">
            <p className="text-white text-sm font-medium">Profile strength</p>
            <p className="text-lime-300 font-mono text-sm">{profileStrength ?? 0}%</p>
          </div>
          <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-lime-400 transition-all duration-500"
              style={{ width: `${profileStrength ?? 0}%` }}
            />
          </div>
          {(profileStrength ?? 0) < 100 && (
            <p className="text-white/40 text-xs mt-2">
              Add a bio, portfolio links, or interests to strengthen your profile.
            </p>
          )}
        </div>

        {/* Role-specific content */}
        {role === 'freelancer' ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] backdrop-blur-2xl p-6 shadow-[0_8px_60px_rgba(0,0,0,0.6)]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-lg text-white">Open opportunities</h2>
              <span className="text-white/40 text-xs font-mono">{openJobs.length} total</span>
            </div>

            {isLoadingData ? (
              <p className="text-white/40 text-sm">Loading…</p>
            ) : browsableJobs.length === 0 ? (
              <p className="text-white/40 text-sm">
                No open jobs right now — check back soon.
              </p>
            ) : (
              <div className="space-y-3">
                {browsableJobs.map((job) => (
                  <div key={job._id} className="rounded-xl border border-white/10 p-4 hover:border-lime-300/40 transition-colors">
                    <p className="text-white font-medium text-sm">{job.title}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-lime-300 text-xs font-mono">
                        {job.currency} {job.budget?.toLocaleString()}
                      </span>
                      <span className="text-white/40 text-xs capitalize">{job.payment_type}</span>
                      <span className="text-white/40 text-xs">
                        {job.is_remote ? 'Remote' : job.location_city || 'Location not set'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] backdrop-blur-2xl p-6 shadow-[0_8px_60px_rgba(0,0,0,0.6)]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-lg text-white">Your listings</h2>
              <span className="text-white/40 text-xs font-mono">{myListings.length} active</span>
            </div>

            {myListings.length === 0 ? (
              <p className="text-white/40 text-sm mb-4">
                You haven't posted any jobs yet.
              </p>
            ) : (
              <div className="space-y-3 mb-4">
                {myListings.map((job) => (
                  <div key={job._id} className="rounded-xl border border-white/10 p-4">
                    <p className="text-white font-medium text-sm">{job.title}</p>
                    <span className="text-lime-300 text-xs font-mono">
                      {job.currency} {job.budget?.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled
              className="w-full rounded-full bg-black border border-white/15 text-white/40 text-sm font-medium py-2.5 cursor-not-allowed"
              title="Job posting is coming soon"
            >
              Post a job (coming soon)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}