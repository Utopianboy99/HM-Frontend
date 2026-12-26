import { useState } from 'react';
import { z } from 'zod';
import { ApiError, apiRequest } from '../api/httpClient';

export const createJobSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  budget: z.coerce
    .number()
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: 'Budget must be greater than zero.',
    }),
  payment_type: z.enum(['fixed', 'hourly', 'milestone']),
  is_remote: z.boolean(),
  category: z.string().optional(),
  location_city: z.string().optional(),
  location_country: z.string().optional(),
  photos: z.array(z.string()).optional(),
});

export type CreateJobPayload = z.infer<typeof createJobSchema>;

export function useCreateJob() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function submit(payload: CreateJobPayload): Promise<boolean> {
    setError(null);
    setFieldErrors({});

    const parsed = createJobSchema.safeParse(payload);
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
      await apiRequest('/jobs', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setSuccessMessage('Job posted successfully.');
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong while posting the job.');
      }
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  return { isSubmitting, error, fieldErrors, successMessage, submit };
}