// 📁 src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

// 🔥 Tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBVWVnum1Rdonzf3qSEUC7HK_ARniHuiPs",
  authDomain: "urbanfixauth.firebaseapp.com",
  projectId: "urbanfixauth",
  storageBucket: "urbanfixauth.firebasestorage.app",
  messagingSenderId: "116697888073",
  appId: "1:116697888073:web:34c83c78fe02ca8ac25698",
  measurementId: "G-2ZNE5GNMHF"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider, signInWithPopup };
