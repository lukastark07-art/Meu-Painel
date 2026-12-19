import { auth, enviarVerificacaoSeNecessario } from "./firebase.js";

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

            // Envia o email de verificação se a conta ainda não estiver verificada
            const emailEnviado = await enviarVerificacaoSeNecessario();

            if (emailEnviado) {
                loginMessage.textContent =
                    "Enviámos um email de verificação. Abre o link e depois entra outra vez.";
                await auth.signOut();
                return;
            }

            loginMessage.textContent = "Login realizado com sucesso!";

            window.location.href = "pages/dashboard.html";

        } catch (error) {
            console.error("Firebase:", error.code, error.message);

            const errors = {
                "auth/invalid-credential":
                    "Credenciais incorretas ou conta não encontrada.",
                "auth/user-not-found":
                    "Esta conta não está registada.",
                "auth/wrong-password":
                    "A palavra-passe está incorreta.",
                "auth/invalid-email":
                    "O formato do e-mail é inválido.",
                "auth/too-many-requests":
                    "Muitas tentativas. Tenta novamente mais tarde.",
                "auth/network-request-failed":
                    "Falha de ligação à internet.",
                "auth/api-key-not-valid":
                    "A chave Firebase está incorreta."
            };

            loginMessage.textContent =
                errors[error.code] ||
                "Erro Firebase: " + error.code;
        }
    });
}

onAuthStateChanged(auth, function(user) {
    if (user) {
        console.log("Administrador autenticado.");
    }
});
