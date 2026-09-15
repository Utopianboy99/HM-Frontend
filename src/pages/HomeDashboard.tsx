import { useState } from 'react';
import type { DashboardApplication, DashboardJob } from '../hooks/useDashboard';
import { useDashboard } from '../hooks/useDashboard';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function statusTone(status?: string): string {
  switch (status?.toLowerCase()) {
    case 'open':
      return 'bg-lime-400/15 text-lime-300 border border-lime-300/30';
    case 'in_progress':
      return 'bg-white/5 text-white border border-white/10';
    case 'accepted':
      return 'bg-lime-400/15 text-lime-300 border border-lime-300/30';
    case 'pending':
      return 'bg-white/5 text-white border border-white/10';
    case 'reviewed':
      return 'bg-white/5 text-white border border-white/10';
    case 'rejected':
      return 'bg-red-500/10 text-red-300 border border-red-300/30';
    default:
      return 'bg-white/5 text-white border border-white/10';
  }
}

function JobRow({ job }: { job: DashboardJob }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-base font-medium text-white">{job.title}</p>
          <p className="mt-1 text-xs text-white/50">
            {job.payment_type ? `${job.payment_type} · ` : ''}
            {job.is_remote ? 'Remote' : job.location_city || 'Location not set'}
          </p>
        </div>
        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${statusTone(job.status)}`}>
          {job.status ?? 'open'}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="font-mono text-sm text-lime-300">{job.budget ? formatCurrency(job.budget) : 'Rate not set'}</span>
        <span className="text-xs uppercase tracking-[0.2em] text-white/40">{job.currency ?? 'ZAR'}</span>
      </div>
    </div>
  );
}

function ApplicationRow({ application }: { application: DashboardApplication }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-white">Application #{application._id.slice(-4)}</p>
          <p className="mt-1 text-xs text-white/50">For job {application.job_id ?? application.jobId ?? '—'}</p>
        </div>
        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium capitalize ${statusTone(application.status)}`}>
          {application.status ?? 'pending'}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="font-mono text-sm text-lime-300">
          {application.proposed_rate ? formatCurrency(application.proposed_rate) : formatCurrency(application.amount ?? 0)}
        </span>
        <span className="text-xs uppercase tracking-[0.2em] text-white/40">Rate</span>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';

export default function HomeDashboard() {
  const { role, isLoading, error, jobs, applications, summary, myJobs, userName, userEmail } = useDashboard();
  const navigate = useNavigate();

  const [selected, setSelected] = useState<DashboardJob | null>(null);

  const firstName = userName.split(' ')[0] || 'there';
  const visibleJobs = role === 'client' ? myJobs : jobs;

  function openDetails(job: DashboardJob) {
    setSelected(job);
  }

  function closeDetails() {
    setSelected(null);
  }

  function applyToSelected() {
    if (!selected) return;
    navigate(`/apply?jobId=${encodeURIComponent(selected._id)}`);
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">HustleMatch</p>
              <h1 className="text-3xl font-semibold text-white">Welcome back, {firstName}</h1>
              <p className="mt-1 text-sm text-white/55">{userEmail ?? 'Your dashboard is ready.'}</p>
            </div>
            <span className="inline-flex w-fit rounded-full border border-lime-300/30 bg-lime-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-lime-300">
              {role}
            </span>
          </div>
        </header>

        {error ? (
          <div className="rounded-[1.5rem] border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        ) : null}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {role === 'client' ? (
            <>
              <MetricCard label="Open jobs" value={String(summary.openJobs)} helper="Active listings" />
              <MetricCard label="Spend" value={formatCurrency(summary.totalSpending)} helper="Current open budget" />
              <MetricCard label="Applications" value={String(applications.length)} helper="Received total" />
              <MetricCard label="Reviews" value="—" helper="Coming soon" />
            </>
          ) : (
            <>
              <MetricCard label="Active apps" value={String(summary.activeApplications)} helper="In-flight" />
              <MetricCard label="Earnings" value={formatCurrency(summary.totalEarnings)} helper="Accepted work" />
              <MetricCard label="Open jobs" value={String(jobs.length)} helper="Live listings" />
              <MetricCard label="Saved" value="—" helper="Coming soon" />
            </>
          )}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">{role === 'client' ? 'Your listings' : 'Open opportunities'}</h2>
              <span className="text-xs uppercase tracking-[0.2em] text-white/40">{visibleJobs.length}</span>
            </div>

            {isLoading ? (
              <p className="text-sm text-white/55">Loading dashboard…</p>
            ) : visibleJobs.length === 0 ? (
              <p className="text-sm text-white/55">
                {role === 'client'
                  ? 'You have no job listings yet. Start by posting your first opportunity.'
                  : 'No jobs match your current dashboard yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {visibleJobs.slice(0, 4).map((job) => (
                <button key={job._id} type="button" onClick={() => openDetails(job)} className="w-full text-left">
                  <JobRow job={job} />
                </button>
              ))}
            </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">{role === 'client' ? 'Recent applications' : 'Your applications'}</h2>
              <span className="text-xs uppercase tracking-[0.2em] text-white/40">{applications.length}</span>
            </div>

            {isLoading ? (
              <p className="text-sm text-white/55">Loading applications…</p>
            ) : applications.length === 0 ? (
              <p className="text-sm text-white/55">
                {role === 'client'
                  ? 'No applications have come in yet.'
                  : 'You have not applied to any jobs yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {applications.slice(0, 4).map((application) => (
                  <ApplicationRow key={application._id} application={application} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Details modal */}
        {selected ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/70" onClick={closeDetails} />
            <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white/6 backdrop-blur-2xl border border-white/10 p-6 text-white">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-lime-300 uppercase tracking-[0.2em]">Opportunity</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">{selected.title}</h3>
                  <p className="mt-2 text-sm text-white/60">{selected.category ?? 'General'}</p>
                </div>
                <button onClick={closeDetails} className="text-white/60">Close</button>
              </div>

              <div className="mt-4 max-h-[50vh] overflow-y-auto text-sm text-white/70">
                <p>{selected.description ?? 'No description provided.'}</p>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-white/50">
                  <div>
                    <p className="font-medium text-white">Location</p>
                    <p>{selected.is_remote ? 'Remote' : selected.location_city ?? 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="font-medium text-white">Payment</p>
                    <p>{selected.currency ?? 'ZAR'} {selected.budget ? Number(selected.budget).toLocaleString() : 'Not set'}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button onClick={applyToSelected} className="rounded-full bg-lime-300 px-4 py-2 text-black font-medium">Apply</button>
                <button onClick={closeDetails} className="rounded-full border border-white/10 px-4 py-2 text-white/70">Close</button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
      <p className="text-[11px] uppercase tracking-[0.24em] text-white/45">{label}</p>
      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-xs text-white/45">{helper}</p>
    </div>
  );
}
