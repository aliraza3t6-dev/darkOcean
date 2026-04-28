const forgotForm = document.getElementById("forgotForm");
const forgotStatus = document.getElementById("forgotStatus");

function setForgotStatus(message, type) {
    if (!forgotStatus) {
        return;
    }

    forgotStatus.innerText = message;
    forgotStatus.classList.remove("is-error", "is-success");

    if (type === "error") {
        forgotStatus.classList.add("is-error");
    }

    if (type === "success") {
        forgotStatus.classList.add("is-success");
    }
}

if (forgotForm) {
    forgotForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(forgotForm);
        const email = String(formData.get("email") || "").trim().toLowerCase();
        const newPassword = String(formData.get("newPassword") || "").trim();

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            setForgotStatus("Please enter a valid email.", "error");
            return;
        }

        if (newPassword.length < 8) {
            setForgotStatus("Password should be at least 8 characters.", "error");
            return;
        }

        try {
            const backendAvailable = await window.darkOcean.checkBackend();
            if (backendAvailable) {
                const res = await window.darkOcean.apiFetch("/auth/forgot.php", {
                    method: "POST",
                    body: { email, newPassword }
                });

                if (res && res.ok) {
                    setForgotStatus("Password updated. Redirecting to login...", "success");
                    setTimeout(() => {
                        window.location.href = "login.html";
                    }, 600);
                    return;
                }
            }
        } catch (error) {
            setForgotStatus(error.message || "Password reset failed.", "error");
            return;
        }

        const updated = window.darkOcean.updateUserPassword(email, newPassword);
        if (!updated) {
            setForgotStatus("No account found with this email.", "error");
            return;
        }

        setForgotStatus("Password updated. Redirecting to login...", "success");
        setTimeout(() => {
            window.location.href = "login.html";
        }, 600);
    });
}
