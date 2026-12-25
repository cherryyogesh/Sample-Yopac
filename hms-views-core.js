/**
 * YOPAC HMS — Core Dashboards (Hospital Admin, Reception, Doctor, Nursing)
 * Pure frontend UI renderers with live mock-state interactions.
 */
(function () {
  'use strict';

  const { ICONS, DASHBOARDS, DATA, saveModuleFlags, saveAccessMatrix, escapeHtml, formatINR } =
    window.YopacHMSData;

  function statusBadge(status) {
    const s = String(status || '').toLowerCase();
    let cls = 'neutral';
    if (['active', 'linked', 'completed', 'verified', 'paid', 'given', 'delivered', 'checked in', 'dispensed', 'normal'].includes(s)) cls = 'ok';
    else if (['waiting', 'pending', 'partial', 'processing', 'in vitals', 'observe', 'routine', 'approved'].includes(s)) cls = 'warn';
    else if (['stat', 'urgent', 'critical', 'high', 'unlinked', 'refunded', 'low'].includes(s)) cls = 'err';
    else if (['in consultation', 'collected', 'confirmed', 'vitals done', 'result entered', 'in transit', 'teleconsult'].includes(s)) cls = 'info';
    return `<span class="badge ${cls}">${escapeHtml(status)}</span>`;
  }

  function kpi(label, value, trend, icon, tone = '', trendTone = 'up') {
    const first = trend.split(' ')[0];
    const isMetric = /^[+\-\d]/.test(first);
    const body = isMetric
      ? `<strong class="${trendTone}">${escapeHtml(first)}</strong> ${escapeHtml(trend.split(' ').slice(1).join(' '))}`
      : escapeHtml(trend);
    return `
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">${escapeHtml(label)}</span>
          <span class="kpi-icon ${tone}">${ICONS[icon] || ''}</span>
        </div>
        <div class="kpi-value">${escapeHtml(value)}</div>
        <div class="kpi-trend">${body}</div>
      </div>
    `;
  }

  // =========================================================================
  // 1. HOSPITAL ADMIN DASHBOARD
  // =========================================================================
  function renderAdmin(section, app) {
    if (section === 'modules') return renderAdminModules(app);
    if (section === 'employees') return renderAdminEmployees(app);
    if (section === 'reports') return renderAdminReports();
    if (section === 'logs') return renderAdminLogs();
    if (section === 'settings') return renderAdminSettings(app);

    const enabledCount = Object.values(DATA.moduleFlags).filter(Boolean).length;
    const totalRev = DATA.invoices.filter((i) => i.status !== 'Refunded').reduce((s, i) => s + i.paid, 0);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Hospital Admin Overview</h1>
          <p class="page-subtitle">${escapeHtml(DATA.hospitalSettings.name)} · ${escapeHtml(DATA.hospitalSettings.branch)}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn" data-nav-role="admin" data-nav-sec="modules">${ICONS.modules}<span>Manage Dashboards</span></button>
          <button type="button" class="btn btn-teal" id="admin-add-emp-btn">${ICONS.plus}<span>Add Employee</span></button>
        </div>
      </div>

      <div class="kpi-grid">
        ${kpi('Total Patients Today', String(DATA.patients.length + 142), '+12% vs yesterday', 'users', 'teal', 'up')}
        ${kpi('Treatment Revenue', '₹20.0L', '+8.4% this month', 'creditCard', '', 'up')}
        ${kpi('Active Modules', `${enabledCount} / 7`, DATA.moduleFlags.nursing ? 'Nursing ON' : 'Nursing OFF', 'modules', DATA.moduleFlags.nursing ? 'teal' : 'amber', DATA.moduleFlags.nursing ? 'up' : 'warn')}
        ${kpi('Pending Approvals', '6', '2 lab · 4 staff', 'alert', 'amber', 'warn')}
      </div>

      <div class="grid-2-1">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Monthly Hospital Revenue Trend</h2>
              <p class="card-sub">Treatment &amp; diagnostic collections (₹ Lakhs, illustrative mock data)</p>
            </div>
            <span class="badge teal no-dot">Dec 2026</span>
          </div>
          <div class="card-body">
            <div class="bar-chart">
              ${DATA.revenueMonthly
                .map(
                  (m) => `
                  <div class="bar-col">
                    <span class="bar-value">₹${Math.round(m.val * 0.22)}L</span>
                    <div class="bar-track"><div class="bar-fill" style="height:${m.val}%"></div></div>
                    <span class="bar-label">${m.label}</span>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Revenue by Department</h2>
              <p class="card-sub">Current month contribution</p>
            </div>
          </div>
          <div class="card-body">
            ${DATA.deptShare
              .map(
                (d, idx) => `
                <div class="progress-row">
                  <div class="progress-meta">
                    <span class="cell-primary">${escapeHtml(d.name)}</span>
                    <span>${escapeHtml(d.amount)} (${d.pct}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill ${idx % 2 === 1 ? 'navy' : ''}" style="width:${d.pct}%"></div>
                  </div>
                </div>`
              )
              .join('')}
            <div class="callout" style="margin:16px 0 0;padding:10px 12px;">
              ${ICONS.receipt}
              <span>Today collected (mock): <strong>${formatINR(totalRev)}</strong> (Pharmacy billed separately)</span>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Recent System Activity</h2>
              <p class="card-sub">Cross-department live audit feed</p>
            </div>
            <button type="button" class="text-btn" data-nav-role="admin" data-nav-sec="logs">View all</button>
          </div>
          <div class="feed-list">
            ${DATA.activityLogs
              .slice(0, 5)
              .map(
                (l) => `
                <div class="feed-item">
                  <div class="feed-main">
                    <span class="feed-dot ${l.dot}"></span>
                    <div>
                      <div class="feed-text"><strong>${escapeHtml(l.actor)}</strong> — ${escapeHtml(l.action)}</div>
                      <div class="feed-sub">${escapeHtml(l.role)}</div>
                    </div>
                  </div>
                  <span class="feed-time">${escapeHtml(l.time)}</span>
                </div>`
              )
              .join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Active Staff Roster</h2>
              <p class="card-sub">On-duty hospital personnel</p>
            </div>
            <button type="button" class="text-btn" data-nav-role="admin" data-nav-sec="employees">Manage</button>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Employee</th><th>Role</th><th>Shift</th><th>Status</th></tr></thead>
              <tbody>
                ${DATA.employees
                  .slice(0, 5)
                  .map(
                    (e) => `
                    <tr>
                      <td><span class="cell-primary">${escapeHtml(e.name)}</span><span class="cell-sub">${escapeHtml(e.id)} · ${escapeHtml(e.dept)}</span></td>
                      <td>${escapeHtml(e.role)}</td>
                      <td>${escapeHtml(e.shift)}</td>
                      <td>${statusBadge(e.status)}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderAdminModules(app) {
    const keys = Object.keys(DASHBOARDS);
    const nursingOn = Boolean(DATA.moduleFlags.nursing);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard &amp; Module Management</h1>
          <p class="page-subtitle">Enable or disable optional dashboards and control which employees can access each module.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn ${nursingOn ? 'btn-danger' : 'btn-teal'}" id="quick-toggle-nursing">
            ${nursingOn ? 'Disable Nursing Dashboard' : 'Restore Nursing Dashboard'}
          </button>
        </div>
      </div>

      <div class="callout ${nursingOn ? '' : 'warn'}">
        ${ICONS.shield}
        <span>
          <strong>Data safety guarantee:</strong> Disabling an optional dashboard immediately hides it from employee navigation and login redirects, but <strong>never deletes</strong> its existing patient records, vitals, or clinical history.
          ${nursingOn ? '' : ' <strong>Nursing Dashboard is currently OFF.</strong> You can restore it anytime.'}
        </span>
      </div>

      <div class="grid-3">
        ${keys
          .map((k) => {
            const d = DASHBOARDS[k];
            const isEnabled = Boolean(DATA.moduleFlags[k]);
            return `
              <div class="module-card ${isEnabled ? '' : 'is-disabled'}">
                <div class="module-head">
                  <div>
                    <div class="module-name">${escapeHtml(d.name)}</div>
                    <span class="badge ${d.optional ? 'warn' : 'info'} no-dot" style="margin-top:6px;">
                      ${d.optional ? 'Optional Module' : 'Core Module'}
                    </span>
                  </div>
                  <label class="toggle" title="${d.optional ? 'Toggle optional dashboard' : 'Core dashboards stay enabled'}">
                    <input
                      type="checkbox"
                      class="module-toggle-input"
                      data-module-key="${k}"
                      ${isEnabled ? 'checked' : ''}
                      ${d.optional ? '' : 'disabled'}
                    />
                    <span class="toggle-track"></span>
                  </label>
                </div>
                <p class="module-desc" style="margin:0;">${escapeHtml(d.description)}</p>
                <div class="module-foot">
                  <span>Status: <strong>${isEnabled ? 'Enabled' : 'Hidden (Data Safe)'}</strong></span>
                  ${isEnabled ? `<button type="button" class="text-btn" data-nav-role="${k}" data-nav-sec="overview">Open →</button>` : '<span>Archived view</span>'}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Employee Dashboard Access Matrix</h2>
            <p class="card-sub">Configure which employees can access enabled dashboards (changes save to browser state)</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Primary Role</th>
                ${keys.map((k) => `<th style="text-align:center;">${escapeHtml(DASHBOARDS[k].shortName.split(' ')[0])}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${DATA.employees
                .slice(0, 7)
                .map((emp) => {
                  const allowed = DATA.accessMatrix[emp.id] || [];
                  return `
                    <tr>
                      <td><span class="cell-primary">${escapeHtml(emp.name)}</span><span class="cell-sub">${escapeHtml(emp.id)}</span></td>
                      <td>${escapeHtml(emp.role)}</td>
                      ${keys
                        .map((k) => {
                          const enabledMod = Boolean(DATA.moduleFlags[k]);
                          const checked = allowed.includes(k);
                          return `
                            <td style="text-align:center;">
                              <input
                                type="checkbox"
                                class="access-check"
                                data-emp="${emp.id}"
                                data-mod="${k}"
                                ${checked ? 'checked' : ''}
                                ${!enabledMod || (emp.id === 'YPC-001' && k === 'admin') ? 'disabled' : ''}
                                style="accent-color:#0d9488;width:15px;height:15px;cursor:pointer;"
                              />
                            </td>`;
                        })
                        .join('')}
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminEmployees() {
    const q = (window.YopacHMSState?.globalQuery || '').toLowerCase();
    const list = DATA.employees.filter((e) => !q || `${e.name} ${e.id} ${e.role} ${e.dept}`.toLowerCase().includes(q));
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Employees &amp; Role Management</h1>
          <p class="page-subtitle">Manage hospital staff accounts, assigned departments, and shift schedules.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" id="admin-add-emp-btn">${ICONS.plus}<span>Add Employee</span></button>
        </div>
      </div>
      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" class="input" id="emp-filter-input" placeholder="Filter by name, role, or ID..." value="${escapeHtml(q)}" />
            <select class="select" id="emp-role-filter">
              <option value="">All Roles</option>
              <option>Hospital Admin</option>
              <option>Doctor</option>
              <option>Receptionist</option>
              <option>Nurse</option>
              <option>Lab Technician</option>
              <option>Billing Executive</option>
              <option>Pharmacist</option>
            </select>
          </div>
          <span class="badge neutral no-dot">${list.length} staff shown</span>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Emp ID</th><th>Name</th><th>Role</th><th>Department</th><th>Shift</th><th>Status</th></tr></thead>
            <tbody>
              ${list
                .map(
                  (e) => `
                  <tr>
                    <td class="mono">${escapeHtml(e.id)}</td>
                    <td class="cell-primary">${escapeHtml(e.name)}</td>
                    <td>${escapeHtml(e.role)}</td>
                    <td>${escapeHtml(e.dept)}</td>
                    <td>${escapeHtml(e.shift)}</td>
                    <td>${statusBadge(e.status)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminReports() {
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Revenue &amp; Department Reports</h1>
          <p class="page-subtitle">Financial breakdown across Treatment, Diagnostics, and separate Pharmacy ledger.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn" id="admin-export-btn">Export Summary (CSV Preview)</button>
        </div>
      </div>
      <div class="kpi-grid">
        ${kpi('OPD Consultations', '₹6.8L', '+11% MoM', 'stethoscope', 'teal')}
        ${kpi('Laboratory & Biopsy', '₹5.6L', '+9.2% MoM', 'flask', '')}
        ${kpi('Radiology & Procedures', '₹4.4L', '+5.4% MoM', 'receipt', '')}
        ${kpi('Pharmacy (Separate)', '₹3.9L', '+14% MoM', 'pill', 'teal')}
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Department Billing Ledger Summary</h2></div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Department</th><th>Invoices</th><th>Gross Billed</th><th>Collected</th><th>Outstanding</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td class="cell-primary">OPD Consultations</td><td>412</td><td>₹6,94,200</td><td>₹6,80,000</td><td>₹14,200</td><td>${statusBadge('Active')}</td></tr>
              <tr><td class="cell-primary">Laboratory &amp; Pathology</td><td>286</td><td>₹5,78,500</td><td>₹5,60,000</td><td>₹18,500</td><td>${statusBadge('Active')}</td></tr>
              <tr><td class="cell-primary">Radiology &amp; Day-Care</td><td>119</td><td>₹4,52,000</td><td>₹4,40,000</td><td>₹12,000</td><td>${statusBadge('Active')}</td></tr>
              <tr><td class="cell-primary">Central Pharmacy (Separate)</td><td>508</td><td>₹3,91,800</td><td>₹3,90,200</td><td>₹1,600</td><td>${statusBadge('Active')}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminLogs() {
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Activity Logs</h1>
          <p class="page-subtitle">Chronological audit trail of user actions and configuration changes.</p>
        </div>
      </div>
      <div class="card">
        <div class="feed-list">
          ${DATA.activityLogs
            .map(
              (l) => `
              <div class="feed-item">
                <div class="feed-main">
                  <span class="feed-dot ${l.dot}"></span>
                  <div>
                    <div class="feed-text"><strong>${escapeHtml(l.actor)}</strong> — ${escapeHtml(l.action)}</div>
                    <div class="feed-sub">${escapeHtml(l.role)}</div>
                  </div>
                </div>
                <span class="feed-time">${escapeHtml(l.time)}</span>
              </div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderAdminSettings() {
    const s = DATA.hospitalSettings;
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Hospital Settings</h1>
          <p class="page-subtitle">Core facility profile, registration identifiers, and ABHA readiness metadata (frontend preview).</p>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Facility Profile</h2></div>
        <div class="card-body">
          <form id="admin-settings-form" class="form-grid">
            <div class="form-field"><label>Hospital Name</label><input class="input" name="name" value="${escapeHtml(s.name)}" /></div>
            <div class="form-field"><label>Campus / Branch</label><input class="input" name="branch" value="${escapeHtml(s.branch)}" /></div>
            <div class="form-field"><label>Registration Number</label><input class="input mono" name="regNo" value="${escapeHtml(s.regNo)}" /></div>
            <div class="form-field"><label>ABHA Facility ID (Mock)</label><input class="input mono" name="abhaFacilityId" value="${escapeHtml(s.abhaFacilityId)}" /></div>
            <div class="form-field"><label>Support Phone</label><input class="input" name="phone" value="${escapeHtml(s.phone)}" /></div>
            <div class="form-field"><label>Operations Email</label><input class="input" name="email" value="${escapeHtml(s.email)}" /></div>
            <div class="form-field"><label>GSTIN</label><input class="input mono" name="gstin" value="${escapeHtml(s.gstin)}" /></div>
            <div class="form-field"><label>Default Currency</label><input class="input" value="${escapeHtml(s.currency)}" disabled /></div>
            <div class="form-field span-2" style="flex-direction:row;justify-content:flex-end;">
              <button type="submit" class="btn btn-teal">Save Settings (Mock)</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 2. RECEPTION DASHBOARD
  // =========================================================================
  function renderReception(section) {
    if (section === 'register') return renderReceptionRegister();
    if (section === 'abha') return renderReceptionAbha();
    if (section === 'appointments') return renderReceptionAppointments();
    if (section === 'search' || section === 'queue') return renderReceptionPatients(section === 'queue');

    const linkedCount = DATA.patients.filter((p) => p.abhaStatus === 'Linked').length;
    const waitingCount = DATA.patients.filter((p) => p.status === 'Waiting').length;

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Reception Desk Overview</h1>
          <p class="page-subtitle">Patient onboarding, ABHA linking, UHID/OPD tokens, and live waiting queue.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" data-nav-role="reception" data-nav-sec="register">${ICONS.userPlus}<span>New Registration</span></button>
        </div>
      </div>

      <div class="kpi-grid">
        ${kpi('Registrations Today', String(DATA.patients.length + 28), '+6 last hour', 'userPlus', 'teal')}
        ${kpi('OPD Waiting Queue', String(waitingCount), 'Avg wait 14m', 'queue', 'amber', 'warn')}
        ${kpi('ABHA Linked', `${linkedCount} / ${DATA.patients.length}`, 'Mock status', 'shield', 'teal')}
        ${kpi('Scheduled Slots', String(DATA.appointments.length), '2 follow-ups', 'calendar', '')}
      </div>

      <div class="grid-2-1">
        <div class="card">
          <div class="card-head">
            <div><h2 class="card-title">Live OPD Patient Queue</h2><p class="card-sub">Token, UHID, ABHA link status &amp; assigned doctor</p></div>
            <button type="button" class="text-btn" data-nav-role="reception" data-nav-sec="queue">Open full queue</button>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>OPD</th><th>Patient / UHID</th><th>ABHA</th><th>Doctor</th><th>Status</th></tr></thead>
              <tbody>
                ${DATA.patients
                  .map(
                    (p) => `
                    <tr>
                      <td class="mono cell-primary">${escapeHtml(p.opd)}</td>
                      <td><span class="cell-primary">${escapeHtml(p.name)}</span><span class="cell-sub mono">${escapeHtml(p.uhid)}</span></td>
                      <td>${statusBadge(p.abhaStatus)}</td>
                      <td>${escapeHtml(p.doctor)}</td>
                      <td>${statusBadge(p.status)}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Upcoming Appointments</h2></div>
          <div class="feed-list">
            ${DATA.appointments
              .slice(0, 5)
              .map(
                (a) => `
                <div class="feed-item">
                  <div class="feed-main">
                    <span class="feed-dot ${a.type === 'Priority' ? 'red' : 'teal'}"></span>
                    <div>
                      <div class="feed-text"><strong>${escapeHtml(a.patient)}</strong> · ${escapeHtml(a.dept)}</div>
                      <div class="feed-sub">${escapeHtml(a.doctor)} · ${escapeHtml(a.type)}</div>
                    </div>
                  </div>
                  <span class="feed-time">${escapeHtml(a.time)}</span>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderReceptionRegister() {
    const nextNum = 1042 + DATA.patients.length;
    const nextOpd = `OPD-0${18 + DATA.patients.length}`;
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">New Patient Registration</h1>
          <p class="page-subtitle">Frontend preview: auto-generates UHID &amp; OPD token and adds the patient to today's queue.</p>
        </div>
      </div>
      <div class="card">
        <div class="card-head">
          <div><h2 class="card-title">Patient Demographics &amp; Visit Details</h2><p class="card-sub">Next UHID: <span class="mono">UHID-YPC-2026-${nextNum}</span> · Token: <span class="mono">${nextOpd}</span></p></div>
        </div>
        <div class="card-body">
          <form id="reception-reg-form" class="form-grid cols-3">
            <div class="form-field"><label>Full Name *</label><input class="input" name="name" required placeholder="e.g. Aarav Nair" /></div>
            <div class="form-field"><label>Age *</label><input class="input" name="age" type="number" min="0" max="120" required placeholder="36" /></div>
            <div class="form-field"><label>Gender</label><select class="select" name="gender"><option>Male</option><option>Female</option><option>Other</option></select></div>
            <div class="form-field"><label>Mobile Number *</label><input class="input" name="phone" required placeholder="+91 98XXX XXXXX" /></div>
            <div class="form-field"><label>ABHA Number (Optional UI)</label><input class="input mono" name="abha" placeholder="91-XXXX-XXXX-XXXX" /></div>
            <div class="form-field"><label>Department</label><select class="select" name="dept"><option>Internal Medicine</option><option>Cardiology</option><option>Endocrinology</option><option>General Medicine</option><option>Pulmonology</option></select></div>
            <div class="form-field"><label>Assign Doctor</label><select class="select" name="doctor"><option>Dr. Vikram Kulkarni</option><option>Dr. Shalini Menon</option></select></div>
            <div class="form-field span-2"><label>Chief Complaint</label><input class="input" name="complaint" placeholder="Reason for visit" /></div>
            <div class="form-field span-2" style="flex-direction:row;align-items:center;gap:10px;grid-column:1 / -1;justify-content:flex-end;">
              <button type="reset" class="btn">Clear</button>
              <button type="submit" class="btn btn-teal">${ICONS.plus}<span>Generate UHID &amp; Queue Token</span></button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderReceptionPatients(queueOnly) {
    const q = (window.YopacHMSState?.globalQuery || '').toLowerCase();
    const list = DATA.patients.filter((p) => !q || `${p.name} ${p.uhid} ${p.abha} ${p.phone}`.toLowerCase().includes(q));
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${queueOnly ? 'OPD Patient Queue' : 'Existing Patient Search'}</h1>
          <p class="page-subtitle">Search by name, UHID, mobile number, or 14-digit ABHA identifier.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" data-nav-role="reception" data-nav-sec="register">${ICONS.userPlus}<span>New Registration</span></button>
        </div>
      </div>
      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" class="input" id="rx-search-input" placeholder="Search UHID, name, ABHA..." value="${escapeHtml(q)}" />
          </div>
          <span class="badge neutral no-dot">${list.length} records</span>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Token / UHID</th><th>Patient</th><th>Contact</th><th>ABHA ID</th><th>Doctor</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${list
                .map(
                  (p) => `
                  <tr>
                    <td><span class="mono cell-primary">${escapeHtml(p.opd)}</span><span class="cell-sub mono">${escapeHtml(p.uhid)}</span></td>
                    <td><span class="cell-primary">${escapeHtml(p.name)}</span><span class="cell-sub">${p.age} yrs · ${escapeHtml(p.gender)}</span></td>
                    <td>${escapeHtml(p.phone)}</td>
                    <td class="mono">${escapeHtml(p.abha)}</td>
                    <td>${escapeHtml(p.doctor)}</td>
                    <td>${statusBadge(p.status)}</td>
                    <td><button type="button" class="btn btn-sm" data-patient-view="${escapeHtml(p.uhid)}">Summary</button></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderReceptionAbha() {
    return `
      <div class="page-header">
        <div><h1 class="page-title">ABHA Registration &amp; Linking</h1><p class="page-subtitle">UI preview only — no live ABDM/ABHA gateway connected.</p></div>
      </div>
      <div class="callout">${ICONS.shield}<span>Mock ABHA workflow: Clicking <strong>Link Mock ABHA</strong> simulates generating/verifying a 14-digit ABHA number in frontend state only.</span></div>
      <div class="card">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Patient</th><th>UHID</th><th>ABHA Number</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${DATA.patients
                .map(
                  (p) => `
                  <tr>
                    <td class="cell-primary">${escapeHtml(p.name)}</td>
                    <td class="mono">${escapeHtml(p.uhid)}</td>
                    <td class="mono">${escapeHtml(p.abha)}</td>
                    <td>${statusBadge(p.abhaStatus)}</td>
                    <td>${p.abhaStatus === 'Linked' ? '<span class="badge ok no-dot">Verified</span>' : `<button type="button" class="btn btn-sm btn-teal" data-link-abha="${escapeHtml(p.uhid)}">Link Mock ABHA</button>`}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderReceptionAppointments() {
    return `
      <div class="page-header">
        <div><h1 class="page-title">Appointment Scheduling</h1><p class="page-subtitle">Today's OPD slots across consultants and follow-up visits.</p></div>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Time</th><th>Patient</th><th>UHID</th><th>Doctor</th><th>Department</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              ${DATA.appointments
                .map(
                  (a) => `
                  <tr>
                    <td class="mono cell-primary">${escapeHtml(a.time)}</td>
                    <td class="cell-primary">${escapeHtml(a.patient)}</td>
                    <td class="mono">${escapeHtml(a.uhid)}</td>
                    <td>${escapeHtml(a.doctor)}</td>
                    <td>${escapeHtml(a.dept)}</td>
                    <td>${escapeHtml(a.type)}</td>
                    <td>${statusBadge(a.status)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 3. DOCTOR DASHBOARD
  // =========================================================================
  function renderDoctor(section) {
    const selectedId = window.YopacHMSState?.selectedPatient || DATA.patients[0].uhid;
    const pt = DATA.patients.find((p) => p.uhid === selectedId) || DATA.patients[0];

    if (section === 'orders') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">Lab &amp; Radiology Orders</h1><p class="page-subtitle">Diagnostic requests linked to active OPD consultations.</p></div>
          <div class="page-actions"><button type="button" class="btn btn-teal" id="doc-new-order-btn">${ICONS.plus}<span>New Lab Order</span></button></div>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Order ID</th><th>Patient</th><th>Investigation</th><th>Priority</th><th>Status</th></tr></thead>
              <tbody>
                ${DATA.labOrders
                  .map(
                    (o) => `<tr><td class="mono cell-primary">${escapeHtml(o.id)}</td><td>${escapeHtml(o.patient)}</td><td>${escapeHtml(o.test)}</td><td>${statusBadge(o.priority)}</td><td>${statusBadge(o.status)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (section === 'followups') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">Follow-up Management</h1><p class="page-subtitle">Scheduled patient re-visits and pending diagnostic reviews.</p></div>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Patient</th><th>UHID</th><th>Follow-up Date</th><th>Reason</th><th>Priority</th></tr></thead>
              <tbody>
                ${DATA.doctorFollowups
                  .map(
                    (f) => `<tr><td class="cell-primary">${escapeHtml(f.patient)}</td><td class="mono">${escapeHtml(f.uhid)}</td><td class="mono">${escapeHtml(f.date)}</td><td>${escapeHtml(f.reason)}</td><td>${statusBadge(f.priority)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Doctor Clinical Workspace</h1>
          <p class="page-subtitle">Select a patient from today's queue to review history, ABHA records, diagnosis, and prescriptions.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn" id="doc-new-order-btn">${ICONS.flask}<span>Order Lab Test</span></button>
          <button type="button" class="btn btn-teal" id="doc-new-rx-btn">${ICONS.pill}<span>Write Prescription</span></button>
        </div>
      </div>

      <div class="kpi-grid">
        ${kpi("Today's Queue", String(DATA.patients.length), '1 in room', 'queue', 'teal')}
        ${kpi('ABHA Records Linked', '4', 'Ready to view', 'shield', '')}
        ${kpi('Pending Lab Results', String(DATA.labOrders.filter((o) => o.status !== 'Verified').length), '2 urgent', 'flask', 'amber', 'warn')}
        ${kpi('Follow-ups Due', String(DATA.doctorFollowups.length), '1 high priority', 'calendar', '')}
      </div>

      <div class="split-panel">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Today's Patient Queue</h2></div>
          <div class="queue-list">
            ${DATA.patients
              .map(
                (p) => `
                <button type="button" class="queue-item ${p.uhid === pt.uhid ? 'is-selected' : ''}" data-select-patient="${escapeHtml(p.uhid)}">
                  <div>
                    <div class="queue-name">${escapeHtml(p.name)}</div>
                    <div class="queue-meta">${escapeHtml(p.opd)} · ${p.age}y ${escapeHtml(p.gender)}</div>
                  </div>
                  ${statusBadge(p.status)}
                </button>`
              )
              .join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="card" style="margin:0;">
            <div class="card-head">
              <div>
                <h2 class="card-title">${escapeHtml(pt.name)} <span class="mono" style="font-weight:500;color:#64748b;margin-left:6px;">${escapeHtml(pt.uhid)}</span></h2>
                <p class="card-sub">${pText(pt)}</p>
              </div>
              ${statusBadge(pt.abhaStatus)}
            </div>
            <div class="card-body">
              <div class="vitals-grid" style="margin-bottom:16px;">
                <div class="vital-tile"><div class="vital-label">Blood Pressure</div><div class="vital-val">${escapeHtml(pt.vitals.bp)} <span class="vital-unit">mmHg</span></div></div>
                <div class="vital-tile"><div class="vital-label">Temperature</div><div class="vital-val">${escapeHtml(pt.vitals.temp)} <span class="vital-unit">°F</span></div></div>
                <div class="vital-tile"><div class="vital-label">Pulse Rate</div><div class="vital-val">${escapeHtml(pt.vitals.pulse)} <span class="vital-unit">bpm</span></div></div>
                <div class="vital-tile"><div class="vital-label">SpO₂</div><div class="vital-val">${escapeHtml(pt.vitals.spo2)} <span class="vital-unit">%</span></div></div>
              </div>

              <div class="grid-2" style="margin-bottom:0;">
                <div>
                  <strong style="font-size:0.78rem;color:#0f2942;">Chief Complaint &amp; Medical History</strong>
                  <p style="font-size:0.81rem;color:#475569;margin:6px 0 8px;">${escapeHtml(pt.complaint)}</p>
                  <ul style="margin:0;padding-left:18px;font-size:0.8rem;color:#475569;line-height:1.6;">
                    ${pt.history.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                  </ul>
                </div>
                <form id="doc-consult-form" class="form-field">
                  <label>Consultation &amp; Diagnosis Note</label>
                  <textarea class="textarea" name="note" placeholder="Enter clinical findings, provisional diagnosis &amp; advice..."></textarea>
                  <div style="display:flex;justify-content:flex-end;margin-top:8px;">
                    <button type="submit" class="btn btn-sm btn-primary">Save Note (Mock)</button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div class="card" style="margin:0;">
            <div class="card-head"><h2 class="card-title">Active Prescriptions Queue</h2></div>
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Rx ID</th><th>Patient</th><th>Medications</th><th>Status</th></tr></thead>
                <tbody>
                  ${DATA.pharmacyRx
                    .slice(0, 4)
                    .map((r) => `<tr><td class="mono cell-primary">${escapeHtml(r.id)}</td><td>${escapeHtml(r.patient)}</td><td>${escapeHtml(r.meds)}</td><td>${statusBadge(r.status)}</td></tr>`)
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function pText(pt) {
    return `${pt.age} yrs · ${pt.gender} · ABHA: ${pt.abha} · ${pt.ward}`;
  }

  // =========================================================================
  // 4. NURSING DASHBOARD (Optional Module!)
  // =========================================================================
  function renderNursing(section) {
    if (section === 'mar') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">Medication Administration Record (MAR)</h1><p class="page-subtitle">Mark scheduled doses as administered (frontend session state).</p></div>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Patient / Bed</th><th>Medication</th><th>Dose</th><th>Scheduled</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${DATA.marList
                  .map(
                    (m) => `
                    <tr>
                      <td><span class="cell-primary">${escapeHtml(m.patient)}</span><span class="cell-sub">Bed ${escapeHtml(m.bed)}</span></td>
                      <td class="cell-primary">${escapeHtml(m.med)}</td>
                      <td>${escapeHtml(m.dose)}</td>
                      <td class="mono">${escapeHtml(m.time)}</td>
                      <td>${statusBadge(m.status)}${m.givenAt ? `<span class="cell-sub">at ${escapeHtml(m.givenAt)}</span>` : ''}</td>
                      <td>${m.status === 'Given' ? '—' : `<button type="button" class="btn btn-sm btn-teal" data-give-mar="${escapeHtml(m.id)}">Mark Given</button>`}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (section === 'instructions' || section === 'notes') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">${section === 'notes' ? 'Nursing Notes' : 'Doctor Instructions'}</h1><p class="page-subtitle">Active ward hand-offs and clinical monitoring orders.</p></div>
          ${section === 'notes' ? `<button type="button" class="btn btn-teal" id="nurse-add-note-btn">${ICONS.plus}<span>Add Note</span></button>` : ''}
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="card-head"><h2 class="card-title">Doctor Instructions</h2></div>
            <div class="feed-list">
              ${DATA.doctorInstructions
                .map((i) => `<div class="feed-item"><div class="feed-main"><span class="feed-dot navy"></span><div><div class="feed-text"><strong>${escapeHtml(i.patient)}</strong>: ${escapeHtml(i.note)}</div><div class="feed-sub">Ordered by ${escapeHtml(i.by)}</div></div></div><span class="feed-time">${escapeHtml(i.time)}</span></div>`)
                .join('')}
            </div>
          </div>
          <div class="card">
            <div class="card-head"><h2 class="card-title">Nursing Notes</h2></div>
            <div class="feed-list">
              ${DATA.nursingNotes
                .map((n) => `<div class="feed-item"><div class="feed-main"><span class="feed-dot teal"></span><div><div class="feed-text"><strong>${escapeHtml(n.patient)}</strong> (Bed ${escapeHtml(n.bed)}): ${escapeHtml(n.note)}</div><div class="feed-sub">${escapeHtml(n.nurse)}</div></div></div><span class="feed-time">${escapeHtml(n.time)}</span></div>`)
                .join('')}
            </div>
          </div>
        </div>
      `;
    }

    const pendingMar = DATA.marList.filter((m) => m.status === 'Pending').length;
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Nursing Dashboard <span class="badge warn no-dot" style="vertical-align:middle;margin-left:6px;">Optional Module</span></h1>
          <p class="page-subtitle">Live patient vitals (BP, temperature, pulse, SpO₂), monitoring alerts, doctor instructions &amp; MAR.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" id="nurse-record-vitals-btn">${ICONS.heart}<span>Record Vitals</span></button>
        </div>
      </div>

      <div class="kpi-grid">
        ${kpi('Monitored Patients', String(DATA.patients.length), '2 observe', 'heart', 'teal')}
        ${kpi('Pending MAR Doses', String(pendingMar), 'Next at 10:00', 'pill', 'amber', 'warn')}
        ${kpi('Doctor Instructions', String(DATA.doctorInstructions.length), 'All active', 'stethoscope', '')}
        ${kpi('Low SpO₂ Alerts', '1', 'Bed 108 · 94%', 'alert', 'red', 'down')}
      </div>

      <div class="card">
        <div class="card-head">
          <div><h2 class="card-title">Patient Vitals &amp; Monitoring Board</h2><p class="card-sub">Click Record to update BP, temperature, pulse, or SpO₂ live</p></div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Patient / Location</th><th>BP (mmHg)</th><th>Temp (°F)</th><th>Pulse (bpm)</th><th>SpO₂ (%)</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${DATA.patients
                .map(
                  (p) => `
                  <tr>
                    <td><span class="cell-primary">${escapeHtml(p.name)}</span><span class="cell-sub">${escapeHtml(p.ward)}</span></td>
                    <td class="mono cell-primary">${escapeHtml(p.vitals.bp)}</td>
                    <td class="mono">${escapeHtml(p.vitals.temp)}</td>
                    <td class="mono">${escapeHtml(p.vitals.pulse)}</td>
                    <td class="mono" style="${Number(p.vitals.spo2) < 95 ? 'color:#b91c1c;font-weight:700;' : ''}">${escapeHtml(p.vitals.spo2)}%</td>
                    <td>${statusBadge(Number(p.vitals.spo2) < 95 ? 'Observe' : p.status)}</td>
                    <td><button type="button" class="btn btn-sm" data-edit-vitals="${escapeHtml(p.uhid)}">Update Vitals</button></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Doctor Instructions</h2></div>
          <div class="feed-list">
            ${DATA.doctorInstructions
              .map((i) => `<div class="feed-item"><div class="feed-main"><span class="feed-dot navy"></span><div><div class="feed-text"><strong>${escapeHtml(i.patient)}</strong>: ${escapeHtml(i.note)}</div><div class="feed-sub">${escapeHtml(i.by)}</div></div></div><span class="feed-time">${escapeHtml(i.time)}</span></div>`)
              .join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Upcoming MAR Doses</h2><button type="button" class="text-btn" data-nav-role="nursing" data-nav-sec="mar">Open MAR</button></div>
          <div class="feed-list">
            ${DATA.marList
              .slice(0, 4)
              .map((m) => `<div class="feed-item"><div class="feed-main"><span class="feed-dot ${m.status === 'Given' ? 'teal' : 'amber'}"></span><div><div class="feed-text"><strong>${escapeHtml(m.med)}</strong> — ${escapeHtml(m.patient)}</div><div class="feed-sub">Bed ${escapeHtml(m.bed)} · ${escapeHtml(m.dose)}</div></div></div>${m.status === 'Given' ? statusBadge('Given') : `<button type="button" class="btn btn-sm btn-teal" data-give-mar="${escapeHtml(m.id)}">Give</button>`}</div>`)
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  window.YopacViewsCore = {
    renderAdmin,
    renderReception,
    renderDoctor,
    renderNursing,
    statusBadge,
    kpi,
    saveModuleFlags,
    saveAccessMatrix,
  };
})();
