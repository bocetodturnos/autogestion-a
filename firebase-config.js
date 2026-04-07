import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCW0gH3_PM2OfcGG3juFKUIkG2EtbjbAQs",
  authDomain: "m1-turnos.firebaseapp.com",
  projectId: "m1-turnos",
  storageBucket: "m1-turnos.firebasestorage.app",
  messagingSenderId: "429708574498",
  appId: "1:429708574498:web:2dc47ddc4a7578a937ef7b"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);