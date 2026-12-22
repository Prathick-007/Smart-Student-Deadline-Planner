
import { api, showNotification } from "./api.js";

async function loadAnalytics() {
    try {
        const data = await api.getAnalytics();

        document.getElementById("total-tasks").textContent = data.total_tasks;
        document.getElementById("completed-tasks").textContent = data.completed_tasks;
        document.getElementById("pending-tasks").textContent = data.pending_tasks;
        document.getElementById("overdue-tasks").textContent = data.overdue_tasks;

        document.getElementById("completion-percentage").textContent =
            `${data.completion_percentage}%`;

        document.getElementById("progress-bar").style.width =
            `${Math.min(100, data.completion_percentage)}%`;

        document.getElementById("pending-hours").textContent =
            data.total_pending_hours;

        document.getElementById("analytics-overdue").textContent =
            data.overdue_tasks;

    } catch (error) {
        showNotification(`Analytics error: ${error.message}`);
    }
}

document.getElementById("refresh-analytics").addEventListener(
    "click",
    loadAnalytics
);

window.addEventListener("planner-data-changed", loadAnalytics);

const today = new Date();

document.getElementById("today-date").textContent =
    today.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

loadAnalytics();
