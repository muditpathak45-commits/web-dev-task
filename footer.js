(function () {
  const footerUrl = new URL('Footer.html', document.currentScript.src);

  (async function () {
    if (document.querySelector('.task-footer')) {
      return;
    }

    const response = await fetch(footerUrl);
    if (!response.ok) {
      throw new Error(`Unable to load shared footer: ${response.status}`);
    }

    const footerTemplate = document.createElement('template');
    footerTemplate.innerHTML = await response.text();
    const footer = footerTemplate.content.querySelector('.task-footer');
    if (!footer) {
      throw new Error('Footer.html must contain a .task-footer element');
    }

    const year = footer.querySelector('[data-footer-year]');
    if (year) {
      year.textContent = String(new Date().getFullYear());
    }

    document.body.append(footer);
  })();
})();
