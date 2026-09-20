// hooks/useAuth.ts
import { useEffect, useState, useCallback } from 'react';
import { subscribeToAuthChanges, type User } from '../firebase/firebaseAuth';
import { apiRequest, ApiError } from '../api/httpClient';

export type UserRole = 'freelancer' | 'client' | 'admin';

export interface OnboardingStatus {
  step: number;
  step_name: string;
  completed: boolean;
  total_steps: number;
  role: UserRole;
  mongo_id: string;
  full_name: string;
  phone?: string;
  bio?: string;
  skills?: string[];
  location_city?: string;
}

interface AuthState {
  firebaseUser: User | null;
  onboarding: OnboardingStatus | null;
  isLoading: boolean;
  // Call after any onboarding step succeeds, so App.tsx's routing gate
  // re-evaluates against fresh state without a full page reload.
  refreshOnboarding: () => Promise<void>;
}

export function useAuth(): AuthState {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [onboarding, setOnboarding] = useState<OnboardingStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOnboardingStatus = useCallback(async () => {
    try {
      const status = await apiRequest<OnboardingStatus>('/onboarding/status');
      setOnboarding(status);
    } catch (err) {
      // A 404 here means the Firebase user exists but has no Mongo record —
      // e.g. they authenticated via Firebase but never completed
      // /auth/signup or /auth/complete-profile. Don't crash the app over
      // it; treat as "no onboarding state yet" and let routing decide.
      if (err instanceof ApiError && err.status === 404) {
        setOnboarding(null);
      } else {
        console.error('Failed to fetch onboarding status:', err);
        setOnboarding(null);
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (user) => {
      // Reset to loading on EVERY transition, not just the first mount.
      // Without this, a login that happens after the app has already
      // finished its initial load leaves isLoading permanently false —
      // so the gate in App.tsx briefly renders against stale/null
      // onboarding state (firebaseUser set, onboarding not yet fetched)
      // before correcting itself once fetchOnboardingStatus resolves.
      // That gap is what caused the ~100ms flash to the wrong screen.
      setIsLoading(true);
      setFirebaseUser(user);

      if (user) {
        await fetchOnboardingStatus();
      } else {
        setOnboarding(null);
      }

      setIsLoading(false);
    });
    return unsubscribe;
  }, [fetchOnboardingStatus]);

  return { firebaseUser, onboarding, isLoading, refreshOnboarding: fetchOnboardingStatus };
}