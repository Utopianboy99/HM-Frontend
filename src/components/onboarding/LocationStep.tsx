// components/onboarding/LocationStep.tsx
import { useState } from 'react';
import type { StepComponentProps } from '../../hooks/useOnboarding';

export default function LocationStep({ isSubmitting, error, onSubmit }: StepComponentProps) {
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('South Africa');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setValidationError('Geolocation is not available in this browser.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
        setIsLocating(false);
      },
      () => {
        setValidationError('Could not get your location. Enter it manually below.');
        setIsLocating(false);
      }
    );
  }

  function handleContinue() {
    if (!city.trim() || !country.trim()) {
      setValidationError('City and country are required.');
      return;
    }
    setValidationError(null);
    onSubmit({
      location_city: city,
      location_country: country,
      lat: coords?.lat,
      lng: coords?.lng,
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-bone mb-1">Where are you based?</h2>
        <p className="text-slate text-sm">This helps us surface opportunities near you.</p>
      </div>

      <button
        type="button"
        onClick={useCurrentLocation}
        disabled={isLocating}
        className="w-full rounded-lg bg-ink border border-teal/40 text-teal text-sm font-medium py-2.5 hover:bg-teal/10 transition-colors disabled:opacity-50"
      >
        {isLocating ? 'Locating…' : coords ? '📍 Location captured' : 'Use current location'}
      </button>

      <div>
        <label className="block text-sm text-bone mb-1">City</label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
          placeholder="Johannesburg"
        />
      </div>

      <div>
        <label className="block text-sm text-bone mb-1">Country</label>
        <input
          type="text"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="w-full rounded-lg bg-ink border border-white/10 px-4 py-2.5 text-bone placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-amber"
          placeholder="South Africa"
        />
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