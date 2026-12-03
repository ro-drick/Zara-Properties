// ==========================================================================
// Zara Properties — Page Initialisers & Dynamic Content Controllers
// ==========================================================================

import {
  AREAS,
  ARTICLES,
  FAQ_GROUPS,
  PROPERTIES,
  SITE_CONFIG,
  formatAED,
  getAgentById,
  getAreaById,
  getArticleById,
  getPropertyById,
} from './data.js';
import { initForms } from './forms.js';
import { initPropertyGallery } from './gallery.js';
import { buildPropertyCardHTML, initAccordions, initShell, syncAllSaveButtons } from './navigation.js';
import { initPropertiesDirectory } from './properties.js';

function injectJsonLd(schemaObj) {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schemaObj);
  document.head.appendChild(script);
}

/* --------------------------------------------------------------------------
   PAGE 1: HOMEPAGE
   -------------------------------------------------------------------------- */
function initHomePage() {
  // Hero Search Bar
  const heroForm = document.getElementById('hero-search-form');
  const tabBuy = document.getElementById('hero-tab-buy');
  const tabRent = document.getElementById('hero-tab-rent');
  const txInput = document.getElementById('hero-transaction');
  const budgetSelect = document.getElementById('hero-budget');

  const updateBudgetOptions = (mode) => {
    if (!budgetSelect) return;
    const options =
      mode === 'rent'
        ? [
            { value: '', label: 'Any annual budget' },
            { value: '120000', label: 'Up to AED 120,000 / yr' },
            { value: '200000', label: 'Up to AED 200,000 / yr' },
            { value: '300000', label: 'Up to AED 300,000 / yr' },
          ]
        : [
            { value: '', label: 'Any budget' },
            { value: '2000000', label: 'Up to AED 2,000,000' },
            { value: '3500000', label: 'Up to AED 3,500,000' },
            { value: '5000000', label: 'Up to AED 5,000,000' },
            { value: '15000000', label: 'Up to AED 15,000,000' },
          ];
    budgetSelect.innerHTML = options
      .map((opt) => `<option value="${opt.value}">${opt.label}</option>`)
      .join('');
  };

  if (tabBuy && tabRent && txInput) {
    tabBuy.addEventListener('click', () => {
      txInput.value = 'buy';
      tabBuy.classList.add('is-active');
      tabBuy.setAttribute('aria-selected', 'true');
      tabRent.classList.remove('is-active');
      tabRent.setAttribute('aria-selected', 'false');
      updateBudgetOptions('buy');
    });

    tabRent.addEventListener('click', () => {
      txInput.value = 'rent';
      tabRent.classList.add('is-active');
      tabRent.setAttribute('aria-selected', 'true');
      tabBuy.classList.remove('is-active');
      tabBuy.setAttribute('aria-selected', 'false');
      updateBudgetOptions('rent');
    });
  }

  heroForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const tx = txInput?.value || 'buy';
    const location = document.getElementById('hero-location')?.value;
    const type = document.getElementById('hero-type')?.value;
    const bedrooms = document.getElementById('hero-bedrooms')?.value;
    const maxPrice = budgetSelect?.value;

    if (tx) params.set('transaction', tx);
    if (location && location !== 'all') params.set('location', location);
    if (type && type !== 'all') params.set('type', type);
    if (bedrooms) params.set('bedrooms', bedrooms);
    if (maxPrice) params.set('maxPrice', maxPrice);

    window.location.href = `properties.html?${params.toString()}`;
  });

  // Selected Properties Asymmetric Editorial Composition
  const selectedMount = document.getElementById('home-selected-properties');
  if (selectedMount) {
    const featured = PROPERTIES.filter((p) => p.featured).slice(0, 6);
    const [lead, second, third, ...rest] = featured;
    selectedMount.innerHTML = `
      <div class="selected-grid__lead">
        ${lead ? buildPropertyCardHTML(lead, 'standard') : ''}
      </div>
      <div class="selected-grid__secondary">
        ${second ? buildPropertyCardHTML(second, 'horizontal') : ''}
        ${third ? buildPropertyCardHTML(third, 'horizontal') : ''}
      </div>
      ${rest.map((item) => `<div class="selected-grid__row">${buildPropertyCardHTML(item, 'standard')}</div>`).join('')}
    `;
  }

  // Explore Dubai Locations
  const areasMount = document.getElementById('home-areas-grid');
  if (areasMount) {
    areasMount.innerHTML = AREAS.map(
      (area) => `
      <article class="area-tile">
        <a href="area-guide.html?id=${encodeURIComponent(area.id)}" class="media-frame media-frame--4x3">
          <img src="${area.image}" alt="${area.imageAlt}" class="area-tile__img" loading="lazy" onerror="window.zaraHandleImgError(this)">
        </a>
        <div class="area-tile__body">
          <h3 class="area-tile__title"><a href="area-guide.html?id=${encodeURIComponent(area.id)}">${area.name}</a></h3>
          <p class="area-tile__desc">${area.shortDesc}</p>
          <div class="area-tile__link">
            <a href="area-guide.html?id=${encodeURIComponent(area.id)}" class="text-link">Read area guide</a>
          </div>
        </div>
      </article>
    `
    ).join('');
  }

  // Editorial Insights (First 3)
  const insightsMount = document.getElementById('home-insights-grid');
  if (insightsMount) {
    insightsMount.innerHTML = ARTICLES.slice(0, 3)
      .map(
        (article) => `
      <article class="article-card">
        <a href="article.html?id=${encodeURIComponent(article.id)}" class="media-frame media-frame--4x3">
          <img src="${article.image}" alt="${article.imageAlt}" class="article-card__img" loading="lazy" onerror="window.zaraHandleImgError(this)">
        </a>
        <div class="article-card__body">
          <div class="meta-line">
            <span class="meta-line__status">${article.category}</span>
            <span class="meta-line__sep" aria-hidden="true">·</span>
            <span>${article.readingTime}</span>
          </div>
          <h3 class="article-card__title">
            <a href="article.html?id=${encodeURIComponent(article.id)}">${article.title}</a>
          </h3>
          <p class="article-card__excerpt">${article.excerpt}</p>
        </div>
      </article>
    `
      )
      .join('');
  }

  syncAllSaveButtons();
}

/* --------------------------------------------------------------------------
   PAGE 3: PROPERTY DETAIL
   -------------------------------------------------------------------------- */
function initPropertyDetailPage() {
  const mount = document.getElementById('property-detail-mount');
  if (!mount) return;

  const params = new URLSearchParams(window.location.search);
  const propId = params.get('id');
  const property = propId ? getPropertyById(propId) : null;

  if (!property) {
    document.title = 'Property Not Found | Zara Properties';
    mount.innerHTML = `
      <div class="container section">
        <div class="empty-state">
          <span class="t-eyebrow">Property Lookup</span>
          <h1 class="empty-state__title">We couldn’t find that property listing</h1>
          <p class="empty-state__copy">The residence reference may have changed or the link may be incomplete. Explore all available Dubai sales and rental residences below.</p>
          <a href="properties.html" class="btn btn--primary">Browse All Properties</a>
        </div>
      </div>
    `;
    return;
  }

  document.title = `${property.title} — ${property.location} | Zara Properties`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', property.summary);

  const agent = getAgentById(property.agentId);
  const priceText = formatAED(property.price, property.transactionType);
  const statusLabel = property.transactionType === 'rent' ? 'For Rent' : 'For Sale';
  const related = PROPERTIES.filter(
    (p) => p.id !== property.id && (p.locationId === property.locationId || p.transactionType === property.transactionType)
  ).slice(0, 3);

  const whatsappMsg = encodeURIComponent(
    `Hello Zara Properties, I would like to enquire about ${property.title} (Ref: ${property.reference}) in ${property.location}.`
  );
  const osmUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(property.location + ', Dubai, UAE')}`;

  mount.innerHTML = `
    <div class="container property-hero">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="index.html">Home</a>
        <span class="breadcrumbs__sep" aria-hidden="true">/</span>
        <a href="properties.html">Properties</a>
        <span class="breadcrumbs__sep" aria-hidden="true">/</span>
        <a href="area-guide.html?id=${encodeURIComponent(property.locationId)}">${property.location}</a>
        <span class="breadcrumbs__sep" aria-hidden="true">/</span>
        <span aria-current="page">${property.title}</span>
      </nav>

      <div class="property-intro">
        <div>
          <div class="meta-line">
            <span class="meta-line__status">${statusLabel}</span>
            <span class="meta-line__sep" aria-hidden="true">·</span>
            <span>${property.propertyType}</span>
            <span class="meta-line__sep" aria-hidden="true">·</span>
            <span>${property.location}</span>
            <span class="meta-line__sep" aria-hidden="true">·</span>
            <span>Ref: ${property.reference}</span>
          </div>
          <h1 class="property-intro__title">${property.title}</h1>
        </div>
        <div class="property-intro__price-wrap">
          <div class="property-intro__price">${priceText}</div>
          <div style="margin-top:0.65rem;display:flex;gap:0.65rem;justify-content:flex-end;flex-wrap:wrap;">
            <button type="button" class="btn btn--outline btn--sm" data-save-id="${property.id}" aria-pressed="false">
              <span data-save-label>Save</span>
            </button>
            <a href="#enquiry-panel" class="btn btn--primary btn--sm">Schedule Viewing</a>
          </div>
        </div>
      </div>

      <div id="property-gallery-mount"></div>
    </div>

    <div class="container section--compact">
      <div class="demo-notice" style="margin-bottom:2.5rem;">
        Illustrative demo listing: Details, pricing, and architectural photographs are sample demonstration content and do not represent a confirmed live listing.
      </div>

      <div class="property-detail-grid">
        <div>
          <section aria-labelledby="prop-overview-heading">
            <span class="t-eyebrow">Residence Overview</span>
            <h2 id="prop-overview-heading" style="font-size:1.65rem;margin-bottom:1.15rem;">Architectural character &amp; layout</h2>
            <div style="display:flex;flex-direction:column;gap:1rem;color:var(--color-muted);line-height:1.7;">
              ${property.description.map((para) => `<p>${para}</p>`).join('')}
            </div>
          </section>

          <section style="margin-top:3rem;" aria-labelledby="prop-specs-heading">
            <span class="t-eyebrow">Specifications</span>
            <h2 id="prop-specs-heading" style="font-size:1.5rem;">Key property details</h2>
            <div class="specs-table">
              <div class="specs-table__row"><span class="specs-table__label">Property Reference</span><span class="specs-table__value">${property.reference}</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Transaction Type</span><span class="specs-table__value">${statusLabel}</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Property Type</span><span class="specs-table__value">${property.propertyType}</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Bedrooms</span><span class="specs-table__value">${property.bedrooms}</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Bathrooms</span><span class="specs-table__value">${property.bathrooms}</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Built-up Area</span><span class="specs-table__value">${new Intl.NumberFormat('en-AE').format(property.areaSqFt)} sq ft</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Furnishing</span><span class="specs-table__value">${property.furnishing}</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Parking</span><span class="specs-table__value">${property.parking}</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Outdoor Space</span><span class="specs-table__value">${property.balcony}</span></div>
              <div class="specs-table__row"><span class="specs-table__label">Availability</span><span class="specs-table__value">${property.availability}</span></div>
            </div>
          </section>

          <section style="margin-top:3rem;" aria-labelledby="prop-amenities-heading">
            <span class="t-eyebrow">Features</span>
            <h2 id="prop-amenities-heading" style="font-size:1.5rem;">Building &amp; residence amenities</h2>
            <ul class="amenities-list">
              ${property.amenities.map((item) => `<li>${item}</li>`).join('')}
            </ul>
          </section>

          <section style="margin-top:3rem;" aria-labelledby="prop-location-heading">
            <span class="t-eyebrow">Neighbourhood</span>
            <h2 id="prop-location-heading" style="font-size:1.5rem;">${property.location}, Dubai</h2>
            <div class="map-box">
              <div>
                <p style="font-weight:600;color:var(--color-graphite);">General District Context</p>
                <p style="font-size:var(--text-sm);color:var(--color-muted);margin-top:0.25rem;">Exact building location is shared upon viewing confirmation. Explore the district overview or open the neighbourhood map.</p>
              </div>
              <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
                <a href="area-guide.html?id=${encodeURIComponent(property.locationId)}" class="btn btn--outline btn--sm">Read Area Guide</a>
                <a href="${osmUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">View District Map</a>
              </div>
            </div>
          </section>
        </div>

        <aside class="agent-panel" id="enquiry-panel" aria-labelledby="agent-enquiry-heading">
          <div class="agent-card">
            <div class="agent-avatar" aria-hidden="true">${agent.initials}</div>
            <div>
              <div style="font-family:var(--font-display);font-weight:600;font-size:1.05rem;">${agent.name}</div>
              <div style="font-size:var(--text-xs);color:var(--color-forest);font-weight:500;">${agent.role}</div>
            </div>
          </div>

          <div class="agent-quick-actions">
            <a href="${agent.phoneHref}" class="btn btn--outline btn--sm">Call Advisor</a>
            <a href="https://wa.me/${agent.whatsappNumber}?text=${whatsappMsg}" target="_blank" rel="noopener noreferrer" class="btn btn--accent btn--sm">WhatsApp</a>
          </div>

          <h2 id="agent-enquiry-heading" style="font-size:1.25rem;margin-bottom:0.35rem;">Enquire or schedule viewing</h2>
          <p style="font-size:var(--text-xs);color:var(--color-muted);margin-bottom:1.15rem;">Reference: ${property.title} (${property.reference})</p>

          <form data-zara-form="property-enquiry" data-success-title="Viewing enquiry recorded locally">
            <input type="hidden" name="propertyId" value="${property.id}">
            <input type="hidden" name="propertyTitle" value="${property.title}">
            <input type="hidden" name="propertyReference" value="${property.reference}">

            <div style="display:flex;flex-direction:column;gap:0.9rem;">
              <div class="form-field">
                <label class="form-label" for="prop-enq-name">Full name</label>
                <input class="form-control" id="prop-enq-name" name="fullName" type="text" required data-label="Full name" placeholder="Your full name">
                <span class="form-error"></span>
              </div>
              <div class="form-field">
                <label class="form-label" for="prop-enq-email">Email address</label>
                <input class="form-control" id="prop-enq-email" name="email" type="email" required data-label="Email address" placeholder="name@example.com">
                <span class="form-error"></span>
              </div>
              <div class="form-field">
                <label class="form-label" for="prop-enq-phone">Telephone / WhatsApp</label>
                <input class="form-control" id="prop-enq-phone" name="phone" type="tel" required data-label="Telephone" placeholder="+971 50 000 0000">
                <span class="form-error"></span>
              </div>
              <div class="form-field">
                <label class="form-label" for="prop-enq-intent">Enquiry type</label>
                <select class="form-control" id="prop-enq-intent" name="enquiryIntent">
                  <option value="Schedule private viewing">Schedule private viewing</option>
                  <option value="Request floorplan &amp; details">Request floorplan &amp; details</option>
                  <option value="Remote video walkthrough">Request video walkthrough</option>
                </select>
              </div>
              <div class="form-field">
                <label class="form-label" for="prop-enq-msg">Message</label>
                <textarea class="form-control" id="prop-enq-msg" name="message" data-keep-value="true">I would like to arrange a viewing for ${property.title} (${property.reference}).</textarea>
              </div>
              <button type="submit" class="btn btn--primary" style="width:100%;">Send Viewing Request</button>
              <div class="form-status" data-form-status role="status" aria-live="polite" hidden></div>
              <p class="form-note">Demo submission: stored locally in your browser. Production deployment connects to CRM or email.</p>
            </div>
          </form>
        </aside>
      </div>
    </div>

    <section class="section section--surface section--bordered">
      <div class="container">
        <div class="section-header">
          <div class="section-header__copy">
            <span class="t-eyebrow">Similar Residences</span>
            <h2 class="section-header__title">Related properties</h2>
          </div>
          <a href="properties.html" class="text-link">All properties</a>
        </div>
        <div class="areas-grid">
          ${related.map((item) => buildPropertyCardHTML(item, 'standard')).join('')}
        </div>
      </div>
    </section>
  `;

  initPropertyGallery(property.images, property.title);
  initForms(mount);
  syncAllSaveButtons();

  injectJsonLd({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'index.html' },
      { '@type': 'ListItem', position: 2, name: 'Properties', item: 'properties.html' },
      { '@type': 'ListItem', position: 3, name: property.title },
    ],
  });
}

/* --------------------------------------------------------------------------
   PAGE 4 & 5: BUY & RENT LANDING PAGES
   -------------------------------------------------------------------------- */
function initBuyPage() {
  const mount = document.getElementById('buy-featured-mount');
  if (mount) {
    const sales = PROPERTIES.filter((p) => p.transactionType === 'buy').slice(0, 3);
    mount.innerHTML = sales.map((p) => buildPropertyCardHTML(p, 'standard')).join('');
    syncAllSaveButtons();
  }
}

function initRentPage() {
  const mount = document.getElementById('rent-featured-mount');
  if (mount) {
    const rentals = PROPERTIES.filter((p) => p.transactionType === 'rent').slice(0, 3);
    mount.innerHTML = rentals.map((p) => buildPropertyCardHTML(p, 'standard')).join('');
    syncAllSaveButtons();
  }

  const rentSearchForm = document.getElementById('rent-quick-search');
  rentSearchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('transaction', 'rent');
    const loc = document.getElementById('rent-location')?.value;
    const beds = document.getElementById('rent-bedrooms')?.value;
    const maxPrice = document.getElementById('rent-budget')?.value;
    if (loc && loc !== 'all') params.set('location', loc);
    if (beds) params.set('bedrooms', beds);
    if (maxPrice) params.set('maxPrice', maxPrice);
    window.location.href = `properties.html?${params.toString()}`;
  });
}

/* --------------------------------------------------------------------------
   PAGE 9 & 10: LOCATIONS & INDIVIDUAL AREA GUIDE
   -------------------------------------------------------------------------- */
function initLocationsPage() {
  const mount = document.getElementById('locations-grid-mount');
  if (!mount) return;

  mount.innerHTML = AREAS.map((area) => {
    const count = PROPERTIES.filter((p) => p.locationId === area.id).length;
    return `
      <article class="property-card">
        <a href="area-guide.html?id=${encodeURIComponent(area.id)}" class="media-frame media-frame--16x9">
          <img src="${area.image}" alt="${area.imageAlt}" class="property-card__img" loading="lazy" onerror="window.zaraHandleImgError(this)">
        </a>
        <div class="property-card__body">
          <div class="meta-line">
            <span>Dubai Residential District</span>
            <span class="meta-line__sep" aria-hidden="true">·</span>
            <span class="tabular-nums">${count} sample listing${count === 1 ? '' : 's'}</span>
          </div>
          <h2 class="property-card__title" style="font-size:1.4rem;">
            <a href="area-guide.html?id=${encodeURIComponent(area.id)}">${area.name}</a>
          </h2>
          <p style="margin-top:0.65rem;font-size:var(--text-sm);color:var(--color-muted);">${area.shortDesc}</p>
          <p style="margin-top:0.85rem;font-size:var(--text-xs);color:var(--color-mineral);">Typical stock: ${area.propertyTypes.join(' · ')}</p>
          <div class="property-card__actions">
            <a href="properties.html?location=${encodeURIComponent(area.name === 'Jumeirah Village Circle (JVC)' ? 'JVC' : area.name)}" class="text-link">View listings</a>
            <a href="area-guide.html?id=${encodeURIComponent(area.id)}" class="btn btn--primary btn--sm">Read Area Guide</a>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function initAreaGuidePage() {
  const mount = document.getElementById('area-guide-mount');
  if (!mount) return;

  const params = new URLSearchParams(window.location.search);
  const areaId = params.get('id');
  const area = areaId ? getAreaById(areaId) : null;

  if (!area) {
    document.title = 'Area Guide Not Found | Zara Properties';
    mount.innerHTML = `
      <div class="container section">
        <div class="empty-state">
          <span class="t-eyebrow">Dubai Neighbourhoods</span>
          <h1 class="empty-state__title">Neighbourhood guide not found</h1>
          <p class="empty-state__copy">Browse our six Dubai area guides covering coastal, downtown, and villa communities.</p>
          <a href="locations.html" class="btn btn--primary">Explore All Dubai Areas</a>
        </div>
      </div>
    `;
    return;
  }

  document.title = `${area.name} Area Guide | Zara Properties`;
  const listings = PROPERTIES.filter((p) => p.locationId === area.id);
  const relatedAreas = area.relatedIds.map((rid) => getAreaById(rid)).filter(Boolean);
  const filterLocName = area.id === 'jvc' ? 'JVC' : area.name;

  mount.innerHTML = `
    <div class="page-header">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="index.html">Home</a>
          <span class="breadcrumbs__sep" aria-hidden="true">/</span>
          <a href="locations.html">Areas</a>
          <span class="breadcrumbs__sep" aria-hidden="true">/</span>
          <span aria-current="page">${area.name}</span>
        </nav>
        <span class="t-eyebrow">Dubai Neighbourhood Guide</span>
        <h1 class="page-header__title">${area.name}</h1>
        <p class="page-header__lead">${area.shortDesc}</p>
      </div>
    </div>

    <div class="container section--compact">
      <div class="media-frame media-frame--16x9" style="max-height:540px;">
        <img src="${area.image}" alt="${area.imageAlt}" onerror="window.zaraHandleImgError(this)">
      </div>

      <div class="property-detail-grid" style="margin-top:3.5rem;">
        <div class="article-prose">
          <h2>Area overview</h2>
          <p>${area.overview}</p>

          <h2>Residential character</h2>
          <p>${area.character}</p>

          <h2>Lifestyle &amp; everyday amenities</h2>
          <p>${area.lifestyle}</p>

          <h2>Transport &amp; connectivity</h2>
          <p>${area.connectivity}</p>

          <h2>Buying &amp; rental options</h2>
          <p>${area.marketOptions}</p>
        </div>

        <aside class="agent-panel">
          <span class="t-eyebrow">District Summary</span>
          <h2 style="font-size:1.3rem;margin-bottom:1rem;">${area.name} at a glance</h2>
          <p style="font-size:var(--text-sm);color:var(--color-muted);margin-bottom:1rem;"><strong>Common property types:</strong> ${area.propertyTypes.join(', ')}</p>
          <p style="font-size:var(--text-xs);color:var(--color-mineral);margin-bottom:1.5rem;">Note: Neighbourhood descriptions provide general qualitative context without unverified claims on travel times, yields, or school ratings.</p>
          <div style="display:flex;flex-direction:column;gap:0.75rem;">
            <a href="properties.html?location=${encodeURIComponent(filterLocName)}" class="btn btn--primary">Browse ${area.name} Properties</a>
            <a href="contact.html" class="btn btn--outline">Speak with an Area Advisor</a>
          </div>
        </aside>
      </div>
    </div>

    <section class="section section--surface section--bordered">
      <div class="container">
        <div class="section-header">
          <div class="section-header__copy">
            <span class="t-eyebrow">Illustrative Inventory</span>
            <h2 class="section-header__title">Properties in ${area.name}</h2>
          </div>
          <a href="properties.html?location=${encodeURIComponent(filterLocName)}" class="text-link">Filter in directory</a>
        </div>
        <div class="areas-grid">
          ${listings.map((item) => buildPropertyCardHTML(item, 'standard')).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="section-header__copy">
            <span class="t-eyebrow">Continue Exploring</span>
            <h2 class="section-header__title">Related Dubai neighbourhoods</h2>
          </div>
          <a href="locations.html" class="text-link">All area guides</a>
        </div>
        <div class="areas-grid">
          ${relatedAreas
            .map(
              (rel) => `
            <article class="area-tile">
              <a href="area-guide.html?id=${encodeURIComponent(rel.id)}" class="media-frame media-frame--4x3">
                <img src="${rel.image}" alt="${rel.imageAlt}" class="area-tile__img" loading="lazy" onerror="window.zaraHandleImgError(this)">
              </a>
              <div class="area-tile__body">
                <h3 class="area-tile__title"><a href="area-guide.html?id=${encodeURIComponent(rel.id)}">${rel.name}</a></h3>
                <p class="area-tile__desc">${rel.shortDesc}</p>
                <div class="area-tile__link">
                  <a href="area-guide.html?id=${encodeURIComponent(rel.id)}" class="text-link">Read area guide</a>
                </div>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  syncAllSaveButtons();
}

/* --------------------------------------------------------------------------
   PAGE 11 & 12: INSIGHTS & INDIVIDUAL ARTICLE
   -------------------------------------------------------------------------- */
function initInsightsPage() {
  const mount = document.getElementById('insights-grid-mount');
  const tabsMount = document.getElementById('insights-category-tabs');
  if (!mount || !tabsMount) return;

  const categories = ['All', 'Buying Guides', 'Selling Guides', 'Renting', 'Dubai Neighbourhoods', 'Property Investment', 'Market Insights'];
  let activeCat = 'All';

  const renderArticles = () => {
    const filtered = activeCat === 'All' ? ARTICLES : ARTICLES.filter((a) => a.category === activeCat);
    mount.innerHTML = filtered
      .map(
        (article) => `
      <article class="article-card">
        <a href="article.html?id=${encodeURIComponent(article.id)}" class="media-frame media-frame--4x3">
          <img src="${article.image}" alt="${article.imageAlt}" class="article-card__img" loading="lazy" onerror="window.zaraHandleImgError(this)">
        </a>
        <div class="article-card__body">
          <div class="meta-line">
            <span class="meta-line__status">${article.category}</span>
            <span class="meta-line__sep" aria-hidden="true">·</span>
            <span>${article.date}</span>
            <span class="meta-line__sep" aria-hidden="true">·</span>
            <span>${article.readingTime}</span>
          </div>
          <h2 class="article-card__title" style="font-size:1.3rem;">
            <a href="article.html?id=${encodeURIComponent(article.id)}">${article.title}</a>
          </h2>
          <p class="article-card__excerpt">${article.excerpt}</p>
          <div style="margin-top:auto;padding-top:1rem;">
            <a href="article.html?id=${encodeURIComponent(article.id)}" class="text-link">Read article</a>
          </div>
        </div>
      </article>
    `
      )
      .join('');
  };

  tabsMount.innerHTML = categories
    .map(
      (cat) =>
        `<button type="button" class="filter-tab${cat === activeCat ? ' is-active' : ''}" data-category="${cat}">${cat}</button>`
    )
    .join('');

  tabsMount.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-category]') : null;
    if (!btn) return;
    activeCat = btn.getAttribute('data-category') || 'All';
    tabsMount.querySelectorAll('.filter-tab').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-category') === activeCat);
    });
    renderArticles();
  });

  renderArticles();
}

function initArticlePage() {
  const mount = document.getElementById('article-detail-mount');
  if (!mount) return;

  const params = new URLSearchParams(window.location.search);
  const articleId = params.get('id');
  const article = articleId ? getArticleById(articleId) : null;

  if (!article) {
    document.title = 'Article Not Found | Zara Properties';
    mount.innerHTML = `
      <div class="container section">
        <div class="empty-state">
          <span class="t-eyebrow">Editorial Journal</span>
          <h1 class="empty-state__title">Article not found</h1>
          <p class="empty-state__copy">Explore all guides and market perspectives in the Zara Properties Insights journal.</p>
          <a href="insights.html" class="btn btn--primary">Browse Insights</a>
        </div>
      </div>
    `;
    return;
  }

  document.title = `${article.title} | Zara Properties Insights`;
  const related = ARTICLES.filter((a) => a.id !== article.id).slice(0, 3);

  mount.innerHTML = `
    <div class="page-header">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="index.html">Home</a>
          <span class="breadcrumbs__sep" aria-hidden="true">/</span>
          <a href="insights.html">Insights</a>
          <span class="breadcrumbs__sep" aria-hidden="true">/</span>
          <span aria-current="page">${article.category}</span>
        </nav>
        <div class="meta-line" style="margin-bottom:0.85rem;">
          <span class="meta-line__status">${article.category}</span>
          <span class="meta-line__sep" aria-hidden="true">·</span>
          <span>${article.date}</span>
          <span class="meta-line__sep" aria-hidden="true">·</span>
          <span>${article.readingTime}</span>
          <span class="meta-line__sep" aria-hidden="true">·</span>
          <span>${article.author}</span>
        </div>
        <h1 class="page-header__title" style="max-width:24ch;">${article.title}</h1>
        <p class="page-header__lead">${article.subtitle}</p>
      </div>
    </div>

    <div class="container section--compact">
      <div class="media-frame media-frame--16x9" style="max-height:520px;margin-bottom:3.5rem;">
        <img src="${article.image}" alt="${article.imageAlt}" onerror="window.zaraHandleImgError(this)">
      </div>

      <div class="article-layout">
        <aside class="article-toc" aria-label="Article table of contents">
          <div class="article-toc__title">In this guide</div>
          <ul class="article-toc__list">
            ${article.sections.map((sec) => `<li><a href="#${sec.id}">${sec.heading}</a></li>`).join('')}
          </ul>
          <div style="margin-top:2rem;padding-top:1.5rem;border-top:1px solid var(--color-divider);">
            <p style="font-size:var(--text-xs);color:var(--color-muted);margin-bottom:0.85rem;">General editorial guidance only; seek independent legal advice for specific transactions.</p>
            <a href="contact.html" class="btn btn--primary btn--sm">Speak with Zara Properties</a>
          </div>
        </aside>

        <article class="article-prose">
          ${article.sections
            .map(
              (sec) => `
            <section id="${sec.id}">
              <h2>${sec.heading}</h2>
              ${sec.paragraphs.map((p) => `<p>${p}</p>`).join('')}
            </section>
          `
            )
            .join('')}
        </article>
      </div>
    </div>

    <section class="section section--surface section--bordered">
      <div class="container">
        <div class="section-header">
          <div class="section-header__copy">
            <span class="t-eyebrow">Further Reading</span>
            <h2 class="section-header__title">Related articles</h2>
          </div>
          <a href="insights.html" class="text-link">All articles</a>
        </div>
        <div class="articles-grid">
          ${related
            .map(
              (item) => `
            <article class="article-card">
              <a href="article.html?id=${encodeURIComponent(item.id)}" class="media-frame media-frame--4x3">
                <img src="${item.image}" alt="${item.imageAlt}" class="article-card__img" loading="lazy" onerror="window.zaraHandleImgError(this)">
              </a>
              <div class="article-card__body">
                <div class="meta-line">
                  <span class="meta-line__status">${item.category}</span>
                  <span class="meta-line__sep" aria-hidden="true">·</span>
                  <span>${item.readingTime}</span>
                </div>
                <h3 class="article-card__title"><a href="article.html?id=${encodeURIComponent(item.id)}">${item.title}</a></h3>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  injectJsonLd({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.subtitle,
    author: { '@type': 'Organization', name: SITE_CONFIG.brandName },
  });
}

/* --------------------------------------------------------------------------
   PAGE 14: FAQ PAGE
   -------------------------------------------------------------------------- */
function initFaqPage() {
  const mount = document.getElementById('faq-groups-mount');
  if (!mount) return;

  mount.innerHTML = FAQ_GROUPS.map(
    (group) => `
    <section id="faq-${group.id}" style="margin-bottom:3.5rem;">
      <h2 style="font-size:1.6rem;margin-bottom:1.25rem;">${group.title}</h2>
      <div class="accordion">
        ${group.items
          .map((item, idx) => {
            const panelId = `panel-${group.id}-${idx}`;
            return `
            <div class="accordion__item">
              <button type="button" class="accordion__trigger" aria-expanded="false" aria-controls="${panelId}">
                <span>${item.q}</span>
                <svg class="accordion__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19"/>
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </button>
              <div class="accordion__panel" id="${panelId}" hidden>
                <p>${item.a}</p>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    </section>
  `
  ).join('');

  initAccordions(mount);
}

/* --------------------------------------------------------------------------
   BOOTSTRAP ALL PAGES
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.getAttribute('data-page') || '';
  initShell(page);
  initForms();

  if (page === 'home') initHomePage();
  if (page === 'properties') initPropertiesDirectory();
  if (page === 'property') initPropertyDetailPage();
  if (page === 'buy') initBuyPage();
  if (page === 'rent') initRentPage();
  if (page === 'locations') initLocationsPage();
  if (page === 'area-guide') initAreaGuidePage();
  if (page === 'insights') initInsightsPage();
  if (page === 'article') initArticlePage();
  if (page === 'faq') initFaqPage();
});
