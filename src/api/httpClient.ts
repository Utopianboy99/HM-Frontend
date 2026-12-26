// api/httpClient.ts
// Zero DOM-specific code — this file ports to React Native unchanged.
// Never caches the ID token in a variable: Firebase ID tokens expire hourly,
// so we pull a fresh one (auto-refreshed by the SDK) on every call.

import { auth } from '../firebase/firebaseAuth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

interface RequestOptions extends RequestInit {
  authenticated?: boolean; // default true — set false for /auth/signup, /auth/signin
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { authenticated = true, headers, ...rest } = options;

  const finalHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  };

  if (!(rest.body instanceof FormData)) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (authenticated) {
    const user = auth.currentUser;
    if (!user) {
      throw new ApiError('Not authenticated.', 401);
    }
    // getIdToken() returns cached token if still valid, auto-refreshes if not.
    // Never do this manually — the SDK's internal refresh logic handles clock skew.
    const idToken = await user.getIdToken();
    finalHeaders.Authorization = `Bearer ${idToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(data.error || 'Request failed.', response.status);
  }

  return data as T;
}