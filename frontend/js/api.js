
const API_BASE = "";

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,

        // Send the authentication cookie with same-origin requests.
        credentials: "same-origin",

        headers: {
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...options.headers
        }
    });

    if (response.status === 401) {
        window.location.replace("/login");
        throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok) {
        let message = `Request failed: ${response.status}`;

        try {
            const error = await response.json();
            message = error.detail || message;
        } catch {
            // Keep the default error message.
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}


export const api = {

    getTasks() {
        return apiRequest("/tasks/");
    },

    getPriorities() {
        return apiRequest("/tasks/priority");
    },

    addTask(task) {
        return apiRequest("/tasks/", {
            method: "POST",
            body: JSON.stringify(task)
        });
    },

    updateTask(id, task) {
        return apiRequest(`/tasks/${id}`, {
            method: "PUT",
            body: JSON.stringify(task)
        });
    },

    deleteTask(id) {
        return apiRequest(`/tasks/${id}`, {
            method: "DELETE"
        });
    },

    setTaskCompletion(id, completed) {
        return apiRequest(
            `/tasks/${id}/complete?completed=${completed}`,
            { method: "PATCH" }
        );
    },

    getSchedule(hours) {
        return apiRequest(
            `/schedule/daily?available_hours=${encodeURIComponent(hours)}`
        );
    },

    getAnalytics() {
        return apiRequest("/analytics/summary");
    },

    logout() {
        return apiRequest("/auth/logout", {
            method: "POST"
        });
    }
};


export function showNotification(message) {

    const notification = document.getElementById("notification");

    if (!notification) return;

    notification.textContent = message;
    notification.classList.add("show");

    setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}
