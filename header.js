(function () {
  const headerUrl = new URL('header.html', document.currentScript.src);

  (async function () {
    if (window.__taskHeaderLoaded) {
      return;
    }

    let headerComponent = document.querySelector('.task-header-component');
    if (!headerComponent) {
      const response = await fetch(headerUrl);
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
    const modalNameElement = headerComponent.querySelector('[data-modal-user-name]');
    const modalEmailElement = headerComponent.querySelector('[data-modal-user-email]');
    const profileTrigger = headerComponent.querySelector('[data-profile-trigger]');
    const accountModal = headerComponent.querySelector('[data-account-modal]');
    const closeButtons = headerComponent.querySelectorAll('[data-modal-close]');
    const logoutButton = headerComponent.querySelector('[data-logout]');
    if (
      !nameElement ||
      !emailElement ||
      !initialsElement ||
      !modalNameElement ||
      !modalEmailElement ||
      !profileTrigger ||
      !accountModal ||
      !logoutButton
    ) {
      throw new Error('header.html is missing user profile placeholders');
    }

    nameElement.textContent = displayName;
    emailElement.textContent = email ? 'JEEBLY LLC (HQ)' : 'Not signed in';
    initialsElement.textContent = initials || 'GU';
    modalNameElement.textContent = displayName;
    modalEmailElement.textContent = email || 'Not signed in';

    const closeModal = () => {
      accountModal.hidden = true;
      profileTrigger.focus();
    };

    profileTrigger.addEventListener('click', () => {
      accountModal.hidden = false;
      accountModal.querySelector('[data-modal-close]').focus();
    });

    closeButtons.forEach((button) => {
      button.addEventListener('click', closeModal);
    });

    accountModal.addEventListener('click', (event) => {
      if (event.target === accountModal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !accountModal.hidden) {
        closeModal();
      }
    });

    logoutButton.addEventListener('click', () => {
      sessionStorage.removeItem('task-current-user-email');
      window.location.assign(new URL('day2/Loginvalidation.html', headerUrl));
    });

    window.__taskHeaderLoaded = true;
  })();
})();