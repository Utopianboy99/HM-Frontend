import { useState, type FormEvent } from 'react';
import { usePayment } from '../hooks/usePayment';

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

export default function Payment() {
  const { isSubmitting, error, fieldErrors, lastTransaction, submit } = usePayment();
  const [form, setForm] = useState({ amount: '', payment_method: 'card' });

  const onFieldChange = (field: keyof typeof form, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const ok = await submit({
      amount: Number(form.amount),
      payment_method: form.payment_method,
    });

    if (ok) {
      setForm({ amount: '', payment_method: 'card' });
    }
  };

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">Payments</p>
          <h1 className="text-3xl font-semibold text-white">Transaction summary</h1>
        </header>

        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-white/80">Amount (ZAR)</label>
              <input
                type="number"
                min="1"
                step="1"
                value={form.amount}
                onChange={(event) => onFieldChange('amount', event.target.value)}
                className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                placeholder="17500"
              />
              {fieldErrors.amount ? <p className="mt-2 text-xs text-red-300">{fieldErrors.amount}</p> : null}
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/80">Payment method</label>
              <select
                value={form.payment_method}
                onChange={(event) => onFieldChange('payment_method', event.target.value)}
                className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
              >
                <option value="card">Card</option>
                <option value="bank_transfer">Bank transfer</option>
                <option value="wallet">Wallet</option>
                <option value="cash">Cash</option>
              </select>
              {fieldErrors.payment_method ? <p className="mt-2 text-xs text-red-300">{fieldErrors.payment_method}</p> : null}
            </div>

            {error ? (
              <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-lime-300 px-5 py-3 text-sm font-semibold text-black transition hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Creating transaction…' : 'Create transaction'}
            </button>
          </form>
        </div>

        {lastTransaction ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-white/45">Latest record</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">{new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(lastTransaction.amount)}</h2>
              </div>
              <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] ${statusStyle(lastTransaction.status)}`}>
                {lastTransaction.status}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/60">
              <span>Method: {lastTransaction.payment_method}</span>
              <span>•</span>
              <span>Job: {lastTransaction.job_id ?? 'n/a'}</span>
            </div>

            <p className="mt-4 text-xs text-white/45">
              // TODO: Phase 4 Paystack split payment integration
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
