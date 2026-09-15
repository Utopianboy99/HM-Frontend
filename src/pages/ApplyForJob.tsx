import { useState, type FormEvent } from 'react';
import { useApplyForJob } from '../hooks/useApplyForJob';

interface ApplyForJobProps {
  initialJobId?: string;
  jobTitle?: string;
}

import { useLocation } from 'react-router-dom';

export default function ApplyForJob({ initialJobId = '', jobTitle = 'this role' }: ApplyForJobProps) {
  const { isSubmitting, error, fieldErrors, successMessage, submit } = useApplyForJob();
  const location = useLocation();
  const queryJobId = new URLSearchParams(location.search).get('jobId') ?? '';
  const effectiveJobId = initialJobId || queryJobId;

  // Ensure the form's job_id starts with the effective ID if provided
  const [form, setForm] = useState({
    job_id: effectiveJobId,
    cover_letter: '',
    proposed_rate: '',
    attachments: '',
  });

  const onFieldChange = (field: keyof typeof form, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const ok = await submit({
      job_id: form.job_id,
      cover_letter: form.cover_letter || '',
      proposed_rate: Number(form.proposed_rate),
      attachments: form.attachments ? form.attachments.split(',').map((entry) => entry.trim()).filter(Boolean) : [],
    });

    if (ok) {
      setForm((previous) => ({ ...previous, cover_letter: '', proposed_rate: '', attachments: '' }));
    }
  };

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">Apply</p>
        <h1 className="text-3xl font-semibold text-white">Apply for {jobTitle}</h1>

        {error ? (
          <div className="mt-4 rounded-2xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>
        ) : null}

        {successMessage ? (
          <div className="mt-4 rounded-2xl border border-lime-300/30 bg-lime-400/10 p-3 text-sm text-lime-200">{successMessage}</div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {!initialJobId ? (
            <div>
              <label className="mb-2 block text-sm text-white/80">Job ID</label>
              <input
                value={form.job_id}
                onChange={(event) => onFieldChange('job_id', event.target.value)}
                className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                placeholder="job_123"
              />
              {fieldErrors.job_id ? <p className="mt-2 text-xs text-red-300">{fieldErrors.job_id}</p> : null}
            </div>
          ) : null}

          <div>
            <label className="mb-2 block text-sm text-white/80">Cover letter</label>
            <textarea
              value={form.cover_letter}
              onChange={(event) => onFieldChange('cover_letter', event.target.value)}
              rows={5}
              className="w-full rounded-[1.5rem] border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
              placeholder="Tell the client why you are a fit for the role..."
            />
            {fieldErrors.cover_letter ? <p className="mt-2 text-xs text-red-300">{fieldErrors.cover_letter}</p> : null}
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/80">Proposed rate (ZAR)</label>
            <input
              type="number"
              min="1"
              step="1"
              value={form.proposed_rate}
              onChange={(event) => onFieldChange('proposed_rate', event.target.value)}
              className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
              placeholder="5000"
            />
            {fieldErrors.proposed_rate ? <p className="mt-2 text-xs text-red-300">{fieldErrors.proposed_rate}</p> : null}
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/80">Attachments</label>
            <input
              value={form.attachments}
              onChange={(event) => onFieldChange('attachments', event.target.value)}
              className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
              placeholder="portfolio.pdf, cv.pdf"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-lime-300 px-5 py-3 text-sm font-semibold text-black transition hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting application…' : 'Submit application'}
          </button>
        </form>
      </div>
    </div>
  );
}
