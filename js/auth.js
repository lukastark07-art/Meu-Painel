import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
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

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        loginMessage.textContent = "A verificar os dados...";

        try {
            await signInWithEmailAndPassword(auth, email, password);

            loginMessage.textContent = "Login realizado com sucesso!";

            window.location.href = "pages/dashboard.html";

        } catch (error) {
            console.error(error);
            loginMessage.textContent =
                "E-mail ou palavra-passe incorretos.";
        }
    });
}

onAuthStateChanged(auth, function(user) {
    if (user) {
        console.log("Administrador autenticado:", user.email);
    }
});
