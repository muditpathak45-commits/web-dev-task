(function () {
  const headerUrl = new URL('header.html', document.currentScript.src);

  (async function () {
    if (window.__taskHeaderLoaded) {
      return;
    }

    let headerComponent = document.querySelector('.task-header-component');
    if (!headerComponent) {
      const response = await fetch(headerUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Unable to load shared header: ${response.status}`);
      }

      const headerTemplate = document.createElement('template');
      headerTemplate.innerHTML = await response.text();
      headerComponent = headerTemplate.content.querySelector('.task-header-component');
      if (!headerComponent || !headerComponent.querySelector('.task-nav-header')) {
        throw new Error('header.html must contain a .task-header-component with a .task-nav-header');
      }

      document.body.prepend(headerComponent);
    }

    document.dispatchEvent(new Event('task-header-ready'));

    const day5Link = headerComponent.querySelector('[data-day5-link]');
    if (!day5Link) {
      throw new Error('header.html is missing the Day 5 logo link');
    }
    day5Link.href = new URL('day5/Dashboard.html', headerUrl).href;

    const email = sessionStorage.getItem('task-current-user-email') || '';
    const profileKey = `task-user-name:${encodeURIComponent(email.toLowerCase())}`;
    const savedName = email ? localStorage.getItem(profileKey) : '';
    const emailName = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    const displayName = savedName || emailName
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ') || 'Guest';
    const initials = displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();

    const nameElement = headerComponent.querySelector('[data-user-name]');
    const emailElement = headerComponent.querySelector('[data-user-email]');
    const initialsElement = headerComponent.querySelector('[data-user-initials]');
    if (!nameElement || !emailElement || !initialsElement) {
      throw new Error('header.html is missing user profile placeholders');
    }

    nameElement.textContent = displayName;
    emailElement.textContent = email ? 'JEEBLY LLC (HQ)' : 'Not signed in';
    initialsElement.textContent = initials || 'GU';

    window.__taskHeaderLoaded = true;
  })();
})();