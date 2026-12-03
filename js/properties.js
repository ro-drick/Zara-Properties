// ==========================================================================
// Zara Properties — Property Discovery, Multi-Criteria Filtering & Sorting
// ==========================================================================

import { PROPERTIES, formatAED } from './data.js';
import { getSavedPropertyIds, isPropertySaved, syncAllSaveButtons } from './navigation.js';

export function initPropertiesDirectory() {
  const resultsMount = document.getElementById('properties-results-mount');
  if (!resultsMount) return;

  const filterForm = document.getElementById('properties-filter-form');
  const countEl = document.getElementById('results-count-text');
  const criteriaEl = document.getElementById('active-criteria-text');
  const sortSelect = document.getElementById('sort-select');
  const resetBtn = document.getElementById('filters-reset-btn');
  const tabAll = document.getElementById('tab-all-properties');
  const tabSaved = document.getElementById('tab-saved-properties');
  const savedTabCount = document.getElementById('saved-tab-count');

  const inputs = {
    transaction: document.getElementById('filter-transaction'),
    location: document.getElementById('filter-location'),
    type: document.getElementById('filter-type'),
    minPrice: document.getElementById('filter-min-price'),
    maxPrice: document.getElementById('filter-max-price'),
    bedrooms: document.getElementById('filter-bedrooms'),
    bathrooms: document.getElementById('filter-bathrooms'),
    minSize: document.getElementById('filter-min-size'),
    furnishing: document.getElementById('filter-furnishing'),
  };

  let viewMode = 'all'; // 'all' | 'saved'

  // Hydrate initial controls from URL query parameters
  const params = new URLSearchParams(window.location.search);
  if (params.get('saved') === '1') {
    viewMode = 'saved';
  }
  if (params.get('transaction') && inputs.transaction) inputs.transaction.value = params.get('transaction');
  if (params.get('location') && inputs.location) inputs.location.value = params.get('location');
  if (params.get('type') && inputs.type) inputs.type.value = params.get('type');
  if (params.get('minPrice') && inputs.minPrice) inputs.minPrice.value = params.get('minPrice');
  if (params.get('maxPrice') && inputs.maxPrice) inputs.maxPrice.value = params.get('maxPrice');
  if (params.get('bedrooms') && inputs.bedrooms) inputs.bedrooms.value = params.get('bedrooms');
  if (params.get('bathrooms') && inputs.bathrooms) inputs.bathrooms.value = params.get('bathrooms');
  if (params.get('minSize') && inputs.minSize) inputs.minSize.value = params.get('minSize');
  if (params.get('furnishing') && inputs.furnishing) inputs.furnishing.value = params.get('furnishing');
  if (params.get('sort') && sortSelect) sortSelect.value = params.get('sort');

  const syncTabs = () => {
    const savedIds = getSavedPropertyIds();
    if (savedTabCount) savedTabCount.textContent = String(savedIds.length);
    if (tabAll) tabAll.classList.toggle('is-active', viewMode === 'all');
    if (tabSaved) tabSaved.classList.toggle('is-active', viewMode === 'saved');
  };

  const getActiveFilters = () => ({
    transaction: inputs.transaction?.value || 'all',
    location: inputs.location?.value || 'all',
    type: inputs.type?.value || 'all',
    minPrice: inputs.minPrice?.value ? Number(inputs.minPrice.value) : null,
    maxPrice: inputs.maxPrice?.value ? Number(inputs.maxPrice.value) : null,
    bedrooms: inputs.bedrooms?.value ? Number(inputs.bedrooms.value) : null,
    bathrooms: inputs.bathrooms?.value ? Number(inputs.bathrooms.value) : null,
    minSize: inputs.minSize?.value ? Number(inputs.minSize.value) : null,
    furnishing: inputs.furnishing?.value || 'all',
    sort: sortSelect?.value || 'newest',
  });

  const syncUrlParams = () => {
    const f = getActiveFilters();
    const nextParams = new URLSearchParams();
    if (viewMode === 'saved') nextParams.set('saved', '1');
    if (f.transaction !== 'all') nextParams.set('transaction', f.transaction);
    if (f.location !== 'all') nextParams.set('location', f.location);
    if (f.type !== 'all') nextParams.set('type', f.type);
    if (f.minPrice) nextParams.set('minPrice', String(f.minPrice));
    if (f.maxPrice) nextParams.set('maxPrice', String(f.maxPrice));
    if (f.bedrooms) nextParams.set('bedrooms', String(f.bedrooms));
    if (f.bathrooms) nextParams.set('bathrooms', String(f.bathrooms));
    if (f.minSize) nextParams.set('minSize', String(f.minSize));
    if (f.furnishing !== 'all') nextParams.set('furnishing', f.furnishing);
    if (f.sort !== 'newest') nextParams.set('sort', f.sort);

    const qs = nextParams.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState({}, '', nextUrl);
  };

  const renderListingRow = (property) => {
    const saved = isPropertySaved(property.id);
    const statusLabel = property.transactionType === 'rent' ? 'For Rent' : 'For Sale';
    const priceText = formatAED(property.price, property.transactionType);
    const leadImg = property.images[0];

    return `
      <article class="listing-row" data-property-id="${property.id}">
        <div class="listing-row__media media-frame">
          <a href="property.html?id=${encodeURIComponent(property.id)}" style="display:block;width:100%;height:100%;">
            <img src="${leadImg.src}" alt="${leadImg.alt}" loading="lazy" onerror="window.zaraHandleImgError(this)">
          </a>
          <button type="button" class="property-card__save${saved ? ' is-saved' : ''}" data-save-id="${property.id}" aria-pressed="${saved ? 'true' : 'false'}" aria-label="${saved ? 'Remove from saved properties' : 'Save property'}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
        </div>
        <div class="listing-row__body">
          <div>
            <div class="listing-row__header">
              <div>
                <div class="meta-line">
                  <span class="meta-line__status">${statusLabel}</span>
                  <span class="meta-line__sep" aria-hidden="true">·</span>
                  <span>${property.propertyType}</span>
                  <span class="meta-line__sep" aria-hidden="true">·</span>
                  <span>${property.location}</span>
                  <span class="meta-line__sep" aria-hidden="true">·</span>
                  <span>${property.furnishing}</span>
                </div>
                <h2 style="margin-top:0.5rem;font-size:1.35rem;">
                  <a href="property.html?id=${encodeURIComponent(property.id)}">${property.title}</a>
                </h2>
              </div>
              <div class="listing-row__price">${priceText}</div>
            </div>
            <p class="listing-row__excerpt" style="margin-top:0.75rem;">${property.summary}</p>
          </div>

          <div>
            <div class="property-card__specs" style="margin-top:0;margin-bottom:1rem;">
              <span>${property.bedrooms} Bedroom${property.bedrooms === 1 ? '' : 's'}</span>
              <span>${property.bathrooms} Bathroom${property.bathrooms === 1 ? '' : 's'}</span>
              <span>${new Intl.NumberFormat('en-AE').format(property.areaSqFt)} sq ft</span>
              <span>${property.parking}</span>
            </div>
            <div class="listing-row__footer">
              <span class="property-card__ref">Ref: ${property.reference} · Illustrative demo listing</span>
              <div style="display:flex;gap:0.75rem;align-items:center;">
                <button type="button" class="btn btn--outline btn--sm" data-save-id="${property.id}" aria-pressed="${saved ? 'true' : 'false'}">
                  <span data-save-label>${saved ? 'Saved' : 'Save'}</span>
                </button>
                <a href="property.html?id=${encodeURIComponent(property.id)}" class="btn btn--primary btn--sm">View Details</a>
              </div>
            </div>
          </div>
        </div>
      </article>
    `;
  };

  const renderResults = () => {
    syncTabs();
    const f = getActiveFilters();
    const savedIds = getSavedPropertyIds();

    let filtered = PROPERTIES.filter((p) => {
      if (viewMode === 'saved' && !savedIds.includes(p.id)) return false;
      if (f.transaction !== 'all' && p.transactionType !== f.transaction) return false;
      if (f.location !== 'all' && p.location !== f.location && p.locationId !== f.location) return false;
      if (f.type !== 'all' && p.propertyType !== f.type) return false;
      if (f.minPrice !== null && p.price < f.minPrice) return false;
      if (f.maxPrice !== null && p.price > f.maxPrice) return false;
      if (f.bedrooms !== null && p.bedrooms < f.bedrooms) return false;
      if (f.bathrooms !== null && p.bathrooms < f.bathrooms) return false;
      if (f.minSize !== null && p.areaSqFt < f.minSize) return false;
      if (f.furnishing !== 'all' && p.furnishing !== f.furnishing) return false;
      return true;
    });

    // Sort
    filtered = [...filtered].sort((a, b) => {
      if (f.sort === 'price-asc') return a.price - b.price;
      if (f.sort === 'price-desc') return b.price - a.price;
      if (f.sort === 'size-desc') return b.areaSqFt - a.areaSqFt;
      return b.createdAt.localeCompare(a.createdAt);
    });

    // Active criteria summary
    const summaryParts = [];
    if (viewMode === 'saved') summaryParts.push('Saved properties only');
    if (f.transaction !== 'all') summaryParts.push(f.transaction === 'buy' ? 'For Sale' : 'For Rent');
    if (f.location !== 'all') summaryParts.push(f.location);
    if (f.type !== 'all') summaryParts.push(f.type);
    if (f.bedrooms) summaryParts.push(`${f.bedrooms}+ Beds`);
    if (f.bathrooms) summaryParts.push(`${f.bathrooms}+ Baths`);
    if (f.minPrice) summaryParts.push(`Min AED ${new Intl.NumberFormat('en-AE').format(f.minPrice)}`);
    if (f.maxPrice) summaryParts.push(`Max AED ${new Intl.NumberFormat('en-AE').format(f.maxPrice)}`);
    if (f.minSize) summaryParts.push(`${f.minSize}+ sq ft`);
    if (f.furnishing !== 'all') summaryParts.push(f.furnishing);

    if (countEl) {
      countEl.innerHTML = `Showing <strong>${filtered.length}</strong> ${filtered.length === 1 ? 'property' : 'properties'}`;
    }
    if (criteriaEl) {
      criteriaEl.textContent = summaryParts.length > 0 ? `Criteria: ${summaryParts.join(' · ')}` : 'Showing all illustrative Dubai listings';
    }

    if (filtered.length === 0) {
      resultsMount.innerHTML = `
        <div class="empty-state">
          <h2 class="empty-state__title">${viewMode === 'saved' ? 'No saved properties yet' : 'No matching properties found'}</h2>
          <p class="empty-state__copy">${
            viewMode === 'saved'
              ? 'Use the Save bookmark on any residence to keep a shortlist in your browser.'
              : 'Try broadening your budget, bedroom count, or location criteria to view more residences.'
          }</p>
          <button type="button" class="btn btn--primary" id="empty-reset-btn">${
            viewMode === 'saved' ? 'Browse All Properties' : 'Reset All Filters'
          }</button>
        </div>
      `;
      document.getElementById('empty-reset-btn')?.addEventListener('click', () => {
        if (viewMode === 'saved') viewMode = 'all';
        filterForm?.reset();
        syncUrlParams();
        renderResults();
      });
      return;
    }

    resultsMount.innerHTML = `<div class="listings-layout">${filtered.map(renderListingRow).join('')}</div>`;
    syncAllSaveButtons();
  };

  const resetAll = () => {
    filterForm?.reset();
    if (sortSelect) sortSelect.value = 'newest';
    viewMode = 'all';
    syncUrlParams();
    renderResults();
  };

  Object.values(inputs).forEach((el) => {
    el?.addEventListener('change', () => {
      syncUrlParams();
      renderResults();
    });
  });

  sortSelect?.addEventListener('change', () => {
    syncUrlParams();
    renderResults();
  });

  filterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    syncUrlParams();
    renderResults();
  });

  resetBtn?.addEventListener('click', resetAll);

  tabAll?.addEventListener('click', () => {
    viewMode = 'all';
    syncUrlParams();
    renderResults();
  });

  tabSaved?.addEventListener('click', () => {
    viewMode = 'saved';
    syncUrlParams();
    renderResults();
  });

  window.addEventListener('zara:saved-changed', () => {
    syncTabs();
    if (viewMode === 'saved') {
      renderResults();
    }
  });

  renderResults();
}
