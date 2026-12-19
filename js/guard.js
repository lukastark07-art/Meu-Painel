import { auth, checkBackendAdmin } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

document.documentElement.style.visibility = "hidden";

let verificationStarted = false;

onAuthStateChanged(auth, async function(user) {
    if (verificationStarted) return;
    verificationStarted = true;

    if (!user) {
        window.location.replace("../index.html");
        return;
    }

    try {
        console.log("Conta autenticada:", user.email);

        const result = await checkBackendAdmin();

        console.log("Verificação do administrador:", result);

        document.documentElement.style.visibility = "visible";

    } catch (error) {
        console.error("Falha na autorização:", error);

        document.documentElement.innerHTML = "";

        document.documentElement.style.visibility = "visible";

        document.body.innerHTML = `
            <div style="
                padding: 30px;
                font-family: Arial, sans-serif;
                text-align: center;
                color: #ffffff;
                background: #00194D;
                min-height: 100vh;
                box-sizing: border-box;
            ">
                <h2>MOB NET VPN</h2>
                <h3>Falha na autorização</h3>
                <p id="auth-error"></p>
                <p>Conta: ${user.email}</p>
                <button onclick="location.href='../index.html'"
                    style="padding: 12px 24px; cursor: pointer;">
                    Voltar ao login
                </button>
            </div>
        `;

        document.getElementById("auth-error").textContent =
            error.message || "Erro desconhecido na autorização.";
    }
});
