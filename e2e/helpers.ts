import type { APIRequestContext, Page } from '@playwright/test';

export const apiBaseURL = process.env.E2E_API_BASE_URL || 'http://127.0.0.1:3001';
export const firebaseApiKey = process.env.E2E_FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || '';

export function uniqueName(prefix: string): string {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${suffix}`;
}

export async function exchangeCustomToken(customToken: string): Promise<{ idToken: string; localId: string }> {
  if (!firebaseApiKey) {
    throw new Error('Set E2E_FIREBASE_API_KEY or VITE_FIREBASE_API_KEY for E2E tests.');
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${firebaseApiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: customToken, returnSecureToken: true }),
    },
  );
  const data = await response.json() as { idToken?: string; localId?: string; error?: { message: string } };
  if (!response.ok || !data.idToken) {
    throw new Error(data.error?.message || 'Failed to exchange Firebase custom token.');
  }
  return { idToken: data.idToken, localId: data.localId || '' };
}

export async function markFirebaseEmailVerified(idToken: string): Promise<void> {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${firebaseApiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken, emailVerified: true }),
    },
  );
  if (!response.ok) {
    throw new Error(`Failed to mark Firebase test user verified: ${await response.text()}`);
  }
}

export async function apiRequest<T>(
  request: APIRequestContext,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH',
  path: string,
  idToken: string,
  body?: unknown,
): Promise<T> {
  const response = await request.fetch(`${apiBaseURL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    data: body,
  });
  const data = await response.json();
  if (!response.ok()) {
    throw new Error(`${method} ${path} failed (${response.status()}): ${JSON.stringify(data)}`);
  }
  return data as T;
}

export async function completeOnboarding(page: Page, role: 'client' | 'freelancer'): Promise<void> {
  await page.getByRole('button', { name: role === 'client' ? 'Hire talent' : 'Find work', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.getByLabel('Short bio').fill(role === 'client' ? 'Test company owner' : 'Test marketplace freelancer');

  if (role === 'client') {
    await page.getByLabel('Company name').fill('Playwright Test Company');
    await page.getByRole('button', { name: 'solo', exact: true }).click();
  } else {
    await page.getByLabel('Skills (comma-separated, at least 3)').fill('React, Node.js, MongoDB');
    await page.getByLabel('Hourly rate (ZAR)').fill('450');
    await page.getByRole('button', { name: 'intermediate', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.getByPlaceholder('Johannesburg').fill('Johannesburg');
  await page.getByPlaceholder('South Africa').fill('South Africa');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.getByRole('button', { name: /Open to opportunities/ }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.getByRole('button', { name: 'Skip for now', exact: true }).click();
  await page.waitForURL(/(\/|\/find|\/dashboard)/);
}

export async function signUpUi(
  page: Page,
  role: 'client' | 'freelancer',
): Promise<{ email: string; password: string; customToken: string }> {
  const suffix = uniqueName(role);
  const email = `${suffix}@example.com`;
  const password = 'Playwright123!';

  await page.goto('/');
  await page.getByLabel('Name').fill(`Playwright ${role}`);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: role === 'client' ? 'Hire' : 'Work', exact: true }).click();

  const signupResponsePromise = page.waitForResponse(
    (response) => response.url().endsWith('/auth/signup') && response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Sign Up', exact: true }).click();
  const signupResponse = await signupResponsePromise;
  const signupBody = await signupResponse.json() as { customToken: string };

  const exchanged = await exchangeCustomToken(signupBody.customToken);
  await markFirebaseEmailVerified(exchanged.idToken);
  await page.reload();

  await completeOnboarding(page, role);
  return { email, password, customToken: signupBody.customToken };
}
