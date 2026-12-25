/**
 * YOPAC Hospital Management System — App Shell Controller
 * Manages routing across all 7 dashboards, sidebar rendering, Admin module
 * visibility rules, modals, notifications, search, and interactive mock flows.
 */
(function () {
  'use strict';

  const { ICONS, DASHBOARDS, DATA, saveModuleFlags, saveAccessMatrix, escapeHtml, formatINR } =
    window.YopacHMSData;
  const { renderAdmin, renderReception, renderDoctor, renderNursing, statusBadge } =
    window.YopacViewsCore;
  const { renderLaboratory, renderBilling, renderPharmacy } = window.YopacViewsOps;

  const state = (window.YopacHMSState = {
    role: 'admin',
    section: 'overview',
    globalQuery: '',
    selectedPatient: DATA.patients[0].uhid,
    adminDueTab: 'customer',
    adminMoveTab: 'slow',
    expandedMenus: { invoices: false, cashbank: false },
  });

  // Read initial role from URL or saved login session
  function resolveInitialRole() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('role');
    if (fromUrl && DASHBOARDS[fromUrl]) {
      if (fromUrl === 'nursing' && !DATA.moduleFlags.nursing) return 'admin';
      return fromUrl;
    }
    try {
      const saved = JSON.parse(localStorage.getItem('yopac_hms_session_v1') || 'null');
      if (saved && DASHBOARDS[saved.role]) {
        if (saved.role === 'nursing' && !DATA.moduleFlags.nursing) return 'admin';
        return saved.role;
      }
    } catch {
      // Ignore storage errors
    }
    return 'admin';
  }

  state.role = resolveInitialRole();
  const initSec = new URLSearchParams(window.location.search).get('sec');
  if (initSec) {
    state.section = initSec;
    if (initSec.startsWith('invoices')) state.expandedMenus.invoices = true;
    if (initSec.startsWith('cashbank')) state.expandedMenus.cashbank = true;
  }

  // DOM refs
  const workspace = document.getElementById('workspace');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarNav = document.getElementById('sidebar-nav');
  const switcherSelect = document.getElementById('dashboard-switcher-select');
  const sidebarRoleBadge = document.getElementById('sidebar-role-badge');
  const crumbRole = document.getElementById('crumb-role');
  const crumbSection = document.getElementById('crumb-section');
  const topbarAvatar = document.getElementById('topbar-avatar');
  const topbarUserName = document.getElementById('topbar-user-name');
  const topbarUserRole = document.getElementById('topbar-user-role');
  const menuUserName = document.getElementById('menu-user-name');
  const menuUserId = document.getElementById('menu-user-id');
  const globalSearchInput = document.getElementById('global-search-input');

  const notifBtn = document.getElementById('notif-btn');
  const notifPanel = document.getElementById('notif-panel');
  const notifList = document.getElementById('notif-list');
  const notifDot = document.getElementById('notif-dot');
  const profileBtn = document.getElementById('profile-btn');
  const profileMenu = document.getElementById('profile-menu');

  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalFoot = document.getElementById('modal-foot');

  const toastEl = document.getElementById('hms-toast');
  const toastText = document.getElementById('hms-toast-text');
  let toastTimer = null;

  function toast(msg) {
    toastText.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  function openModal(title, bodyHtml, footHtml) {
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modalFoot.innerHTML =
      footHtml ||
      '<button type="button" class="btn" data-close-modal>Close</button>';
    modalOverlay.hidden = false;
  }

  function closeModal() {
    modalOverlay.hidden = true;
  }

  function renderSwitcher() {
    switcherSelect.innerHTML = Object.keys(DASHBOARDS)
      .filter((k) => Boolean(DATA.moduleFlags[k]))
      .map(
        (k) =>
          `<option value="${k}" ${k === state.role ? 'selected' : ''}>${escapeHtml(
            DASHBOARDS[k].shortName
          )}</option>`
      )
      .join('');
  }

  function renderSidebar() {
    const d = DASHBOARDS[state.role];
    sidebarRoleBadge.textContent = d.badge;
    const sq = (document.getElementById('sidebar-search-input')?.value || '').trim().toLowerCase();
    sidebarNav.innerHTML = d.nav
      .filter((item) => {
        if (!sq || item.section) return true;
        if (item.label.toLowerCase().includes(sq)) return true;
        if (item.children && item.children.some((c) => c.label.toLowerCase().includes(sq))) return true;
        return false;
      })
      .map((item) => {
        if (item.section) {
          return `<div class="nav-section-label">${escapeHtml(item.section)}</div>`;
        }
        if (item.children && item.children.length) {
          const childActive = item.children.some((c) => c.id === state.section);
          const isOpen = Boolean(state.expandedMenus[item.id] || childActive || sq);
          return `
            <button type="button" class="nav-item ${childActive ? 'is-active' : ''} ${isOpen ? 'is-expanded' : ''}" data-parent="${escapeHtml(item.id)}" aria-expanded="${isOpen}">
              ${ICONS[item.icon] || ''}
              <span>${escapeHtml(item.label)}</span>
              <svg class="nav-parent-caret" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <div class="nav-submenu" ${isOpen ? '' : 'hidden'}>
              ${item.children
                .map((c) => {
                  const ca = c.id === state.section ? 'is-active' : '';
                  return `<button type="button" class="nav-subitem ${ca}" data-sec="${escapeHtml(c.id)}">${ICONS[c.icon] || ''}<span>${escapeHtml(c.label)}</span></button>`;
                })
                .join('')}
            </div>`;
        }
        const active = item.id === state.section ? 'is-active' : '';
        const bCls = item.badgeClass ? ` ${item.badgeClass}` : '';
        return `
          <button type="button" class="nav-item ${active}" data-sec="${escapeHtml(item.id)}" title="${escapeHtml(item.label)}">
            ${ICONS[item.icon] || ''}
            <span>${escapeHtml(item.label)}</span>
            ${item.badge ? `<span class="nav-badge${bCls}">${escapeHtml(item.badge)}</span>` : ''}
          </button>`;
      })
      .join('');
  }

  function renderHeader() {
    const d = DASHBOARDS[state.role];
    let sessionUser = null;
    try {
      sessionUser = JSON.parse(localStorage.getItem('yopac_hms_session_v1') || 'null');
    } catch {
      sessionUser = null;
    }

    const displayName =
      sessionUser && sessionUser.role === state.role && sessionUser.username
        ? sessionUser.username
        : d.defaultUser.name;
    const initials = displayName
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('') || d.defaultUser.initials;

    topbarAvatar.textContent = initials;
    topbarAvatar.classList.toggle('teal', state.role === 'doctor' || state.role === 'laboratory');
    topbarUserName.textContent = displayName;
    topbarUserRole.textContent = d.defaultUser.role;
    menuUserName.textContent = displayName;
    menuUserId.textContent = `Emp ID: ${d.defaultUser.empId}`;

    crumbRole.textContent = d.shortName;
    const navMatch = d.nav.find((n) => n.id === state.section);
    crumbSection.textContent = navMatch ? navMatch.label : 'Overview';
  }

  function renderNotifications() {
    const unread = DATA.notifications.filter((n) => n.unread).length;
    notifDot.hidden = unread === 0;
    notifList.innerHTML = DATA.notifications
      .map(
        (n) => `
        <div class="notif-item ${n.unread ? 'unread' : ''}">
          <span class="notif-title">${escapeHtml(n.title)}</span>
          <span class="notif-meta">${escapeHtml(n.meta)}</span>
        </div>`
      )
      .join('');
  }

  function renderWorkspace() {
    if (state.role === 'nursing' && !DATA.moduleFlags.nursing) {
      state.role = 'admin';
      state.section = 'modules';
      toast('Nursing Dashboard is disabled. Redirected to Module Management.');
    }

    // Apply unified YOPAC sunlit botanical frosted-glass theme across ALL 7 dashboards
    // (Zero navy flash on refresh; Admin-exclusive tabs & shortcut toggled via is-admin-role)
    const isAdmin = state.role === 'admin';
    document.body.classList.add('admin-botanical');
    document.body.classList.toggle('is-admin-role', isAdmin);
    const logoImg = document.getElementById('sidebar-logo-img');
    if (logoImg) {
      logoImg.src = document.body.classList.contains('sidebar-collapsed')
        ? 'assets/yopac-symbol.png'
        : 'assets/yopac-logo-login.png';
    }
    document.querySelectorAll('.top-tab-btn').forEach((btn) => {
      btn.classList.toggle('is-active', isAdmin && btn.getAttribute('data-top-sec') === state.section);
    });

    const renderers = {
      admin: (sec) => (window.YopacAdminView ? window.YopacAdminView.renderAdminPage(sec) : renderAdmin(sec)),
      reception: (sec) => (window.YopacRoleClinical ? window.YopacRoleClinical.renderReception(sec) : renderReception(sec)),
      doctor: (sec) => (window.YopacRoleClinical ? window.YopacRoleClinical.renderDoctor(sec) : renderDoctor(sec)),
      nursing: (sec) => (window.YopacRoleClinical ? window.YopacRoleClinical.renderNursing(sec) : renderNursing(sec)),
      laboratory: (sec) => (window.YopacRoleOps ? window.YopacRoleOps.renderLaboratory(sec) : renderLaboratory(sec)),
      billing: (sec) => (window.YopacRoleOps ? window.YopacRoleOps.renderBilling(sec) : renderBilling(sec)),
      pharmacy: (sec) => (window.YopacRoleOps ? window.YopacRoleOps.renderPharmacy(sec) : renderPharmacy(sec)),
    };

    const fn = renderers[state.role] || renderers.admin;
    workspace.innerHTML = fn(state.section);
    renderSwitcher();
    renderSidebar();
    renderHeader();
    bindViewEvents();
  }

  function navigate(role, section = 'overview') {
    if (role === 'nursing' && !DATA.moduleFlags.nursing) {
      toast('Nursing Dashboard is currently disabled by Hospital Admin.');
      return;
    }
    state.role = DASHBOARDS[role] ? role : 'admin';
    state.section = section;
    const url = new URL(window.location.href);
    url.searchParams.set('role', state.role);
    window.history.replaceState({}, '', url.toString());
    sidebar.classList.remove('is-open');
    sidebarBackdrop.classList.remove('is-open');
    renderWorkspace();
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.YopacChatbot) window.YopacChatbot.syncRole();
  }

  window.YopacHMSNavigate = navigate;

  function toggleNursingModule(enable) {
    DATA.moduleFlags.nursing = Boolean(enable);
    saveModuleFlags(DATA.moduleFlags);
    DATA.activityLogs.unshift({
      actor: 'Dr. Ananya Rao',
      role: 'Admin',
      action: `${enable ? 'Restored' : 'Disabled'} optional Nursing Dashboard (records preserved)`,
      time: 'Just now',
      dot: enable ? 'teal' : 'amber',
    });
    toast(
      enable
        ? 'Nursing Dashboard restored to employee navigation.'
        : 'Nursing Dashboard disabled & hidden. All patient records remain safe.'
    );
    renderWorkspace();
  }

  function bindViewEvents() {
    // Generic inline role/section navigation buttons
    workspace.querySelectorAll('[data-nav-role]').forEach((el) => {
      el.addEventListener('click', () => {
        navigate(el.getAttribute('data-nav-role'), el.getAttribute('data-nav-sec') || 'overview');
      });
    });

    // Upgraded Clinical & Front-Desk Dashboards (Reception, Doctor, Nursing)
    if (window.YopacRoleClinical && ['reception', 'doctor', 'nursing'].includes(state.role)) {
      window.YopacRoleClinical.bindEvents(state.role, workspace, renderWorkspace, openModal, closeModal, toast);
      return;
    }

    // Upgraded Operations Dashboards (Laboratory, Treatment Billing, Pharmacy)
    if (window.YopacRoleOps && ['laboratory', 'billing', 'pharmacy'].includes(state.role)) {
      window.YopacRoleOps.bindEvents(state.role, workspace, renderWorkspace, openModal, closeModal, toast);
      return;
    }

    // Inline filter inputs stay synced with globalQuery
    ['emp-filter-input', 'rx-search-input', 'lab-filter-input', 'bill-filter-input'].forEach((id) => {
      const inp = document.getElementById(id);
      if (inp) {
        inp.addEventListener('input', () => {
          state.globalQuery = inp.value;
          globalSearchInput.value = inp.value;
          const pos = inp.selectionStart;
          renderWorkspace();
          const refreshed = document.getElementById(id);
          if (refreshed) {
            refreshed.focus();
            refreshed.setSelectionRange(pos, pos);
          }
        });
      }
    });

    // Bind unified Hospital Administration & Control Centre (8 tabs)
    if (window.YopacHospitalAdmin && state.role === 'admin' && state.section === 'hospital-admin') {
      window.YopacHospitalAdmin.bindEvents(workspace, renderWorkspace, openModal, closeModal, toast);
    }

    // Bind Control Center split panel (Business Profile, Users, Product/Sale/Order Settings, Prefixes, Plans, Refer)
    if (
      window.YopacAdminControl &&
      state.role === 'admin' &&
      ['control', 'modules', 'employees', 'settings', 'logs'].includes(state.section)
    ) {
      window.YopacAdminControl.bindEvents(workspace, renderWorkspace, openModal, closeModal, toast);
    }

    // Bind the 4 Invoice sub-page interactive controls (Sales / Purchases / Returns)
    if (window.YopacAdminInvoices && state.role === 'admin' && state.section.startsWith('invoices')) {
      window.YopacAdminInvoices.bindEvents(workspace, renderWorkspace, openModal, closeModal, toast);
    }

    // Bind the 10 Admin Ops pages interactive controls
    if (window.YopacAdminOps && state.role === 'admin') {
      window.YopacAdminOps.bindEvents(workspace, renderWorkspace, openModal, closeModal, toast);
    }

    // Admin Image 2 widget tabs & actions
    workspace.querySelectorAll('[data-admin-due]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.adminDueTab = btn.getAttribute('data-admin-due');
        renderWorkspace();
      });
    });

    workspace.querySelectorAll('[data-admin-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.adminMoveTab = btn.getAttribute('data-admin-move');
        renderWorkspace();
      });
    });

    workspace.querySelectorAll('[data-admin-add-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toast(`Payment entry opened for ${btn.getAttribute('data-admin-add-pay')} (mock).`);
      });
    });

    workspace.querySelectorAll('[data-admin-remind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toast(`Payment reminder queued for ${btn.getAttribute('data-admin-remind')} (UI preview).`);
      });
    });

    workspace.querySelectorAll('[data-admin-followup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toast(`Refill follow-up logged for ${btn.getAttribute('data-admin-followup')}.`);
      });
    });

    // Admin Module Toggles
    const quickNursing = document.getElementById('quick-toggle-nursing');
    if (quickNursing) {
      quickNursing.addEventListener('click', () => toggleNursingModule(!DATA.moduleFlags.nursing));
    }

    workspace.querySelectorAll('.module-toggle-input').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.getAttribute('data-module-key');
        if (key === 'nursing') toggleNursingModule(chk.checked);
      });
    });

    // Admin Access Matrix checkboxes
    workspace.querySelectorAll('.access-check').forEach((chk) => {
      chk.addEventListener('change', () => {
        const emp = chk.getAttribute('data-emp');
        const mod = chk.getAttribute('data-mod');
        const list = new Set(DATA.accessMatrix[emp] || []);
        if (chk.checked) list.add(mod);
        else list.delete(mod);
        DATA.accessMatrix[emp] = Array.from(list);
        saveAccessMatrix(DATA.accessMatrix);
        toast(`Updated ${mod} access for ${emp}`);
      });
    });

    // Admin Add Employee modal
    const addEmpBtn = document.getElementById('admin-add-emp-btn');
    if (addEmpBtn) {
      addEmpBtn.addEventListener('click', () => {
        openModal(
          'Add Hospital Employee (Mock)',
          `<form id="modal-emp-form" class="form-grid">
            <div class="form-field"><label>Full Name *</label><input class="input" name="name" required placeholder="e.g. Dr. Kiran Rao" /></div>
            <div class="form-field"><label>Role</label><select class="select" name="role"><option>Doctor</option><option>Receptionist</option><option>Nurse</option><option>Lab Technician</option><option>Billing Executive</option><option>Pharmacist</option></select></div>
            <div class="form-field"><label>Department</label><input class="input" name="dept" placeholder="Cardiology / OPD" /></div>
            <div class="form-field"><label>Shift</label><select class="select" name="shift"><option>Morning</option><option>Evening</option><option>Night Shift</option><option>General</option></select></div>
          </form>`,
          `<button type="button" class="btn" data-close-modal>Cancel</button>
           <button type="submit" form="modal-emp-form" class="btn btn-teal">Add Employee</button>`
        );
        document.getElementById('modal-emp-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          DATA.employees.unshift({
            id: `YPC-0${60 + DATA.employees.length}`,
            name: fd.get('name').trim(),
            role: fd.get('role'),
            dept: fd.get('dept').trim() || 'General',
            shift: fd.get('shift'),
            status: 'Active',
          });
          closeModal();
          toast(`Added ${fd.get('name')} to staff roster.`);
          renderWorkspace();
        });
      });
    }

    // Admin Export CSV toast & Settings form
    const exportBtn = document.getElementById('admin-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => toast('CSV preview prepared (frontend demo only).'));
    }

    const settingsForm = document.getElementById('admin-settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(settingsForm);
        Object.assign(DATA.hospitalSettings, {
          name: fd.get('name'),
          branch: fd.get('branch'),
          regNo: fd.get('regNo'),
          abhaFacilityId: fd.get('abhaFacilityId'),
          phone: fd.get('phone'),
          email: fd.get('email'),
          gstin: fd.get('gstin'),
        });
        toast('Hospital settings saved (session state).');
      });
    }

    // Reception: New patient registration
    const regForm = document.getElementById('reception-reg-form');
    if (regForm) {
      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(regForm);
        const seq = 1042 + DATA.patients.length;
        const uhid = `UHID-YPC-2026-${seq}`;
        const opd = `OPD-0${18 + DATA.patients.length}`;
        const abhaVal = (fd.get('abha') || '').trim();
        DATA.patients.unshift({
          uhid,
          opd,
          name: fd.get('name').trim(),
          age: Number(fd.get('age')) || 30,
          gender: fd.get('gender'),
          phone: fd.get('phone').trim(),
          abha: abhaVal || 'Pending KYC',
          abhaStatus: abhaVal ? 'Linked' : 'Pending',
          dept: fd.get('dept'),
          doctor: fd.get('doctor'),
          visitTime: 'Just now',
          status: 'Waiting',
          ward: 'OPD Waiting',
          complaint: fd.get('complaint').trim() || 'General OPD consultation',
          history: ['New registration (no prior history entered)'],
          vitals: { bp: '120/80', temp: '98.6', pulse: '76', spo2: '99' },
        });
        toast(`Registered ${fd.get('name')} — ${uhid} (${opd})`);
        navigate('reception', 'queue');
      });
    }

    // Reception: Link mock ABHA
    workspace.querySelectorAll('[data-link-abha]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pt = DATA.patients.find((p) => p.uhid === btn.getAttribute('data-link-abha'));
        if (!pt) return;
        pt.abha = `91-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`;
        pt.abhaStatus = 'Linked';
        toast(`Mock ABHA linked for ${pt.name}`);
        renderWorkspace();
      });
    });

    // Reception: Patient summary modal
    workspace.querySelectorAll('[data-patient-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pt = DATA.patients.find((p) => p.uhid === btn.getAttribute('data-patient-view'));
        if (!pt) return;
        openModal(
          `${pt.name} — Patient Summary`,
          `<div class="form-grid">
            <div><span class="cell-sub">UHID</span><strong class="mono">${escapeHtml(pt.uhid)}</strong></div>
            <div><span class="cell-sub">OPD Token</span><strong class="mono">${escapeHtml(pt.opd)}</strong></div>
            <div><span class="cell-sub">ABHA ID</span><strong class="mono">${escapeHtml(pt.abha)}</strong></div>
            <div><span class="cell-sub">Assigned Doctor</span><strong>${escapeHtml(pt.doctor)}</strong></div>
            <div style="grid-column:1/-1;"><span class="cell-sub">Complaint</span><div>${escapeHtml(pt.complaint)}</div></div>
          </div>`
        );
      });
    });

    // Doctor: select patient in queue
    workspace.querySelectorAll('[data-select-patient]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedPatient = btn.getAttribute('data-select-patient');
        renderWorkspace();
      });
    });

    const consultForm = document.getElementById('doc-consult-form');
    if (consultForm) {
      consultForm.addEventListener('submit', (e) => {
        e.preventDefault();
        toast('Consultation & diagnosis note saved (frontend mock).');
        consultForm.reset();
      });
    }

    const newRxBtn = document.getElementById('doc-new-rx-btn');
    if (newRxBtn) {
      newRxBtn.addEventListener('click', () => {
        const pt = DATA.patients.find((p) => p.uhid === state.selectedPatient) || DATA.patients[0];
        openModal(
          `Write Prescription — ${pt.name}`,
          `<form id="modal-rx-form" class="form-grid">
            <div class="form-field span-2"><label>Medications &amp; Dosage *</label><textarea class="textarea" name="meds" required placeholder="e.g. Amoxyclav 625mg (10), Paracetamol 650mg (10)"></textarea></div>
            <div class="form-field"><label>Estimated Pharmacy Total (₹)</label><input class="input" type="number" name="total" value="380" /></div>
          </form>`,
          `<button type="button" class="btn" data-close-modal>Cancel</button>
           <button type="submit" form="modal-rx-form" class="btn btn-teal">Send to Pharmacy</button>`
        );
        document.getElementById('modal-rx-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          DATA.pharmacyRx.unshift({
            id: `RX-${885 + DATA.pharmacyRx.length}`,
            patient: pt.name,
            uhid: pt.uhid,
            doctor: pt.doctor,
            meds: fd.get('meds').trim(),
            total: Number(fd.get('total')) || 250,
            status: 'Pending',
          });
          closeModal();
          toast(`Prescription sent to Pharmacy for ${pt.name}.`);
          renderWorkspace();
        });
      });
    }

    const newOrderBtn = document.getElementById('doc-new-order-btn');
    if (newOrderBtn) {
      newOrderBtn.addEventListener('click', () => {
        const pt = DATA.patients.find((p) => p.uhid === state.selectedPatient) || DATA.patients[0];
        openModal(
          `Order Lab / Radiology — ${pt.name}`,
          `<form id="modal-lab-order" class="form-grid">
            <div class="form-field span-2"><label>Investigation Panel</label><select class="select" name="test"><option>CBC (Complete Blood Count)</option><option>LFT (Liver Function Test)</option><option>Thyroid Profile (T3, T4, TSH)</option><option>Histopathology Biopsy</option><option>Chest X-Ray (PA View)</option></select></div>
            <div class="form-field"><label>Priority</label><select class="select" name="priority"><option>Normal</option><option>Urgent</option><option>STAT</option></select></div>
          </form>`,
          `<button type="button" class="btn" data-close-modal>Cancel</button>
           <button type="submit" form="modal-lab-order" class="btn btn-teal">Submit Order</button>`
        );
        document.getElementById('modal-lab-order').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          DATA.labOrders.unshift({
            id: `LAB-${2607 + DATA.labOrders.length}`,
            sampleId: `SMP-${9050 + DATA.labOrders.length}`,
            patient: pt.name,
            uhid: pt.uhid,
            doctor: pt.doctor,
            test: fd.get('test'),
            category: 'Ordered OPD',
            sampleType: 'Pending Collection',
            priority: fd.get('priority'),
            status: 'Requested',
            requestedAt: 'Just now',
            params: [{ name: 'Primary Value', value: '', unit: '—', range: 'Ref', flag: 'Pending' }],
          });
          closeModal();
          toast(`Lab order sent for ${pt.name}.`);
          renderWorkspace();
        });
      });
    }

    // Nursing: MAR mark given + Update vitals + Add note
    workspace.querySelectorAll('[data-give-mar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = DATA.marList.find((x) => x.id === btn.getAttribute('data-give-mar'));
        if (!m) return;
        m.status = 'Given';
        m.givenAt = 'Just now';
        toast(`Marked ${m.med} as Given for ${m.patient}.`);
        renderWorkspace();
      });
    });

    function openVitalsModal(uhid) {
      const pt = DATA.patients.find((p) => p.uhid === uhid) || DATA.patients[0];
      openModal(
        `Update Vitals — ${pt.name}`,
        `<form id="modal-vitals-form" class="form-grid">
          <div class="form-field"><label>Blood Pressure (mmHg)</label><input class="input mono" name="bp" value="${escapeHtml(pt.vitals.bp)}" /></div>
          <div class="form-field"><label>Temperature (°F)</label><input class="input mono" name="temp" value="${escapeHtml(pt.vitals.temp)}" /></div>
          <div class="form-field"><label>Pulse Rate (bpm)</label><input class="input mono" name="pulse" value="${escapeHtml(pt.vitals.pulse)}" /></div>
          <div class="form-field"><label>SpO₂ (%)</label><input class="input mono" name="spo2" value="${escapeHtml(pt.vitals.spo2)}" /></div>
        </form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button>
         <button type="submit" form="modal-vitals-form" class="btn btn-teal">Save Vitals</button>`
      );
      document.getElementById('modal-vitals-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        pt.vitals = {
          bp: fd.get('bp').trim(),
          temp: fd.get('temp').trim(),
          pulse: fd.get('pulse').trim(),
          spo2: fd.get('spo2').trim(),
        };
        closeModal();
        toast(`Vitals updated for ${pt.name}.`);
        renderWorkspace();
      });
    }

    const recVitalsBtn = document.getElementById('nurse-record-vitals-btn');
    if (recVitalsBtn) recVitalsBtn.addEventListener('click', () => openVitalsModal(DATA.patients[2].uhid));
    workspace.querySelectorAll('[data-edit-vitals]').forEach((btn) => {
      btn.addEventListener('click', () => openVitalsModal(btn.getAttribute('data-edit-vitals')));
    });

    const addNoteBtn = document.getElementById('nurse-add-note-btn');
    if (addNoteBtn) {
      addNoteBtn.addEventListener('click', () => {
        openModal(
          'Add Nursing Note',
          `<form id="modal-note-form" class="form-grid">
            <div class="form-field span-2"><label>Patient</label><select class="select" name="patient">${DATA.patients.map((p) => `<option>${escapeHtml(p.name)}</option>`).join('')}</select></div>
            <div class="form-field span-2"><label>Clinical Observation *</label><textarea class="textarea" name="note" required placeholder="Enter nursing shift note..."></textarea></div>
          </form>`,
          `<button type="button" class="btn" data-close-modal>Cancel</button>
           <button type="submit" form="modal-note-form" class="btn btn-teal">Save Note</button>`
        );
        document.getElementById('modal-note-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          DATA.nursingNotes.unshift({
            patient: fd.get('patient'),
            bed: 'Ward',
            nurse: 'Sr. Meera Joseph',
            time: 'Just now',
            note: fd.get('note').trim(),
          });
          closeModal();
          toast('Nursing note added.');
          renderWorkspace();
        });
      });
    }

    // Laboratory actions
    workspace.querySelectorAll('[data-lab-advance]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const o = DATA.labOrders.find((x) => x.id === btn.getAttribute('data-lab-advance'));
        if (!o) return;
        o.status = o.status === 'Requested' ? 'Collected' : 'Processing';
        toast(`${o.id} moved to ${o.status}.`);
        renderWorkspace();
      });
    });

    function openLabResultModal(orderId) {
      const o = DATA.labOrders.find((x) => x.id === orderId) || DATA.labOrders[0];
      openModal(
        `Result Entry — ${o.test}`,
        `<p style="margin:0 0 12px;font-size:0.8rem;color:#64748b;">Patient: <strong>${escapeHtml(o.patient)}</strong> · Sample <span class="mono">${escapeHtml(o.sampleId)}</span></p>
         <form id="modal-lab-result" style="display:flex;flex-direction:column;gap:10px;">
           ${o.params
             .map(
               (p, idx) => `
               <div class="form-grid" style="grid-template-columns:1.2fr 1fr 0.9fr;align-items:center;">
                 <div><strong style="font-size:0.81rem;">${escapeHtml(p.name)}</strong><span class="cell-sub">Ref: ${escapeHtml(p.range)} ${escapeHtml(p.unit)}</span></div>
                 <input class="input mono" name="val_${idx}" value="${escapeHtml(p.value)}" placeholder="Value" />
                 <select class="select" name="flag_${idx}">
                   <option ${p.flag === 'Normal' ? 'selected' : ''}>Normal</option>
                   <option ${p.flag === 'High' ? 'selected' : ''}>High</option>
                   <option ${p.flag === 'Low' ? 'selected' : ''}>Low</option>
                 </select>
               </div>`
             )
             .join('')}
         </form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button>
         <button type="submit" form="modal-lab-result" class="btn btn-teal">Save Results</button>`
      );
      document.getElementById('modal-lab-result').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        o.params.forEach((p, idx) => {
          p.value = (fd.get(`val_${idx}`) || '').trim() || 'Recorded';
          p.flag = fd.get(`flag_${idx}`);
        });
        o.status = 'Result Entered';
        closeModal();
        toast(`Results saved for ${o.id}. Ready for verification.`);
        renderWorkspace();
      });
    }

    const labQuickBtn = document.getElementById('lab-quick-result-btn');
    if (labQuickBtn) labQuickBtn.addEventListener('click', () => openLabResultModal(DATA.labOrders[1].id));
    workspace.querySelectorAll('[data-lab-enter]').forEach((btn) => {
      btn.addEventListener('click', () => openLabResultModal(btn.getAttribute('data-lab-enter')));
    });

    workspace.querySelectorAll('[data-lab-verify]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const o = DATA.labOrders.find((x) => x.id === btn.getAttribute('data-lab-verify'));
        if (!o) return;
        o.status = 'Verified';
        toast(`Report ${o.id} verified & published (mock).`);
        renderWorkspace();
      });
    });

    workspace.querySelectorAll('[data-lab-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const o = DATA.labOrders.find((x) => x.id === btn.getAttribute('data-lab-view'));
        if (!o) return;
        openModal(
          `Diagnostic Report — ${o.id}`,
          `<div class="invoice-box">
            <div class="invoice-top">
              <div><strong>${escapeHtml(o.test)}</strong><div class="cell-sub">${escapeHtml(o.patient)} · ${escapeHtml(o.uhid)}</div></div>
              ${statusBadge(o.status)}
            </div>
            <table class="table"><thead><tr><th>Parameter</th><th>Result</th><th>Reference</th><th>Flag</th></tr></thead><tbody>
              ${o.params.map((p) => `<tr><td>${escapeHtml(p.name)}</td><td class="mono cell-primary">${escapeHtml(p.value || '—')} ${escapeHtml(p.unit)}</td><td class="mono">${escapeHtml(p.range)}</td><td>${statusBadge(p.flag)}</td></tr>`).join('')}
            </tbody></table>
          </div>`
        );
      });
    });

    // Billing actions
    workspace.querySelectorAll('[data-collect-inv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inv = DATA.invoices.find((i) => i.id === btn.getAttribute('data-collect-inv'));
        if (!inv) return;
        inv.paid = inv.amount;
        inv.mode = 'UPI';
        inv.status = 'Paid';
        toast(`Payment collected for ${inv.id} (${formatINR(inv.amount)}).`);
        renderWorkspace();
      });
    });

    workspace.querySelectorAll('[data-print-inv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inv = DATA.invoices.find((i) => i.id === btn.getAttribute('data-print-inv'));
        if (!inv) return;
        openModal(
          `Invoice Preview — ${inv.id}`,
          `<div class="invoice-box">
            <div class="invoice-top">
              <div><strong style="color:#0f2942;font-size:1rem;">YOPAC Hospital</strong><div class="cell-sub">${escapeHtml(DATA.hospitalSettings.branch)}</div></div>
              <div style="text-align:right;"><strong class="mono">${escapeHtml(inv.id)}</strong><div class="cell-sub">${escapeHtml(inv.date)}</div></div>
            </div>
            <div style="margin-bottom:10px;font-size:0.82rem;">Patient: <strong>${escapeHtml(inv.patient)}</strong> (<span class="mono">${escapeHtml(inv.uhid)}</span>)</div>
            <div style="font-size:0.82rem;color:#475569;margin-bottom:8px;"><strong>${escapeHtml(inv.type)}:</strong> ${escapeHtml(inv.items)}</div>
            <div class="invoice-total">Total: ${formatINR(inv.amount)} &nbsp;·&nbsp; Paid: ${formatINR(inv.paid)} (${escapeHtml(inv.status)})</div>
          </div>`,
          `<button type="button" class="btn" data-close-modal>Close</button>
           <button type="button" class="btn btn-primary" onclick="window.print()">${ICONS.print}<span>Print Preview</span></button>`
        );
      });
    });

    const newInvBtn = document.getElementById('bill-new-inv-btn');
    if (newInvBtn) {
      newInvBtn.addEventListener('click', () => {
        openModal(
          'Generate Treatment Invoice (Mock)',
          `<form id="modal-inv-form" class="form-grid">
            <div class="form-field"><label>Patient</label><select class="select" name="patient">${DATA.patients.map((p) => `<option value="${escapeHtml(p.uhid)}">${escapeHtml(p.name)}</option>`).join('')}</select></div>
            <div class="form-field"><label>Billing Category</label><select class="select" name="type"><option>OPD Consultation</option><option>Laboratory</option><option>Radiology</option><option>Procedure</option></select></div>
            <div class="form-field span-2"><label>Items / Services *</label><input class="input" name="items" required placeholder="e.g. Consultation (₹700), ECG (₹600)" /></div>
            <div class="form-field"><label>Amount (₹) *</label><input class="input mono" name="amount" type="number" required value="1300" /></div>
            <div class="form-field"><label>Payment Status</label><select class="select" name="status"><option>Paid</option><option>Pending</option><option>Partial</option></select></div>
          </form>`,
          `<button type="button" class="btn" data-close-modal>Cancel</button>
           <button type="submit" form="modal-inv-form" class="btn btn-teal">Create Invoice</button>`
        );
        document.getElementById('modal-inv-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const pt = DATA.patients.find((p) => p.uhid === fd.get('patient')) || DATA.patients[0];
          const amt = Number(fd.get('amount')) || 0;
          const st = fd.get('status');
          DATA.invoices.unshift({
            id: `INV-2026-${4106 + DATA.invoices.length}`,
            patient: pt.name,
            uhid: pt.uhid,
            type: fd.get('type'),
            items: fd.get('items').trim(),
            amount: amt,
            paid: st === 'Paid' ? amt : st === 'Partial' ? Math.round(amt * 0.5) : 0,
            mode: st === 'Pending' ? '—' : 'UPI',
            date: '24 Dec 2026',
            status: st,
          });
          closeModal();
          toast('New treatment invoice generated.');
          renderWorkspace();
        });
      });
    }

    // Pharmacy dispense & separate billing
    workspace.querySelectorAll('[data-dispense-rx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rx = DATA.pharmacyRx.find((r) => r.id === btn.getAttribute('data-dispense-rx'));
        if (!rx) return;
        rx.status = 'Dispensed';
        DATA.pharmacyBills.unshift({
          id: `PHB-${3092 + DATA.pharmacyBills.length}`,
          rxId: rx.id,
          patient: rx.patient,
          items: rx.meds.split(',').length,
          amount: rx.total,
          mode: 'UPI',
          date: '24 Dec 2026',
          status: 'Paid',
        });
        toast(`Dispensed ${rx.id} & created separate Pharmacy Bill (${formatINR(rx.total)}).`);
        renderWorkspace();
      });
    });
  }

  // Shell-level listeners (supports expandable Invoices parent + sub-items)
  sidebarNav.addEventListener('click', (e) => {
    const parentBtn = e.target.closest('[data-parent]');
    if (parentBtn) {
      const pid = parentBtn.getAttribute('data-parent');
      state.expandedMenus[pid] = !state.expandedMenus[pid];
      // If clicking Invoices or Cash & Bank while collapsed, also open first child
      if (state.expandedMenus[pid] && pid === 'invoices' && !state.section.startsWith('invoices')) {
        navigate('admin', 'invoices-sales');
      } else if (state.expandedMenus[pid] && pid === 'cashbank' && !state.section.startsWith('cashbank')) {
        navigate('admin', 'cashbank-accounts');
      } else {
        renderSidebar();
      }
      return;
    }
    const btn = e.target.closest('[data-sec]');
    if (!btn) return;
    navigate(state.role, btn.getAttribute('data-sec'));
  });

  switcherSelect.addEventListener('change', () => navigate(switcherSelect.value, 'overview'));

  document.getElementById('menu-toggle-btn').addEventListener('click', () => {
    sidebar.classList.add('is-open');
    sidebarBackdrop.classList.add('is-open');
  });

  function closeSidebar() {
    sidebar.classList.remove('is-open');
    sidebarBackdrop.classList.remove('is-open');
  }
  document.getElementById('sidebar-close-btn').addEventListener('click', closeSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);

  globalSearchInput.addEventListener('input', () => {
    state.globalQuery = globalSearchInput.value;
    renderWorkspace();
  });

  document.getElementById('settings-shortcut-btn').addEventListener('click', () => {
    navigate('admin', 'settings');
  });
  document.getElementById('menu-settings-btn').addEventListener('click', () => {
    profileMenu.hidden = true;
    navigate('admin', 'settings');
  });
  document.getElementById('menu-modules-btn').addEventListener('click', () => {
    profileMenu.hidden = true;
    navigate('admin', 'modules');
  });

  notifBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    profileMenu.hidden = true;
    notifPanel.hidden = !notifPanel.hidden;
  });

  document.getElementById('notif-mark-read').addEventListener('click', () => {
    DATA.notifications.forEach((n) => (n.unread = false));
    renderNotifications();
    toast('All notifications marked read.');
  });

  profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    notifPanel.hidden = true;
    profileMenu.hidden = !profileMenu.hidden;
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.popover-anchor')) {
      notifPanel.hidden = true;
      profileMenu.hidden = true;
    }
    if (e.target.closest('[data-close-modal]') || e.target === modalOverlay) {
      closeModal();
    }
  });

  document.getElementById('modal-close-btn').addEventListener('click', closeModal);

  // Admin botanical sidebar controls (search, Ctrl+K, pinned shortcut, collapse, topbar Purchases/Stock/Sales)
  const sidebarSearchInp = document.getElementById('sidebar-search-input');
  if (sidebarSearchInp) {
    sidebarSearchInp.addEventListener('input', () => renderSidebar());
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      if (document.body.classList.contains('admin-botanical') && sidebarSearchInp) {
        e.preventDefault();
        sidebarSearchInp.focus();
      }
    }
  });

  const shortcutBtn = document.getElementById('sidebar-module-shortcut');
  if (shortcutBtn) {
    shortcutBtn.addEventListener('click', () => navigate('admin', 'modules'));
  }

  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  if (collapseBtn) {
    collapseBtn.addEventListener('click', () => {
      const collapsed = document.body.classList.toggle('sidebar-collapsed');
      const logoImg = document.getElementById('sidebar-logo-img');
      if (logoImg) {
        logoImg.src = collapsed ? 'assets/yopac-symbol.png' : 'assets/yopac-logo-login.png';
      }
      collapseBtn.setAttribute('title', collapsed ? 'Expand Sidebar' : 'Collapse Sidebar');
    });
  }
  if (new URLSearchParams(window.location.search).get('collapsed') === '1' && collapseBtn) {
    collapseBtn.click();
  }

  document.querySelectorAll('.top-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-top-sec');
      if (target === 'sales') navigate('admin', 'invoices-sales');
      else if (target === 'purchases') navigate('admin', 'invoices-purchases');
      else navigate('admin', target);
    });
  });

  // F2 keyboard shortcut across Admin Invoices, Reception Registration & Treatment Billing
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'F2') return;
    if (state.role === 'admin' && state.section.startsWith('invoices')) {
      const btn = workspace.querySelector('[data-inv-create]');
      if (btn) {
        e.preventDefault();
        btn.click();
      }
    } else if (state.role === 'reception') {
      e.preventDefault();
      navigate('reception', 'register');
    } else if (state.role === 'billing') {
      const btn = document.getElementById('bl-new-btn');
      if (btn) {
        e.preventDefault();
        btn.click();
      }
    }
  });

  // Initial render
  renderNotifications();
  renderWorkspace();
})();
