window.dataLayer = window.dataLayer || [];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const header = document.querySelector('[data-header]');
const navToggle = document.querySelector('[data-nav-toggle]');
const nav = document.querySelector('[data-nav]');
const mobileNavQuery = window.matchMedia('(max-width: 767px)');

if (header && navToggle && nav) {
  const toggleLabel = navToggle.querySelector('[data-nav-toggle-label]');

  const syncNavInert = () => {
    if (!mobileNavQuery.matches) {
      nav.removeAttribute('inert');
      return;
    }

    if (header.dataset.open === 'true') {
      nav.removeAttribute('inert');
    } else {
      nav.setAttribute('inert', '');
    }
  };

  const syncToggleLabel = (open) => {
    const label = open ? 'Close menu' : 'Open menu';
    navToggle.setAttribute('aria-label', label);
    if (toggleLabel) toggleLabel.textContent = label;
  };

  const getHeaderBarHeight = () => {
    const bar = header.querySelector('.site-header__bar');
    return bar ? bar.offsetHeight : header.offsetHeight;
  };

  const clearScrollLock = () => {
    document.documentElement.style.removeProperty('overflow');
    document.body.style.removeProperty('overflow');
    document.body.style.removeProperty('padding-top');
  };

  const setOpen = (open) => {
    const lockScroll = open && mobileNavQuery.matches;

    if (lockScroll) {
      // Reserve space so switching sticky → fixed does not jump page content.
      document.body.style.paddingTop = `${getHeaderBarHeight()}px`;
    } else {
      clearScrollLock();
    }

    header.dataset.open = open ? 'true' : 'false';
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');

    if (lockScroll) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    }

    syncToggleLabel(open);
    syncNavInert();
  };

  syncToggleLabel(false);
  syncNavInert();

  if (typeof mobileNavQuery.addEventListener === 'function') {
    mobileNavQuery.addEventListener('change', () => {
      if (!mobileNavQuery.matches) setOpen(false);
      else syncNavInert();
    });
  }

  navToggle.addEventListener('click', () => {
    setOpen(header.dataset.open !== 'true');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

document.querySelectorAll('[data-scroll-to]').forEach((element) => {
  element.addEventListener('click', (event) => {
    const targetId = element.getAttribute('data-scroll-to');
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    history.replaceState(null, '', `#${targetId}`);
  });
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(input, errorElement, message) {
  if (!input || !errorElement) return;

  if (message) {
    errorElement.textContent = message;
    errorElement.hidden = false;
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', errorElement.id);
    return;
  }

  errorElement.textContent = '';
  errorElement.hidden = true;
  input.classList.remove('is-invalid');
  input.setAttribute('aria-invalid', 'false');
  input.removeAttribute('aria-describedby');
}

function validateName(value) {
  if (!value) {
    return 'Please enter your name.';
  }

  return '';
}

function validateEmail(value) {
  if (!value) {
    return 'Please enter your email address.';
  }

  if (!EMAIL_PATTERN.test(value)) {
    return 'Please enter a valid email address.';
  }

  return '';
}

function initSignupForm() {
  const form = document.querySelector('[data-signup-form]');
  if (!form || form.dataset.bound === 'true') return;

  const nameInput = form.querySelector('#signup-name');
  const emailInput = form.querySelector('#signup-email');
  const nameError = form.querySelector('#signup-name-error');
  const emailError = form.querySelector('#signup-email-error');
  const successMessage = form.querySelector('[data-signup-success]');
  const submitButton = form.querySelector('[data-signup-submit]');

  if (!nameInput || !emailInput || !nameError || !emailError || !successMessage || !submitButton) {
    return;
  }

  form.dataset.bound = 'true';

  let isSubmitting = false;

  const clearSuccess = () => {
    if (!successMessage.hidden) {
      successMessage.hidden = true;
    }
    if (submitButton.disabled && !isSubmitting) {
      submitButton.disabled = false;
    }
  };

  const runNameValidation = () => {
    const nameValue = nameInput.value.trim();
    const nameMessage = validateName(nameValue);
    setFieldError(nameInput, nameError, nameMessage);
    return { valid: !nameMessage, value: nameValue };
  };

  const runEmailValidation = () => {
    const emailValue = emailInput.value.trim();
    const emailMessage = validateEmail(emailValue);
    setFieldError(emailInput, emailError, emailMessage);
    return { valid: !emailMessage, value: emailValue };
  };

  nameInput.addEventListener('input', () => {
    clearSuccess();
    if (nameInput.getAttribute('aria-invalid') === 'true' || nameInput.value.trim()) {
      runNameValidation();
    }
  });

  emailInput.addEventListener('input', () => {
    clearSuccess();
    if (emailInput.getAttribute('aria-invalid') === 'true' || emailInput.value.trim()) {
      runEmailValidation();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (isSubmitting || submitButton.disabled) return;

    successMessage.hidden = true;

    const nameResult = runNameValidation();
    const emailResult = runEmailValidation();

    if (!nameResult.valid || !emailResult.valid) {
      const firstInvalid = !nameResult.valid ? nameInput : emailInput;
      firstInvalid.focus();
      return;
    }

    isSubmitting = true;
    submitButton.disabled = true;

    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'generate_lead', plan: 'starter' });

      successMessage.hidden = false;
      form.reset();
      setFieldError(nameInput, nameError, '');
      setFieldError(emailInput, emailError, '');
    } catch (error) {
      console.error('Signup submission failed:', error);
      successMessage.hidden = false;
      submitButton.disabled = false;
    } finally {
      isSubmitting = false;
    }
  });
}

initSignupForm();
