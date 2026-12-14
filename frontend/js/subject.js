// ==============================
// Subject state
// ==============================
let subjects = [];

/**
 * Resolve the current userId
 */
function getUserId() {
  const userId =
    window.USER_ID ||
    new URLSearchParams(window.location.search).get('userId');

  if (!userId) {
    alert('No userId provided');
    return null;
  }

  return userId;
}

// ==============================
// Load subjects
// ==============================
async function loadSubjects() {
  const userId = getUserId();
  if (!userId) return;

  const response = await fetch(`/api/subjects/get?userId=${userId}`);
  subjects = await response.json();

  renderSubjects();
  fillSubjectDropdowns();
}

// ==============================
// Create subject
// ==============================
async function addSubject() {
  const userId = getUserId();
  if (!userId) return;

  const name = subjectName.value.trim();
  if (!name) {
    alert('Name required');
    return;
  }

  const data = {
    userId,
    name,
    description: subjectDescription.value,
    color: subjectColor.value
  };

  await fetch('/api/subjects/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  clearForm();
  loadSubjects();
}

// ==============================
// Render subject list (WITH COLOR)
// ==============================
function renderSubjects() {
  const list = document.getElementById('subjectList');
  if (!list) return;

  list.innerHTML = '';

  subjects.forEach(subject => {
    list.innerHTML += `
      <div class="card mb-2">
        <div class="card-body d-flex align-items-center justify-content-between">

          <!-- Subject info -->
          <div class="d-flex align-items-center gap-2">

            <!-- Color indicator -->
            <div style="
              width: 14px;
              height: 14px;
              border-radius: 50%;
              background: ${subject.color || '#ccc'};
              flex-shrink: 0;
            "></div>

            <div>
              <strong>${subject.name}</strong><br>
              <small>${subject.description || ''}</small>
            </div>

          </div>

          <!-- Actions -->
          <button
            class="btn btn-sm btn-clean-danger"
            onclick="deleteSubject('${subject._id}')"
          >
            Delete
          </button>

        </div>
      </div>
    `;
  });
}

// ==============================
// Fill task dropdowns with subjects
// ==============================
function fillSubjectDropdowns() {
  const taskSelect = document.getElementById('taskSubject');
  const filterSelect = document.getElementById('filterSubject');

  if (taskSelect) {
    taskSelect.innerHTML = '<option value="">No subject</option>';
    subjects.forEach(s => {
      taskSelect.innerHTML += `<option value="${s._id}">${s.name}</option>`;
    });
  }

  if (filterSelect) {
    filterSelect.innerHTML = '<option value="">All subjects</option>';
    subjects.forEach(s => {
      filterSelect.innerHTML += `<option value="${s._id}">${s.name}</option>`;
    });
  }
}

// ==============================
// Delete subject
// ==============================
async function deleteSubject(id) {
  await fetch(`/api/subjects/delete/${id}`, { method: 'DELETE' });
  loadSubjects();
}

// ==============================
// Helpers
// ==============================
function clearForm() {
  subjectName.value = '';
  subjectDescription.value = '';
}

// Expose loader for dashboard bootstrap
window.loadSubjects = loadSubjects;