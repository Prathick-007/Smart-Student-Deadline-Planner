
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

// Show / Hide password
const togglePassword = document.getElementById("toggle-password");

if (togglePassword) {
    togglePassword.addEventListener("click", () => {
        const password = document.getElementById("password");

        password.type =
            password.type === "password" ? "text" : "password";

        togglePassword.textContent =
            password.type === "password" ? "Show" : "Hide";
    });
}


// LOGIN
if (loginForm) {
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        const message = document.getElementById("message");
        const button = document.getElementById("login-button");

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        message.textContent = "";
        button.disabled = true;
        button.textContent = "Logging in...";

        try {
            const response = await fetch("/auth/login", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Login failed.");
            }

            // The browser stores the HttpOnly cookie automatically.
            window.location.href = "/";

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}


// REGISTER
if (registerForm) {
    registerForm.addEventListener("submit", async event => {
        event.preventDefault();

        const message = document.getElementById("message");
        const button = document.getElementById("register-button");

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword =
            document.getElementById("confirm-password").value;

        message.textContent = "";

        if (password.length < 8) {
            message.textContent =
                "Password must contain at least 8 characters.";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        button.disabled = true;
        button.textContent = "Creating account...";

        try {
            const response = await fetch("/auth/register", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Registration failed.");
            }

            alert("Account created successfully! Please log in.");
            window.location.href = "/login";

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}
