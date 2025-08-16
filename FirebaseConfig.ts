// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
// import { getAuth, setPersistence, browserSessionPersistence, browserLocalPersistence } from "firebase/auth";
// import { getAuth, signInWithPhoneNumber, RecaptchaVerifier, ConfirmationResult } from 'firebase/auth';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from "firebase/firestore"; // For Firestore database
import { getStorage } from "firebase/storage"; // For Firebase Storage if needed
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
// import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAJGRfQbjCakA-dipeUqBhoUS1_HBQbEfU",
  authDomain: "waddo-fba0d.firebaseapp.com",
  projectId: "waddo-fba0d",
  storageBucket: "waddo-fba0d.appspot.com",
  messagingSenderId: "998204209242",
  appId: "1:998204209242:web:945337ee3fa88e7063c063",
  measurementId: "G-RSTYMYQBG6"
};

// Initialize Firebase
const FIREBASE_APP = initializeApp(firebaseConfig);
// const FIREBASE_AUTH = getAuth(FIREBASE_APP);
const FIREBASE_AUTH = initializeAuth(FIREBASE_APP, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
// const FIREBASE_ANALYTICS = getAnalytics(FIREBASE_APP);
// const FIREBASE_AUTH = getAuth(FIREBASE_APP)
const FIREBASE_STORE = getFirestore(FIREBASE_APP)
const FIREBASE_STORAGE= getStorage(FIREBASE_APP)


  export {FIREBASE_APP, FIREBASE_STORE, FIREBASE_STORAGE, FIREBASE_AUTH }
// setPersistence(FIREBASE_AUTH, browserLocalPersistence) // or browserSessionPersistence
//   .catch((error) => {
//     console.error('Error setting persistence:', error);
//   });