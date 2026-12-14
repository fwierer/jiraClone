const API_BASE = "http://localhost:3000/api/tasks";
const TASK_ITEMS_API_BASE = "http://localhost:3000/api/task-items";

// State
let tasks = [];
let taskItems = [];

/* ================= USER ================= */
function getUserId() {
  const userId =
    window.USER_ID ||
    localStorage.getItem("userId") ||
    new URLSearchParams(window.location.search).get("userId");

  if (!userId) {
    alert("No userId provided");
    return null;
  }

  return userId;
}

/* ================= INIT ================= */
async function initTasks() {
  const userId = getUserId();
  if (!userId) return;

  initForm();
  initFilters();
  initTaskItemForm();

  await loadTasks();
  await loadTaskItems();
}

/* ================= LOAD ================= */
async function loadTasks() {
  const userId = getUserId();
  if (!userId) return;

  const [tasksRes, taskItemsRes] = await Promise.all([
    fetch(`${API_BASE}/get?userId=${userId}`),
    fetch(`${TASK_ITEMS_API_BASE}/get?userId=${userId}`)
  ]);

  tasks = await tasksRes.json();
  taskItems = await taskItemsRes.json();

  renderTasks();
  renderTaskItemDropdown();
}

/* ================= FORM ================= */
function initForm() {
  taskForm.addEventListener("submit", submitTask);
  cancelBtn.addEventListener("click", resetForm);
}

async function submitTask(e) {
  e.preventDefault();

  const userId = getUserId();
  if (!userId) return;

  const data = {
    userId,
    title: taskTitle.value.trim(),
    description: taskDescription.value.trim(),
    subjectId: taskSubject.value || undefined,
    dueDate: taskDueDate.value || undefined,
    priority: taskPriority.value
  };

  if (!data.title) return alert("Title required");

  await fetch(`${API_BASE}/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  resetForm();
  loadTasks();
}

function resetForm() {
  taskForm.reset();
  taskId.value = "";
}

/* ================= TASK ITEM FORM ================= */
function initTaskItemForm() {
  const form = document.getElementById("taskItemForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const taskSelect = taskItemTask;
    const date = taskItemDate.value;

    const selectedOption =
      taskSelect.options[taskSelect.selectedIndex];

    const taskId = taskSelect.value;
    const subjectId = selectedOption.dataset.subjectId || null;

    if (!taskId || !date)
      return alert("Select task + date");

    await fetch(`${TASK_ITEMS_API_BASE}/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, subjectId, date })
    });

    form.reset();
    loadTasks(); // 🔥 wichtig für Progress
  });
}

/* ================= RENDER ================= */
function renderTasks() {
  taskList.innerHTML = "";

  let filtered = [...tasks];

  if (filterSubject.value)
    filtered = filtered.filter(
      (t) => String(t.subjectId) === filterSubject.value
    );

  if (filterStatus.value === "open")
    filtered = filtered.filter((t) => !t.completed);

  if (filterStatus.value === "done")
    filtered = filtered.filter((t) => t.completed);

  if (filterPriority.value)
    filtered = filtered.filter(
      (t) => t.priority === filterPriority.value
    );

  filtered.forEach((task) => {
    const time = getTaskTimeSummary(task._id);

    taskList.innerHTML += `
      <div class="card mb-2">
        <div class="card-body">

          <strong>${task.title}</strong><br>
          <small>${task.description || ""}</small><br>
          <small>Due: ${formatDate(task.dueDate)}</small>

          ${renderImages(task.images)}

          <!-- ✅ PROGRESS BAR -->
          <div class="mt-2">
            <div class="d-flex justify-content-between">
              <small>Time</small>
              <small>${formatMinutes(time.actual)} / ${formatMinutes(time.planned)}</small>
            </div>

            <div class="progress">
              <div class="progress-bar bg-success"
                style="width:${time.progress}%;">
                ${time.progress}%
              </div>
            </div>
          </div>

          <div class="mt-2">
            <button class="btn btn-sm btn-primary"
              onclick="toggleDone('${task._id}', ${!task.completed})">
              ${task.completed ? "Open" : "Completed"}
            </button>

            <button class="btn btn-sm btn-danger"
              onclick="deleteTask('${task._id}')">
              Delete
            </button>
          </div>

        </div>
      </div>
    `;
  });
}

/* ================= DROPDOWN ================= */
function renderTaskItemDropdown() {
  if (!taskItemTask) return;

  taskItemTask.innerHTML =
    '<option value="">Select task</option>';

  tasks.forEach((task) => {
    const option = document.createElement("option");

    option.value = task._id;
    option.textContent = task.title;
    option.dataset.subjectId = task.subjectId || "";

    taskItemTask.appendChild(option);
  });
}

/* ================= HELPERS ================= */
function formatDate(date) {
  return date
    ? new Date(date).toLocaleDateString()
    : "No date";
}

function renderImages(images = []) {
  return images
    .map(
      (img) =>
        `<img src="${img}" style="max-width:80px;margin:2px">`
    )
    .join("");
}

function getTaskTimeSummary(taskId) {
  const items = taskItems.filter(
    (i) => String(i.taskId) === String(taskId)
  );

  const planned = items.reduce(
    (sum, i) => sum + (i.plannedMinutes || 0),
    0
  );

  const actual = items.reduce(
    (sum, i) => sum + (i.actualMinutes || 0),
    0
  );

  const progress = planned
    ? Math.min(100, Math.round((actual / planned) * 100))
    : 0;

  return { planned, actual, progress };
}

function formatMinutes(m = 0) {
  if (!m) return "0m";

  return m >= 60
    ? `${Math.floor(m / 60)}h ${
        m % 60 ? m % 60 + "m" : ""
      }`
    : `${m}m`;
}

/* ================= ACTIONS ================= */
async function deleteTask(id) {
  await fetch(`${API_BASE}/delete/${id}`, {
    method: "DELETE"
  });
  loadTasks();
}

async function toggleDone(id, completed) {
  await fetch(`${API_BASE}/modify/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed })
  });

  loadTasks();
}

/* ================= FILTER ================= */
function initFilters() {
  ["filterSubject", "filterStatus", "filterPriority"]
    .forEach((id) => {
      document
        .getElementById(id)
        .addEventListener("change", renderTasks);
    });
}

async function loadTaskItems() {
  const userId = getUserId();
  if (!userId) return;

  const res = await fetch(`${TASK_ITEMS_API_BASE}/get?userId=${userId}`, {
    credentials: "include",
  });

  taskItems = await res.json();
  renderTaskItems();
}

function renderTaskItemDropdown() {
  const select = document.getElementById("taskItemTask");
  if (!select) return;

  select.innerHTML = '<option value="">Select task</option>';

  tasks.forEach((task) => {
    const option = document.createElement("option");
    option.value = task._id;
    option.textContent = task.title;
    option.dataset.subjectId = task.subjectId || "";
    select.appendChild(option);
  });
}

function initTaskItemForm() {
  const form = document.getElementById("taskItemForm");
  if (!form) return;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const taskSelect = document.getElementById("taskItemTask");
    const dateInput = document.getElementById("taskItemDate");

    const selectedOption = taskSelect.options[taskSelect.selectedIndex];

    const taskId = taskSelect.value;
    const subjectId = selectedOption.dataset.subjectId || null;
    const date = dateInput.value;

    if (!taskId || !date) {
      alert("Please select a task and date.");
      return;
    }

    await fetch(`${TASK_ITEMS_API_BASE}/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        taskId,
        subjectId,
        date,
      }),
    });

    form.reset();
    await loadTaskItems();
    alert("Task item created.");
  });
}

function renderTaskItems() {
  const list = document.getElementById("taskItemList");
  if (!list) return;

  list.innerHTML = "";

  if (taskItems.length === 0) {
    list.innerHTML = "<p class='text-muted'>No task items yet.</p>";
    return;
  }

  taskItems.forEach((item) => {
    const task = tasks.find((t) => t._id === item.taskId);
    const taskTitle = task ? task.title : "Unknown task";

    list.innerHTML += `
      <div class="card mb-2">
        <div class="card-body">
          <strong>${taskTitle}</strong><br>
          <small>Date: ${formatDate(item.date)}</small><br>
          <small>Status: ${item.completed ? "Completed" : "Open"}</small>

          <div class="mt-3">
            <label class="form-label">Actual minutes</label>
            <input
              type="number"
              class="form-control mb-2"
              id="minutes-${item._id}"
              value="${item.actualMinutes || 0}"
              min="0"
            />

            <button
              class="btn btn-sm btn-clean-primary"
              onclick="saveActualMinutes('${item._id}')">
              Save Time
            </button>

            <button
              class="btn btn-sm btn-clean-primary"
              onclick="markTaskItemDone('${item._id}')">
              Mark Done
            </button>
          </div>
        </div>
      </div>
    `;
  });
}

async function saveActualMinutes(id) {
  const input = document.getElementById(`minutes-${id}`);
  const actualMinutes = Number(input.value);

  await fetch(`${TASK_ITEMS_API_BASE}/modify/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      actualMinutes,
    }),
  });

  await loadTaskItems();
}

async function markTaskItemDone(id) {
  await fetch(`${TASK_ITEMS_API_BASE}/modify/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      completed: true,
    }),
  });

  await loadTaskItems();
}
/* ================= EXPORT ================= */
window.initTasks = initTasks;