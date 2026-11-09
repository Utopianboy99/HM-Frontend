import { useEffect, useMemo, useState } from 'react';
import { apiRequest, ApiError } from '../api/httpClient';

export interface JobRecord {
  _id: string;
  title: string;
  category?: string;
  description?: string;
  budget?: number;
  payment_type?: 'fixed' | 'hourly' | 'milestone' | string;
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled' | string;
  is_remote?: boolean;
  currency?: string;
  location_city?: string | null;
  coordinates?: { type: string; coordinates: [number, number] } | null;
  lat?: number | null;
  lng?: number | null;
  created_at?: string;
}

type JobsResponse =
  | JobRecord[]
  | {
      data: JobRecord[];
      pagination?: unknown;
    };

export function useJobSearch() {
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [query, setQuery] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const [paymentType, setPaymentType] = useState<string | null>(null);
  const [locationCity, setLocationCity] = useState<string | null>(null);
  const [minBudget, setMinBudget] = useState<number | null>(null);
  const [maxBudget, setMaxBudget] = useState<number | null>(null);
  // Geolocation state
  const [useGeolocation, setUseGeolocation] = useState(false);
  const [radiusKm, setRadiusKm] = useState(50);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadJobs() {
      setIsLoading(true);
      setError(null);

      try {
        let data: unknown;

        if (useGeolocation && userCoords) {
          // Radius search via /jobs/near — backend strips exact coordinates
          // from non-owner responses (Q7).
          data = await apiRequest<JobsResponse>(
            `/jobs/near?lng=${userCoords.lng}&lat=${userCoords.lat}&radius=${radiusKm}`
          );
        } else {
          const params = new URLSearchParams();
          if (locationCity) params.set('location_city', locationCity);
          data = await apiRequest<JobsResponse>(`/jobs?${params.toString()}`);
        }

        if (!cancelled) {
          const jobsData = Array.isArray(data) ? data : data.data;
          if (!Array.isArray(jobsData)) {
            console.error('/jobs did not return an array after extraction:', data);
            setJobs([]);
            setError('Received an unexpected response loading jobs.');
          } else {
            setJobs(jobsData);
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiError) {
            setError(err.message);
          } else {
            setError('Unable to load jobs right now.');
          }
          setJobs([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadJobs();

    return () => {
      cancelled = true;
    };
  }, [useGeolocation, userCoords, radiusKm, locationCity]);

  function requestLocation() {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not available in this browser.');
      setUseGeolocation(false);
      return;
    }
    setIsLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
        setUseGeolocation(true);
        setIsLocating(false);
      },
      (err) => {
        setGeoError('Location access denied. Enter your city manually below.');
        setUseGeolocation(false);
        setIsLocating(false);
      },
      { enableHighAccuracy: true },
    );
  }

  const categories = useMemo(() => {
    if (!Array.isArray(jobs)) return [];
    return Array.from(new Set(jobs.map((j) => j.category).filter(Boolean))) as string[];
  }, [jobs]);

  const paymentTypes = useMemo(() => {
    if (!Array.isArray(jobs)) return [];
    return Array.from(new Set(jobs.map((j) => j.payment_type).filter(Boolean))) as string[];
  }, [jobs]);

  const locations = useMemo(() => {
    if (!Array.isArray(jobs)) return [];
    return Array.from(new Set(jobs.map((j) => j.location_city).filter(Boolean))) as string[];
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return jobs.filter((job) => {
      if (job.status && job.status !== 'open') {
        return false;
      }

      if (remoteOnly && !job.is_remote) {
        return false;
      }

      if (category && job.category !== category) {
        return false;
      }

      if (paymentType && job.payment_type !== paymentType) {
        return false;
      }

      // When using geolocation, don't also filter by location_city — the
      // backend already did the radius search.
      if (locationCity && !useGeolocation && (job.location_city ?? '').toLowerCase() !== locationCity.toLowerCase()) {
        return false;
      }

      if (minBudget !== null && (job.budget ?? 0) < minBudget) {
        return false;
      }

      if (maxBudget !== null && (job.budget ?? 0) > maxBudget) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystack = [
        job.title,
        job.category,
        job.description,
        job.location_city,
        job.payment_type,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [jobs, query, remoteOnly, category, paymentType, locationCity, useGeolocation, minBudget, maxBudget]);

  function resetFilters() {
    setQuery('');
    setRemoteOnly(false);
    setCategory(null);
    setPaymentType(null);
    setLocationCity(null);
    setMinBudget(null);
    setMaxBudget(null);
  }

  return {
    jobs: filteredJobs,
    rawJobs: jobs,
    query,
    setQuery,
    remoteOnly,
    setRemoteOnly,
    category,
    setCategory,
    paymentType,
    setPaymentType,
    locationCity,
    setLocationCity,
    minBudget,
    setMinBudget,
    maxBudget,
    setMaxBudget,
    // Geolocation
    useGeolocation,
    setUseGeolocation,
    radiusKm,
    setRadiusKm,
    geoError,
    isLocating,
    userCoords,
    requestLocation,
    isLoading,
    error,
    categories,
    paymentTypes,
    locations,
    resetFilters,
  };
}
