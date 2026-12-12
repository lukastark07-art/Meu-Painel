import { auth, checkBackendAdmin } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

document.documentElement.style.visibility = "hidden";

onAuthStateChanged(auth, async function(user) {
    if (!user) {
        window.location.replace("../index.html");
        return;
    }

    try {
        // Confirmar autorização no backend
        await checkBackendAdmin();

        // Só mostrar o painel se for administrador
        document.documentElement.style.visibility = "visible";

    } catch (error) {
        console.error("Falha na autorização:", error);

        await signOut(auth);

        window.location.replace("../index.html");
    }
});
