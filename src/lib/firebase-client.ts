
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

// Returns the existing Firebase app instance or initializes a new one.
// This "singleton" pattern ensures Firebase is only initialized once.
export function getFirebaseApp(): FirebaseApp {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  } else {
    return getApp();
  }
}
