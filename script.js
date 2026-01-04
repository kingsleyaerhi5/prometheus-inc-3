/* Prometheus Tech Incorporated - Interactivity
   - Mobile nav toggle
   - Services: dynamic gallery (reads <img> tags if present; fallback supported)
   - Services: FAQ accordion
   - Contact: accessible form validation
*/

(function () {
  'use strict';

  // Helpers
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function initializeThumbs(thumbsRoot) {
    // Select all buttons with the class "thumb" within the specified root element
    var buttons = thumbsRoot.querySelectorAll('button.thumb');

    // If there are no buttons but there are images directly, wrap them
    if (buttons.length === 0) {
        // Select all image elements within the specified root element
        var directImgs = thumbsRoot.querySelectorAll('img.thumb'); 
    }
}

    return buttons
      .map(function (btn) {
        var img = $('img', btn);
        if (!img) return null;

        var src = img.getAttribute('src') || '';
        if (!src) return null;

        return {
          button: btn,
          src: src,
          alt: img.getAttribute('alt') || '',
          caption: img.getAttribute('data-caption') || (img.dataset ? img.dataset.caption : '') || ''
        };
      })
      .filter(function (x) { return x !== null; });
  }

  function getFallbackGalleryItems() {
    return [
      {
        src: 'images/service-consultation.jpg',
        alt: 'Engineer discussing a power deployment plan with a client',
        caption: 'Consultation: requirements discovery and deployment planning.'
      },
      {
        src: 'images/service-installation.jpg',
        alt: 'Technician preparing equipment for an on-site installation',
        caption: 'Installation: on-site setup and integration planning.'
      },
      {
        src: 'images/service-commissioning.jpg',
        alt: 'Control panel and monitoring display during commissioning checks',
        caption: 'Commissioning: verification and operational handover.'
      },
      {
        src: 'images/service-maintenance.jpg',
        alt: 'Technician performing a scheduled inspection on equipment',
        caption: 'Maintenance: service scheduling and lifecycle support.'
      }
    ];
  }

  function injectGalleryThumbsFromItems(thumbsRoot, items) {
    thumbsRoot.innerHTML = '';

    items.forEach(function (it, idx) {
      var btn = document.createElement('button');
      btn.className = 'thumb' + (idx === 0 ? ' thumb--active' : '');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(idx === 0));

      var img = document.createElement('img');
      img.src = it.src;
      img.alt = it.alt || '';
      img.loading = 'lazy';
      img.setAttribute('data-caption', it.caption || '');

      btn.appendChild(img);
      thumbsRoot.appendChild(btn);
    });
  }

  // -----------------------------
  // Services: FAQ accordion
  // -----------------------------
  function initFAQ() {
    var faq = $('.faq');
    if (!faq) return;

    var items = $$('.faq__item', faq);
    if (items.length === 0) return;

    items.forEach(function (item, idx) {
      var btn = $('.faq__q', item);
      var panel = $('.faq__a', item);

      if (!btn || !panel) return;

      var panelId = panel.id || ('faq-panel-' + (idx + 1));
      panel.id = panelId;

      btn.type = 'button';
      btn.setAttribute('aria-controls', panelId);
      btn.setAttribute('aria-expanded', 'false');

      panel.hidden = true;

      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        panel.hidden = expanded;
      });
    });
  }

  // -----------------------------
  // Contact: form validation
  // -----------------------------
  function initContactValidation() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    var errorSummary = document.getElementById('errorSummary');
    var errorList = document.getElementById('errorList');
    var success = document.getElementById('formSuccess');

    var fullName = document.getElementById('fullName');
    var email = document.getElementById('email');
    var message = document.getElementById('message');

    if (!fullName || !email || !message) return;

    form.addEventListener('submit', function (e) {
      if (success) success.hidden = true;

      var errors = [];
      errors = errors.concat(validateFullName(fullName));
      errors = errors.concat(validateEmail(email));
      errors = errors.concat(validateMessage(message));

      if (errors.length > 0) {
        e.preventDefault();
        showErrorSummary(errors);
        if (errorSummary) errorSummary.focus();
        return;
      }

      // Demo: no backend, show success without reloading
      e.preventDefault();
      clearErrorSummary();
      if (success) {
        success.hidden = false;
        success.focus();
      }
      form.reset();
      clearFieldError(fullName);
      clearFieldError(email);
      clearFieldError(message);
    });

    [fullName, email, message].forEach(function (field) {
      field.addEventListener('blur', function () {
        validateOne(field);
      });
      field.addEventListener('input', function () {
        validateOne(field, true); // silent
      });
    });

    function validateOne(field, silent) {
      if (field === fullName) validateFullName(field, silent);
      if (field === email) validateEmail(field, silent);
      if (field === message) validateMessage(field, silent);
    }

    function validateFullName(el, silent) {
      var v = (el.value || '').trim();
      if (!v) return setFieldError(el, 'Full name is required.', silent);
      return clearFieldError(el);
    }

    function validateEmail(el, silent) {
      var v = (el.value || '').trim();
      if (!v) return setFieldError(el, 'Email address is required.', silent);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        return setFieldError(el, 'Enter a valid email address (e.g., name@example.com).', silent);
      }
      return clearFieldError(el);
    }

    function validateMessage(el, silent) {
      var v = (el.value || '').trim();
      if (!v) return setFieldError(el, 'Project summary is required.', silent);
      if (v.length < 20) return setFieldError(el, 'Project summary must be at least 20 characters.', silent);
      return clearFieldError(el);
    }

    function setFieldError(el, msg, silent) {
      var errorEl = document.getElementById(el.id + '-error');
      el.setAttribute('aria-invalid', 'true');

      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.hidden = false;
        if (!silent) errorEl.setAttribute('role', 'alert');
        else errorEl.removeAttribute('role');
      }
      return [{ fieldId: el.id, message: msg }];
    }

    function clearFieldError(el) {
      var errorEl = document.getElementById(el.id + '-error');
      el.removeAttribute('aria-invalid');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.hidden = true;
        errorEl.removeAttribute('role');
      }
      return [];
    }

    function showErrorSummary(errors) {
      if (!errorSummary || !errorList) return;

      errorList.innerHTML = '';
      errors.forEach(function (err) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + err.fieldId;
        a.className = 'link';
        a.textContent = err.message;

        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          var target = document.getElementById(err.fieldId);
          if (target) target.focus();
        });

        li.appendChild(a);
        errorList.appendChild(li);
      });

      errorSummary.hidden = false;
      errorSummary.setAttribute('aria-live', 'assertive');
    }

    function clearErrorSummary() {
      if (errorSummary) errorSummary.hidden = true;
      if (errorList) errorList.innerHTML = '';
    }
  }

  // -----------------------------
  // Init
  // -----------------------------
  initNav();
  initYear();
  initServicesGallery();
  initFAQ();
  initContactValidation();
})();