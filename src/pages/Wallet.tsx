import { useEffect, useState, type FormEvent } from 'react';
import { apiRequest, ApiError } from '../api/httpClient';

interface WalletBalance {
  balance_cents: number;
  currency: string;
}

interface TransactionRecord {
  _id: string;
  description: string | null;
  amount_cents: number;
  currency: string;
  created_at: string | null;
  initiated_at: string | null;
}

interface PayoutRequest {
  _id: string;
  amount_cents: number;
  currency: string;
  status: 'pending' | 'paid' | 'rejected';
  bank_details: Record<string, unknown>;
  created_at: string;
}

function formatCurrency(amount: number, currency = 'ZAR'): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function Wallet() {
  const [balance, setBalance] = useState<WalletBalance | null>(null);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Payout request form
  const [payoutAmount, setPayoutAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [payoutSubmitting, setPayoutSubmitting] = useState(false);
  const [payoutError, setPayoutError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [balRes, txRes, payoutRes] = await Promise.all([
        apiRequest<WalletBalance>('/transactions/wallet/balance'),
          apiRequest<{ data: TransactionRecord[] }>('/transactions'),
          apiRequest<{ data: PayoutRequest[] }>('/payouts/me'),
        ]);
        if (!cancelled) {
          setBalance(balRes);
          setTransactions(txRes.data);
          setPayouts(payoutRes.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Failed to load wallet.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const handlePayoutSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPayoutError(null);

    const amount = Number(payoutAmount);
    if (!amount || amount <= 0) {
      setPayoutError('Enter a valid amount.');
      return;
    }
    if (!balance || amount > balance.balance_cents / 100) {
      setPayoutError('Insufficient wallet balance.');
      return;
    }

    setPayoutSubmitting(true);
    try {
      await apiRequest('/payouts/request', {
        method: 'POST',
        body: JSON.stringify({
          amount_cents: Math.round(amount * 100),
          bank_details: {
            bank_name: bankName,
            account_number: accountNumber,
            account_holder: accountHolder,
          },
        }),
      });
      setPayoutAmount('');
      setBankName('');
      setAccountNumber('');
      setAccountHolder('');
      // Refresh to show new payout request
      const res = await apiRequest<{ data: PayoutRequest[] }>('/payouts/me');
      setPayouts(res.data);
    } catch (err) {
      setPayoutError(err instanceof ApiError ? err.message : 'Payout request failed.');
    } finally {
      setPayoutSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">Wallet</p>
          <h1 className="text-3xl font-semibold text-white">Wallet &amp; payouts</h1>
        </header>

        {error ? (
          <div className="rounded-[2rem] border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        ) : null}

        {isLoading ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 text-sm text-white/60 backdrop-blur-2xl">
            Loading wallet…
          </div>
        ) : (
          <>
            {/* Balance card */}
            <div className="rounded-[2rem] border border-lime-300/30 bg-lime-400/10 p-6 backdrop-blur-2xl">
              <p className="text-[11px] uppercase tracking-[0.28em] text-lime-300">Available balance</p>
              <h1 className="mt-2 text-4xl font-bold text-white">
                {balance ? formatCurrency(balance.balance_cents, balance.currency) : '—'}
              </h1>
              <p className="mt-1 text-xs text-white/50">
                Balance derived from append-only ledger (no mutable balance field).
              </p>
            </div>

            {/* Request payout */}
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
              <div className="mb-4">
                <p className="text-[11px] uppercase tracking-[0.28em] text-lime-300">Request payout</p>
                <h2 className="text-xl font-semibold text-white">Withdraw to bank</h2>
              </div>

              <form onSubmit={handlePayoutSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-white/80">Amount (ZAR)</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                    placeholder="100.00"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm text-white/80">Bank name</label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                      placeholder="Capitec"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm text-white/80">Account number</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                      placeholder="••••1234"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm text-white/80">Account holder</label>
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                    placeholder="Your name"
                  />
                </div>

                {payoutError ? (
                  <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{payoutError}</div>
                ) : null}

                <button
                  type="submit"
                  disabled={payoutSubmitting || !balance}
                  className="w-full rounded-full bg-lime-300 px-5 py-3 text-sm font-semibold text-black transition hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {payoutSubmitting ? 'Requesting…' : 'Request payout'}
                </button>
                <p className="text-xs text-white/45">
                  Max withdrawal: {balance ? formatCurrency(balance.balance_cents, balance.currency) : '—'}
                </p>
              </form>
            </div>

            {/* Recent transactions */}
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.28em] text-lime-300">Recent activity</p>
              </div>
              {transactions.length === 0 ? (
                <p className="text-sm text-white/50">No transactions yet.</p>
              ) : (
                <div className="space-y-3">
                  {transactions.slice(0, 10).map((tx) => (
                    <div key={tx._id} className="flex items-center justify-between gap-4 p-3 rounded-xl border border-white/5">
                      <div>
                        <p className="text-sm font-medium text-white">{tx.description ?? 'Transaction'}</p>
                        <p className="text-xs text-white/50">{new Date((tx.created_at ?? tx.initiated_at) ?? '').toLocaleDateString()}</p>
                      </div>
                      <span className="font-mono text-lime-300">
                        {formatCurrency(tx.amount_cents, tx.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Payout history */}
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.28em] text-lime-300">Payout requests</p>
              </div>
              {payouts.length === 0 ? (
                <p className="text-sm text-white/50">No payout requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {payouts.map((p) => (
                    <div key={p._id} className="flex items-center justify-between gap-4 p-3 rounded-xl border border-white/5">
                      <div>
                        <p className="text-sm font-medium text-white">Payout to bank</p>
                        <p className="text-xs text-white/50">{new Date(p.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-lime-300">
                          {formatCurrency(p.amount_cents / 100, p.currency)}
                        </span>
                        <br />
                        <span className={`text-xs uppercase tracking-[0.2em] ${p.status === 'paid' ? 'text-lime-300' : p.status === 'rejected' ? 'text-red-300' : 'text-white/45'}`}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
