// ==========================================================================
// Zara Properties — Shared Navigation, Footer, Favourites & UI Utilities
// ==========================================================================

import { SITE_CONFIG } from './data.js';

const SAVED_STORAGE_KEY = 'zara_properties_saved_ids';

/**
 * Retrieve saved property IDs from localStorage safely.
 * @returns {string[]}
 */
export function getSavedPropertyIds() {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Check if a property ID is currently saved.
 * @param {string} id
 * @returns {boolean}
 */
export function isPropertySaved(id) {
  return getSavedPropertyIds().includes(id);
}

/**
 * Toggle a property ID in localStorage and broadcast state update.
 * @param {string} id
 * @returns {boolean} new saved state
 */
export function toggleSavedProperty(id) {
  const current = getSavedPropertyIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [...current, id];
  try {
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  updateSavedBadges();
  syncAllSaveButtons();
  window.dispatchEvent(new CustomEvent('zara:saved-changed', { detail: { ids: next } }));
  return !exists;
}

export function updateSavedBadges() {
  const count = getSavedPropertyIds().length;
  document.querySelectorAll('[data-saved-count]').forEach((el) => {
    el.textContent = String(count);
  });
}

export function syncAllSaveButtons() {
  const saved = getSavedPropertyIds();
  document.querySelectorAll('[data-save-id]').forEach((btn) => {
    const id = btn.getAttribute('data-save-id');
    const active = id ? saved.includes(id) : false;
    btn.classList.toggle('is-saved', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.setAttribute('aria-label', active ? 'Remove from saved properties' : 'Save property');
    const labelSpan = btn.querySelector('[data-save-label]');
    if (labelSpan) {
      labelSpan.textContent = active ? 'Saved' : 'Save';
    }
  });
}

/**
 * Delegate click handler for save/favourite buttons across all pages.
 */
function initSaveDelegation() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-save-id]') : null;
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    const propId = target.getAttribute('data-save-id');
    if (propId) {
      toggleSavedProperty(propId);
    }
  });
}

/**
 * Render consistent site header and mobile drawer.
 */
export function renderHeader(activePage = '') {
  const headerMount = document.getElementById('site-header-mount');
  if (!headerMount) return;

  const isHome = activePage === 'home';
  const navItems = [
    { key: 'properties', label: 'Properties', href: 'properties.html' },
    { key: 'buy', label: 'Buy', href: 'buy.html' },
    { key: 'rent', label: 'Rent', href: 'rent.html' },
    { key: 'sell', label: 'Sell', href: 'sell.html' },
    { key: 'landlords', label: 'Landlords', href: 'landlords.html' },
    { key: 'locations', label: 'Areas', href: 'locations.html' },
    { key: 'insights', label: 'Insights', href: 'insights.html' },
    { key: 'about', label: 'About', href: 'about.html' },
    { key: 'contact', label: 'Contact', href: 'contact.html' },
  ];

  const desktopLinks = navItems
    .map(
      (item) =>
        `<a href="${item.href}" class="site-nav__link${activePage === item.key ? ' is-active' : ''}">${item.label}</a>`
    )
    .join('');

  const mobileLinks = navItems
    .map(
      (item) =>
        `<a href="${item.href}" class="mobile-drawer__link${activePage === item.key ? ' is-active' : ''}"><span>${item.label}</span><span aria-hidden="true">&#8594;</span></a>`
    )
    .join('');

  headerMount.innerHTML = `
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <header class="site-header${isHome ? ' site-header--overlay' : ''}" id="site-header">
      <div class="container site-header__inner">
        <a href="index.html" class="brand-wordmark" aria-label="Zara Properties Home">
          <svg class="brand-wordmark__icon" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="16" height="22" stroke="currentColor" stroke-width="1.75"/>
            <rect x="13" y="5" width="16" height="22" stroke="currentColor" stroke-width="1.75"/>
            <line x1="13" y1="16" x2="19" y2="16" stroke="#315749" stroke-width="2"/>
          </svg>
          <span>Zara Properties</span>
        </a>

        <nav class="site-nav" aria-label="Primary Navigation">
          ${desktopLinks}
        </nav>

        <div class="header-actions">
          <a href="properties.html?saved=1" class="header-saved-link" aria-label="View saved properties">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
            <span class="header-saved-label">Saved</span>
            <span class="header-saved-count" data-saved-count>0</span>
          </a>
          <a href="contact.html" class="btn btn--primary btn--sm">Enquire</a>
          <button type="button" class="mobile-menu-toggle" id="mobile-menu-open" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <line x1="3" y1="7" x2="21" y2="7"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="17" x2="21" y2="17"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <div class="mobile-drawer" id="mobile-drawer" role="dialog" aria-modal="true" aria-label="Site navigation" hidden>
      <div class="mobile-drawer__panel">
        <div>
          <div class="mobile-drawer__header">
            <span class="brand-wordmark">Zara Properties</span>
            <button type="button" class="mobile-menu-toggle" style="display:inline-flex" id="mobile-menu-close" aria-label="Close navigation menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <nav class="mobile-drawer__nav" aria-label="Mobile Navigation">
            ${mobileLinks}
            <a href="properties.html?saved=1" class="mobile-drawer__link"><span>Saved Properties</span><span data-saved-count>0</span></a>
          </nav>
        </div>
        <div class="mobile-drawer__footer">
          <a href="contact.html" class="btn btn--primary">Book Consultation</a>
          <a href="${SITE_CONFIG.contact.whatsappHref}" target="_blank" rel="noopener noreferrer" class="btn btn--outline">WhatsApp Consultancy</a>
        </div>
      </div>
    </div>
  `;

  initMobileDrawer();
  initHeaderScroll();
  updateSavedBadges();
}

function initMobileDrawer() {
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const drawer = document.getElementById('mobile-drawer');
  if (!openBtn || !closeBtn || !drawer) return;

  const openDrawer = () => {
    drawer.hidden = false;
    drawer.classList.add('is-open');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    drawer.hidden = true;
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    openBtn.focus();
  };

  openBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) closeDrawer();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });
}

function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('site-header--scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/**
 * Render consistent site footer and back-to-top control.
 */
export function renderFooter() {
  const footerMount = document.getElementById('site-footer-mount');
  if (!footerMount) return;

  footerMount.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="footer-brand__wordmark">
              <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect x="3" y="5" width="16" height="22" stroke="currentColor" stroke-width="1.75"/>
                <rect x="13" y="5" width="16" height="22" stroke="currentColor" stroke-width="1.75"/>
                <line x1="13" y1="16" x2="19" y2="16" stroke="#A7C2B7" stroke-width="2"/>
              </svg>
              <span>Zara Properties</span>
            </a>
            <p class="footer-brand__tagline">Property decisions, made with perspective. Considered residential advisory across Dubai, United Arab Emirates.</p>
            <p class="footer-brand__demo">Illustrative demonstration website. Property listings, advisor profiles, and contact details are placeholder examples.</p>
          </div>

          <div>
            <h2 class="footer-col__title">Company</h2>
            <ul class="footer-links">
              <li><a href="about.html">About Zara Properties</a></li>
              <li><a href="landlords.html">Our Services</a></li>
              <li><a href="contact.html">Contact</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer-col__title">Properties</h2>
            <ul class="footer-links">
              <li><a href="buy.html">Buy</a></li>
              <li><a href="rent.html">Rent</a></li>
              <li><a href="sell.html">Sell</a></li>
              <li><a href="properties.html">Featured Properties</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer-col__title">Explore Dubai</h2>
            <ul class="footer-links">
              <li><a href="area-guide.html?id=dubai-marina">Dubai Marina</a></li>
              <li><a href="area-guide.html?id=downtown-dubai">Downtown Dubai</a></li>
              <li><a href="area-guide.html?id=palm-jumeirah">Palm Jumeirah</a></li>
              <li><a href="area-guide.html?id=business-bay">Business Bay</a></li>
              <li><a href="area-guide.html?id=jvc">JVC</a></li>
              <li><a href="area-guide.html?id=arabian-ranches">Arabian Ranches</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer-col__title">Resources &amp; Contact</h2>
            <ul class="footer-links">
              <li><a href="insights.html">Insights</a></li>
              <li><a href="faq.html">FAQs</a></li>
              <li><a href="privacy.html">Privacy Policy</a></li>
              <li><a href="${SITE_CONFIG.contact.phoneHref}">${SITE_CONFIG.contact.phoneDisplay}</a></li>
              <li><a href="${SITE_CONFIG.contact.emailHref}">${SITE_CONFIG.contact.email}</a></li>
              <li><a href="${SITE_CONFIG.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              <li><span>${SITE_CONFIG.contact.location}</span></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} Zara Properties. All rights reserved. Placeholder residential consultancy site.</p>
          <div class="footer-social">
            <a href="contact.html" aria-label="Instagram placeholder link">Instagram</a>
            <a href="contact.html" aria-label="LinkedIn placeholder link">LinkedIn</a>
            <a href="${SITE_CONFIG.contact.whatsappHref}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>
      </div>
    </footer>

    <button type="button" class="back-to-top" id="back-to-top" aria-label="Back to top">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <polyline points="18 15 12 9 6 15"/>
      </svg>
    </button>
  `;

  initBackToTop();
}

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  const toggleVisibility = () => {
    btn.classList.toggle('is-visible', window.scrollY > 480);
  };
  window.addEventListener('scroll', toggleVisibility, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**
 * Reusable property card HTML builder.
 */
export function buildPropertyCardHTML(property, variant = 'standard') {
  const saved = isPropertySaved(property.id);
  const priceText = `AED ${new Intl.NumberFormat('en-AE').format(property.price)}${property.transactionType === 'rent' ? ' / year' : ''}`;
  const statusText = property.transactionType === 'rent' ? 'For Rent' : 'For Sale';
  const leadImg = property.images[0];
  const isHorizontal = variant === 'horizontal';

  return `
    <article class="property-card${isHorizontal ? ' property-card--horizontal' : ''}" data-property-id="${property.id}">
      <div class="property-card__media">
        <a href="property.html?id=${encodeURIComponent(property.id)}" class="media-frame ${isHorizontal ? 'media-frame--4x3' : 'media-frame--4x3'}">
          <img src="${leadImg.src}" alt="${leadImg.alt}" class="property-card__img" loading="lazy" onerror="window.zaraHandleImgError(this)">
        </a>
        <button type="button" class="property-card__save${saved ? ' is-saved' : ''}" data-save-id="${property.id}" aria-pressed="${saved ? 'true' : 'false'}" aria-label="${saved ? 'Remove from saved properties' : 'Save property'}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
      </div>
      <div class="property-card__body">
        <div class="meta-line">
          <span class="meta-line__status">${statusText}</span>
          <span class="meta-line__sep" aria-hidden="true">·</span>
          <span>${property.propertyType}</span>
          <span class="meta-line__sep" aria-hidden="true">·</span>
          <span>${property.location}</span>
        </div>
        <h3 class="property-card__title">
          <a href="property.html?id=${encodeURIComponent(property.id)}">${property.title}</a>
        </h3>
        <div class="property-card__price">${priceText}</div>
        <div class="property-card__specs">
          <span>${property.bedrooms} Bed${property.bedrooms === 1 ? '' : 's'}</span>
          <span>${property.bathrooms} Bath${property.bathrooms === 1 ? '' : 's'}</span>
          <span>${new Intl.NumberFormat('en-AE').format(property.areaSqFt)} sq ft</span>
        </div>
        <div class="property-card__actions">
          <span class="property-card__ref">${property.reference}</span>
          <a href="property.html?id=${encodeURIComponent(property.id)}" class="text-link">View property</a>
        </div>
      </div>
    </article>
  `;
}

/**
 * Global resilient image error handler.
 */
window.zaraHandleImgError = function (imgEl) {
  if (!imgEl || imgEl.dataset.fallbackApplied) return;
  imgEl.dataset.fallbackApplied = 'true';
  const parent = imgEl.parentElement;
  if (parent) {
    parent.classList.add('media-frame--fallback');
    const altText = imgEl.getAttribute('alt') || 'Architectural residence photograph';
    imgEl.style.display = 'none';
    const caption = document.createElement('div');
    caption.className = 'media-fallback-caption';
    caption.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="16" height="22" stroke="currentColor" stroke-width="1.5"/>
        <rect x="13" y="5" width="16" height="22" stroke="currentColor" stroke-width="1.5"/>
      </svg>
      <span>${altText}</span>
    `;
    parent.appendChild(caption);
  }
};

/**
 * Initialise FAQ / general accessible accordions on any page.
 */
export function initAccordions(root = document) {
  root.querySelectorAll('.accordion__trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });
}

/**
 * Boot shared shell behaviours.
 */
export function initShell(activePage = '') {
  renderHeader(activePage);
  renderFooter();
  initSaveDelegation();
  syncAllSaveButtons();
  initAccordions();
}
