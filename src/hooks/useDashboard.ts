import { useEffect, useMemo, useState } from 'react';
import { apiRequest, ApiError } from '../api/httpClient';
import { useAuth } from './useAuth';

export interface DashboardJob {
  _id: string;
  title: string;
  description?: string;
  category?: string;
  budget?: number;
  currency?: string;
  payment_type?: string;
  status?: string;
  is_remote?: boolean;
  location_city?: string | null;
  userId?: string;
  user_id?: string;
  client_id?: string;
  created_by?: string;
}

export interface DashboardApplication {
  _id: string;
  status?: string;
  proposed_rate?: number;
  amount?: number;
  job_id?: string;
  jobId?: string;
  userId?: string;
  user_id?: string;
  freelancer_id?: string;
  applicant_id?: string;
}

type DashboardJobsResponse =
  | DashboardJob[]
  | {
      data: DashboardJob[];
      pagination?: unknown;
    };

type DashboardApplicationsResponse =
  | DashboardApplication[]
  | {
      data: DashboardApplication[];
      pagination?: unknown;
    };

export interface DashboardSummary {
  openJobs: number;
  activeApplications: number;
  totalSpending: number;
  totalEarnings: number;
}

export function useDashboard() {
  const { firebaseUser, onboarding } = useAuth();
  const userId = onboarding?.mongo_id ?? firebaseUser?.uid ?? null;

  const [jobs, setJobs] = useState<DashboardJob[]>([]);
  const [applications, setApplications] = useState<DashboardApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!userId) {
        setJobs([]);
        setApplications([]);
        setIsLoading(false);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const [jobsResponse, applicationsResponse] = await Promise.all([
          apiRequest<DashboardJobsResponse>('/jobs'),
          apiRequest<DashboardApplicationsResponse>('/applications/mine'),
        ]);

        if (!cancelled) {
          // The backend returns paginated responses: { data: [...], pagination: {...} }
          // apiRequest only type-asserts, so we need to extract the actual array.
          const jobsData = Array.isArray(jobsResponse) ? jobsResponse : jobsResponse.data;
          const appsData = Array.isArray(applicationsResponse)
            ? applicationsResponse
            : applicationsResponse.data;

          if (!Array.isArray(jobsData)) {
            console.error('/jobs did not return an array after extraction:', jobsResponse);
            setJobs([]);
            setError('Received an unexpected response loading jobs.');
          } else {
            setJobs(jobsData);
          }

          if (!Array.isArray(appsData)) {
            console.error('/applications did not return an array after extraction:', applicationsResponse);
            setApplications([]);
            setError((prev) => prev ?? 'Received an unexpected response loading applications.');
          } else {
            setApplications(appsData);
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiError) {
            setError(err.status === 401 ? 'Please sign in to view your dashboard.' : err.message);
          } else {
            setError('Unable to load dashboard data right now.');
          }
          setJobs([]);
          setApplications([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const role = onboarding?.role ?? 'freelancer';

  const myJobs = useMemo(() => {
    return jobs.filter((job) => {
      const ownerId = job.userId ?? job.user_id ?? job.client_id ?? job.created_by;
      return ownerId === userId;
    });
  }, [jobs, userId]);

  const myApplications = useMemo(() => {
    return applications.filter((application) => {
      const applicantId =
        application.userId ?? application.user_id ?? application.freelancer_id ?? application.applicant_id;
      return applicantId === userId;
    });
  }, [applications, userId]);

  const openJobs = useMemo(
    () => jobs.filter((job) => (job.status ?? 'open') === 'open'),
    [jobs],
  );

  const summary = useMemo<DashboardSummary>(() => {
    const activeApplications = myApplications.filter(
      (application) => !['accepted', 'rejected', 'withdrawn'].includes(application.status ?? 'pending'),
    ).length;

    const totalEarnings = myApplications
      .filter((application) => (application.status ?? 'pending') === 'accepted')
      .reduce((sum, application) => sum + (application.proposed_rate ?? application.amount ?? 0), 0);

    const totalSpending = myJobs
      .filter((job) => (job.status ?? 'open') === 'open')
      .reduce((sum, job) => sum + (job.budget ?? 0), 0);

    return {
      openJobs: myJobs.filter((job) => (job.status ?? 'open') === 'open').length,
      activeApplications,
      totalSpending,
      totalEarnings,
    };
  }, [myApplications, myJobs]);

  return {
    role,
    isLoading,
    error,
    jobs: openJobs,
    applications: myApplications,
    summary,
    myJobs,
    myApplications,
    userName: onboarding?.full_name ?? firebaseUser?.displayName ?? 'there',
    userEmail: firebaseUser?.email ?? null,
  };
}