import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCreateJob } from '../hooks/useCreateJob';
import { apiRequest, ApiError } from '../api/httpClient';

export default function PostJobPage() {
  // All hooks declared unconditionally, before any early return.
  const { onboarding } = useAuth();
  const { isSubmitting, error, fieldErrors, successMessage, submit } = useCreateJob();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    budget: number;
    payment_type: 'fixed' | 'hourly' | 'milestone';
    is_remote: boolean;
    category: string;
    location_city: string;
    location_country: string;
    photos: string[];
  }>({
    title: '',
    description: '',
    budget: 0,
    payment_type: 'fixed',
    is_remote: false,
    category: '',
    location_city: '',
    location_country: '',
    photos: [],
  });

  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const userRole = onboarding?.role;

  if (userRole !== 'client') {
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setUploadError(null);

    let photos: string[] = [];
    if (photoFiles.length > 0) {
      setIsUploadingPhotos(true);
      try {
        const uploads = await Promise.all(photoFiles.map(async (file) => {
          const formData = new FormData();
          formData.append('photo', file);
          const result = await apiRequest<{ photoUrl: string }>('/jobs/upload-photo', {
            method: 'POST',
            body: formData,
          });
          return result.photoUrl;
        }));
        photos = uploads.filter(Boolean);
      } catch (err) {
        setUploadError(err instanceof ApiError ? err.message : 'Failed to upload job photos.');
        return;
      } finally {
        setIsUploadingPhotos(false);
      }
    }

    await submit({
      title: formData.title,
      description: formData.description,
      budget: formData.budget,
      payment_type: formData.payment_type,
      is_remote: formData.is_remote,
      category: formData.category || undefined,
      location_city: formData.location_city || undefined,
      location_country: formData.location_country || undefined,
      photos,
    });
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="px-4 py-8 rounded-[2rem] border border-white/10 bg-white/[0.04] backdrop-blur-2xl">
          <h1 className="font-display text-3xl font-semibold text-white mb-6">
            Post a New Hustle
          </h1>

          {successMessage ? (
            <>
              <h1 className="font-display text-3xl font-semibold text-white mb-1">Job Posted</h1>
              <p className="text-white/50 text-sm mb-4">
                Your job has been posted and will be visible to freelancers.
              </p>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="w-full rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 transition-all duration-200"
              >
                Back to Dashboard
              </button>
            </>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div>
                <label htmlFor="title" className="block text-sm text-white/70 mb-1">
                  Job Title
                </label>
                <input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                  placeholder="e.g. React Native Developer"
                />
                {fieldErrors.title && (
                  <p className="text-red-400 text-xs mt-1">{fieldErrors.title}</p>
                )}
              </div>

              <div>
                <label htmlFor="description" className="block text-sm text-white/70 mb-1">
                  Job Description
                </label>
                <textarea
                  id="description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                  placeholder="Describe the job requirements, tasks, and qualifications"
                />
              </div>

              <div>
                <label htmlFor="budget" className="block text-sm text-white/70 mb-1">
                  Budget (ZAR)
                </label>
                <input
                  id="budget"
                  type="number"
                  min={1}
                  value={formData.budget || ''}
                  onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                  className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                  placeholder="e.g. 5000"
                />
                {fieldErrors.budget && (
                  <p className="text-red-400 text-xs mt-1">{fieldErrors.budget}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="payment_type" className="block text-sm text-white/70 mb-1">
                    Payment Type
                  </label>
                  <select
                    id="payment_type"
                    value={formData.payment_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        payment_type: e.target.value as 'fixed' | 'hourly' | 'milestone',
                      })
                    }
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white focus:outline-none focus:border-lime-300 transition-colors"
                  >
                    <option value="fixed">Fixed Price</option>
                    <option value="hourly">Hourly Rate</option>
                    <option value="milestone">Milestone-Based</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="is_remote" className="block text-sm text-white/70 mb-1">
                    Remote Position
                  </label>
                  <select
                    id="is_remote"
                    value={formData.is_remote ? 'true' : 'false'}
                    onChange={(e) => setFormData({ ...formData, is_remote: e.target.value === 'true' })}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white focus:outline-none focus:border-lime-300 transition-colors"
                  >
                    <option value="false">On-Site</option>
                    <option value="true">Remote</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="location_city" className="block text-sm text-white/70 mb-1">
                  Location
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    id="location_city"
                    type="text"
                    value={formData.location_city}
                    onChange={(e) => setFormData({ ...formData, location_city: e.target.value })}
                    placeholder="City (optional)"
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                  />
                  <input
                    id="location_country"
                    type="text"
                    value={formData.location_country}
                    onChange={(e) => setFormData({ ...formData, location_country: e.target.value })}
                    placeholder="Country (optional)"
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="category" className="block text-sm text-white/70 mb-1">
                  Category
                </label>
                <input
                  id="category"
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g. Development, Design, Writing, Marketing"
                  className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                />
              </div>

              <div>
                <label htmlFor="photos" className="block text-sm text-white/70 mb-1">
                  Photos (optional)
                </label>
                <input
                  id="photos"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    setPhotoFiles(files);
                  }}
                  className="block w-full text-sm text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-lime-300 file:text-black hover:file:bg-lime-400"
                />
                {photoFiles.length > 0 && (
                  <p className="text-xs text-white/50 mt-1">
                    {photoFiles.length} photo{photoFiles.length !== 1 ? 's' : ''} selected
                  </p>
                )}
                {uploadError && (
                  <p className="text-red-400 text-xs mt-1">{uploadError}</p>
                )}
              </div>

              {error && (
                <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingPhotos}
                  className="flex-1 rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isUploadingPhotos ? 'Uploading photos…' : isSubmitting ? 'Publishing…' : 'Post Job'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="flex-1 rounded-full border border-white/10 text-white/70 font-medium py-3.5 hover:text-white hover:border-white/30 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}