# Zara Properties — Dubai Real Estate Website

A complete, responsive, 15-page static real estate consultancy website built with semantic **HTML5**, modular **CSS3**, and **Vanilla JavaScript (ES6+)** for **Zara Properties** (Dubai, United Arab Emirates).

## 1. Project Architecture

```text
zara-properties/
├── index.html          # Homepage (Hero search, Selected properties, Services, Explore Dubai, Insights)
├── properties.html     # Full property discovery, multi-criteria filtering, sorting & Saved Properties
├── property.html       # Dynamic property detail (?id=...) with gallery, lightbox & agent enquiry
├── buy.html            # Buyer advisory landing page & purchase journey
├── rent.html           # Tenant landing page, quick rental search & featured leases
├── sell.html           # Seller representation & property valuation form
├── landlords.html      # Landlords & ongoing property management services
├── about.html          # Brand philosophy & illustrative advisory team profiles
├── locations.html      # Dubai residential districts overview
├── area-guide.html     # Dynamic neighbourhood guide (?id=...) with district listings
├── insights.html       # Editorial journal with category filtering
├── article.html        # Dynamic long-form article template (?id=...) with Table of Contents
├── contact.html        # Contact details, OpenStreetMap link & validated enquiry form
├── faq.html            # Organised accessible FAQ accordions
├── privacy.html        # Privacy Policy template (requires legal review before launch)
├── assets/
│   ├── images/         # High-resolution architectural photography
│   └── logo/           # Geometric architectural wordmark SVG
├── css/
│   ├── styles.css      # Design tokens, typography, header, footer, cards, forms
│   ├── pages.css       # Page-specific editorial & discovery layouts
│   └── responsive.css  # Tablet and mobile responsive breakpoints
└── js/
    ├── data.js         # Centralised property, area guide, article, advisor & FAQ datasets
    ├── navigation.js   # Header, mobile drawer, footer, localStorage favourites & shared helpers
    ├── properties.js   # Filtering, URL query sync, sorting & empty states
    ├── gallery.js      # Property detail photography gallery & accessible lightbox
    ├── forms.js        # Client-side validation & localStorage demo enquiry storage
    └── main.js         # Page-level initialisers & JSON-LD structured data
```

## 2. Running Locally

Because the site uses standard ES6 modules (`<script type="module">`), serve the directory over any local HTTP server:

- **Static HTTP server (no build required):**
  ```bash
  npx serve .
  # or
  python3 -m http.server 3000
  ```
- **Vite dev / production build:**
  ```bash
  npm run dev     # Starts local server on port 3000
  npm run build   # Bundles all 15 HTML pages and static assets into dist/
  ```

## 3. Image Source Documentation

All architectural and interior photographs located in `assets/images/` (`dubai-hero-waterfront.jpg`, `dubai-penthouse-living.jpg`, `dubai-palm-villa.jpg`, `dubai-townhouse-courtyard.jpg`, `dubai-downtown-residence.jpg`, `dubai-architectural-detail.jpg`) were generated locally as bespoke architectural showcase assets for this demonstration build. They are self-hosted with zero external CDN dependencies and include automatic CSS/SVG fallback handling if an image fails to load. Replace them with verified photography of actual properties before commercial launch.

## 4. Integrating a Real Backend or CRM

All enquiry forms (`contact.html`, `property.html`, `buy.html`, `rent.html`, `sell.html`, `landlords.html`) are wired through `initForms()` in `js/forms.js`. Currently, valid submissions are persisted in `localStorage` under `zara_properties_demo_enquiries` for frontend demonstration.

To connect a live backend or CRM (e.g. HubSpot, Salesforce, or a custom REST endpoint):
1. Open `js/forms.js`.
2. Replace `saveDemoSubmission(payload)` with an async `fetch('/api/enquiries', { method: 'POST', ... })` request.
3. Update the confirmation copy in `initForms()` to reflect live email/CRM dispatch.

## 5. Pre-Launch Placeholder Checklist (Replace Before Going Live)

Before publishing Zara Properties commercially, replace every placeholder item below:

- [ ] **Property Listings (`js/data.js`)**: Replace all 18 illustrative sales and rental listings, prices, specifications, and references (`ZP-S-*`, `ZP-R-*`) with verified active inventory and RERA Trakheesi permit details where required.
- [ ] **Property Photography (`assets/images/`)**: Replace illustrative architectural photographs with verified photographs of each listed residence.
- [ ] **Contact Details (`js/data.js`, `contact.html`, `privacy.html`)**: Replace `+971 50 000 0000`, `hello@zaraproperties.example`, Business Bay placeholder address, and WhatsApp link with live company contact channels.
- [ ] **Advisor Profiles (`js/data.js`, `about.html`)**: Replace sample advisor names, roles, and biographies (`Nadia Al Mansoori`, `Tariq Haddad`, `Claire Bennett`) with real team profiles and verified credentials.
- [ ] **Editorial Articles (`js/data.js`)**: Update sample publication dates and review editorial articles before publication.
- [ ] **Privacy Policy (`privacy.html`)**: Have qualified legal counsel review and adapt the privacy policy template for UAE PDPL compliance and add cookie consent if analytics/tracking scripts are introduced.
- [ ] **Canonical URLs & Social Links**: Update `https://zaraproperties.example/...` canonical `<link>` tags in HTML `<head>` and footer social media links (`Instagram`, `LinkedIn`).
