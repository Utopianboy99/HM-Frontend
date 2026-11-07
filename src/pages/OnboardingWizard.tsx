// components/OnboardingWizard.tsx
import { useOnboarding, ONBOARDING_STEPS, type OnboardingStepName, type StepComponentProps } from '../hooks/useOnboarding';
import type { UserRole } from '../hooks/useAuth';
import GoalStep from '../components/onboarding/GoalStep';
import RoleDetailsStep from '../components/onboarding/RoleDetailsStep';
import LocationStep from '../components/onboarding/LocationStep';
import AvailabilityStep from '../components/onboarding/AvailabilityStep';
import PhotoStep from '../components/onboarding/PhotoStep';

interface OnboardingWizardProps {
  startStep: number; // 0-indexed, from onboarding.step
  role: UserRole;
  onStepComplete: () => Promise<void>; // calls useAuth's refreshOnboarding
}

const STEP_COMPONENTS: Record<OnboardingStepName, React.ComponentType<StepComponentProps>> = {
  goal: GoalStep,
  role_details: RoleDetailsStep,
  location: LocationStep,
  availability: AvailabilityStep,
  photo: PhotoStep,
};

export default function OnboardingWizard({ startStep, role, onStepComplete }: OnboardingWizardProps) {
  const { isSubmitting, error, submitStep } = useOnboarding();

  const currentStepName = ONBOARDING_STEPS[startStep];
  const StepComponent = currentStepName ? STEP_COMPONENTS[currentStepName] : null;

  async function handleSubmit(payload: Record<string, unknown>) {
    if (!currentStepName) return;
    const result = await submitStep(currentStepName, payload);
    if (result) {
      // Success — tell useAuth to refetch /onboarding/status. App.tsx's
      // routing gate then re-renders with the new step (or the dashboard,
      // if this was the final step).
      await onStepComplete();
    }
    // On failure, submitStep already set `error`; the step component
    // displays it. Nothing further to do here.
  }

  if (!StepComponent) {
    // Defensive fallback — shouldn't happen if App.tsx's gate is correct,
    // but avoids a blank screen if onboarding.step somehow exceeds the
    // known step list.
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center px-4">
        <p className="text-slate text-sm">Something's out of sync — try refreshing.</p>
      </div>
    );
  }

  const progressPercent = Math.round((startStep / ONBOARDING_STEPS.length) * 100);

  return (
    <div className="relative min-h-screen bg-ink flex items-center justify-center px-4 font-body">
      <div className="relative z-10 w-full max-w-md bg-card border border-white/5 rounded-2xl p-8 shadow-2xl">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <p className="font-mono text-xs tracking-widest text-teal uppercase">
              Step {startStep + 1} of {ONBOARDING_STEPS.length}
            </p>
            <p className="font-mono text-xs text-slate">{progressPercent}%</p>
          </div>
          <div className="w-full h-1.5 bg-ink rounded-full overflow-hidden border border-white/5">
            <div
              className="h-full bg-teal transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <StepComponent
          role={role}
          isSubmitting={isSubmitting}
          error={error}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}