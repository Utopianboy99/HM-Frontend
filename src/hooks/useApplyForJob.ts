import { useState } from 'react';
import { z } from 'zod';
import { ApiError, apiRequest } from '../api/httpClient';

export const applyJobSchema = z.object({
  job_id: z.string().min(1, 'Select a job to apply for.'),
  cover_letter: z.string().optional().or(z.literal('')),
  proposed_rate: z.coerce
    .number()
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: 'Proposed rate must be greater than zero.',
    }),
  attachments: z.array(z.string()).optional(),
});

export type ApplyJobPayload = z.infer<typeof applyJobSchema>;

export function useApplyForJob() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function submit(payload: ApplyJobPayload): Promise<boolean> {
    setError(null);
    setFieldErrors({});
    setSuccessMessage(null);

    const parsed = applyJobSchema.safeParse(payload);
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
      await apiRequest('/applications', {
        method: 'POST',
        body: JSON.stringify({
          ...parsed.data,
          attachments: parsed.data.attachments ?? [],
        }),
      });
      setSuccessMessage('Your application has been submitted.');
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setFieldErrors({
            job_id: 'You have already applied to this job.',
          });
          return false;
        }
        setError(err.message);
      } else {
        setError('Something went wrong while applying.');
      }
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  return { isSubmitting, error, fieldErrors, successMessage, submit };
}
