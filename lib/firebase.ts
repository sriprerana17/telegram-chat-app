import { initializeApp, getApps, getApp } from "firebase/app"
import { getDatabase } from "firebase/database"
import { getStorage } from "firebase/storage"
import { getAuth } from "firebase/auth"
import { getAnalytics } from "firebase/analytics"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
}

export function getFirebaseApp() {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig)
  }
  return getApp()
}

export function getFirebaseAuth() {
  const app = getFirebaseApp()
  return getAuth(app)
}

export function getFirebaseDatabase() {
  const app = getFirebaseApp()
  return getDatabase(app)
}

export function getFirebaseStorage() {
  const app = getFirebaseApp()
  return getStorage(app)
}

export function getFirebaseAnalytics() {
  const app = getFirebaseApp()
  if (typeof window !== 'undefined') {
    return getAnalytics(app)
  }
  return null
}

export function initializeFirebase() {
  const app = getFirebaseApp()
  return {
    app,
    auth: getFirebaseAuth(),
    database: getFirebaseDatabase(),
    storage: getFirebaseStorage(),
    analytics: typeof window !== 'undefined' ? getAnalytics(app) : null,
  }
}