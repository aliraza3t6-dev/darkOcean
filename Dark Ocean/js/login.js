const loginForm = document.getElementById("loginForm");
const loginStatus = document.getElementById("loginStatus");
const secretNote = document.getElementById("secretNote");

const DEMO_USER = {
    email: "user@darkocean.com",
    password: "OceanUser123",
    name: "Dark Ocean Member"
};

const DEMO_ADMIN = {
    email: "admin@darkocean.com",
    password: "DarkOcean123",
    name: "Dark Ocean Admin"
};

let loginMode = "user";

function setLoginMode(mode) {
    loginMode = mode;

    const contentMap = {
        user: {
            title: "Sign in to your Dark Ocean account.",
            intro: "Track your orders, save your preferred pieces, and move through checkout faster on your next visit.",
            hintTitle: "Demo User Credentials",
            hintEmail: "Email: <strong>user@darkocean.com</strong>",
            hintPassword: "Password: <strong>OceanUser123</strong>",
            modeLabel: "User Login",
            cardTitle: "Welcome back.",
            submit: "Enter Account"
        },
        admin: {
            title: "Administrative access unlocked.",
            intro: "This hidden sign-in is reserved for store management, product editing, and order review.",
            hintTitle: "Demo Admin Credentials",
            hintEmail: "Email: <strong>admin@darkocean.com</strong>",
            hintPassword: "Password: <strong>DarkOcean123</strong>",
            modeLabel: "Admin Login",
            cardTitle: "Control room access.",
            submit: "Enter Admin Panel"
        }
    };

    const content = contentMap[mode];
    document.getElementById("loginTitle").innerText = content.title;
    document.getElementById("loginIntro").innerText = content.intro;
    document.getElementById("loginHintTitle").innerText = content.hintTitle;
    document.getElementById("loginHintEmail").innerHTML = content.hintEmail;
    document.getElementById("loginHintPassword").innerHTML = content.hintPassword;
    document.getElementById("loginModeLabel").innerText = content.modeLabel;
    document.getElementById("loginCardTitle").innerText = content.cardTitle;
    document.getElementById("loginSubmit").innerText = content.submit;

    secretNote.innerText = mode === "admin"
        ? "Admin mode enabled. Press Ctrl + Shift + U (or Esc) to return to user mode."
        : "Press Ctrl + Shift + A for admin mode.";
    loginStatus.innerText = "";
}

function setStatus(message, type) {
    loginStatus.innerText = message;
    loginStatus.classList.remove("is-error", "is-success");

    if (type === "error") {
        loginStatus.classList.add("is-error");
    }

    if (type === "success") {
        loginStatus.classList.add("is-success");
    }
}

document.addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "a") {
        setLoginMode("admin");
        try {
            const url = new URL(window.location.href);
            url.searchParams.set("admin", "1");
            window.history.replaceState({}, "", url.toString());
        } catch (error) {
            // ignore URL update failures
        }
    }

    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "u") {
        setLoginMode("user");
        try {
            const url = new URL(window.location.href);
            url.searchParams.delete("admin");
            window.history.replaceState({}, "", url.toString());
        } catch (error) {
            // ignore URL update failures
        }
    }

    if (event.key === "Escape" && loginMode === "admin") {
        setLoginMode("user");
        try {
            const url = new URL(window.location.href);
            url.searchParams.delete("admin");
            window.history.replaceState({}, "", url.toString());
        } catch (error) {
            // ignore URL update failures
        }
    }
});

if (new URLSearchParams(window.location.search).get("admin") === "1") {
    setLoginMode("admin");
} else {
    setLoginMode("user");
}

if (localStorage.getItem("darkOceanAdminSession") === "active") {
    window.location.href = "admin.html";
}

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(loginForm);
        const email = String(formData.get("email") || "").trim().toLowerCase();
        const password = String(formData.get("password") || "").trim();

        try {
            const backendAvailable = await window.darkOcean.checkBackend();
            if (backendAvailable) {
                const res = await window.darkOcean.apiFetch("/auth/login.php", {
                    method: "POST",
                    body: { email, password }
                });

                if (res && res.ok && res.user) {
                    // Keep existing UI logic working by syncing to localStorage.
                    if (res.user.role === "admin") {
                        localStorage.setItem("darkOceanAdminSession", "active");
                        localStorage.setItem("darkOceanAdminName", res.user.name || DEMO_ADMIN.name);
                        localStorage.removeItem("darkOceanUserSession");
                        localStorage.removeItem("darkOceanUserName");
                        localStorage.removeItem("darkOceanUserEmail");
                        setStatus("Access granted. Redirecting to the admin panel...", "success");
                        setTimeout(() => {
                            window.location.href = "admin.html";
                        }, 500);
                        return;
                    }

                    localStorage.setItem("darkOceanUserSession", "active");
                    localStorage.setItem("darkOceanUserName", res.user.name || DEMO_USER.name);
                    localStorage.setItem("darkOceanUserEmail", res.user.email || email);
                    localStorage.removeItem("darkOceanAdminSession");
                    localStorage.removeItem("darkOceanAdminName");
                    setStatus("Signed in successfully. Redirecting to the storefront...", "success");
                    setTimeout(() => {
                        window.location.href = "index.html";
                    }, 500);
                    return;
                }
            }
        } catch (error) {
            // Backend unreachable/misconfigured; continue with the local demo flow.
        }

        if (loginMode === "admin") {
            if (email === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
                localStorage.setItem("darkOceanAdminSession", "active");
                localStorage.setItem("darkOceanAdminName", DEMO_ADMIN.name);
                localStorage.removeItem("darkOceanUserSession");
                localStorage.removeItem("darkOceanUserName");
                localStorage.removeItem("darkOceanUserEmail");
                setStatus("Access granted. Redirecting to the admin panel...", "success");

                setTimeout(() => {
                    window.location.href = "admin.html";
                }, 600);
                return;
            }

            setStatus("Invalid admin credentials.", "error");
            return;
        }

        if (email === DEMO_USER.email && password === DEMO_USER.password) {
            localStorage.setItem("darkOceanUserSession", "active");
            localStorage.setItem("darkOceanUserName", DEMO_USER.name);
            localStorage.setItem("darkOceanUserEmail", DEMO_USER.email);
            localStorage.removeItem("darkOceanAdminSession");
            localStorage.removeItem("darkOceanAdminName");
            setStatus("Signed in successfully. Redirecting to the storefront...", "success");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 600);
            return;
        }

        const registeredUser = window.darkOcean.findUserByEmail(email);
        if (registeredUser && registeredUser.password === password) {
            localStorage.setItem("darkOceanUserSession", "active");
            localStorage.setItem("darkOceanUserName", registeredUser.name || "Dark Ocean Member");
            localStorage.setItem("darkOceanUserEmail", registeredUser.email || email);
            localStorage.removeItem("darkOceanAdminSession");
            localStorage.removeItem("darkOceanAdminName");
            setStatus("Signed in successfully. Redirecting to the storefront...", "success");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 600);
            return;
        }

        setStatus("Invalid user credentials. Use the demo account shown on the page.", "error");
    });
}
