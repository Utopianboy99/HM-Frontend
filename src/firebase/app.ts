// firebase/app.ts
// Single shared Firebase app instance. Only Auth is initialized — Firestore
// and Analytics aren't part of your current stack (add them here later if
// you need them, keeping this as the one place the app is created).
//
// getApps().length guard prevents "Firebase App named '[DEFAULT]' already
// exists" during Vite HMR — without this guard, every hot-reload throws.
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseApp: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);