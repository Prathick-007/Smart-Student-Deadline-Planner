
async function verifyLoginSession() {

    try {
        const response = await fetch("/auth/me", {
            method: "GET",
            credentials: "same-origin"
        });

        if (!response.ok) {
            window.location.replace("/login");
            return;
        }

        const student = await response.json();

        // Save non-sensitive student details only.
        sessionStorage.setItem("student", JSON.stringify(student));

        // Display student name if the element exists.
        const studentName = document.getElementById("student-name");

        if (studentName) {
            studentName.textContent = student.name;
        }

        // Create logout button.
        const logoutButton = document.createElement("button");

        logoutButton.textContent = "Logout";
        logoutButton.id = "logout-button";

        logoutButton.style.cssText = `
            position: fixed;
            top: 18px;
            right: 24px;
            z-index: 9999;
            padding: 10px 20px;
            background: #dc2626;
            color: white;
            border: none;
            border-radius: 8px;
            font-weight: bold;
            cursor: pointer;
        `;

        logoutButton.addEventListener("click", async () => {

            logoutButton.disabled = true;
            logoutButton.textContent = "Logging out...";

            try {
                await fetch("/auth/logout", {
                    method: "POST",
                    credentials: "same-origin"
                });
            } finally {
                sessionStorage.removeItem("student");
                window.location.replace("/login");
            }
        });

        document.body.appendChild(logoutButton);

    } catch (error) {
        sessionStorage.removeItem("student");
        window.location.replace("/login");
    }
}

verifyLoginSession();
