// src/app/Firebase/firebaseConfig.ts

import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD0S17-SbSzipMWDi1FfnZFYaXe_910gy0",
  authDomain: "skcentralmarikina2025.firebaseapp.com",
  databaseURL: "https://skcentralmarikina2025-default-rtdb.firebaseio.com",
  projectId: "skcentralmarikina2025",
  storageBucket: "skcentralmarikina2025.firebasestorage.app",
  messagingSenderId: "188469150705",
  appId: "1:188469150705:web:4de8d569ec9952ae82fa50",
  measurementId: "G-YFV54CZED3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;

// Export Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export { app, analytics };
