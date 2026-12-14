const FOOTER_USER_ID = window.USER_ID;

async function loadFooter() {
  const res = await fetch('/footer.html');
  const html = await res.text();

  document.body.insertAdjacentHTML('beforeend', html);

  initFooter();
}

function initFooter() {
  const userQuery = FOOTER_USER_ID ? `?userId=${FOOTER_USER_ID}` : '';

  setFooterLink('footerHomepage', `/homepage.html${userQuery}`);
  setFooterLink('footerDashboard', `/dashboardtest.html${userQuery}`);
  setFooterLink('footerTasks', `/task.html${userQuery}`);
  setFooterLink('footerSubjects', `/subject.html${userQuery}`);
}

function setFooterLink(id, href) {
  const link = document.getElementById(id);
  if (!link) return;

  link.href = href;
}

document.addEventListener('DOMContentLoaded', loadFooter);
