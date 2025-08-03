
"use client";

import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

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


// Initialize Firebase for client-side
let app: FirebaseApp;
// Check if Firebase has already been initialized
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

export { app, auth, db };
