window.openPage = function(page) {
    window.location.href = page;
};

window.logout = async function() {
    try {
        const { auth } = await import("./firebase.js");

        const { signOut } = await import(
            "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js"
        );

        await signOut(auth);

        window.location.replace("../index.html");

    } catch (error) {
        console.error("Erro ao terminar sessão:", error);
        alert("Não foi possível terminar a sessão.");
    }
};
