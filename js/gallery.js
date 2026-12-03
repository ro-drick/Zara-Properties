// ==========================================================================
// Zara Properties — Property Image Gallery & Lightbox Controller
// ==========================================================================

/**
 * Initialise interactive gallery and full-screen lightbox on property.html.
 * @param {Array<{src: string, alt: string, caption?: string}>} images
 * @param {string} propertyTitle
 */
export function initPropertyGallery(images, propertyTitle) {
  const galleryMount = document.getElementById('property-gallery-mount');
  if (!galleryMount || !Array.isArray(images) || images.length === 0) return;

  let activeIndex = 0;

  const thumbsHtml = images
    .map(
      (img, index) => `
      <button type="button" class="gallery-thumb${index === 0 ? ' is-active' : ''}" data-thumb-index="${index}" aria-label="View photograph ${index + 1} of ${images.length}">
        <img src="${img.src}" alt="${img.alt}" loading="lazy" onerror="window.zaraHandleImgError(this)">
      </button>
    `
    )
    .join('');

  galleryMount.innerHTML = `
    <div class="gallery-stage">
      <div class="gallery-main">
        <img id="gallery-main-img" src="${images[0].src}" alt="${images[0].alt}" onerror="window.zaraHandleImgError(this)">
        ${
          images.length > 1
            ? `
          <div class="gallery-controls">
            <button type="button" class="gallery-nav-btn" id="gallery-prev" aria-label="Previous photograph">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <button type="button" class="gallery-nav-btn" id="gallery-next" aria-label="Next photograph">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        `
            : ''
        }
      </div>
      <div class="gallery-bar">
        <span id="gallery-caption">${images[0].caption || propertyTitle}</span>
        <div style="display:flex;align-items:center;gap:1rem;">
          <span class="tabular-nums" id="gallery-counter">1 / ${images.length}</span>
          <button type="button" class="btn btn--outline-light btn--sm" id="gallery-expand-btn" aria-label="Open full-screen image viewer">Enlarge</button>
        </div>
      </div>
    </div>
    ${images.length > 1 ? `<div class="gallery-thumbs">${thumbsHtml}</div>` : ''}

    <div class="lightbox" id="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Full-screen property photograph viewer" hidden>
      <div class="lightbox__top">
        <span id="lightbox-caption">${images[0].caption || propertyTitle}</span>
        <div style="display:flex;align-items:center;gap:1rem;">
          <span class="tabular-nums" id="lightbox-counter">1 / ${images.length}</span>
          <button type="button" class="btn btn--outline-light btn--sm" id="lightbox-close" aria-label="Close full-screen viewer">Close</button>
        </div>
      </div>
      <div class="lightbox__stage">
        <img id="lightbox-img" class="lightbox__img" src="${images[0].src}" alt="${images[0].alt}">
      </div>
      <div style="display:flex;justify-content:center;gap:1rem;">
        <button type="button" class="btn btn--outline-light btn--sm" id="lightbox-prev" aria-label="Previous image">Previous</button>
        <button type="button" class="btn btn--outline-light btn--sm" id="lightbox-next" aria-label="Next image">Next</button>
      </div>
    </div>
  `;

  const mainImg = document.getElementById('gallery-main-img');
  const captionEl = document.getElementById('gallery-caption');
  const counterEl = document.getElementById('gallery-counter');
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const expandBtn = document.getElementById('gallery-expand-btn');
  const closeBtn = document.getElementById('lightbox-close');

  const updateSlide = (nextIdx) => {
    activeIndex = (nextIdx + images.length) % images.length;
    const item = images[activeIndex];
    if (mainImg) {
      mainImg.src = item.src;
      mainImg.alt = item.alt;
    }
    if (captionEl) captionEl.textContent = item.caption || propertyTitle;
    if (counterEl) counterEl.textContent = `${activeIndex + 1} / ${images.length}`;
    if (lightboxImg) {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
    }
    if (lightboxCaption) lightboxCaption.textContent = item.caption || propertyTitle;
    if (lightboxCounter) lightboxCounter.textContent = `${activeIndex + 1} / ${images.length}`;

    galleryMount.querySelectorAll('.gallery-thumb').forEach((thumb, idx) => {
      thumb.classList.toggle('is-active', idx === activeIndex);
    });
  };

  const openLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = false;
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.hidden = true;
    document.body.style.overflow = '';
    expandBtn?.focus();
  };

  document.getElementById('gallery-prev')?.addEventListener('click', () => updateSlide(activeIndex - 1));
  document.getElementById('gallery-next')?.addEventListener('click', () => updateSlide(activeIndex + 1));
  document.getElementById('lightbox-prev')?.addEventListener('click', () => updateSlide(activeIndex - 1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => updateSlide(activeIndex + 1));

  galleryMount.querySelectorAll('[data-thumb-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-thumb-index'));
      if (!Number.isNaN(idx)) updateSlide(idx);
    });
  });

  mainImg?.addEventListener('click', openLightbox);
  expandBtn?.addEventListener('click', openLightbox);
  closeBtn?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox__stage')) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') updateSlide(activeIndex - 1);
      if (e.key === 'ArrowRight') updateSlide(activeIndex + 1);
    }
  });
}
