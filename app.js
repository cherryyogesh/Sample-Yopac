/**
 * Yopac Lab — Login Page Interactions
 * Smooth view choreography, accessible validation, password toggles,
 * edge rail progress indicator, and DNA verification pulses.
 */
(function () {
  'use strict';

  const views = {
    signin: document.getElementById('view-signin'),
    request: document.getElementById('view-request'),
    reset: document.getElementById('view-reset'),
    success: document.getElementById('view-success'),
  };

  const topCtaBtn = document.getElementById('top-cta-btn');
  const brandLink = document.getElementById('brand-link');
  const railActive = document.getElementById('rail-active');
  const railDot = document.getElementById('rail-dot');
  const toastEl = document.getElementById('toast');
  const toastMsgEl = document.getElementById('toast-message');

  let currentView = 'signin';
  let toastTimer = null;

  const RAIL_POSITIONS = {
    signin: { height: 46, dot: 46, ctaLabel: 'Request Access' },
    request: { height: 98, dot: 98, ctaLabel: 'Sign In' },
    reset: { height: 74, dot: 74, ctaLabel: 'Sign In' },
    success: { height: 158, dot: 158, ctaLabel: 'Switch Account' },
  };

  function showToast(message) {
    if (!toastEl || !toastMsgEl) return;
    toastMsgEl.textContent = message;
    toastEl.hidden = false;
    // Re-trigger gentle pop animation
    toastEl.style.animation = 'none';
    void toastEl.offsetWidth;
    toastEl.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  function clearErrors(scopeEl) {
    if (!scopeEl) return;
    scopeEl.querySelectorAll('.field-group.has-error').forEach((g) => {
      g.classList.remove('has-error');
    });
    scopeEl.querySelectorAll('.field-error').forEach((e) => {
      e.textContent = '';
    });
  }

  function setError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) {
      const group = input.closest('.field-group');
      if (group) group.classList.add('has-error');
    }
    if (err) err.textContent = message;
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  }

  function switchView(nextView) {
    if (!views[nextView]) return;
    currentView = nextView;

    Object.entries(views).forEach(([key, el]) => {
      if (!el) return;
      if (key === nextView) {
        el.hidden = false;
        clearErrors(el);
        // Restart smooth entrance animation
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
      } else {
        el.hidden = true;
      }
    });

    // Update signature vertical left rail
    const rail = RAIL_POSITIONS[nextView] || RAIL_POSITIONS.signin;
    if (railActive) railActive.style.height = `${rail.height}px`;
    if (railDot) railDot.style.top = `${rail.dot}px`;
    if (topCtaBtn) topCtaBtn.textContent = rail.ctaLabel;

    // Choreograph the 3D botanical DNA helix tilt & zoom
    if (window.YopacDNA) {
      window.YopacDNA.setView(nextView);
    }

    // Move keyboard focus softly to first input in the new view
    const firstInput = views[nextView].querySelector('input, select');
    if (firstInput && nextView !== 'signin') {
      setTimeout(() => firstInput.focus({ preventScroll: true }), 120);
    }
  }

  // Bind all view switch triggers
  document.querySelectorAll('[data-switch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView(btn.getAttribute('data-switch'));
    });
  });

  if (topCtaBtn) {
    topCtaBtn.addEventListener('click', () => {
      if (currentView === 'signin') {
        switchView('request');
      } else {
        switchView('signin');
      }
    });
  }

  if (brandLink) {
    brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      switchView('signin');
    });
  }

  // Top nav contextual info hints (keeps the login page focused and alive)
  const NAV_MESSAGES = {
    protocols: 'Lab protocols are accessible after institutional authentication.',
    assays: 'Assay dashboards and QC reports require active lab credentials.',
    models: 'Yopac Neural Models v4.2 are online inside the authenticated workspace.',
  };

  document.querySelectorAll('[data-info]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const key = link.getAttribute('data-info');
      showToast(NAV_MESSAGES[key] || 'Please sign in to access this module.');
    });
  });

  // Password show/hide toggle
  document.querySelectorAll('.pw-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.classList.toggle('is-visible', isHidden);
      btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });
  });

  // Clear field error smoothly as the user corrects input
  document.querySelectorAll('.field-input').forEach((input) => {
    input.addEventListener('input', () => {
      const group = input.closest('.field-group');
      if (group && group.classList.contains('has-error')) {
        group.classList.remove('has-error');
        const err = group.querySelector('.field-error');
        if (err) err.textContent = '';
      }
    });
  });

  // Sign In submission flow
  const signinForm = document.getElementById('signin-form');
  const signinSubmit = document.getElementById('signin-submit');

  const ROLE_LABELS = {
    admin: 'Hospital Admin',
    reception: 'Receptionist',
    doctor: 'Doctor',
    nursing: 'Nurse',
    laboratory: 'Lab Technician',
    billing: 'Billing Executive',
    pharmacy: 'Pharmacist',
  };

  function isNursingDisabled() {
    try {
      const raw = localStorage.getItem('yopac_hms_modules_v1');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return parsed && parsed.nursing === false;
    } catch {
      return false;
    }
  }

  if (signinForm) {
    signinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(signinForm);

      const roleKey = document.getElementById('signin-role').value;
      const roleLabel = ROLE_LABELS[roleKey] || roleKey;
      const username = document.getElementById('signin-username').value.trim();
      const password = document.getElementById('signin-password').value;
      let valid = true;

      if (!username) {
        setError('signin-username', 'signin-username-error', 'Enter your username.');
        valid = false;
      } else if (username.length < 3) {
        setError('signin-username', 'signin-username-error', 'Username must be at least 3 characters.');
        valid = false;
      }

      if (!password) {
        setError('signin-password', 'signin-password-error', 'Enter your password to continue.');
        valid = false;
      } else if (password.length < 6) {
        setError('signin-password', 'signin-password-error', 'Password must be at least 6 characters.');
        valid = false;
      }

      if (!valid) return;

      // Respect Hospital Admin's Dashboard & Module Management setting
      if (roleKey === 'nursing' && isNursingDisabled()) {
        setError(
          'signin-username',
          'signin-username-error',
          'The Nursing Dashboard is currently disabled by the Hospital Administrator. Existing records remain preserved.'
        );
        showToast('Nursing Dashboard is currently disabled by Admin.');
        return;
      }

      // Also check if Admin created a custom @username in Hospital Admin → Staff & Roles (demo persistence)
      let matchedStaff = null;
      try {
        const customStaff = JSON.parse(localStorage.getItem('yopac_hms_staff_logins_v1') || 'null');
        if (Array.isArray(customStaff)) {
          matchedStaff = customStaff.find(
            (s) => s.username && s.username.toLowerCase() === username.toLowerCase()
          );
          if (matchedStaff && matchedStaff.status === 'Inactive') {
            setError('signin-username', 'signin-username-error', `Account @${username} is deactivated by Hospital Admin.`);
            showToast('This employee account is deactivated.');
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }

      signinSubmit.classList.add('is-loading');
      if (window.YopacDNA) window.YopacDNA.triggerPulse();

      try {
        localStorage.setItem(
          'yopac_hms_session_v1',
          JSON.stringify({
            role: roleKey,
            roleLabel,
            username: matchedStaff ? matchedStaff.name : username,
            handle: username,
            remember: document.getElementById('remember-me').checked,
            loginAt: new Date().toISOString(),
          })
        );
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }

      setTimeout(() => {
        signinSubmit.classList.remove('is-loading');
        showToast(`Redirecting to ${roleLabel} dashboard...`);
        window.location.href = `dashboard.html?role=${encodeURIComponent(roleKey)}`;
      }, 650);
    });
  }

  // Request Access submission flow
  const requestForm = document.getElementById('request-form');
  const reqSubmit = document.getElementById('req-submit');

  if (requestForm) {
    requestForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(requestForm);

      const name = document.getElementById('req-name').value.trim();
      const email = document.getElementById('req-email').value.trim();
      const org = document.getElementById('req-org').value.trim();
      let valid = true;

      if (!name) {
        setError('req-name', 'req-name-error', 'Please enter your full name.');
        valid = false;
      }
      if (!email || !isValidEmail(email)) {
        setError('req-email', 'req-email-error', 'Enter a valid institutional email.');
        valid = false;
      }
      if (!org) {
        setError('req-org', 'req-org-error', 'Enter your lab or department name.');
        valid = false;
      }

      if (!valid) return;

      reqSubmit.classList.add('is-loading');
      if (window.YopacDNA) window.YopacDNA.triggerPulse();

      setTimeout(() => {
        reqSubmit.classList.remove('is-loading');
        document.getElementById('success-eyebrow').textContent = 'Request Received';
        document.getElementById('success-headline').textContent = 'Verification pending';
        document.getElementById('success-copy').textContent =
          `Thank you, ${name}. Our lab administrator will verify your ${org} affiliation and email credentials.`;
        document.getElementById('success-identity').textContent = `${name} · ${email}`;
        switchView('success');
        showToast('Access request submitted for review.');
      }, 900);
    });
  }

  // Reset Password submission flow
  const resetForm = document.getElementById('reset-form');
  const resetSubmit = document.getElementById('reset-submit');

  if (resetForm) {
    resetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(resetForm);

      const email = document.getElementById('reset-email').value.trim();
      if (!email || !isValidEmail(email)) {
        setError('reset-email', 'reset-email-error', 'Enter a valid registered email address.');
        return;
      }

      resetSubmit.classList.add('is-loading');
      if (window.YopacDNA) window.YopacDNA.triggerPulse();

      setTimeout(() => {
        resetSubmit.classList.remove('is-loading');
        showToast(`Recovery link sent to ${email}`);
        switchView('signin');
      }, 850);
    });
  }

  // Return from success screen
  const returnBtn = document.getElementById('success-return-btn');
  if (returnBtn) {
    returnBtn.addEventListener('click', () => {
      switchView('signin');
    });
  }

  // Subtle sunlit specular reflection glide across the glass-marble card
  const glassPanels = document.querySelectorAll('.auth-form, .success-details');
  window.addEventListener(
    'pointermove',
    (e) => {
      glassPanels.forEach((panel) => {
        if (panel.offsetParent === null) return;
        const rect = panel.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
        const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
        panel.style.setProperty('--gx', `${Math.max(-20, Math.min(120, x))}%`);
        panel.style.setProperty('--gy', `${Math.max(-20, Math.min(120, y))}%`);
      });
    },
    { passive: true }
  );
})();
