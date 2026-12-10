import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let firestoreInstance: Firestore | null = null;
let emulatorsConnected = false;

/** Returns true when all required public Firebase environment variables are set. */
export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

function assertConfigured(): void {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase no está configurado. Define las variables NEXT_PUBLIC_FIREBASE_* en .env.local."
    );
  }
}

/** Returns a shallow copy of the public Firebase configuration for secondary app instances. */
export function getPublicFirebaseConfig() {
  assertConfigured();
  return { ...firebaseConfig };
}

export function getFirebaseApp(): FirebaseApp {
  assertConfigured();
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseAuth(): Auth {
  const auth = getAuth(getFirebaseApp());
  connectEmulatorsIfEnabled(auth, null, null);
  return auth;
}

export function getFirestoreDb(): Firestore {
  const app = getFirebaseApp();
  if (!firestoreInstance) {
    if (typeof window !== "undefined") {
      try {
        firestoreInstance = initializeFirestore(app, {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager(),
          }),
        });
      } catch {
        firestoreInstance = getFirestore(app);
      }
    } else {
      firestoreInstance = getFirestore(app);
    }
  }
  connectEmulatorsIfEnabled(null, firestoreInstance, null);
  return firestoreInstance;
}

export function getFirebaseStorage(): FirebaseStorage {
  const storage = getStorage(getFirebaseApp());
  storage.maxUploadRetryTime = 10000;
  connectEmulatorsIfEnabled(null, null, storage);
  return storage;
}

function connectEmulatorsIfEnabled(
  auth: Auth | null,
  db: Firestore | null,
  storage: FirebaseStorage | null
): void {
  if (
    emulatorsConnected ||
    typeof window === "undefined" ||
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS !== "true"
  ) {
    return;
  }

  emulatorsConnected = true;
  if (auth) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  if (db) connectFirestoreEmulator(db, "127.0.0.1", 8080);
  if (storage) connectStorageEmulator(storage, "127.0.0.1", 9199);
}
