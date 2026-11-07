// components/onboarding/RoleDetailsStep.tsx
import { useState } from 'react';
import type { StepComponentProps } from '../../hooks/useOnboarding';

const EXPERIENCE_LEVELS = ['entry', 'intermediate', 'expert'] as const;
const COMPANY_SIZES = ['solo', 'small', 'medium', 'large'] as const;

export default function RoleDetailsStep({ role, isSubmitting, error, onSubmit }: StepComponentProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  // Freelancer fields
  const [skillsInput, setSkillsInput] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<typeof EXPERIENCE_LEVELS[number]>('intermediate');

  // Client fields
  const [companyName, setCompanyName] = useState('');
  const [companySize, setCompanySize] = useState<typeof COMPANY_SIZES[number]>('small');
  const [industry, setIndustry] = useState('');
  const [bio, setBio] = useState('');

  function handleContinue() {
    const payload: Record<string, unknown> = {};
    if (bio.trim()) {
      payload.bio = bio.trim();
    }
    if (role === 'freelancer') {
      const skills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (skills.length < 3) {
        setValidationError('List at least 3 skills, separated by commas.');
        return;
      }
      if (!hourlyRate || isNaN(parseFloat(hourlyRate))) {
        setValidationError('Enter a valid hourly rate.');
        return;
      }
      setValidationError(null);
      onSubmit({ ...payload, skills, hourly_rate: parseFloat(hourlyRate), experience_level: experienceLevel });
    } else {
      if (!companyName.trim()) {
        setValidationError('Company name is required.');
        return;
      }
      setValidationError(null);
      onSubmit({ ...payload, company_name: companyName, company_size: companySize, industry: industry || undefined });
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-bone mb-1">
          {role === 'freelancer' ? 'Tell clients what you do' : 'Tell us about your business'}
        </h2>
        <p className="text-slate text-sm">
          {role === 'freelancer'
            ? 'This helps us match you with the right opportunities.'
            : 'This helps freelancers understand who they\'d be working with.'}
        </p>
      </div>

      <div>
        <label className="block text-sm text-bone mb-1">Short bio</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
          placeholder="Tell people a bit about yourself or your business..."
        />
      </div>

      {role === 'freelancer' ? (
        <>
          <div>
            <label className="block text-sm text-bone mb-1">Skills (comma-separated, at least 3)</label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
              placeholder="React, Node.js, MongoDB"
            />
          </div>

          <div>
            <label className="block text-sm text-bone mb-1">Hourly rate (ZAR)</label>
            <input
              type="number"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
              placeholder="450"
            />
          </div>

          <div>
            <span className="block text-sm text-bone mb-2">Experience level</span>
            <div className="grid grid-cols-3 gap-2">
              {EXPERIENCE_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setExperienceLevel(level)}
                  className={`rounded-lg py-2.5 text-sm font-medium border capitalize transition-colors ${
                    experienceLevel === level
                      ? 'bg-teal/20 border-teal text-teal'
                      : 'bg-ink border-white/10 text-slate hover:border-white/20'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div>
            <label className="block text-sm text-bone mb-1">Company name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
              placeholder="Acme Ltd"
            />
          </div>

          <div>
            <span className="block text-sm text-bone mb-2">Company size</span>
            <div className="grid grid-cols-4 gap-2">
              {COMPANY_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setCompanySize(size)}
                  className={`rounded-lg py-2.5 text-xs font-medium border capitalize transition-colors ${
                    companySize === size
                      ? 'bg-teal/20 border-teal text-teal'
                      : 'bg-ink border-white/10 text-slate hover:border-white/20'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-bone mb-1">Industry (optional)</label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
              placeholder="Retail"
            />
          </div>
        </>
      )}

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