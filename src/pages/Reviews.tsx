import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest, ApiError } from '../api/httpClient';
import { useAuth } from '../hooks/useAuth';

interface Review {
  _id: string;
  job_id: string;
  reviewer_id: string;
  reviewer_name: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
}

function starDisplay(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

export default function Reviews() {
  const { onboarding } = useAuth();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Review submission (client only, completed job)
  const [reviewingJobId, setReviewingJobId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    if (!onboarding?.mongo_id) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiRequest<Review[]>(`/reviews/${onboarding.mongo_id}`);
        if (!cancelled) setReviews(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Failed to load reviews.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [onboarding?.mongo_id]);

  const handleRating = (value: number) => {
    setRating(value);
    setReviewError(null);
  };

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReviewError(null);
    if (!reviewingJobId) {
      setReviewError('No job selected.');
      return;
    }
    if (!rating || rating < 1 || rating > 5) {
      setReviewError('Select a rating between 1 and 5 stars.');
      return;
    }
    setReviewSubmitting(true);
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({ job_id: reviewingJobId, rating, comment: comment || undefined }),
      });
      setReviewingJobId(null);
      setRating(0);
      setComment('');
    } catch (err) {
      setReviewError(err instanceof ApiError ? err.message : 'Review submission failed.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black px-4 py-10 text-white">
        <div className="mx-auto max-w-3xl p-6 text-sm text-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/10 bg-white/[0.04]">
          Loading reviews…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">Reviews</p>
          <h1 className="text-3xl font-semibold text-white">Reviews &amp; ratings</h1>
        </header>

        {/* Average rating */}
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-lime-300">Your rating</p>
              <h2 className="text-4xl font-bold text-white">{reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : '—'}</h2>
              <p className="mt-1 text-xs text-white/50">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
            </div>
            <div className="text-3xl font-mono text-lime-300">{starDisplay(reviews.length > 0 ? Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) : 0)}</div>
          </div>
        </div>

        {/* Leave a review (client only)} */}
        {onboarding?.role === 'client' && (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
            <div className="mb-4">
              <p className="text-[11px] uppercase tracking-[0.28em] text-lime-300">Leave a review</p>
              <h2 className="text-xl font-semibold text-white">Rate a completed job</h2>
              <p className="mt-1 text-sm text-white/60">Reviews are only allowed for completed jobs you paid for.</p>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-white/80">Job ID</label>
                <input
                  type="text"
                  value={reviewingJobId}
                  onChange={(e) => setReviewingJobId(e.target.value)}
                  className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                  placeholder="Paste the job ID"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-white/80">Rating</label>
                <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                  {[5, 4, 3, 2, 1].map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={rating === v}
                      onClick={() => handleRating(v)}
                      className={`w-8 h-8 rounded flex items-center justify-center text-xl transition-colors ${rating >= v ? 'text-lime-300' : 'text-white/30 hover:text-lime-300'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                {rating === 0 ? (
                  <p className="mt-1 text-xs text-white/45">Select 1-5 stars</p>
                ) : (
                  <p className="mt-1 text-xs text-lime-300">{rating} star{rating !== 1 ? 's' : ''}</p>
                )}
              </div>
              <div>
                <label className="mb-2 block text-sm text-white/80">Comment (optional)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-lime-300/60"
                  placeholder="Tell us about your experience..."
                />
              </div>
              {reviewError ? (
                <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{reviewError}</div>
              ) : null}
              <button
                type="submit"
                disabled={reviewSubmitting || !reviewingJobId || !rating}
                className="w-full rounded-full bg-lime-300 px-5 py-3 text-sm font-semibold text-black transition hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reviewSubmitting ? 'Submitting…' : 'Submit review'}
              </button>
            </form>
          </div>
        )}

        {/* Received reviews */}
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.28em] text-lime-300">Reviews received</p>
          </div>
          {reviews.length === 0 ? (
            <p className="text-sm text-white/50">No reviews yet. Reviews appear here when clients rate your completed jobs.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r._id} className="p-3 rounded-xl border border-white/5 bg-white/[0.02]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{r.reviewer_name ?? 'A client'}</span>
                        <span className="text-xs font-mono text-lime-300">{starDisplay(r.rating)}</span>
                      </div>
                      <p className="mt-1 text-sm text-white/70">{r.comment ?? 'No comment.'}</p>
                    </div>
                    <span className="text-xs text-white/45">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
