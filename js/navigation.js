function openPage(page) {
    window.location.href = page;
}

function logout() {
    window.location.href = "../index.html";
}

function applyTheme(theme) {
    document.body.dataset.theme = theme;

    const button = document.getElementById("theme-toggle");

    if (button) {
        button.textContent =
            theme === "dark" ? "☀ Modo claro" : "☾ Modo escuro";
    }
}

function toggleTheme() {
    const current =
        document.body.dataset.theme || "dark";

    const next = current === "dark" ? "light" : "dark";

    localStorage.setItem("mobnet-theme", next);
    applyTheme(next);
}

document.addEventListener("DOMContentLoaded", function() {
    const savedTheme =
        localStorage.getItem("mobnet-theme") || "dark";

    applyTheme(savedTheme);

    const header = document.querySelector(".top-header");

    if (header && !document.getElementById("theme-toggle")) {
        const button = document.createElement("button");

        button.id = "theme-toggle";
        button.type = "button";
        button.addEventListener("click", toggleTheme);

        header.appendChild(button);
        applyTheme(savedTheme);
    }
});
            
