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
        const result = await checkBackendAdmin();

        console.log("Verificação do administrador:", result);

        document.documentElement.style.visibility = "visible";

    } catch (error) {
        console.error("Falha na autorização:", error);

        alert(
            "ERRO NA VERIFICAÇÃO DO ADMINISTRADOR:\n\n" +
            (error.message || "Erro desconhecido.")
        );

        // Não termina a sessão Firebase.
        window.location.replace("../index.html");
    }
});
