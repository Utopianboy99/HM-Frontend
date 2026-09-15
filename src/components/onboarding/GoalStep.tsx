// components/onboarding/GoalStep.tsx
import { useState } from 'react';
import type { StepComponentProps } from '../../hooks/useOnboarding';

const GOAL_OPTIONS: { value: string; label: string }[] = [
  { value: 'find_work', label: 'Find work' },
  { value: 'hire_talent', label: 'Hire talent' },
  { value: 'network', label: 'Network' },
  { value: 'start_business', label: 'Start a business' },
  { value: 'find_partners', label: 'Find partners' },
  { value: 'explore', label: 'Explore' },
];

export default function GoalStep({ isSubmitting, error, onSubmit }: StepComponentProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [validationError, setValidationError] = useState<string | null>(null);

  function toggle(value: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      return next;
    });
  }

  function handleContinue() {
    if (selected.size === 0) {
      setValidationError('Pick at least one — you can select more than one.');
      return;
    }
    setValidationError(null);
    onSubmit({ goals: Array.from(selected) });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-bone mb-1">What brings you to HustleMatch?</h2>
        <p className="text-slate text-sm">Select all that apply.</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {GOAL_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => toggle(opt.value)}
            className={`rounded-lg py-3 px-3 text-sm font-medium border transition-colors text-left ${
              selected.has(opt.value)
                ? 'bg-teal/20 border-teal text-teal'
                : 'bg-ink border-white/10 text-slate hover:border-white/20'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {(validationError || error) && (
        <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
          {validationError || error}
        </p>
      )}

      <button
        type="button"
        onClick={handleContinue}
        disabled={isSubmitting}
        className="w-full rounded-lg bg-amber text-ink font-display font-semibold py-3 mt-2 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isSubmitting ? 'Saving…' : 'Continue'}
      </button>
    </div>
  );
}