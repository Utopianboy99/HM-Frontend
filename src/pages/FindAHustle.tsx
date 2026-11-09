import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJobSearch } from '../hooks/useJobSearch';
import { useAuth } from '../hooks/useAuth';
import { apiRequest, ApiError } from '../api/httpClient';

function formatCurrency(amount?: number): string {
  if (!amount && amount !== 0) {
    return 'Rate not set';
  }

  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function FindAHustle() {
  const navigate = useNavigate();
  const { onboarding } = useAuth();
  const mongoId = onboarding?.mongo_id || null;
  const {
    jobs,
    query,
    setQuery,
    remoteOnly,
    setRemoteOnly,
    isLoading,
    error,
    categories,
    paymentTypes,
    locations,
    category,
    setCategory,
    paymentType,
    setPaymentType,
    locationCity,
    setLocationCity,
    minBudget,
    setMinBudget,
    maxBudget,
    setMaxBudget,
    // Geolocation
    useGeolocation,
    radiusKm,
    setRadiusKm,
    geoError,
    isLocating,
    userCoords,
    requestLocation,
    resetFilters,
  } = useJobSearch();

  const [selectedJobId, setSelectedJobId] = useState<string | null>(jobs[0]?._id ?? null);
  const selected = useMemo(() => jobs.find((j) => j._id === selectedJobId) ?? jobs[0] ?? null, [jobs, selectedJobId]);
  const [blockingJob, setBlockingJob] = useState<string | null>(null);
  const [reportingJob, setReportingJob] = useState<string | null>(null);
  const [blockError, setBlockError] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  const locationLabel = useMemo(() => {
    if (useGeolocation && userCoords) {
      return `Near you (${radiusKm} km)`;
    }
    if (locationCity) {
      return locationCity;
    }
    return 'All locations';
  }, [useGeolocation, userCoords, radiusKm, locationCity]);

  async function handleBlockJob() {
    if (!selected || !selected.userId) return;
    if (!window.confirm('Block this user? They will not be able to message you or apply to your jobs.')) return;
    setBlockingJob(selected._id);
    setBlockError(null);
    try {
      await apiRequest('/blocks', { method: 'POST', body: JSON.stringify({ blocked_user_id: selected.userId }) });
    } catch (err) {
      setBlockError(err instanceof ApiError ? err.message : 'Block failed.');
    } finally {
      setBlockingJob(null);
    }
  }

  async function handleReportJob() {
    if (!selected) return;
    if (!window.confirm('Report this job? An admin will review the report.')) return;
    setReportingJob(selected._id);
    setReportError(null);
    try {
      await apiRequest('/reports', { method: 'POST', body: JSON.stringify({ reported_job_id: selected._id, reason: 'other' }) });
    } catch (err) {
      setReportError(err instanceof ApiError ? err.message : 'Report failed.');
    } finally {
      setReportingJob(null);
    }
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">Find a Hustle</p>
          <h1 className="text-3xl font-semibold text-white">Browse active work</h1>
        </header>

        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={requestLocation}
                disabled={isLocating}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-2 text-sm text-white transition-colors"
              >
                {isLocating ? (
                  <span className="flex items-center gap-1">Locating…</span>
                ) : useGeolocation ? (
                  <span>📍 Using location</span>
                ) : (
                  <span>Use my location</span>
                )}
              </button>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title, category, skill or location"
                className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-lime-300/60"
              />
            </div>
            <label className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-2 text-sm text-white/80">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(event) => setRemoteOnly(event.target.checked)}
                className="h-4 w-4 accent-lime-300"
              />
              Remote only
            </label>
          </div>

          {useGeolocation && (
            <div className="mt-3 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-white/80">
                Radius
                <select
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="rounded-full bg-black/30 px-3 py-1.5 text-sm border border-white/10"
                >
                  <option value="10">10 km</option>
                  <option value="25">25 km</option>
                  <option value="50">50 km</option>
                  <option value="100">100 km</option>
                </select>
              </label>
              <span className="text-xs text-white/50">{locationLabel}</span>
            </div>
          )}

          {!useGeolocation && locationCity && (
            <div className="mt-3 flex items-center gap-3">
              <span className="text-xs text-white/50">{locationLabel}</span>
              <button
                onClick={() => setLocationCity(null)}
                className="text-xs underline text-white/50 hover:text-white"
              >
                Clear location
              </button>
            </div>
          )}

          {geoError && (
            <div className="mt-3 rounded-lg border border-amber-400/30 bg-amber-500/10 p-3 text-sm text-amber-200">
              {geoError}
            </div>
          )}
        </div>

        {error ? (
          <div className="rounded-[1.5rem] border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        ) : null}

        {isLoading ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 text-sm text-white/60 backdrop-blur-2xl">
            Loading jobs…
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 text-sm text-white/60 backdrop-blur-2xl">
            {useGeolocation
              ? `No open jobs within ${radiusKm} km of your location right now.`
              : 'No open jobs match your search right now.'}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-[360px_1fr]">
            <aside className="space-y-4 p-4">
              <div className="rounded-xl border border-white/6 bg-black/20 p-3">
                <h3 className="text-sm font-semibold text-white">Filters</h3>
                <div className="mt-3 space-y-2 text-sm text-white/80">
                  <label className="block">
                    <div className="mb-1 text-xs text-white/45">Category</div>
                    <select value={category ?? ''} onChange={(e) => setCategory(e.target.value || null)} className="w-full rounded-full bg-black/30 px-3 py-2 text-sm">
                      <option value="">Any</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <div className="mb-1 text-xs text-white/45">Payment type</div>
                    <select value={paymentType ?? ''} onChange={(e) => setPaymentType(e.target.value || null)} className="w-full rounded-full bg-black/30 px-3 py-2 text-sm">
                      <option value="">Any</option>
                      {paymentTypes.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </label>

                  {!useGeolocation && (
                    <label className="block">
                      <div className="mb-1 text-xs text-white/45">Location</div>
                      <select value={locationCity ?? ''} onChange={(e) => setLocationCity(e.target.value || null)} className="w-full rounded-full bg-black/30 px-3 py-2 text-sm">
                        <option value="">Any</option>
                        {locations.map((l) => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                      </select>
                    </label>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <input value={minBudget ?? ''} onChange={(e) => setMinBudget(e.target.value ? Number(e.target.value) : null)} placeholder="Min" className="rounded-full bg-black/30 px-3 py-2 text-sm" />
                    <input value={maxBudget ?? ''} onChange={(e) => setMaxBudget(e.target.value ? Number(e.target.value) : null)} placeholder="Max" className="rounded-full bg-black/30 px-3 py-2 text-sm" />
                  </div>

                  <div className="mt-2 flex gap-2">
                    <button onClick={() => resetFilters()} className="w-full rounded-full border border-white/10 px-3 py-2 text-sm">Clear</button>
                    <div className="w-full" />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/6 bg-black/10 p-3">
                <h4 className="text-xs text-white/45">Results</h4>
                <p className="mt-2 text-sm text-white/70">{jobs.length} opportunities</p>
              </div>
            </aside>

            <main className="space-y-4 p-4">
              <div className="grid gap-4">
                {jobs.map((job) => (
                  <article key={job._id} onClick={() => setSelectedJobId(job._id)} className={`cursor-pointer rounded-[1rem] border p-4 ${selectedJobId === job._id ? 'border-lime-300/40 bg-lime-400/6' : 'border-white/10 bg-white/[0.02]'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-lime-300">{job.category ?? 'General'}</p>
                        <h2 className="mt-2 text-lg font-semibold text-white">{job.title}</h2>
                      </div>
                      <span className="rounded-full border border-lime-300/30 bg-lime-400/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-lime-300">{job.is_remote ? 'Remote' : 'On-site'}</span>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-white/65">{job.description ?? 'No summary provided yet.'}</p>

                    <div className="mt-3 flex items-center justify-between gap-4 text-sm">
                      <span className="font-mono text-lime-300">{formatCurrency(job.budget)}</span>
                      <span className="text-white/45 capitalize">{job.payment_type ?? 'fixed'}</span>
                    </div>

                    <div className="mt-3 text-xs text-white/45">
                      {useGeolocation
                        ? 'Near you (approx. area)'
                        : job.location_city ?? 'Remote-friendly'}
                    </div>
                  </article>
                ))}
              </div>

              {selected ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-lime-300 uppercase tracking-[0.2em]">Opportunity</p>
                      <h3 className="mt-2 text-2xl font-semibold text-white">{selected.title}</h3>
                      <p className="mt-2 text-sm text-white/60">{selected.category ?? 'General'}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button onClick={() => navigate(`/apply?jobId=${encodeURIComponent(selected._id)}`)} className="rounded-full bg-lime-300 px-4 py-2 text-black font-medium">Apply</button>
                      {selected.userId && selected.userId !== mongoId && (
                        <>
                          <button
                            onClick={handleBlockJob}
                            disabled={blockingJob === selected._id}
                            className="text-xs text-red-300 hover:text-red-400 underline disabled:opacity-50"
                          >
                            {blockingJob === selected._id ? 'Blocking…' : 'Block employer'}
                          </button>
                          <button
                            onClick={handleReportJob}
                            disabled={reportingJob === selected._id}
                            className="text-xs text-red-300 hover:text-red-400 underline disabled:opacity-50"
                          >
                            {reportingJob === selected._id ? 'Reporting…' : 'Report job'}
                          </button>
                        </>
                      )}
                    </div>
                    {blockError && <p className="mt-1 text-xs text-red-300">{blockError}</p>}
                    {reportError && <p className="mt-1 text-xs text-red-300">{reportError}</p>}
                  </div>

                  <div className="mt-4 text-sm text-white/70">
                    <p>{selected.description ?? 'No description provided.'}</p>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-white/50">
                      <div>
                        <p className="font-medium text-white">Location</p>
                        <p>{useGeolocation ? 'Near you (approx. area)' : selected.is_remote ? 'Remote' : selected.location_city ?? 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="font-medium text-white">Payment</p>
                        <p>{selected.currency ?? 'ZAR'} {selected.budget ? Number(selected.budget).toLocaleString() : 'Not set'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
