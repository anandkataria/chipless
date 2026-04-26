// ============================================================
//  CHIPLESS — Firebase Configuration
//  Replace these values with your own from Firebase Console:
//  https://console.firebase.google.com
//  Project Settings → Your Apps → Web App → Config
// ============================================================

// const FIREBASE_CONFIG = {
//   apiKey:            "YOUR_API_KEY",
//   authDomain:        "YOUR_PROJECT_ID.firebaseapp.com",
//   databaseURL:       "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
//   projectId:         "YOUR_PROJECT_ID",
//   storageBucket:     "YOUR_PROJECT_ID.appspot.com",
//   messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
//   appId:             "YOUR_APP_ID"
// };
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDSoL7CtUvA1LaIbXa3azmPW2zR8CwPw_s",
  authDomain: "chipless-e94f9.firebaseapp.com",
  databaseURL: "https://chipless-e94f9-default-rtdb.firebaseio.com",
  projectId: "chipless-e94f9",
  storageBucket: "chipless-e94f9.firebasestorage.app",
  messagingSenderId: "1096922846608",
  appId: "1:1096922846608:web:c5674a6362477445834f15",
  measurementId: "G-DPHV1PS0F6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
