// pages/Dashboard.tsx
import { useEffect, useState } from 'react';
import { apiRequest } from '../api/httpClient';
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
  bio: string | null;
  interests: string[];
}

interface DashboardProps {
  displayName: string | null;
  role: UserRole;
  mongoId: string; // needed to filter "my listings" for clients
}

export default function Dashboard({ displayName, role, mongoId }: DashboardProps) {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [enrich, setEnrich] = useState<EnrichState | null>(null);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);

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
          setEnrich(enrichRes);
        }
      } catch (err) {
        console.error('Dashboard load failed:', err);
        if (!cancelled) {
          setJobs([]);
        }
      } finally {
        if (!cancelled) setIsLoadingJobs(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = displayName?.split(' ')[0] || 'there';
  const openJobs = (jobs || []).filter((j) => j.status !== 'cancelled');
  const myListings = role === 'client' ? openJobs.filter((j) => j.userId === mongoId) : [];
  const browsableJobs = role === 'freelancer' ? openJobs.slice(0, 5) : [];

  return (
    <div className="min-h-screen bg-ink font-body px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <p className="font-mono text-xs tracking-widest text-teal uppercase mb-1">HustleMatch</p>
          <h1 className="font-display text-3xl text-bone">Welcome back, {firstName}</h1>
        </div>

        {/* Profile strength */}
        <div className="bg-card border border-white/5 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-2">
            <p className="text-bone font-medium text-sm">Profile strength</p>
            <p className="text-teal font-mono text-sm">{enrich?.profile_strength ?? 0}%</p>
          </div>
          <div className="w-full h-2 bg-ink rounded-full overflow-hidden border border-white/5">
            <div
              className="h-full bg-amber transition-all duration-500"
              style={{ width: `${enrich?.profile_strength ?? 0}%` }}
            />
          </div>
          {(enrich?.profile_strength ?? 0) < 100 && (
            <p className="text-slate text-xs mt-2">
              Add a bio, portfolio links, or interests to strengthen your profile and improve your matches.
            </p>
          )}
        </div>

        {/* Role-specific content */}
        {role === 'freelancer' ? (
          <div className="bg-card border border-white/5 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-lg text-bone">Open opportunities</h2>
              <span className="text-slate text-xs font-mono">{openJobs.length} total</span>
            </div>

            {isLoadingJobs ? (
              <p className="text-slate text-sm">Loading…</p>
            ) : browsableJobs.length === 0 ? (
              <p className="text-slate text-sm">
                No open jobs right now — check back soon, or explore other freelancers on the network.
              </p>
            ) : (
              <div className="space-y-3">
                {browsableJobs.map((job) => (
                  <div key={job._id} className="border border-white/5 rounded-lg p-4 hover:border-white/10 transition-colors">
                    <p className="text-bone font-medium text-sm">{job.title}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-amber text-xs font-mono">
                        {job.currency} {job.budget?.toLocaleString()}
                      </span>
                      <span className="text-slate text-xs capitalize">{job.payment_type}</span>
                      <span className="text-slate text-xs">
                        {job.is_remote ? 'Remote' : job.location_city || 'Location not set'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-card border border-white/5 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-lg text-bone">Your listings</h2>
              <span className="text-slate text-xs font-mono">{myListings.length} active</span>
            </div>

            {myListings.length === 0 ? (
              <p className="text-slate text-sm mb-4">
                You haven't posted any jobs yet. Post one to start receiving applications.
              </p>
            ) : (
              <div className="space-y-3 mb-4">
                {myListings.map((job) => (
                  <div key={job._id} className="border border-white/5 rounded-lg p-4">
                    <p className="text-bone font-medium text-sm">{job.title}</p>
                    <span className="text-amber text-xs font-mono">
                      {job.currency} {job.budget?.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Job-posting UI not built yet — stubbed, honest about state rather than a dead link. */}
            <button
              type="button"
              disabled
              className="w-full rounded-lg bg-ink border border-white/10 text-slate text-sm font-medium py-2.5 cursor-not-allowed opacity-60"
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