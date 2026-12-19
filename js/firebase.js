import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth,
    sendEmailVerification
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
    "https://mob-net-vpn.luka01.workers.dev";

const ADMIN_CACHE_DURATION = 20000;
const ADMIN_CACHE_PREFIX = "mobnet_admin_verified_";

// Verificar o estado do backend
export async function checkBackend() {
    const result = await fetch(`${API_BASE_URL}/health`);

    if (!result.ok) {
        throw new Error("Backend indisponível.");
    }

    return await result.json();
}

// Enviar o email de verificação se a conta ainda não estiver verificada
export async function enviarVerificacaoSeNecessario() {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Sessão não encontrada.");
    }

    // Atualiza os dados da conta, porque o emailVerified pode estar desatualizado
    await user.reload();

    if (!user.emailVerified) {
        await sendEmailVerification(user);
        return true;
    }

    return false;
}

// Verificar autorização do administrador
export async function checkBackendAdmin() {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Sessão não encontrada.");
    }

    const cacheKey = ADMIN_CACHE_PREFIX + user.uid;

    // Cache curto para evitar verificações repetidas.
    try {
        const cached = sessionStorage.getItem(cacheKey);

        if (cached) {
            const data = JSON.parse(cached);

            if (
                data.uid === user.uid &&
                Date.now() < data.expiresAt
            ) {
                return {
                    authorized: true,
                    cached: true
                };
            }
        }
    } catch (error) {
        sessionStorage.removeItem(cacheKey);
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

    let data;

    try {
        data = await result.json();
    } catch {
        throw new Error("Resposta inválida do servidor.");
    }

    if (!result.ok) {
        sessionStorage.removeItem(cacheKey);

        console.error("Erro da API:", {
            status: result.status,
            resposta: data,
            email: user.email,
            uid: user.uid
        });

        throw new Error(
            `Erro HTTP ${result.status}: ${
                data.message ||
                data.error ||
                "Administrador não autorizado."
            }`
        );
    }

    try {
        sessionStorage.setItem(cacheKey, JSON.stringify({
            uid: user.uid,
            expiresAt: Date.now() + ADMIN_CACHE_DURATION
        }));
    } catch (error) {
        console.warn(
            "Não foi possível guardar a autorização temporária."
        );
    }

    return data;
}
