
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

// Your web app's Firebase configuration
// This is NOT sensitive data and can be publicly exposed.
export const firebaseConfig = {
  "projectId": "local-horizon-z3fn7",
  "appId": "1:498870674492:web:68a2f5ba890eacfdd70f39",
  "storageBucket": "local-horizon-z3fn7.firebasestorage.app",
  "apiKey": "AIzaSyCyuGpJT86jNnx_-tQ7AmAi6B7Me5TgFZI",
  "authDomain": "local-horizon-z3fn7.firebaseapp.com",
  "messagingSenderId": "498870674492"
};

// Initialize Firebase
// This function ensures that we initialize the app only once.
const getAppInstance = (): FirebaseApp => {
    if (!getApps().length) {
        return initializeApp(firebaseConfig);
    }
    return getApp();
};

let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

export const getAuthInstance = (): Auth => {
    if (!authInstance) {
        authInstance = getAuth(getAppInstance());
    }
    return authInstance;
}

export const getFirestoreInstance = (): Firestore => {
    if (!dbInstance) {
        dbInstance = getFirestore(getAppInstance());
    }
    return dbInstance;
}

export const getStorageInstance = (): FirebaseStorage => {
    if (!storageInstance) {
        storageInstance = getStorage(getAppInstance());
    }
    return storageInstance;
}
