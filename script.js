(() => {
  const menuToggle = document.getElementById('menuToggle');
  const primaryNav = document.getElementById('primaryNav');
  const year = document.getElementById('currentYear');
  const search = document.getElementById('publicationSearch');
  const publicationList = document.getElementById('publicationList');
  const noResults = document.getElementById('noResults');

  if (year) year.textContent = new Date().getFullYear();

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
      });
    });
  }

  if (search && publicationList) {
    const items = Array.from(publicationList.querySelectorAll('.publication-item'));
    search.addEventListener('input', () => {
      const query = search.value.trim().toLowerCase();
      let visible = 0;
      items.forEach((item) => {
        const haystack = `${item.dataset.search || ''} ${item.textContent}`.toLowerCase();
        const match = haystack.includes(query);
        item.hidden = !match;
        if (match) visible += 1;
      });
      noResults.hidden = visible !== 0;
    });
  }
})();
