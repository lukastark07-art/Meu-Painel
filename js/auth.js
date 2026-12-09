document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("login-form");
    const loginMessage = document.getElementById("login-message");

    if (!loginForm) return;

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        loginMessage.textContent =
            "A autenticação ainda precisa de ser ligada ao servidor.";

    });

});
