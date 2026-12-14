/**
 * Load an HTML fragment into a container
 */
async function loadComponent(containerId, url) {
    const response = await fetch(url);
    const html = await response.text();
    document.getElementById(containerId).innerHTML = html;
}

/**
 * Dashboard bootstrap
 * - loads components
 * - initializes subjects
 * - initializes tasks
 */
async function initDashboard() {
    // Load UI components first
    await loadComponent('subjectSection', '/subject.html');
    await loadComponent('taskSection', '/task.html');

    // Initialize feature logic after DOM exists
    await loadSubjects();
    initTasks();
}

// Start when DOM is ready
document.addEventListener('DOMContentLoaded', initDashboard);