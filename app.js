const STORAGE_KEY = "interncircle_tasks_v1";

// Application State
let tasks = loadTasks();
let currentFilter = "all";

// DOM Elements
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");
const emptyState = document.getElementById("empty-state");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

// Load tasks safely from localStorage
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

// Save tasks array to localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Render the full UI from state
function render() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  if (filteredTasks.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
  }

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = task.done ? "task-item done" : "task-item";
    li.dataset.id = task.id;

    const leftGroup = document.createElement("div");
    leftGroup.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as ${task.done ? "incomplete" : "complete"}`);

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text; // Safe against HTML/script injection

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.dataset.action = "delete";

    leftGroup.append(checkbox, span);
    li.append(leftGroup, deleteBtn);
    taskList.append(li);
  });

  // Update remaining tasks counter
  const remainingCount = tasks.filter((task) => !task.done).length;
  taskCounter.textContent = `${remainingCount} ${remainingCount === 1 ? "task" : "tasks"} left`;
}

// Add new task (handles both Add button click and Enter key submit)
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text,
    done: false
  });

  taskInput.value = "";
  saveTasks();
  render();
});

// Event delegation for toggle and delete actions
taskList.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  if (!action) return;

  const listItem = event.target.closest(".task-item");
  if (!listItem) return;

  const taskId = Number(listItem.dataset.id);

  if (action === "toggle") {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, done: !task.done } : task
    );
  } else if (action === "delete") {
    tasks = tasks.filter((task) => task.id !== taskId);
  }

  saveTasks();
  render();
});

// Filter buttons (All, Active, Done)
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

// Clear completed tasks
clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  render();
});

// Initial render on page load
render();