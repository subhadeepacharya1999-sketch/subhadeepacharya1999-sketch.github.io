(() => {
  'use strict';

  const menuToggle = document.getElementById('menuToggle');
  const primaryNav = document.getElementById('primaryNav');
  const year = document.getElementById('currentYear');

  // Keep the footer year current without changing any historical dates in the content.
  if (year) year.textContent = String(new Date().getFullYear());

  // Accessible small-screen navigation.
  const setMenuOpen = (open) => {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (!primaryNav.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
    });
  }

  // Publication filters are cumulative: search + contribution + type + year.
  const filterForm = document.getElementById('publicationFilters');
  const searchInput = document.getElementById('publicationSearch');
  const roleFilter = document.getElementById('roleFilter');
  const typeFilter = document.getElementById('typeFilter');
  const yearFilter = document.getElementById('yearFilter');
  const clearFiltersButton = document.getElementById('clearFilters');
  const publicationList = document.getElementById('publicationList');
  const resultCount = document.getElementById('publicationResultCount');
  const noResults = document.getElementById('noResults');

  if (filterForm && publicationList) {
    const items = Array.from(publicationList.querySelectorAll('.publication-item'));
    const total = items.length;

    const normalise = (value) => value.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[‐‑‒–—−-]/g, ' ').replace(/\s+/g, ' ').trim();

    const updatePublications = () => {
      const query = normalise(searchInput ? searchInput.value.trim() : '');
      const role = roleFilter ? roleFilter.value : 'all';
      const type = typeFilter ? typeFilter.value : 'all';
      const yearValue = yearFilter ? yearFilter.value : 'all';
      let visible = 0;

      items.forEach((item) => {
        const text = normalise(`${item.textContent} ${item.dataset.number || ''} ${Array.from(item.querySelectorAll('a')).map((link) => link.href).join(' ')}`);
        const matchesSearch = !query || query.split(' ').every((word) => text.includes(word));
        const matchesRole = role === 'all' || item.dataset.role === role;
        const matchesType = type === 'all' || item.dataset.type === type;
        const matchesYear = yearValue === 'all' || item.dataset.year === yearValue;
        const matches = matchesSearch && matchesRole && matchesType && matchesYear;

        item.hidden = !matches;
        if (matches) visible += 1;
      });

      if (resultCount) {
        resultCount.textContent = visible === total
          ? `Showing all ${total} publications`
          : `Showing ${visible} of ${total} publications`;
      }
      if (noResults) noResults.hidden = visible !== 0;
    };

    filterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      updatePublications();
    });

    [searchInput, roleFilter, typeFilter, yearFilter].forEach((control) => {
      if (!control) return;
      control.addEventListener(control === searchInput ? 'input' : 'change', updatePublications);
    });

    if (clearFiltersButton) {
      clearFiltersButton.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        if (roleFilter) roleFilter.value = 'all';
        if (typeFilter) typeFilter.value = 'all';
        if (yearFilter) yearFilter.value = 'all';
        updatePublications();
        if (searchInput) searchInput.focus();
      });
    }

    // Research/highlight links clear active filters before jumping to a numbered paper.
    document.querySelectorAll('[data-publication-link]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (searchInput) searchInput.value = '';
        if (roleFilter) roleFilter.value = 'all';
        if (typeFilter) typeFilter.value = 'all';
        if (yearFilter) yearFilter.value = 'all';
        updatePublications();
        const target = document.getElementById(link.hash.slice(1));
        if (target) target.focus({ preventScroll: true });
      });
    });

    updatePublications();
  }

  // Native dialog lightbox. Original image files are displayed without cropping or editing.
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightboxButton = lightbox ? lightbox.querySelector('.lightbox-close') : null;

  let lastGalleryLink = null;
  const closeLightbox = () => {
    if (lightbox && lightbox.open) lightbox.close();
  };

  if (lightbox && typeof lightbox.showModal === 'function' && lightboxImage && lightboxCaption) {
    document.querySelectorAll('.gallery-open').forEach((button) => {
      button.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const image = button.querySelector('img');
        if (!image) return;
        event.preventDefault();
        lastGalleryLink = button;
        lightboxImage.src = button.dataset.full || image.currentSrc || image.src;
        lightboxImage.alt = image.alt;
        const caption = button.parentElement.querySelector('figcaption h4');
        lightboxCaption.textContent = caption ? caption.textContent : image.alt;
        lightbox.showModal();
        if (closeLightboxButton) closeLightboxButton.focus();
      });
    });

    if (closeLightboxButton) closeLightboxButton.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('close', () => {
      lightboxImage.removeAttribute('src');
      lightboxImage.alt = '';
      lightboxCaption.textContent = '';
      if (lastGalleryLink) lastGalleryLink.focus();
    });
  }
})();
