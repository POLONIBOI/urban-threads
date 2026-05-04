// Firebase config. Replace the values below with the config from your
// own Firebase console (Project Settings -> Your apps -> Web app).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth }       from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore }  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAZygcNyliSUFkINs85XMXRJ1x5phFAmqs",
  authDomain: "urbanthreadsstore-25268.firebaseapp.com",
  projectId: "urbanthreadsstore-25268",
  storageBucket: "urbanthreadsstore-25268.firebasestorage.app",
  messagingSenderId: "717223544798",
  appId: "1:717223544798:web:6a6d9de0daac12c7603f4f"
};

export const app  = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);
