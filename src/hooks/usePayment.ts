import { useState } from 'react';
import { z } from 'zod';
import { apiRequest, ApiError } from '../api/httpClient';

// Amount is computed server-side from the job budget (Q1 — never trusted from
// the client). The client only sends job_id + payment_method.
export const paymentSchema = z.object({
  job_id: z.string().min(1, 'Select a job to pay for.'),
  payment_method: z.string().min(1, 'Select a payment method.'),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;

export interface PaymentRecord {
  _id: string;
  amount_cents: number;
  amount: number;
  currency: string;
  payment_method: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | string;
  job_id?: string;
  payer_id?: string;
  payee_id?: string;
  paystack_reference?: string;
  escrow_status?: string;
}

export function usePayment() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [lastTransaction, setLastTransaction] = useState<PaymentRecord | null>(null);

  async function submit(payload: PaymentFormValues): Promise<PaymentRecord | null> {
    setError(null);
    setFieldErrors({});

    const parsed = paymentSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? 'form');
        nextErrors[key] = issue.message;
      });
      setFieldErrors(nextErrors);
      return null;
    }

    setIsSubmitting(true);

    try {
      // No amount is sent — the backend computes it from the job budget.
      const transaction = await apiRequest<PaymentRecord>('/transactions', {
        method: 'POST',
        body: JSON.stringify({
          job_id: parsed.data.job_id,
          payment_method: parsed.data.payment_method,
        }),
      });
      setLastTransaction(transaction);
      return transaction;
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to create the payment record.');
      }
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    isSubmitting,
    error,
    fieldErrors,
    lastTransaction,
    submit,
  };
}
