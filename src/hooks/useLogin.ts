// hooks/useLogin.ts
import { useState, useCallback } from 'react';
import { signin, type SigninPayload } from '../api/authClient';
import { signinSchema } from '../validation/authSchema';
import { ApiError } from '../api/httpClient';

interface UseLoginResult {
  isSubmitting: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
  submit: (payload: SigninPayload) => Promise<boolean>;
}

export function useLogin(): UseLoginResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const submit = useCallback(async (payload: SigninPayload): Promise<boolean> => {
    setError(null);
    setFieldErrors({});

    const parsed = signinSchema.safeParse(payload);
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
      await signin(payload);
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.status === 401 ? 'Invalid email or password.' : err.message);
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