import { auth } from "./firebase.js";
import { signOut } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

window.openPage = function(page) {
    window.location.href = page;
};

window.logout = async function() {
    try {
        await signOut(auth);
        window.location.replace("../index.html");
    } catch (error) {
        console.error(error);
        alert("Não foi possível terminar a sessão.");
    }
};
