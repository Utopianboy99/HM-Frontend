// hooks/useOnboarding.ts
import { useState, useCallback } from 'react';
import { apiRequest, ApiError } from '../api/httpClient';
import type { UserRole } from './useAuth';

export const ONBOARDING_STEPS = ['goal', 'role_details', 'location', 'availability', 'photo'] as const;
export type OnboardingStepName = typeof ONBOARDING_STEPS[number];

export interface StepResult {
  step: number;
  step_name: string;
  completed: boolean;
  profile_strength: number;
}

interface UseOnboardingResult {
  isSubmitting: boolean;
  error: string | null;
  submitStep: (stepName: OnboardingStepName, payload: Record<string, unknown>) => Promise<StepResult | null>;
}

export function useOnboarding(): UseOnboardingResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitStep = useCallback(
    async (stepName: OnboardingStepName, payload: Record<string, unknown>): Promise<StepResult | null> => {
      setError(null);
      setIsSubmitting(true);
      try {
        const result = await apiRequest<StepResult>(`/onboarding/step/${stepName}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        return result;
      } catch (err) {
        if (err instanceof ApiError) {
          // 409 out-of-order or already-completed, 400 validation — all
          // carry a useful .message from the backend already.
          setError(err.message);
        } else {
          setError('Something went wrong. Please try again.');
        }
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  return { isSubmitting, error, submitStep };
}

// Shared prop shape every step component receives from OnboardingWizard.
export interface StepComponentProps {
  role: UserRole;
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (payload: Record<string, unknown>) => void;
}