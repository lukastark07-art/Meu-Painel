import { auth } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

document.documentElement.style.visibility = "hidden";

onAuthStateChanged(auth, function(user) {
    if (user) {
        document.documentElement.style.visibility = "visible";
    } else {
        window.location.replace("../index.html");
    }
});
