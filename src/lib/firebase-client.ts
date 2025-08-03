
// This file is intentionally left blank in this configuration.
// Firebase initialization is now handled directly within AuthContext.tsx
// to ensure it only runs on the client-side.

import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";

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


let app: FirebaseApp;

// Check if we are on the client side
if (typeof window !== 'undefined') {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
}

// It's okay to throw here if app is not initialized,
// as this file should only be used in client components.
function getFirebaseApp() {
    // @ts-ignore
    if (!app) {
        throw new Error("Firebase has not been initialized. Please check your configuration.");
    }
    return app;
}

export { getFirebaseApp };
