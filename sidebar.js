(async function () {
  if (window.__taskSidebarLoaded) {
    return;
  }

  const currentUrl = new URL(window.location.href);
  const rootBase = new URL('.', document.currentScript.src);
  const buildUrl = (relativePath) => new URL(relativePath, rootBase).href;
  const normalizePath = (path) => {
    const normalizedPath = path
      .replace(/\/index(?:\.html)?$/i, '')
      .replace(/\.html$/i, '')
      .replace(/\/+$/, '');
    return normalizedPath || '/';
  };

  const sidebarResponse = await fetch(buildUrl('sidebar.html'));
  if (!sidebarResponse.ok) {
    throw new Error(`Unable to load shared sidebar: ${sidebarResponse.status}`);
  }

  const sidebarTemplate = document.createElement('template');
  sidebarTemplate.innerHTML = await sidebarResponse.text();
  const sidebar = sidebarTemplate.content.querySelector('.dashboard-sidebar');
  const logoutModal = sidebarTemplate.content.querySelector('[data-logout-modal]');
  if (!sidebar || !logoutModal) {
    throw new Error('sidebar.html must contain the sidebar and logout confirmation modal');
  }

  const sidebarLinks = Array.from(sidebar.querySelectorAll('a[data-page]'));
  let currentLink = null;
  sidebarLinks.forEach((link) => {
    const targetUrl = new URL(buildUrl(link.dataset.page));
    const isCurrent = normalizePath(targetUrl.pathname) === normalizePath(currentUrl.pathname);
    link.href = targetUrl.href;
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
      currentLink = link;
    } else {
      link.removeAttribute('aria-current');
    }
  });

  if (!currentLink) {
    throw new Error(`No sidebar link matches the current page: ${currentUrl.pathname}`);
  }

  document.body.append(logoutModal);

  let layout = document.querySelector('.dashboard-layout');
  let mainContent;
  if (layout) {
    mainContent = layout.querySelector(':scope > main');
    if (!mainContent) {
      throw new Error('.dashboard-layout must contain a main element');
    }
    layout.prepend(sidebar);
  } else {
    const bodyNodes = Array.from(document.body.childNodes).filter((node) => {
      if (node.nodeType === 1) {
        return !['SCRIPT', 'HEADER', 'FOOTER'].includes(node.tagName) &&
          !node.classList.contains('task-header-component');
      }
      return node.nodeType === 3 && node.textContent.trim() !== '';
    });

    layout = document.createElement('div');
    layout.className = 'dashboard-layout';
    mainContent = document.createElement('main');
    mainContent.className = 'dashboard';
    mainContent.append(...bodyNodes);
    layout.append(sidebar, mainContent);

    const headerComponent = document.body.querySelector(':scope > .task-header-component');
    if (headerComponent) {
      headerComponent.after(layout);
    } else {
      document.body.prepend(layout);
    }
  }

  let toggle = document.querySelector('.task-header-component .dashboard-toggle');
  if (!toggle) {
    await new Promise((resolve) => {
      document.addEventListener('task-header-ready', resolve, { once: true });
    });
    toggle = document.querySelector('.task-header-component .dashboard-toggle');
  }

  if (!toggle) {
    throw new Error('header.html must contain a .dashboard-toggle button');
  }

  const logoutTrigger = sidebar.querySelector('[data-logout-trigger]');
  const logoutCancel = logoutModal.querySelector('[data-logout-cancel]');
  const logoutConfirm = logoutModal.querySelector('[data-logout-confirm]');
  if (!logoutTrigger || !logoutCancel || !logoutConfirm) {
    throw new Error('sidebar.html is missing logout confirmation controls');
  }

  const closeLogoutModal = () => {
    logoutModal.hidden = true;
    logoutTrigger.focus();
  };

  logoutTrigger.addEventListener('click', () => {
    logoutModal.hidden = false;
    logoutCancel.focus();
  });
  logoutCancel.addEventListener('click', closeLogoutModal);
  logoutModal.addEventListener('click', (event) => {
    if (event.target === logoutModal) {
      closeLogoutModal();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !logoutModal.hidden) {
      closeLogoutModal();
    }
  });
  logoutConfirm.addEventListener('click', () => {
    sessionStorage.removeItem('task-current-user-email');
    window.location.assign(buildUrl('day2/Loginvalidation.html'));
  });

  const mobileQuery = window.matchMedia('(max-width: 760px)');
  const setSidebarExpanded = (isExpanded) => {
    layout.classList.toggle('sidebar-collapsed', !isExpanded);
    sidebar.classList.toggle('is-collapsed', !isExpanded);
    toggle.setAttribute('aria-expanded', String(isExpanded));
  };

  toggle.addEventListener('click', () => {
    setSidebarExpanded(toggle.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('click', (event) => {
    if (
      mobileQuery.matches &&
      !sidebar.contains(event.target) &&
      !toggle.contains(event.target)
    ) {
      setSidebarExpanded(false);
    }
  });

  setSidebarExpanded(true);
  window.__taskSidebarLoaded = true;
  document.body.classList.add('sidebar-page');
})();
