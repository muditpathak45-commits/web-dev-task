(function () {
  if (window.__taskNavigationLoaded || document.querySelector('.task-nav-header, .task-nav-sidebar')) {
    return;
  }

  const icons = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>',
    register: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/><path d="M19 8v6M16 11h6"/>',
    login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M21.5 20v-1a5 5 0 0 0-3.5-4.8"/>',
    code: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m14 4-4 16"/>',
    grid: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  };
  const pages = [
    { label: 'Dashboard', href: 'index.html', icon: 'home' },
    { label: 'Day 1 Registration', href: 'day1/Registration.html', icon: 'register' },
    { label: 'Day 1 Login', href: 'day1/Login.html', icon: 'login' },
    { label: 'Day 2 Registration', href: 'day2/RegistrationValidation.html', icon: 'shield' },
    { label: 'Day 2 Login', href: 'day2/Loginvalidation.html', icon: 'lock' },
    { label: 'Day 3 User Management', href: 'day3/User.html', icon: 'users' },
    { label: 'Day 4 API Integration', href: 'day4/api.html', icon: 'code' },
    { label: 'Day 5 Dashboard', href: 'day5/Dashboard.html', icon: 'grid' },
  ];

  const currentUrl = new URL(window.location.href);
  const rootBase = /\/day\d+\//i.test(currentUrl.pathname)
    ? new URL('..', currentUrl)
    : new URL('.', currentUrl);
  const buildUrl = (relativePath) => new URL(relativePath, rootBase).href;
  const normalizePath = (path) => path.replace(/\.html$/i, '').replace(/\/$/, '');

  const currentPageIndex = pages.findIndex(
    (page) => normalizePath(new URL(buildUrl(page.href)).pathname) === normalizePath(currentUrl.pathname)
  );

  if (currentPageIndex === -1) {
    return;
  }

  window.__taskNavigationLoaded = true;

  const bodyNodes = Array.from(document.body.childNodes).filter((node) => {
    if (node.nodeType === 1) {
      return !['SCRIPT', 'HEADER', 'FOOTER'].includes(node.tagName);
    }
    return node.nodeType === 3 && node.textContent.trim() !== '';
  });

  document.body.querySelectorAll(':scope > header, :scope > footer').forEach((element) => element.remove());

  const header = document.createElement('header');
  header.className = 'task-nav-header';
  header.innerHTML = `
    <div class="task-nav-header-left">
      <div class="task-nav-logo">
        <img src="https://jeebly.com/wp-content/uploads/2022/01/og-image-2.jpg" alt="Jeebly logo">
      </div>
    </div>
    <div class="task-nav-header-right">
      <div class="task-nav-user-avatar">MJ</div>
      <div class="task-nav-user-text">
        <div class="task-nav-user-name">Mudit Jeebly</div>
        <div class="task-nav-user-role">Jeebly LLC (HQ)</div>
      </div>
    </div>
  `;

  const layout = document.createElement('div');
  layout.className = 'task-nav-layout';

  const sidebar = document.createElement('aside');
  sidebar.className = 'task-nav-sidebar';
  sidebar.setAttribute('aria-label', 'Task navigation');

  const navToggle = document.createElement('button');
  navToggle.type = 'button';
  navToggle.className = 'task-nav-toggle';
  navToggle.setAttribute('aria-label', 'Toggle sidebar');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.textContent = '☰';
  navToggle.addEventListener('click', () => {
    const expanded = sidebar.classList.toggle('is-expanded');
    layout.classList.toggle('sidebar-expanded', expanded);
    navToggle.setAttribute('aria-expanded', String(expanded));
  });

  const navList = document.createElement('nav');
  navList.className = 'task-nav-menu';

  pages.forEach((page, index) => {
    const link = document.createElement('a');
    const isCurrent = index === currentPageIndex;
    link.href = buildUrl(page.href);
    link.title = page.label;
    link.className = `task-nav-link${isCurrent ? ' is-current' : ''}`;
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
    }
    link.innerHTML = `
      <span class="task-nav-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">${icons[page.icon]}</svg>
      </span>
      <span class="task-nav-label">${page.label}</span>
    `;
    navList.appendChild(link);
  });

  sidebar.append(navToggle, navList);

  const mainContent = document.createElement('main');
  mainContent.className = 'task-nav-main';
  mainContent.append(...bodyNodes);

  layout.append(sidebar, mainContent);

  document.body.classList.add('task-nav-body', 'task-page');
  document.body.prepend(header, layout);
})();