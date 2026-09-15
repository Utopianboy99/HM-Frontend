// components/onboarding/AvailabilityStep.tsx
import { useState } from 'react';
import type { StepComponentProps } from '../../hooks/useOnboarding';

const AVAILABILITY_OPTIONS: { value: string; label: string; description: string }[] = [
  { value: 'full_time', label: 'Full-time', description: 'Ready to take on a full workload' },
  { value: 'part_time', label: 'Part-time', description: 'A few hours a week' },
  { value: 'open', label: 'Open to opportunities', description: 'Not actively looking, but interested' },
  { value: 'not_looking', label: 'Not looking right now', description: 'Just exploring for now' },
];

export default function AvailabilityStep({ isSubmitting, error, onSubmit }: StepComponentProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleContinue() {
    if (!selected) {
      setValidationError('Pick one option to continue.');
      return;
    }
    setValidationError(null);
    onSubmit({ availability: selected });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-bone mb-1">What's your availability?</h2>
        <p className="text-slate text-sm">You can change this any time.</p>
      </div>

      <div className="space-y-2">
        {AVAILABILITY_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setSelected(opt.value)}
            className={`w-full text-left rounded-lg py-3 px-4 border transition-colors ${
              selected === opt.value
                ? 'bg-teal/20 border-teal text-teal'
                : 'bg-ink border-white/10 text-bone hover:border-white/20'
            }`}
          >
            <p className="font-medium text-sm">{opt.label}</p>
            <p className={`text-xs mt-0.5 ${selected === opt.value ? 'text-teal/80' : 'text-slate'}`}>
              {opt.description}
            </p>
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