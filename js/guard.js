import { auth, checkBackendAdmin } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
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
        await checkBackendAdmin();

        document.documentElement.style.visibility = "visible";

    } catch (error) {
        console.error("Falha na autorização:", error);

        try {
            await signOut(auth);
        } catch (signOutError) {
            console.error("Erro ao terminar sessão:", signOutError);
        }

        window.location.replace("../index.html");
    }
});
