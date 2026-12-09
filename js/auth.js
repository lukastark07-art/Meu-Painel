const Auth = {
    isLoggedIn: false,

    login(password) {
        if (!password) {
            return false;
        }

        // A autenticação real será ligada ao servidor backend.
        alert("A autenticação ainda não foi configurada.");
        return false;
    },

    logout() {
        this.isLoggedIn = false;
        window.location.href = "../index.html";
    }
};

