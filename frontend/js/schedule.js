
import { api, showNotification } from "./api.js";

const generateButton = document.getElementById("generate-schedule");
const scheduleList = document.getElementById("schedule-list");
const scheduleSummary = document.getElementById("schedule-summary");

generateButton.addEventListener("click", async () => {
    const hours = Number(document.getElementById("available-hours").value);

    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
        showNotification("Enter study hours between 0 and 24.");
        return;
    }

    generateButton.disabled = true;
    generateButton.textContent = "Generating...";

    try {
        const result = await api.getSchedule(hours);

        scheduleSummary.classList.remove("hidden");
        scheduleSummary.innerHTML = `
            <div class="summary-item">
                Available: <strong>${result.available_hours} hrs</strong>
            </div>
            <div class="summary-item">
                Scheduled: <strong>${result.scheduled_hours} hrs</strong>
            </div>
            <div class="summary-item">
                Remaining: <strong>${result.remaining_hours} hrs</strong>
            </div>
            <div class="summary-item">
                Rescheduled: <strong>${result.rescheduled_task_count ?? 0}</strong>
            </div>
        `;

        if (result.schedule.length === 0) {
            scheduleList.innerHTML = `
                <p class="empty-state">
                    No pending tasks available. Add some assignments first!
                </p>
            `;
            return;
        }

        scheduleList.innerHTML = result.schedule.map((item, index) => `
            <div class="schedule-item">
                <h4>${index + 1}. ${escapeHTML(item.title)}</h4>
                <p>
                    Subject: ${escapeHTML(item.subject)}
                    · Study time: ${item.allocated_hours} hours
                </p>
                <span class="tag">Priority: ${item.priority_score}</span>
                <span class="tag ${item.is_overdue ? "overdue" : ""}">
                    ${escapeHTML(item.status)}
                </span>
            </div>
        `).join("");

        showNotification("Your daily study schedule is ready!");

    } catch (error) {
        showNotification(error.message);
        scheduleList.innerHTML = `
            <p class="empty-state">Unable to generate schedule: ${escapeHTML(error.message)}</p>
        `;
    } finally {
        generateButton.disabled = false;
        generateButton.textContent = "Generate My Schedule";
    }
});

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}
