import { useState, useEffect, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePayment } from '../hooks/usePayment';
import { apiRequest, ApiError } from '../api/httpClient';

function statusStyle(status: string): string {
  switch (status) {
    case 'completed':
      return 'border border-lime-300/30 bg-lime-400/10 text-lime-300';
    case 'pending':
      return 'border border-white/10 bg-white/5 text-white';
    case 'failed':
      return 'border border-red-300/30 bg-red-500/10 text-red-300';
    case 'refunded':
      return 'border border-amber-300/30 bg-amber-500/10 text-amber-300';
    default:
      return 'border border-white/10 bg-white/5 text-white';
  }
}

interface Job {
  _id: string;
  title: string;
  budget: number;
  currency: string;
  payment_type: string;
  status: string;
}

export default function Payment() {
  const [searchParams] = useSearchParams();
  const { isSubmitting, error, fieldErrors, lastTransaction, submit } = usePayment();
  const [job, setJob] = useState<Job | null>(null);
  const [jobError, setJobError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const jobId = searchParams.get('jobId');
  if (!jobId) {
    setJobError('No job specified for payment.');
  }

  // Load the job being paid for so the client never has to send an amount.
  useEffect(() => {
    if (!jobId) return;
    (async () => {
      try {
        const j = await apiRequest<Job>(`/jobs/${jobId}`);
        setJob(j);
      } catch (err) {
        setJobError(err instanceof ApiError ? err.message : 'Failed to load job.');
      }
    })();
  }, [jobId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const jobId = searchParams.get('jobId');
    if (!jobId) {
      setSubmitError('No job specified for payment.');
      return;
    }

    const transaction = await submit({
      job_id: jobId,
      payment_method: (event.currentTarget.elements.namedItem('payment_method') as HTMLSelectElement).value,
    });

    if (transaction) {
      // Initialize Paystack checkout — redirect to Paystack's hosted page.
      // The client never sends an amount; the backend computed it from the
      // job budget when the transaction was created.
      try {
        setInitializing(true);
        const init = await apiRequest<{
          authorization_url: string;
          reference: string;
          access_code: string;
        }>(`/transactions/${transaction._id}/paystack/initialize`, {
          method: 'POST',
        });
        setCheckoutUrl(init.authorization_url);
      } catch (err) {
        setSubmitError(err instanceof ApiError ? err.message : 'Failed to start checkout.');
      } finally {
        setInitializing(false);
      }
    }
  };

  // If a checkout URL was returned, auto-redirect to Paystack.
  useEffect(() => {
    if (checkoutUrl) {
      window.location.href = checkoutUrl;
    }
  }, [checkoutUrl]);

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">Payments</p>
          <h1 className="text-3xl font-semibold text-white">Escrow checkout</h1>
        </header>

        {jobError ? (
          <div className="rounded-[2rem] border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
            {jobError}
          </div>
        ) : null}

        {job && (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
            <div className="mb-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-lime-300">Job being funded</p>
              <h2 className="text-xl font-semibold text-white">{job.title}</h2>
              <p className="mt-1 text-sm text-white/60">
                Budget:{" "}
                <span className="font-mono text-lime-300">
                  {new Intl.NumberFormat('en-ZA', { style: 'currency', currency: job.currency ?? 'ZAR', maximumFractionDigits: 0 }).format(job.budget)}
                </span>
              </p>
              <p className="text-xs text-white/45">
                Amount is computed server-side from the job budget — it cannot be altered client-side.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-white/80">Payment method</label>
                <select
                  name="payment_method"
                  defaultValue="card"
                  className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                >
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank transfer</option>
                </select>
                {fieldErrors.payment_method ? (
                  <p className="mt-2 text-xs text-red-300">{fieldErrors.payment_method}</p>
                ) : null}
              </div>

              {submitError || error ? (
                <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">
                  {submitError || error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting || initializing}
                className="w-full rounded-full bg-lime-300 px-5 py-3 text-sm font-semibold text-black transition hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {initializing ? 'Starting checkout…' : isSubmitting ? 'Creating escrow…' : 'Fund escrow'}
              </button>
            </form>
          </div>
        )}

        {lastTransaction && (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-white/45">Transaction</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  {new Intl.NumberFormat('en-ZA', { style: 'currency', currency: lastTransaction.currency ?? 'ZAR', maximumFractionDigits: 0 }).format(lastTransaction.amount_cents / 100)}
                </h2>
              </div>
              <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] ${statusStyle(lastTransaction.status)}`}>
                {lastTransaction.status}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/60">
              <span>Method: {lastTransaction.payment_method}</span>
              <span>•</span>
              <span>Reference: {lastTransaction.paystack_reference ?? 'pending'}</span>
            </div>

            {lastTransaction.status === 'pending' && (
              <p className="mt-4 text-xs text-white/45">
                Escrow created. Funds are held until the job is marked complete.{' '}
                {checkoutUrl ? 'Redirecting to Paystack…' : 'Awaiting checkout initialization.'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
