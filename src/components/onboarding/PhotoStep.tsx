// components/onboarding/PhotoStep.tsx
import { useState } from 'react';
import { apiRequest, ApiError } from '../../api/httpClient';
import type { StepComponentProps } from '../../hooks/useOnboarding';

type UploadPhotoResponse = {
  photoUrl: string;
};

export default function PhotoStep({ isSubmitting, onSubmit }: StepComponentProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);

    const formData = new FormData();
    formData.append('photo', file);

    apiRequest<UploadPhotoResponse>('/enrich/upload-photo', {
      method: 'POST',
      body: formData,
      authenticated: false,
    })
      .then((result) => {
        setPhotoUrl(result.photoUrl);
      })
      .catch((err) => {
        setUploadError(err instanceof ApiError ? err.message : 'Failed to upload photo.');
      })
      .finally(() => {
        setIsUploading(false);
      });
  };

  function handleContinue() {
    // Photo is optional/skippable — only include it if provided.
    onSubmit(photoUrl ? { profile_photo_url: photoUrl } : {});
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl text-bone mb-1">Add a profile photo</h2>
        <p className="text-slate text-sm">Profiles with photos get more responses. You can skip this for now.</p>
      </div>

      {photoUrl ? (
        <div className="flex justify-center">
          <img
            src={photoUrl}
            alt="Profile preview"
            className="w-24 h-24 rounded-full object-cover border border-white/10"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>
      ) : null}

      {!photoUrl && (
        <div>
          <label className="block text-sm text-bone mb-1">Photo</label>

          <div className="border-2 border-dashed border-white/20 rounded-lg bg-ink p-8 text-center cursor-pointer hover:border-lime-300 transition-colors">
            <input
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
              disabled={isUploading}
            />
            <div>
              <p className="text-slate/60 text-sm mb-2">{isUploading ? 'Uploading…' : 'Click or drag a file'}</p>
              <p className="text-slate/60 text-xs">JPEG, PNG, GIF, WebP (max 10MB)</p>
              <p className="font-medium">or</p>
              <p className="text-slate/60 text-xs">Paste a photo URL instead</p>
            </div>
          </div>

          <p className="text-slate/60 text-xs mt-2">or <a href="javascript:" onClick={() => setPhotoUrl('')} className="underline text-lime-300">paste photo URL</a></p>
        </div>
      )}

      {uploadError && (
        <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
          {uploadError}
        </p>
      )}

      <button
        type="button"
        onClick={handleContinue}
        disabled={isSubmitting || isUploading}
        className="w-full rounded-lg bg-amber text-ink font-display font-semibold py-3 mt-2 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isSubmitting ? 'Saving…' : isUploading ? 'Uploading…' : photoUrl ? 'Continue' : 'Skip for now'}
      </button>
    </div>
  );
}