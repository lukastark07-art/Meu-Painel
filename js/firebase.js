import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDrRF9lpXefC-MT2Fr-bb9Q5R2y3QQXhZc",
    authDomain: "mob-net-vpn-panel.firebaseapp.com",
    projectId: "mob-net-vpn-panel",
    storageBucket: "mob-net-vpn-panel.firebasestorage.app",
    messagingSenderId: "380329929566",
    appId: "1:380329929566:web:5d298c866b8455a8543dcf"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);
