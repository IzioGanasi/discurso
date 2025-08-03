// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "eloquenceai-bc4t6",
  "appId": "1:547736664026:web:335f48bdf91e165b7272e3",
  "storageBucket": "eloquenceai-bc4t6.firebasestorage.app",
  "apiKey": "AIzaSyDyke_lidGFyEndzdKOl_cd8F55CL0Ye3Y",
  "authDomain": "eloquenceai-bc4t6.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "547736664026"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
