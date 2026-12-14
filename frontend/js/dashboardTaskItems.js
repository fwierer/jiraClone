const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
let lastFocusedTaskCard = null;

function renderDashboard(cards) {
  const days = Object.fromEntries(WEEKDAYS.map(day => [day, []]));

  cards.forEach(card => {
    const day = getWeekdayKey(card.date);
    if (days[day]) days[day].push(card);
  });

  WEEKDAYS.forEach(day => renderColumn(day, days[day]));

  const map = {};
  cards.forEach(card => map[card._id] = card);

  document.querySelectorAll('.task-card').forEach(el => {
    el.addEventListener('click', () => {
      const t = map[el.dataset.id];
      if (!t) return;

      lastFocusedTaskCard = el;

      const color = t.subjectColor || '#1D9E75';
      document.getElementById('modalSubjectDot').style.background  = color;
      document.getElementById('modalSubjectDot2').style.background = color;
      document.getElementById('modalSubjectCrumb').textContent     = t.subjectName || '—';

      document.getElementById('modalTitle').textContent       = t.title       || 'Untitled';
      document.getElementById('modalDescription').textContent = t.note        || '—';

      const noteWrap = document.getElementById('modalNoteWrap');
      if (noteWrap) noteWrap.style.display = 'none';

      document.getElementById('modalStatusBadge').innerHTML = t.completed
        ? `<span class="badge rounded-pill text-bg-success d-inline-flex align-items-center gap-1"><i class="bi bi-check"></i> Completed</span>`
        : `<span class="badge rounded-pill text-bg-secondary">Pending</span>`;

      const pColors = {
        high:   ['#FAECE7', '#712B13'],
        medium: ['#FAEEDA', '#633806'],
        low:    ['#EAF3DE', '#27500A'],
      };
      const [bg, fg] = pColors[t.priority?.toLowerCase()] || ['#F1EFE8', '#444441'];
      document.getElementById('modalPriorityBadge').innerHTML =
        `<span class="badge rounded-pill" style="background:${bg};color:${fg};">${t.priority || '—'} priority</span>`;

      document.getElementById('modalSubject').textContent  = t.subjectName    || '—';
      document.getElementById('modalDueDate').textContent  = formatDate(t.dueDate);
      document.getElementById('modalDate').textContent     = formatDate(t.date);
      document.getElementById('modalPriority').textContent = t.priority       || '—';
      document.getElementById('modalPlanned').textContent  = t.plannedMinutes ? `${formatMinutes(t.plannedMinutes)} planned` : '—';
      document.getElementById('modalActual').textContent   = t.actualMinutes  ? `${formatMinutes(t.actualMinutes)} actual`  : '';

      bootstrap.Modal.getOrCreateInstance(
        document.getElementById('taskModal')
      ).show();
    });

    el.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      el.click();
    });
  });
}

function setupModalFocusHandling() {
  const taskModal = document.getElementById('taskModal');
  if (!taskModal) return;

  taskModal.addEventListener('hide.bs.modal', () => {
    if (taskModal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  });

  taskModal.addEventListener('hidden.bs.modal', () => {
    if (lastFocusedTaskCard?.isConnected) {
      lastFocusedTaskCard.focus();
    }
  });
}

(function () {
  const today = new Date();
  const todayDay = today.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat

  // Find Monday of the current week
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((todayDay + 6) % 7));

  const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

  document.querySelectorAll('.weekday-header[data-day]').forEach(el => {
    const dayOffset = parseInt(el.dataset.day) - 1; // 0 = Mon, 4 = Fri
    const date = new Date(monday);
    date.setDate(monday.getDate() + dayOffset);

    el.querySelector('.day-date').textContent = fmt.format(date);

    if (date.toDateString() === today.toDateString()) {
      el.classList.add('today');
    }
  });
})();

function getCurrentWeekRange() {
  const today  = new Date();
  const day    = today.getDay();
  const monday = new Date(today);
  const sunday = new Date(today);

  monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
  monday.setHours(0, 0, 0, 0);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { monday, sunday };
}

function getWeekdayKey(date) {
  return new Date(date)
    .toLocaleDateString('en-US', { weekday: 'long' })
    .toLowerCase();
}

function filterCurrentWeek(taskItems) {
  const { monday, sunday } = getCurrentWeekRange();
  return taskItems.filter(item => {
    const d = new Date(item.date);
    return d >= monday && d <= sunday;
  });
}

function buildTaskMap(tasks) {
  const map = {};
  tasks.forEach(task => {
    if (task._id) map[task._id.toString()] = task;
  });
  return map;
}

function formatMinutes(minutes) {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes ? `${remainingMinutes}m` : ''}`.trim();
  }

  return `${minutes} min`;
}

function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

async function loadTaskItemsFromUser() {
  const res = await fetch('/api/taskitems/get');
  if (!res.ok) throw new Error('Failed to load task items');
  return res.json();
}

async function loadTasksFromUser() {
  const res = await fetch('/api/tasks/get');
  if (!res.ok) throw new Error('Failed to load tasks');
  return res.json();
}

async function createListOfTaskCards() {
  const taskItems = await loadTaskItemsFromUser();
  const tasks     = await loadTasksFromUser();

  const taskMap  = buildTaskMap(tasks);
  const thisWeek = filterCurrentWeek(taskItems);

  return thisWeek.map(item => {
    const task = taskMap[item.taskId?.toString()];
    return new TaskCard(task, item);
  });
}

function renderColumn(dayName, cards) {
  const col = document.getElementById(dayName);
  if (!col) return;

  if (cards.length === 0) {
    col.innerHTML = '<p class="text-muted ps-2" style="font-size:13px;">No tasks</p>';
    return;
  }

  col.innerHTML = cards.map(card => card.convertCardDataToHTML()).join('');
}

async function init() {
  try {
    setupModalFocusHandling();
    const cards = await createListOfTaskCards();
    renderDashboard(cards);
  } catch (err) {
    console.error('Dashboard failed to load', err);
  }
}

init();
