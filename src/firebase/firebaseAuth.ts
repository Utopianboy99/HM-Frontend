// firebase/auth.ts
// Deliberately does NOT export a signUpWithEmail / createUserWithEmailAndPassword
// helper. Account creation must go through your backend's /auth/signup so a
// Mongo user record (role, walletId, etc.) is created alongside the Firebase
// user — see api/authClient.ts. Creating users directly client-side would
// produce a Firebase account with no matching HustleMatch account, which
// verifyToken's User.findOne({ firebase_uid }) lookup would reject forever.
import {
  EmailAuthProvider,
  getAuth,
  reauthenticateWithCredential,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updatePassword,
  type User,
} from 'firebase/auth';
import { firebaseApp } from './app';

export const auth = getAuth(firebaseApp);

/**
 * Exchanges a backend-issued Firebase custom token for a real session.
 * Required after /auth/signup and /auth/signin — a custom token is NOT
 * a session token and can't be used to call verifyIdToken() on its own.
 */
export async function signInWithCustomTokenHelper(customToken: string): Promise<User> {
  const credential = await signInWithCustomToken(auth, customToken);
  return credential.user;
}

/**
 * The real password check for login. Your backend's /auth/signin only does
 * getUserByEmail (no password verification) — this is where that actually happens.
 */
export async function signInWithEmailPassword(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function sendPasswordResetEmailToUser(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const user = auth.currentUser;
  if (!user?.email) {
    throw new Error('No signed-in user with an email address was found.');
  }

  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

/**
 * Fresh ID token for the current user, or null if signed out. Never cache
 * this — tokens expire hourly and the SDK refreshes internally on each call.
 */
export async function getCurrentIdToken(forceRefresh = false): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken(forceRefresh);
}

export function subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export type { User };