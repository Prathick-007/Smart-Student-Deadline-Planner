
import { api, showNotification } from "./api.js";

let allTasks = [];

const taskForm = document.getElementById("task-form");
const taskFormCard = document.getElementById("task-form-card");
const taskList = document.getElementById("task-list");
const taskFilter = document.getElementById("task-filter");

// Escape HTML to prevent unsafe content from being inserted.
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Format date for display.
function formatDate(dateString) {
    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}

// Get today's date in YYYY-MM-DD format.
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Collect task details.
function getTaskPayload() {
    return {
        title: document.getElementById("task-title").value.trim(),
        description: document.getElementById("task-description").value.trim() || null,
        subject: document.getElementById("task-subject").value.trim(),
        deadline: document.getElementById("task-deadline").value,
        difficulty: document.getElementById("task-difficulty").value,
        estimated_hours: Number(document.getElementById("task-hours").value)
    };
}

// Reset the task form.
function resetTaskForm() {
    taskForm.reset();

    document.getElementById("task-id").value = "";
    document.getElementById("form-heading").textContent = "Add a New Task";
    document.getElementById("save-task-button").textContent = "Save Task";

    taskFormCard.classList.add("hidden");
}

// Display tasks.
function renderTasks() {
    const filter = taskFilter.value;

    const filteredTasks = allTasks.filter(task => {
        if (filter === "pending") return !task.is_completed;
        if (filter === "completed") return task.is_completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <p class="empty-state">
                No tasks found. Add your first assignment!
            </p>
        `;
        return;
    }

    taskList.innerHTML = filteredTasks.map(task => {

        const overdue = !task.is_completed &&
            task.deadline < getTodayDate();

        return `
            <article class="task-card ${task.is_completed ? "completed" : ""}">

                <div class="task-main">

                    <input
                        class="task-check"
                        type="checkbox"
                        data-action="complete"
                        data-id="${task.id}"
                        ${task.is_completed ? "checked" : ""}
                        aria-label="Mark task completed"
                    >

                    <div>
                        <h3 class="task-title">
                            ${escapeHTML(task.title)}
                        </h3>

                        <p class="task-description">
                            ${escapeHTML(task.description || "No description provided")}
                        </p>

                        <div class="task-meta">
                            <span class="tag">
                                ${escapeHTML(task.subject)}
                            </span>

                            <span class="tag">
                                ${escapeHTML(task.difficulty)}
                            </span>

                            <span class="tag">
                                ${task.estimated_hours} hours
                            </span>

                            <span class="tag ${overdue ? "overdue" : ""}">
                                ${overdue ? "Overdue · " : "Due "}
                                ${formatDate(task.deadline)}
                            </span>
                        </div>
                    </div>

                </div>

                <div class="task-actions">

                    <button
                        class="small-button"
                        data-action="edit"
                        data-id="${task.id}">
                        Edit
                    </button>

                    <button
                        class="small-button delete"
                        data-action="delete"
                        data-id="${task.id}">
                        Delete
                    </button>

                </div>

            </article>
        `;
    }).join("");
}

// Load tasks from the database.
export async function loadTasks() {
    try {
        allTasks = await api.getTasks();
        renderTasks();

    } catch (error) {
        taskList.innerHTML = `
            <p class="empty-state">
                Unable to load tasks: ${escapeHTML(error.message)}
            </p>
        `;
    }
}

// Open the add-task form.
document.getElementById("show-task-form").addEventListener("click", () => {
    resetTaskForm();

    taskFormCard.classList.remove("hidden");

    taskFormCard.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

// Cancel task form.
document.getElementById("cancel-task-form").addEventListener(
    "click",
    resetTaskForm
);

// Add or update a task.
taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    const id = document.getElementById("task-id").value;
    const payload = getTaskPayload();

    if (
        !payload.title ||
        !payload.subject ||
        !payload.deadline ||
        !Number.isFinite(payload.estimated_hours) ||
        payload.estimated_hours <= 0
    ) {
        showNotification("Please enter valid task details.");
        return;
    }

    try {
        if (id) {
            await api.updateTask(id, payload);
            showNotification("Task updated successfully!");

        } else {
            await api.addTask(payload);
            showNotification("New task added successfully!");
        }

        resetTaskForm();

        await loadTasks();

        window.dispatchEvent(
            new Event("planner-data-changed")
        );

    } catch (error) {
        showNotification(error.message);
    }
});

// Filter tasks.
taskFilter.addEventListener("change", renderTasks);

// Edit and delete tasks.
taskList.addEventListener("click", async event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const task = allTasks.find(item => item.id === id);

    if (!task) return;

    // Edit task.
    if (button.dataset.action === "edit") {

        document.getElementById("task-id").value = task.id;
        document.getElementById("task-title").value = task.title;
        document.getElementById("task-description").value = task.description || "";
        document.getElementById("task-subject").value = task.subject;
        document.getElementById("task-deadline").value = task.deadline;
        document.getElementById("task-difficulty").value = task.difficulty;
        document.getElementById("task-hours").value = task.estimated_hours;

        document.getElementById("form-heading").textContent = "Edit Task";
        document.getElementById("save-task-button").textContent = "Update Task";

        taskFormCard.classList.remove("hidden");

        taskFormCard.scrollIntoView({
            behavior: "smooth"
        });
    }

    // Delete task.
    if (button.dataset.action === "delete") {

        if (!confirm(`Delete "${task.title}"?`)) return;

        try {
            await api.deleteTask(id);

            showNotification("Task deleted successfully!");

            await loadTasks();

            window.dispatchEvent(
                new Event("planner-data-changed")
            );

        } catch (error) {
            showNotification(error.message);
        }
    }
});

// Mark task as completed or pending.
taskList.addEventListener("change", async event => {

    const checkbox = event.target.closest(
        'input[data-action="complete"]'
    );

    if (!checkbox) return;

    const id = Number(checkbox.dataset.id);

    try {
        await api.setTaskCompletion(id, checkbox.checked);

        showNotification(
            checkbox.checked
                ? "Task marked as completed!"
                : "Task marked as pending!"
        );

        await loadTasks();

        window.dispatchEvent(
            new Event("planner-data-changed")
        );

    } catch (error) {
        showNotification(error.message);

        await loadTasks();
    }
});

// Load tasks when the page opens.
loadTasks();
