
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import getConfig from 'next/config';

const { publicRuntimeConfig } = getConfig() || {};

const firebaseConfig = {
  apiKey: publicRuntimeConfig?.firebaseApiKey || "AIzaSyCyuGpJT86jNnx_-tQ7AmAi6B7Me5TgFZI",
  authDomain: "local-horizon-z3fn7.firebaseapp.com",
  projectId: "local-horizon-z3fn7",
  storageBucket: "local-horizon-z3fn7.firebasestorage.app",
  messagingSenderId: "498870674492",
  appId: "1:498870674492:web:68a2f5ba890eacfdd70f39",
};

// Initialize Firebase
const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app