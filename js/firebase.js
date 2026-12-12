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

export const API_BASE_URL =
    "https://mob-net-vpn-api.luka01stark.workers.dev";

// Verificar se o backend está online
export async function checkBackend() {
    const result = await fetch(`${API_BASE_URL}/health`);

    if (!result.ok) {
        throw new Error("Não foi possível contactar o backend.");
    }

    return await result.json();
}

// Verificar se o administrador está autorizado
export async function checkBackendAdmin() {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("É necessário iniciar sessão.");
    }

    const token = await user.getIdToken();

    const result = await fetch(`${API_BASE_URL}/admin/check`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({})
    });

    const data = await result.json();

    if (!result.ok) {
        throw new Error(data.error || "Administrador não autorizado.");
    }

    return data;
}
