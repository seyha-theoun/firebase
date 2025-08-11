// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAKIf4ldz4d_F8yD7tqGMGNsdBKWfcnOTA",
  authDomain: "testauth-1f758.firebaseapp.com",
  projectId: "testauth-1f758",
  storageBucket: "testauth-1f758.firebasestorage.app",
  messagingSenderId: "111263712725",
  appId: "1:111263712725:web:6ea1ac0be4e88c2a82695c",
  measurementId: "G-L2KQJNZ24K"
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Export Firebase services you need
export const auth = getAuth(app);