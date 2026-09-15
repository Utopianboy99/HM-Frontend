import { useState } from 'react';
import { z } from 'zod';
import { apiRequest, ApiError } from '../api/httpClient';

export const paymentSchema = z.object({
  amount: z.coerce
    .number()
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: 'Amount must be greater than zero.',
    }),
  payment_method: z.string().min(1, 'Select a payment method.'),
  job_id: z.string().optional(),
  payer_id: z.string().optional(),
  payee_id: z.string().optional(),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;

export interface PaymentRecord {
  _id: string;
  amount: number;
  payment_method: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | string;
  job_id?: string;
  payer_id?: string;
  payee_id?: string;
}

export function usePayment() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [lastTransaction, setLastTransaction] = useState<PaymentRecord | null>(null);

  async function submit(payload: PaymentFormValues): Promise<boolean> {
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
      return false;
    }

    setIsSubmitting(true);

    try {
      const transaction = await apiRequest<PaymentRecord>('/transactions', {
        method: 'POST',
        body: JSON.stringify({
          ...parsed.data,
          status: 'pending',
        }),
      });
      setLastTransaction(transaction);
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to create the payment record.');
      }
      return false;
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
