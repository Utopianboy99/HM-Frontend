// api/authClient.ts
// Handles the two-step dance required by your backend's Firebase Admin flow:
//   1. Your Express API creates the Firebase user + Mongo record, returns a CUSTOM token
//   2. That custom token is NOT a session token — it must be exchanged client-side
//      via signInWithCustomToken() for an ID token before any protected route works.
//
// Get step 2 wrong and every /users, /jobs, etc. call 401s even though "signup succeeded."

import {
  signInWithCustomTokenHelper,
  signInWithEmailPassword,
  signOutUser,
  sendPasswordResetEmailToUser,
} from '../firebase/firebaseAuth';
import { apiRequest } from './httpClient';

export type UserRole = 'freelancer' | 'client';

export interface SignupPayload {
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
  phone?: string;
}

export interface SigninPayload {
  email: string;
  password: string;
}

export interface BackendUser {
  id: string;
  firebase_uid: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_verified: boolean;
}

interface AuthResponse {
  message: string;
  user: BackendUser;
  customToken: string;
}

export async function signup(payload: SignupPayload): Promise<BackendUser> {
  const res = await apiRequest<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
    authenticated: false,
  });

  // This exchange step is the one most Firebase+custom-backend integrations
  // get wrong: a custom token is not a session token on its own.
  await signInWithCustomTokenHelper(res.customToken);
  return res.user;
}

export async function signin(payload: SigninPayload): Promise<BackendUser> {
  // Your backend's /auth/signin doesn't verify the password (it only does
  // admin.auth().getUserByEmail then issues a custom token) — Firebase Auth
  // itself is the real password check, done here client-side.
  await signInWithEmailPassword(payload.email, payload.password);

  const res = await apiRequest<AuthResponse>('/auth/signin', {
    method: 'POST',
    body: JSON.stringify(payload),
    authenticated: false,
  });

  await signInWithCustomTokenHelper(res.customToken);
  return res.user;
}

export async function signOut() {
  await signOutUser();
}

export async function sendPasswordResetEmail(email: string): Promise<void> {
  try {
    await apiRequest<{ message: string }>('/auth/send-password-reset', {
      method: 'POST',
      body: JSON.stringify({ email }),
      authenticated: false,
    });
  } catch {
    // Fallback: use Firebase client SDK directly if backend is unavailable
    await sendPasswordResetEmailToUser(email);
  }
}

export async function resetPassword(oobCode: string, newPassword: string): Promise<void> {
  await apiRequest<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ oobCode, newPassword }),
    authenticated: false,
  });
}