import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { GoogleGenAI } from '@google/genai';

const firebaseConfig = {
  apiKey: process.env.API_KEY,
  authDomain: "roleta-neon-cartoon.firebaseapp.com",
  projectId: "roleta-neon-cartoon",
  storageBucket: "roleta-neon-cartoon.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });