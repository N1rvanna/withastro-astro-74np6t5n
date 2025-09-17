import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
const firebaseConfig = {
  apiKey: "AIzaSyD5EF63BYlSmv0nQDiHspaXEg3zBVV2d3E",
  authDomain: "fercho-app-17083.firebaseapp.com",
  projectId: "fercho-app-17083",
  storageBucket: "fercho-app-17083.firebasestorage.app",
  messagingSenderId: "240491707470",
  appId: "1:240491707470:web:d77a214ee3b6de766c971f",
  measurementId: "G-ZPQQ4CQZ3T"
};
const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)