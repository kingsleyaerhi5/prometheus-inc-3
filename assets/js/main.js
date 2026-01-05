/* Prometheus Tech Incorporated - Interactivity (JSHint-friendly)
   - Mobile nav toggle (accessible)
   - Services: dynamic gallery (injected thumbnails + keyboard support)
   - Services: FAQ accordion (accessible)
   - Contact: accessible form validation with error summary
*/

(() => {
  'use strict';

  // -----------------------------
  // Helpers
  // -----------------------------
  const $ = (sel, root = document) => root.querySelector(sel);
  //const %%%LATEX_BLOCK_0%%%('.faq__item', faq);
  const faqItems = document.querySelectorAll('.faq__item', faq);
    if (!items.length) return;

    const singleOpen = true;

    items.forEach((item, idx) => {
      const btn = $('.faq__q', item);
      const panel = $('.faq__a', item);
      if (!btn || !panel) return;

      const panelId = panel.id || `faq-panel-${idx + 1}`;
      panel.id = panelId;

      btn.type = 'button';
      btn.setAttribute('aria-controls', panelId);
      btn.setAttribute('aria-expanded', 'false');

      panel.hidden = true;

      btn.addEventListener('click', () => {
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';

        if (singleOpen) {
          items.forEach((otherItem) => {
            const otherBtn = $('.faq__q', otherItem);
            const otherPanel = $('.faq__a', otherItem);
            if (!otherBtn || !otherPanel) return;

            otherBtn.setAttribute('aria-expanded', 'false');
            otherPanel.hidden = true;
          });
        }

        btn.setAttribute('aria-expanded', String(!isExpanded));
        panel.hidden = isExpanded;
      });
    });

  // -----------------------------
  // Contact: Accessible form validation
  // -----------------------------
  const initContactValidation = () => {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const errorSummary = document.getElementById('errorSummary');
    const errorList = document.getElementById('errorList');
    const success = document.getElementById('formSuccess');

    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const message = document.getElementById('message');
    if (!fullName || !email || !message) return;

    const validators = {
      fullName: (value) => {
        const v = value.trim();
        if (!v) return 'Full name is required.';
        return null;
      },
      email: (value) => {
        const v = value.trim();
        if (!v) return 'Email address is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
          return 'Enter a valid email address (e.g., name@example.com).';
        }
        return null;
      },
      message: (value) => {
        const v = value.trim();
        if (!v) return 'Project summary is required.';
        if (v.length < 20) return 'Project summary must be at least 20 characters.';
        return null;
      }
    };

    const setFieldError = (el, msg, { announce = false } = {}) => {
      const errorEl = document.getElementById(`${el.id}-error`);
      el.setAttribute('aria-invalid', 'true');

      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.hidden = false;

      if (announce) errorEl.setAttribute('role', 'alert');
      else errorEl.removeAttribute('role');
    };

    const clearFieldError = (el) => {
      const errorEl = document.getElementById(`${el.id}-error`);
      el.removeAttribute('aria-invalid');
      if (!errorEl) return;
      errorEl.textContent = '';
      errorEl.hidden = true;
      errorEl.removeAttribute('role');
    };

    const validateField = (el, { announce = false } = {}) => {
      const rule = validators[el.id];
      if (!rule) return null;

      const msg = rule(el.value || '');
      if (msg) {
        setFieldError(el, msg, { announce });
        return { fieldId: el.id, message: msg };
      }
      clearFieldError(el);
      return null;
    };

    const showErrorSummary = (errors) => {
      if (!errorSummary || !errorList) return;

      errorList.innerHTML = '';
      errors.forEach((err) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${err.fieldId}`;
        a.className = 'link';
        a.textContent = err.message;

        a.addEventListener('click', (e) => {
          e.preventDefault();
          const target = document.getElementById(err.fieldId);
          if (target) target.focus();
        });

        li.appendChild(a);
        errorList.appendChild(li);
      });

      errorSummary.hidden = false;
      errorSummary.setAttribute('aria-live', 'assertive');
    };

    const clearErrorSummary = () => {
      if (errorSummary) errorSummary.hidden = true;
      if (errorList) errorList.innerHTML = '';
    };

    [fullName, email, message].forEach((el) => {
      el.addEventListener('blur', () => validateField(el, { announce: false }));
      el.addEventListener('input', () => validateField(el, { announce: false }));
    });

    form.addEventListener('submit', (e) => {
      if (success) success.hidden = true;

      const fields = [fullName, email, message];
      const errors = fields.map((el) => validateField(el, { announce: true })).filter(Boolean);

      if (errors.length) {
        e.preventDefault();
        showErrorSummary(errors);

        if (errorSummary) {
          errorSummary.focus({ preventScroll: isReducedMotion() });
          if (!isReducedMotion()) {
            errorSummary.scrollIntoView({ block: 'start', behavior: 'smooth' });
          }
        }
        return;
      }

      // Demo: prevent actual submission, show success
      e.preventDefault();
      clearErrorSummary();

      if (success) {
        success.hidden = false;
        success.focus({ preventScroll: isReducedMotion() });
        if (!isReducedMotion()) {
          success.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      }

      form.reset();
      fields.forEach(clearFieldError);
    });
  };

  // -----------------------------
  // Init
  // -----------------------------
  initNav();
  initYear();
  initServicesGallery();
  initFAQ();
  initContactValidation();
})();