"use strict";

// ======================================
// MOB NET VPN - AJUSTES
// ======================================

const form = document.getElementById("settingsForm");

const STORAGE_KEY = "mobnet_configs";

let editingId = null;

// ======================================
// ELEMENTOS E MENSAGENS
// ======================================

function getElement(id) {
    const element = document.getElementById(id);

    if (!element) {
        throw new Error("Elemento não encontrado: " + id);
    }

    return element;
}

function showMessage(message) {
    const element = document.getElementById("message");

    if (element) {
        element.textContent = message;
    }
}

// ======================================
// IDENTIFICADORES
// ======================================

function createId() {
    if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
    ) {
        return window.crypto.randomUUID();
    }

    return (
        "mob-" +
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).slice(2)
    );
}

// ======================================
// OBTER PROTOCOLO
// ======================================

function getProtocol() {
    const selected = document.querySelector(
        'input[name="protocol"]:checked'
    );

    return selected ? selected.value : "V2Ray";
}

// ======================================
// SELECIONAR VALOR DE SELECT
// ======================================

function setSelectValue(id, value, fallback) {
    const select = getElement(id);

    const exists = Array.from(select.options).some(
        option => option.value === value
    );

    select.value = exists ? value : fallback;
}

// ======================================
// MOSTRAR CAMPOS CONFORME PROTOCOLO
// ======================================

function updateProtocol() {
    const protocol = getProtocol();

    const isV2Ray = protocol === "V2Ray";
    const isTrojan = protocol === "Trojan";

    getElement("v2rayFields")
        .classList.toggle("hidden", !isV2Ray);

    getElement("serverFields")
        .classList.remove("hidden");

    getElement("advancedFields")
        .classList.toggle("hidden", !isV2Ray && !isTrojan);

    getElement("uuidArea")
        .classList.toggle("hidden", !isV2Ray);

    if (isV2Ray && !getElement("uuid").value.trim()) {
        generateUUID();
    }
}

document.querySelectorAll('input[name="protocol"]')
    .forEach(input => {
        input.addEventListener("change", updateProtocol);
    });

// ======================================
// GERAR UUID
// ======================================

function generateUUID() {
    try {
        const cryptoObject = window.crypto;

        if (
            !cryptoObject ||
            typeof cryptoObject.getRandomValues !== "function"
        ) {
            throw new Error("Geração segura não disponível.");
        }

        if (typeof cryptoObject.randomUUID === "function") {
            getElement("uuid").value = cryptoObject.randomUUID();
            return;
        }

        const bytes = new Uint8Array(16);
        cryptoObject.getRandomValues(bytes);

        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;

        const hex = Array.from(bytes, byte =>
            byte.toString(16).padStart(2, "0")
        );

        getElement("uuid").value =
            hex.slice(0, 4).join("") + "-" +
            hex.slice(4, 6).join("") + "-" +
            hex.slice(6, 8).join("") + "-" +
            hex.slice(8, 10).join("") + "-" +
            hex.slice(10, 16).join("");

    } catch (error) {
        showMessage("Não foi possível gerar o UUID neste navegador.");
    }
}

// ======================================
// GERAR USUÁRIO E PALAVRA-PASSE
// ======================================

function generateText(field) {
    const allowedFields = ["username", "password"];

    if (!allowedFields.includes(field)) {
        showMessage("Campo inválido para geração.");
        return;
    }

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

    try {
        if (
            !window.crypto ||
            typeof window.crypto.getRandomValues !== "function"
        ) {
            throw new Error("Geração segura não disponível.");
        }

        const randomValues = new Uint32Array(12);
        window.crypto.getRandomValues(randomValues);

        let result = "";

        for (let i = 0; i < randomValues.length; i++) {
            result += chars[randomValues[i] % chars.length];
        }

        getElement(field).value = result;

    } catch (error) {
        showMessage("Não foi possível gerar o texto com segurança.");
    }
}

// ======================================
// DESCODIFICAR BASE64 VMESS
// ======================================

function decodeBase64(value) {
    const normalized = value
        .replace(/\s/g, "")
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    if (!normalized || !/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
        throw new Error("Base64 inválido.");
    }

    const withoutPadding = normalized.replace(/=+$/, "");

    const padded = withoutPadding.padEnd(
        Math.ceil(withoutPadding.length / 4) * 4,
        "="
    );

    const binary = atob(padded);

    const bytes = Uint8Array.from(
        binary,
        character => character.charCodeAt(0)
    );

    return new TextDecoder("utf-8", {
        fatal: true
    }).decode(bytes);
}

// ======================================
// DESCODIFICAR TEXTO DE URL
// ======================================

function safeDecode(value) {
    try {
        return decodeURIComponent(value);
    } catch {
        throw new Error("Texto codificado inválido.");
    }
}

// ======================================
// IMPORTAR LINKS
// ======================================

function importLink() {
    const input = getElement("importLinkInput");
    const link = input.value.trim();

    if (!link) {
        showMessage("Cole primeiro um link.");
        return;
    }

    try {
        let imported = null;

        if (link.startsWith("vmess://")) {
            imported = parseVmess(link);
        } else if (link.startsWith("vless://")) {
            imported = parseVless(link);
        } else if (link.startsWith("trojan://")) {
            imported = parseTrojan(link);
        } else {
            throw new Error("Formato não suportado.");
        }

        applyImportedConfig(imported);

        showMessage(
            "Link importado. Confirme os dados antes de guardar."
        );

    } catch (error) {
        showMessage(
            "Não foi possível importar o link. Verifique o formato e os dados."
        );
    }
}

// ======================================
// IMPORTAR VMESS
// ======================================

function parseVmess(link) {
    const encoded = link.slice("vmess://".length);

    const data = JSON.parse(decodeBase64(encoded));

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Dados VMess inválidos.");
    }

    const tlsEnabled =
        data.tls === true ||
        String(data.tls || "").toLowerCase() === "tls";

    return {
        protocol: "V2Ray",
        variant: "VMess",
        name: String(data.ps || "VMess"),
        host: String(data.add || ""),
        port: String(data.port || ""),
        uuid: String(data.id || ""),
        username: "",
        password: "",
        security: tlsEnabled ? "tls" : "auto",
        transport: ["ws", "grpc", "tcp", "httpupgrade"].includes(data.net)
            ? data.net
            : "ws",
        sni: String(data.sni || ""),
        payload: String(data.payload || ""),
        tls: tlsEnabled
    };
}

// ======================================
// IMPORTAR VLESS
// ======================================

function parseVless(link) {
    const url = new URL(link);

    if (url.protocol !== "vless:" || !url.hostname) {
        throw new Error("Link VLESS inválido.");
    }

    const securityValue =
        (url.searchParams.get("security") || "auto").toLowerCase();

    const tlsEnabled =
        securityValue === "tls" ||
        securityValue === "reality";

    const network = (
        url.searchParams.get("type") || "ws"
    ).toLowerCase();

    return {
        protocol: "V2Ray",
        variant: "VLESS",
        name: safeDecode(url.hash.slice(1)) || "VLESS",
        host: url.hostname,
        port: url.port || "",
        uuid: safeDecode(url.username),
        username: "",
        password: "",
        security: tlsEnabled ? "tls" :
            securityValue === "none" ? "none" : "auto",
        transport: ["ws", "tcp", "grpc", "httpupgrade"].includes(network)
            ? network
            : "ws",
        sni: url.searchParams.get("sni") || "",
        payload: url.searchParams.get("payload") || "",
        tls: tlsEnabled
    };
}

// ======================================
// IMPORTAR TROJAN
// ======================================

function parseTrojan(link) {
    const url = new URL(link);

    if (url.protocol !== "trojan:" || !url.hostname) {
        throw new Error("Link Trojan inválido.");
    }

    const securityValue =
        (url.searchParams.get("security") || "tls").toLowerCase();

    const tlsEnabled =
        securityValue === "tls" ||
        securityValue === "reality";

    const network = (
        url.searchParams.get("type") || "ws"
    ).toLowerCase();

    return {
        protocol: "Trojan",
        variant: "VMess",
        name: safeDecode(url.hash.slice(1)) || "Trojan",
        host: url.hostname,
        port: url.port || "",
        username: "",
        password: safeDecode(url.username),
        uuid: "",
        security: tlsEnabled ? "tls" :
            securityValue === "none" ? "none" : "auto",
        transport: ["ws", "tcp", "grpc", "httpupgrade"].includes(network)
            ? network
            : "ws",
        sni: url.searchParams.get("sni") || "",
        payload: url.searchParams.get("payload") || "",
        tls: tlsEnabled
    };
}

// ======================================
// APLICAR DADOS IMPORTADOS
// ======================================

function applyImportedConfig(data) {
    selectProtocol(data.protocol);

    getElement("name").value = data.name;
    getElement("host").value = data.host;
    getElement("port").value = data.port;
    getElement("username").value = data.username;
    getElement("password").value = data.password;

    if (data.protocol === "V2Ray") {
        setSelectValue("variant", data.variant, "VMess");
    }

    getElement("uuid").value = data.uuid;

    setSelectValue("security", data.security, "auto");
    setSelectValue("transport", data.transport, "ws");

    getElement("sni").value = data.sni;
    getElement("payload").value = data.payload;
    getElement("tls").checked = data.tls;
}

// ======================================
// SELECIONAR PROTOCOLO
// ======================================

function selectProtocol(protocol) {
    const radio = document.querySelector(
        'input[name="protocol"][value="' + protocol + '"]'
    );

    if (!radio) {
        throw new Error("Protocolo não encontrado.");
    }

    radio.checked = true;
    updateProtocol();
}

// ======================================
// VALIDAR HOST
// ======================================

function isValidHost(host) {
    if (!host || /\s/.test(host)) {
        return false;
    }

    try {
        const parsed = new URL("http://" + host);

        return Boolean(
            parsed.hostname &&
            !parsed.port &&
            parsed.pathname === "/" &&
            !parsed.search &&
            !parsed.hash &&
            !parsed.username &&
            !parsed.password
        );

    } catch {
        return false;
    }
}

// ======================================
// RECOLHER CONFIGURAÇÃO
// ======================================

function getConfig() {
    const protocol = getProtocol();

    const config = {
        id: editingId || createId(),
        name: getElement("name").value.trim(),
        protocol: protocol,
        host: getElement("host").value.trim(),
        port: getElement("port").value,
        username: getElement("username").value,
        password: getElement("password").value
    };

    if (protocol === "V2Ray" || protocol === "Trojan") {
        config.settings = {
            security: getElement("security").value,
            transport: getElement("transport").value,
            sni: getElement("sni").value.trim(),
            payload: getElement("payload").value,
            tls: getElement("tls").checked
        };

        if (protocol === "V2Ray") {
            config.settings.variant = getElement("variant").value;
            config.settings.uuid = getElement("uuid").value.trim();
        }
    }

    return config;
}

// ======================================
// LER CONFIGURAÇÕES GUARDADAS
// ======================================

function getConfigs() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) {
            return [];
        }

        const parsed = JSON.parse(stored);

        if (!Array.isArray(parsed)) {
            showMessage("Os dados guardados têm um formato inválido.");
            return [];
        }

        return parsed.filter(item =>
            item &&
            typeof item === "object" &&
            typeof item.id === "string"
        );

    } catch (error) {
        showMessage(
            "Não foi possível ler as configurações guardadas."
        );

        return [];
    }
}

// ======================================
// GUARDAR CONFIGURAÇÕES
// ======================================

function saveConfigs(configs) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(configs)
        );

        return true;

    } catch (error) {
        showMessage(
            "Erro ao guardar. Verifique o espaço disponível no navegador."
        );

        return false;
    }
}

// ======================================
// GUARDAR CONFIGURAÇÃO
// ======================================

form.addEventListener("submit", function(event) {
    event.preventDefault();

    if (!form.reportValidity()) {
        return;
    }

    const host = getElement("host").value.trim();
    const portValue = getElement("port").value.trim();
    const port = Number(portValue);

    if (!isValidHost(host)) {
        showMessage("Introduza um Host válido.");
        getElement("host").focus();
        return;
    }

    if (
        !portValue ||
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535
    ) {
        showMessage("Introduza uma porta válida entre 1 e 65535.");
        getElement("port").focus();
        return;
    }

    if (
        getProtocol() === "V2Ray" &&
        !getElement("uuid").value.trim()
    ) {
        showMessage("Introduza ou gere o UUID.");
        getElement("uuid").focus();
        return;
    }

    const config = getConfig();

    let configs = getConfigs();

    if (editingId) {
        const exists = configs.some(item => item.id === editingId);

        if (!exists) {
            showMessage("Esta configuração já não existe.");
            resetForm();
            renderConfigs();
            return;
        }

        configs = configs.map(item =>
            item.id === editingId ? config : item
        );

    } else {
        configs.push(config);
    }

    if (!saveConfigs(configs)) {
        return;
    }

    resetForm();
    renderConfigs();

    showMessage("Configuração guardada com sucesso!");
});

// ======================================
// MOSTRAR CONFIGURAÇÕES
// ======================================

function renderConfigs() {
    const configs = getConfigs();
    const list = getElement("configList");

    list.replaceChildren();

    if (!configs.length) {
        list.textContent = "Nenhuma configuração guardada.";
        return;
    }

    configs.forEach(config => {
        const card = document.createElement("div");
        card.className = "config-card";

        const title = document.createElement("strong");
        title.textContent = config.name || "Sem nome";

        const details = document.createElement("p");

        details.textContent =
            (config.protocol || "Protocolo desconhecido") +
            " • " +
            (config.host || "Host não indicado") +
            (config.port ? ":" + config.port : "");

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "edit-btn";
        edit.textContent = "Editar";
        edit.addEventListener("click", () => {
            editConfig(config.id);
        });

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "delete-btn";
        remove.textContent = "Eliminar";
        remove.addEventListener("click", () => {
            deleteConfig(config.id);
        });

        actions.append(edit, remove);
        card.append(title, details, actions);

        list.appendChild(card);
    });
}

// ======================================
// EDITAR CONFIGURAÇÃO
// ======================================

function editConfig(id) {
    const config = getConfigs().find(
        item => item.id === id
    );

    if (!config) {
        showMessage("Configuração não encontrada.");
        return;
    }

    form.reset();
    editingId = id;

    getElement("name").value = config.name || "";
    getElement("host").value = config.host || "";
    getElement("port").value = config.port || "";
    getElement("username").value = config.username || "";
    getElement("password").value = config.password || "";

    selectProtocol(config.protocol || "V2Ray");

    const settings = config.settings || {};

    if (config.protocol === "V2Ray" || config.protocol === "Trojan") {
        if (config.protocol === "V2Ray") {
            setSelectValue(
                "variant",
                settings.variant || "VMess",
                "VMess"
            );

            getElement("uuid").value = settings.uuid || "";
        } else {
            getElement("uuid").value = "";
        }

        setSelectValue(
            "security",
            settings.security || "auto",
            "auto"
        );

        setSelectValue(
            "transport",
            settings.transport || "ws",
            "ws"
        );

        getElement("sni").value = settings.sni || "";
        getElement("payload").value = settings.payload || "";
        getElement("tls").checked = Boolean(settings.tls);
    } else {
        getElement("uuid").value = "";
        getElement("sni").value = "";
        getElement("payload").value = "";
    }

    getElement("saveButton").textContent =
        "Guardar alterações";

    getElement("importLinkInput").value = "";

    showMessage("A editar configuração.");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ======================================
// ELIMINAR CONFIGURAÇÃO
// ======================================

function deleteConfig(id) {
    const confirmed = window.confirm(
        "Eliminar esta configuração?"
    );

    if (!confirmed) {
        return;
    }

    const configs = getConfigs().filter(
        item => item.id !== id
    );

    if (!saveConfigs(configs)) {
        return;
    }

    if (editingId === id) {
        resetForm();
    }

    renderConfigs();
    showMessage("Configuração eliminada.");
}

// ======================================
// LIMPAR FORMULÁRIO
// ======================================

function resetForm() {
    form.reset();

    editingId = null;

    getElement("importLinkInput").value = "";

    getElement("saveButton").textContent = "Adicionar";

    updateProtocol();

    showMessage("");
}

// ======================================
// INICIAR
// ======================================

function initializePage() {
    if (!form) {
        console.error("Formulário settingsForm não encontrado.");
        return;
    }

    updateProtocol();
    renderConfigs();
}

initializePage();
