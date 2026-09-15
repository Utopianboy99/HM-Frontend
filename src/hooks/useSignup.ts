// hooks/useSignup.ts
import { useState, useCallback } from 'react';
import { signup, type SignupPayload } from '../api/authClient';
import { signupSchema } from '../validation/authSchema';
import { ApiError } from '../api/httpClient';

interface UseSignupResult {
  isSubmitting: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
  submit: (payload: SignupPayload) => Promise<boolean>; // returns success
}

export function useSignup(): UseSignupResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const submit = useCallback(async (payload: SignupPayload): Promise<boolean> => {
    setError(null);
    setFieldErrors({});

    const parsed = signupSchema.safeParse(payload);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        errors[issue.path[0] as string] = issue.message;
      });
      setFieldErrors(errors);
      return false;
    }

    setIsSubmitting(true);
    try {
      await signup(payload);
      return true;
    } catch (err) {
      // Don't leak raw error internals — surface backend's message where safe.
      if (err instanceof ApiError) {
        setError(err.status === 409 ? 'An account with this email already exists.' : err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return { isSubmitting, error, fieldErrors, submit };
}