const USER_ID = window.USER_ID;

async function loadNavbar() {
  const res = await fetch('/navbar.html');
  const html = await res.text();

  document.body.insertAdjacentHTML('afterbegin', html);

  initNavbar();
}

function initNavbar() {
  const userQuery = USER_ID ? `?userId=${USER_ID}` : '';
  const currentPage = window.location.pathname.split('/').pop();

  setNavLink('navHomepage', `/homepage.html${userQuery}`, currentPage === 'homepage.html');
  setNavLink('navHomepage2', `/homepage.html${userQuery}`, currentPage === 'homepage.html');
  setNavLink('navDashboard', `/dashboardtest.html${userQuery}`, currentPage === 'dashboardtest.html');  
  setNavLink('navTasks', `/task.html${userQuery}`, currentPage === 'task.html');
  setNavLink('navSubjects', `/subject.html${userQuery}`, currentPage === 'subject.html');
}

function setNavLink(id, href, isActive) {
  const link = document.getElementById(id);
  if (!link) return;

  link.href = href;
  link.classList.toggle('active', isActive);
}

async function logout() {
  try {
    await fetch('/api/logout', { method: 'POST' });
  } catch (err) {
    console.error(err);
  }
  window.location.href = '/register.html';
}

// automatisch laden
document.addEventListener('DOMContentLoaded', loadNavbar);
