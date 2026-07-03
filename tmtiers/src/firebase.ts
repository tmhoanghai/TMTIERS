/// <reference types="vite/client" />
import { initializeApp } from "firebase/app";
import { getFirestore, terminate, clearIndexedDbPersistence } from "firebase/firestore";
import { getAuth, signInAnonymously, signOut, onAuthStateChanged } from "firebase/auth";

const getEnvValue = (val: string | undefined, fallback: string) => {
  if (!val || val === "undefined" || val === "null" || val.trim() === "") {
    return fallback;
  }
  return val;
};

const firebaseConfig = {
  apiKey: getEnvValue(import.meta.env.VITE_FIREBASE_API_KEY, "AIzaSyBFgbej424UczCNnhHczad5t5VrYzWQD_Q"),
  authDomain: getEnvValue(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, "test-1ed17.firebaseapp.com"),
  projectId: getEnvValue(import.meta.env.VITE_FIREBASE_PROJECT_ID, "test-1ed17"),
  storageBucket: getEnvValue(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET, "test-1ed17.firebasestorage.app"),
  messagingSenderId: getEnvValue(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID, "430028424675"),
  appId: getEnvValue(import.meta.env.VITE_FIREBASE_APP_ID, "1:430028424675:web:330d77da605562d83a0cd6")
};

const databaseId = getEnvValue(import.meta.env.VITE_FIREBASE_DATABASE_ID, "(default)");
const app = initializeApp(firebaseConfig);

const isRealtimeDbId = databaseId.includes("-default-rtdb");
export const db = (databaseId === "(default)" || isRealtimeDbId) 
  ? getFirestore(app) 
  : getFirestore(app, databaseId);

export const auth = getAuth(app);
export { signInAnonymously, signOut, onAuthStateChanged };

export const resetFirebase = async () => {
  try {
    await terminate(db).catch(() => {});
    await clearIndexedDbPersistence(db).catch(() => {});
  } catch (e) {}
  window.location.reload();
};
