import { initializeApp, type FirebaseOptions } from 'firebase/app'
import { browserLocalPersistence, getAuth, setPersistence, type Auth } from 'firebase/auth'

const env = import.meta.env
const config: FirebaseOptions = {
  apiKey: env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: env.VITE_FIREBASE_APP_ID?.trim() || '',
}

const required = ['apiKey', 'authDomain', 'projectId', 'appId'] as const
export const isFirebaseConfigured = required.every((key) => {
  const value = config[key]
  return typeof value === 'string' && value.length > 0 && !value.startsWith('your-')
})

export const auth: Auth | null = isFirebaseConfigured
  ? (() => {
      const instance = getAuth(initializeApp(config))
      // Keep the session across reloads so the POS stays usable offline once signed in.
      void setPersistence(instance, browserLocalPersistence).catch(() => {})
      return instance
    })()
  : null

const ERRORS: Record<string, string> = {
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/missing-password': 'Enter your password.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/email-already-in-use': 'That email already has an account. Sign in instead.',
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/network-request-failed': 'No internet connection. Check your connection and try again.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase. Enable it in the Firebase Console.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/requires-recent-login': 'For security, please sign in again, then retry deleting your account.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled.',
  'auth/popup-blocked': 'The sign-in popup was blocked. Allow popups and try again.',
  'auth/account-exists-with-different-credential': 'An account already exists with this email using a different sign-in method.',
}

/** Maps Firebase Auth error codes to plain-language messages. */
export function authError(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code: unknown }).code)
    : ''
  return ERRORS[code] ?? 'Could not complete sign-in. Please try again.'
}
