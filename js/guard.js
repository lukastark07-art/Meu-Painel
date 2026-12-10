import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyDrRF9lpXefC-MT2Fr-bb9Q5R2y3QQXhZc",
    authDomain: "mob-net-vpn-panel.firebaseapp.com",
    projectId: "mob-net-vpn-panel",
    storageBucket: "mob-net-vpn-panel.firebasestorage.app",
    messagingSenderId: "380329929566",
    appId: "1:380329929566:web:5d298c866b8455a8543dcf"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.documentElement.style.visibility = "hidden";

onAuthStateChanged(auth, function(user) {
    if (user) {
        document.documentElement.style.visibility = "visible";
    } else {
        window.location.replace("../index.html");
    }
});
