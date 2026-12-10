import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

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
            console.error("Erro no login:", error);

            loginMessage.textContent =
                "E-mail ou palavra-passe incorretos.";
        }
    });
}

onAuthStateChanged(auth, function(user) {
    if (user) {
        console.log("Administrador autenticado.");
    }
});
