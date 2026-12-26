import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest, ApiError } from '../api/httpClient';

interface VerifyResult {
  reference: string;
  paystack_status: string;
  amount: number;
  currency: string;
  transaction_status: string;
  escrow_status: string;
}

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_MS = 60000;

export default function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState<string | null>(() => {
    const reference = searchParams.get('reference') || searchParams.get('trxref');
    return reference ? null : 'No payment reference provided.';
  });
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const status = result?.transaction_status;
  const paystackStatus = result?.paystack_status;

  const isSuccess = status === 'completed' || paystackStatus === 'success';
  const isFailure = status === 'failed' || paystackStatus === 'failed';

  const stopPolling = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Paystack redirects back to the callback URL with the reference in the
  // query string (?reference=...&trxref=...). Read it and verify with the
  // backend. Even if the user closed the tab before the redirect finished,
  // the charge.success webhook will already have flipped the stored
  // transaction to 'completed', so transaction_status reflects reality.
  useEffect(() => {
    stopPolling();
    setResult(null);
    setError(null);
    setLoading(true);

    const reference = searchParams.get('reference') || searchParams.get('trxref');
    if (!reference) {
      setError('No payment reference provided.');
      setLoading(false);
      return;
    }

    const startedAt = Date.now();

    const verifyOnce = async (): Promise<void> => {
      try {
        const verified = await apiRequest<VerifyResult>(
          `/transactions/${encodeURIComponent(reference)}/verify`
        );
        setResult(verified);

        const transactionStatus = verified.transaction_status;
        const paystackStatus = verified.paystack_status;
        const terminal =
          transactionStatus === 'completed' ||
          transactionStatus === 'failed' ||
          paystackStatus === 'success' ||
          paystackStatus === 'failed';

        if (terminal) {
          stopPolling();
          setLoading(false);
          return;
        }
      } catch (err) {
        // Retry transport/API failures while the polling window remains open.
        if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
          setError(err.message);
          stopPolling();
          setLoading(false);
          return;
        }
      }

      if (Date.now() - startedAt >= MAX_POLL_MS) {
        stopPolling();
        setResult((previous) =>
          previous ?? {
            reference,
            paystack_status: 'pending',
            amount: 0,
            currency: 'ZAR',
            transaction_status: 'pending',
            escrow_status: 'none',
          }
        );
        setLoading(false);
        return;
      }

      timerRef.current = setTimeout(() => {
        void verifyOnce();
      }, POLL_INTERVAL_MS);
    };

    void verifyOnce();

    return () => {
      stopPolling();
    };
  }, [searchParams]);

  // Auto-redirect to wallet on success once the result is known.
  useEffect(() => {
    if (isSuccess && result) {
      navigate('/wallet');
    }
  }, [isSuccess, result, navigate]);

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">Payment result</p>
          <h1 className="text-3xl font-semibold text-white">Verifying payment</h1>
        </header>

        {loading ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-12 text-sm text-white/60 backdrop-blur-2xl text-center">
            Contacting Paystack…
          </div>
        ) : error ? (
          <div className="rounded-[2rem] border border-red-400/30 bg-red-500/10 p-6 backdrop-blur-2xl text-center">
            <p className="text-sm text-red-200">{error}</p>
            <button
              onClick={() => navigate('/payment')}
              className="mt-4 rounded-full bg-black border border-white/15 text-white font-medium py-2.5 hover:bg-lime-300 hover:text-black"
            >
              Back to payments
            </button>
          </div>
        ) : result ? (
          <div className="rounded-[2rem] border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl text-center">
            {isSuccess ? (
              <>
                <p className="text-[11px] uppercase tracking-[0.28em] text-lime-300">Payment confirmed</p>
                <h2 className="mt-2 text-3xl font-bold text-white">Escrow funded</h2>
                <p className="mt-1 text-sm text-white/60">
                  Funds held in escrow for <strong>{result.currency}</strong>{' '}
                  <span className="font-mono text-lime-300">
                    {new Intl.NumberFormat('en-ZA', { style: 'currency', currency: result.currency, maximumFractionDigits: 0 }).format(result.amount / 100)}
                  </span>
                </p>
                <div className="mt-4 flex items-center justify-center gap-3 text-sm text-white/50">
                  <span>Reference: {result.reference}</span>
                  <span>•</span>
                  <span>Escrow: {result.escrow_status}</span>
                </div>
                <p className="mt-4 text-xs text-white/50">Redirecting to your wallet…</p>
              </>
            ) : isFailure ? (
              <>
                <p className="text-[11px] uppercase tracking-[0.28em] text-red-300">Payment failed</p>
                <h2 className="mt-2 text-3xl font-bold text-white">Escrow not funded</h2>
                <p className="mt-1 text-sm text-white/60">
                  Paystack reported: <strong>{paystackStatus}</strong>. No funds were debited.
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => navigate('/payment')}
                    className="rounded-full bg-black border border-white/15 text-white font-medium py-2.5 hover:bg-lime-300 hover:text-black"
                  >
                    Try again
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-[11px] uppercase tracking-[0.28em] text-amber-300">Payment pending</p>
                <h2 className="mt-2 text-3xl font-bold text-white">Still processing</h2>
                <p className="mt-1 text-sm text-white/60">
                  The charge is being processed. Paystack will confirm it shortly and the
                  webhook will credit escrow automatically — even if you close this tab.
                </p>
                <div className="mt-4 flex items-center justify-center gap-3 text-sm text-white/50">
                  <span>Reference: {result.reference}</span>
                  <span>•</span>
                  <span>Transaction: {status}</span>
                </div>
                <div className="mt-6">
                  <button
                    onClick={() => navigate('/wallet')}
                    className="rounded-full bg-black border border-white/15 text-white font-medium py-2.5 hover:bg-lime-300 hover:text-black"
                  >
                    View wallet later
                  </button>
                </div>
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
