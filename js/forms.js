// ==========================================================================
// Zara Properties — Client-Side Form Validation & Demo Persistence
// Designed so a real backend/CRM API endpoint can replace saveDemoSubmission().
// ==========================================================================

const ENQUIRIES_STORAGE_KEY = 'zara_properties_demo_enquiries';

/**
 * Validate email syntax.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Validate phone number (allows +, spaces, dashes, parentheses, min 7 digits).
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

/**
 * Persist demo form submission in localStorage.
 * Replace this function with fetch('/api/enquiries', ...) in production.
 * @param {object} payload
 */
export function saveDemoSubmission(payload) {
  try {
    const existingRaw = window.localStorage.getItem(ENQUIRIES_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    const list = Array.isArray(existing) ? existing : [];
    list.unshift({
      ...payload,
      submittedAt: new Date().toISOString(),
      mode: 'local_demo',
    });
    window.localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function clearFieldError(input) {
  input.removeAttribute('aria-invalid');
  const fieldWrap = input.closest('.form-field') || input.parentElement;
  const errEl = fieldWrap ? fieldWrap.querySelector('.form-error') : null;
  if (errEl) errEl.textContent = '';
}

function setFieldError(input, message) {
  input.setAttribute('aria-invalid', 'true');
  const fieldWrap = input.closest('.form-field') || input.parentElement;
  let errEl = fieldWrap ? fieldWrap.querySelector('.form-error') : null;
  if (!errEl && fieldWrap) {
    errEl = document.createElement('span');
    errEl.className = 'form-error';
    fieldWrap.appendChild(errEl);
  }
  if (errEl) errEl.textContent = message;
}

/**
 * Bind validation and submission handling to all forms marked with [data-zara-form].
 */
export function initForms(root = document) {
  const forms = root.querySelectorAll('form[data-zara-form]');
  forms.forEach((form) => {
    if (form.dataset.bound === 'true') return;
    form.dataset.bound = 'true';
    form.setAttribute('novalidate', 'true');

    // Clear error on input
    form.addEventListener('input', (e) => {
      const target = e.target;
      if (target instanceof HTMLElement) {
        clearFieldError(target);
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const statusEl = form.querySelector('[data-form-status]');
      if (statusEl) {
        statusEl.className = 'form-status';
        statusEl.textContent = '';
        statusEl.hidden = true;
      }

      let isValid = true;
      let firstInvalid = null;

      const fields = form.querySelectorAll('input, select, textarea');
      fields.forEach((field) => {
        if (field.type === 'hidden') return;
        clearFieldError(field);

        const required = field.hasAttribute('required');
        const value = field.value ? field.value.trim() : '';

        if (field.type === 'checkbox') {
          if (required && !field.checked) {
            isValid = false;
            setFieldError(field, 'Please confirm consent before submitting.');
            if (!firstInvalid) firstInvalid = field;
          }
          return;
        }

        if (required && !value) {
          isValid = false;
          const labelText = field.getAttribute('data-label') || 'This field';
          setFieldError(field, `${labelText} is required.`);
          if (!firstInvalid) firstInvalid = field;
          return;
        }

        if (value && field.type === 'email' && !isValidEmail(value)) {
          isValid = false;
          setFieldError(field, 'Please enter a valid email address.');
          if (!firstInvalid) firstInvalid = field;
          return;
        }

        if (value && field.type === 'tel' && !isValidPhone(value)) {
          isValid = false;
          setFieldError(field, 'Please enter a valid telephone number.');
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!isValid) {
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.classList.add('form-status--error');
          statusEl.textContent = 'Please review the highlighted fields before submitting.';
        }
        if (firstInvalid && typeof firstInvalid.focus === 'function') {
          firstInvalid.focus();
        }
        return;
      }

      // Collect payload
      const formData = new FormData(form);
      const payload = {
        formType: form.getAttribute('data-zara-form') || 'enquiry',
      };
      formData.forEach((val, key) => {
        payload[key] = typeof val === 'string' ? val.trim() : val;
      });

      saveDemoSubmission(payload);

      const customTitle = form.getAttribute('data-success-title') || 'Demo enquiry recorded locally';
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.classList.add('form-status--success');
        statusEl.innerHTML = `
          <strong>${customTitle}.</strong> Your details have been saved in this browser's local storage for demonstration purposes. Live deployment requires connecting this form to your CRM or email API.
        `;
      }

      // Reset non-hidden fields
      fields.forEach((field) => {
        if (field.type === 'hidden') return;
        if (field.type === 'checkbox') {
          field.checked = false;
        } else if (field.tagName === 'SELECT') {
          field.selectedIndex = 0;
        } else if (!field.hasAttribute('data-keep-value')) {
          field.value = '';
        }
      });
    });
  });
}
