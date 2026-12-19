// ======================================
// MOB NET VPN - AJUSTES
// ======================================

const form = document.getElementById("settingsForm");

let editingId = null;

// OBTER PROTOCOLO

function getProtocol() {
    return document.querySelector(
        'input[name="protocol"]:checked'
    ).value;
}

// MOSTRAR CAMPOS CONFORME PROTOCOLO

function updateProtocol() {

    const protocol = getProtocol();

    const isV2Ray = protocol === "V2Ray";
    const isTrojan = protocol === "Trojan";

    document.getElementById("v2rayFields")
        .classList.toggle("hidden", !isV2Ray);

    document.getElementById("serverFields")
        .classList.remove("hidden");

    document.getElementById("advancedFields")
        .classList.toggle("hidden", !isV2Ray && !isTrojan);

    document.getElementById("uuidArea")
        .classList.toggle("hidden", !isV2Ray);

    if (isV2Ray && !document.getElementById("uuid").value) {
        generateUUID();
    }
}

document.querySelectorAll('input[name="protocol"]')
.forEach(input => {
    input.addEventListener("change", updateProtocol);
});

// GERAR UUID

function generateUUID() {
    document.getElementById("uuid").value =
        crypto.randomUUID();
}

// GERAR USUÁRIO E PALAVRA-PASSE

function generateText(field) {

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

    let result = "";

    for (let i = 0; i < 12; i++) {
        result += chars[
            Math.floor(Math.random() * chars.length)
        ];
    }

    document.getElementById(field).value = result;
}

// DECODIFICAR BASE64 VMESS

function decodeBase64(value) {

    const normalized = value
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const padded = normalized.padEnd(
        Math.ceil(normalized.length / 4) * 4,
        "="
    );

    const binary = atob(padded);

    const bytes = Uint8Array.from(
        binary,
        char => char.charCodeAt(0)
    );

    return new TextDecoder().decode(bytes);
}

// IMPORTAR LINKS

function importLink() {

    const link = document.getElementById("importLink")
        .value.trim();

    try {

        if (link.startsWith("vmess://")) {

            const data = JSON.parse(
                decodeBase64(link.slice(8))
            );

            selectProtocol("V2Ray");

            document.getElementById("variant").value = "VMess";

            document.getElementById("name").value =
                data.ps || "V2Ray";

            document.getElementById("host").value =
                data.add || "";

            document.getElementById("port").value =
                data.port || "";

            document.getElementById("uuid").value =
                data.id || "";

            document.getElementById("security").value =
                data.tls ? "tls" : "auto";

            document.getElementById("transport").value =
                data.net === "ws" ? "ws" :
                data.net === "grpc" ? "grpc" :
                data.net === "tcp" ? "tcp" : "ws";

            document.getElementById("sni").value =
                data.sni || "";

            document.getElementById("payload").value =
                data.payload || "";

            document.getElementById("tls").checked =
                !!data.tls;

        } else if (
            link.startsWith("vless://") ||
            link.startsWith("trojan://")
        ) {

            const url = new URL(link);

            const isTrojan =
                link.startsWith("trojan://");

            selectProtocol(isTrojan ? "Trojan" : "V2Ray");

            document.getElementById("name").value =
                decodeURIComponent(url.hash.slice(1)) ||
                (isTrojan ? "Trojan" : "VLESS");

            document.getElementById("host").value =
                url.hostname;

            document.getElementById("port").value =
                url.port || "";

            if (isTrojan) {

                document.getElementById("password").value =
                    decodeURIComponent(url.username);

            } else {

                document.getElementById("variant").value =
                    "VLESS";

                document.getElementById("uuid").value =
                    decodeURIComponent(url.username);
            }

            const params = url.searchParams;

            document.getElementById("sni").value =
                params.get("sni") || "";

            document.getElementById("security").value =
                params.get("security") || "auto";

            const network = params.get("type") || "ws";

            document.getElementById("transport").value =
                ["ws", "tcp", "grpc", "httpupgrade"]
                .includes(network) ? network : "ws";

            document.getElementById("tls").checked =
                params.get("security") === "tls" ||
                params.get("security") === "reality";

            document.getElementById("payload").value =
                params.get("payload") || "";

        } else {

            throw new Error("Formato não suportado.");
        }

        document.getElementById("message").textContent =
            "Link importado. Confirme os campos antes de guardar.";

    } catch (error) {

        document.getElementById("message").textContent =
            "Não foi possível ler este link. Verifique o formato.";
    }
}

// SELECIONAR PROTOCOLO

function selectProtocol(protocol) {

    const radio = document.querySelector(
        `input[name="protocol"][value="${protocol}"]`
    );

    if (!radio) return;

    radio.checked = true;
    updateProtocol();
}

// RECOLHER CONFIGURAÇÃO

function getConfig() {

    const protocol = getProtocol();

    const config = {
        id: editingId || crypto.randomUUID(),
        name: document.getElementById("name").value.trim(),
        protocol: protocol,
        host: document.getElementById("host").value.trim(),
        port: document.getElementById("port").value,
        username: document.getElementById("username").value,
        password: document.getElementById("password").value
    };

    if (protocol === "V2Ray" || protocol === "Trojan") {

        config.settings = {
            variant: document.getElementById("variant").value,
            uuid: document.getElementById("uuid").value,
            security: document.getElementById("security").value,
            transport: document.getElementById("transport").value,
            sni: document.getElementById("sni").value,
            payload: document.getElementById("payload").value,
            tls: document.getElementById("tls").checked
        };
    }

    return config;
}

// ARMAZENAMENTO

function getConfigs() {

    try {
        return JSON.parse(
            localStorage.getItem("mobnet_configs") || "[]"
        );
    } catch {
        return [];
    }
}

function saveConfigs(configs) {

    localStorage.setItem(
        "mobnet_configs",
        JSON.stringify(configs)
    );
}

// GUARDAR CONFIGURAÇÃO

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const port = document.getElementById("port").value;
    const host = document.getElementById("host").value.trim();

    if (!port || Number(port) < 1 || Number(port) > 65535) {
        alert("Introduza uma porta válida.");
        return;
    }

    if (!host) {
        alert("Introduza o Host.");
        return;
    }

    const config = getConfig();

    let configs = getConfigs();

    if (editingId) {

        configs = configs.map(item =>
            item.id === editingId ? config : item
        );

    } else {

        configs.push(config);
    }

    saveConfigs(configs);

    resetForm();
    renderConfigs();

    document.getElementById("message").textContent =
        "Configuração guardada com sucesso!";
});

// MOSTRAR CONFIGURAÇÕES

function renderConfigs() {

    const configs = getConfigs();

    const list = document.getElementById("configList");

    list.innerHTML = "";

    if (!configs.length) {
        list.textContent = "Nenhuma configuração guardada.";
        return;
    }

    configs.forEach(config => {

        const card = document.createElement("div");
        card.className = "config-card";

        const title = document.createElement("strong");
        title.textContent = config.name;

        const details = document.createElement("p");

        details.textContent =
            config.protocol + " • " +
            (config.host || "Host não indicado") +
            (config.port ? ":" + config.port : "");

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "edit-btn";
        edit.textContent = "Editar";
        edit.onclick = () => editConfig(config.id);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "delete-btn";
        remove.textContent = "Eliminar";
        remove.onclick = () => deleteConfig(config.id);

        actions.append(edit, remove);

        card.append(title, details, actions);

        list.appendChild(card);
    });
}

// EDITAR CONFIGURAÇÃO

function editConfig(id) {

    const config = getConfigs().find(
        item => item.id === id
    );

    if (!config) return;

    editingId = id;

    document.getElementById("name").value =
        config.name || "";

    document.getElementById("host").value =
        config.host || "";

    document.getElementById("port").value =
        config.port || "";

    document.getElementById("username").value =
        config.username || "";

    document.getElementById("password").value =
        config.password || "";

    selectProtocol(config.protocol);

    if (config.settings) {

        const s = config.settings;

        document.getElementById("variant").value =
            s.variant || "VMess";

        document.getElementById("uuid").value =
            s.uuid || "";

        document.getElementById("security").value =
            s.security || "auto";

        document.getElementById("transport").value =
            s.transport || "ws";

        document.getElementById("sni").value =
            s.sni || "";

        document.getElementById("payload").value =
            s.payload || "";

        document.getElementById("tls").checked =
            !!s.tls;
    }

    document.getElementById("saveButton").textContent =
        "Guardar alterações";

    document.getElementById("message").textContent =
        "A editar configuração.";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ELIMINAR CONFIGURAÇÃO

function deleteConfig(id) {

    if (!confirm("Eliminar esta configuração?")) return;

    const configs = getConfigs().filter(
        item => item.id !== id
    );

    saveConfigs(configs);

    if (editingId === id) {
        resetForm();
    }

    renderConfigs();
}

// LIMPAR FORMULÁRIO

function resetForm() {

    form.reset();

    editingId = null;

    document.getElementById("saveButton").textContent =
        "Adicionar";

    updateProtocol();
}

// INICIAR

updateProtocol();
renderConfigs();
