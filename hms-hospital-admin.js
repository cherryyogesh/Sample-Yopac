/**
 * YOPAC Hospital Administration & Control Centre
 * Unified single-sidebar module with 8 comprehensive tabs:
 *  1. Staff & Roles
 *  2. Lab & Diagnostic Prices (CBC, LFT, Thyroid, Electrolytes, Malaria, Biopsy, X-Ray, USG, Colour Doppler)
 *  3. Doctors & Commissions (Live preview calculator + weekly/monthly settlements)
 *  4. Pharmacy & Medicine Master (Auto-calc Single/Strip/Box unit prices + override)
 *  5. Billing Config (Separate Treatment & Pharmacy + combined financial overview)
 *  6. Dashboard & Modules (Optional Nursing toggle synced with app state)
 *  7. Access & Permissions (View, Create, Edit, Approve, Archive, Export + Custom Roles)
 *  8. Audit & Financial Controls (Price history, approval queue, invoice snapshots, stock adjustments)
 */
(function () {
  'use strict';

  const { DATA, DASHBOARDS, saveModuleFlags, escapeHtml, formatINR } = window.YopacHMSData;
  const H = window.YopacHospitalAdminData;

  function haState() {
    const s = (window.YopacHMSState = window.YopacHMSState || {});
    if (!s.ha) {
      const qTab = new URLSearchParams(window.location.search).get('haTab');
      s.ha = {
        tab: qTab || 'staff',
        staffQuery: '',
        staffDept: '',
        labQuery: '',
        labDept: '',
        medQuery: '',
        settleFilter: 'All',
        auditTab: 'prices',
      };
    }
    return s.ha;
  }

  function pill(status) {
    const s = String(status || '').toLowerCase();
    let cls = 'info';
    if (['active', 'approved', 'settled', 'in-house', 'matched'].includes(s)) cls = 'paid';
    else if (['inactive', 'rejected', 'outsourced'].includes(s)) cls = 'overdue';
    else if (['pending', 'pending approval'].includes(s)) cls = 'due';
    return `<span class="inv-status-pill ${cls}">${escapeHtml(status)}</span>`;
  }

  function calcUnitPrices(m) {
    const tabs = Math.max(1, Number(m.tabsPerStrip) || 1);
    const strips = Math.max(1, Number(m.stripsPerBox) || 1);
    const stripPrice = Number(m.sellingPrice) || 0;
    const unitPrice = m.manualOverride && m.manualUnitPrice ? Number(m.manualUnitPrice) : stripPrice / tabs;
    const boxPrice = stripPrice * strips;
    return {
      unit: unitPrice.toFixed(2),
      strip: stripPrice.toFixed(2),
      box: boxPrice.toFixed(2),
    };
  }

  function renderTabs(active) {
    const tabs = [
      ['staff', 'Staff & Roles'],
      ['lab', 'Lab & Diagnostic Prices'],
      ['doctors', 'Doctors & Commissions'],
      ['medicines', 'Medicine Master'],
      ['billing', 'Billing Config'],
      ['modules', 'Dashboard & Modules'],
      ['permissions', 'Access & Permissions'],
      ['audit', 'Audit & Financial'],
    ];
    return `
      <div class="ha-tabs" role="tablist">
        ${tabs
          .map(
            ([id, label]) =>
              `<button type="button" class="ha-tab ${active === id ? 'is-active' : ''}" data-ha-tab="${id}">${label}</button>`
          )
          .join('')}
      </div>
    `;
  }

  // 1. STAFF & ROLE MANAGEMENT
  function renderStaff(ha) {
    const q = ha.staffQuery.trim().toLowerCase();
    const list = H.staff.filter((e) => {
      if (ha.staffDept && e.dept !== ha.staffDept) return false;
      if (q && !`${e.id} ${e.name} ${e.dept} ${e.designation} ${e.role}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const activeCount = H.staff.filter((e) => e.status === 'Active').length;
    const inactiveCount = H.staff.length - activeCount;

    return `
      <div class="inv-head-bar">
        <div>
          <h2 class="page-title" style="font-size:1.22rem;">Staff &amp; Role Management</h2>
          <p class="page-subtitle">Create, edit, deactivate, reset passwords, assign dashboards, and track employee activity.</p>
        </div>
        <button type="button" class="btn btn-primary" id="ha-add-staff">+ Create Employee</button>
      </div>
      <div class="ha-kpi-row">
        <div class="ha-kpi"><span>Total Staff</span><strong>${H.staff.length}</strong></div>
        <div class="ha-kpi"><span>Active Accounts</span><strong style="color:#15803d;">${activeCount}</strong></div>
        <div class="ha-kpi"><span>Deactivated</span><strong style="color:#b91c1c;">${inactiveCount}</strong></div>
        <div class="ha-kpi"><span>Configured Roles</span><strong>${H.roles.length}</strong></div>
      </div>
      <div class="ha-toolbar">
        <input type="search" class="input" id="ha-staff-search" placeholder="Search by ID, name, designation, role..." value="${escapeHtml(ha.staffQuery)}" />
        <select class="select" id="ha-staff-dept">
          <option value="">All Departments</option>
          ${[...new Set(H.staff.map((s) => s.dept))].map((d) => `<option ${ha.staffDept === d ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
        </select>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Emp ID / Username</th><th>Employee / Designation</th><th>Department</th><th>Role &amp; Dashboards</th><th>Last Activity</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list
              .map(
                (e) => `
                <tr>
                  <td><span class="mono cell-primary">${escapeHtml(e.id)}</span><span class="cell-sub mono">@${escapeHtml(e.username || 'unassigned')}</span></td>
                  <td><span class="cell-primary">${escapeHtml(e.name)}</span><span class="cell-sub">${escapeHtml(e.designation)}</span></td>
                  <td>${escapeHtml(e.dept)}</td>
                  <td><span class="cell-primary">${escapeHtml(e.role)}</span><span class="cell-sub">${escapeHtml(e.dashboards.join(', '))}</span></td>
                  <td><span class="cell-primary">${escapeHtml(e.lastActive)}</span><span class="cell-sub">${escapeHtml(e.log)}</span></td>
                  <td>${pill(e.status)}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-sm" data-ha-edit-staff="${escapeHtml(e.id)}">Edit</button>
                    <button type="button" class="btn btn-sm" data-ha-reset-pw="${escapeHtml(e.id)}">Reset PW</button>
                    <button type="button" class="btn btn-sm ${e.status === 'Active' ? 'btn-danger' : 'btn-teal'}" data-ha-toggle-staff="${escapeHtml(e.id)}">${e.status === 'Active' ? 'Deactivate' : 'Reactivate'}</button>
                  </td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // 2. LABORATORY & DIAGNOSTIC PRICE MANAGEMENT
  function renderLabPrices(ha) {
    const q = ha.labQuery.trim().toLowerCase();
    const list = H.labCatalogue.filter((t) => {
      if (ha.labDept && t.dept !== ha.labDept) return false;
      if (q && !`${t.code} ${t.name} ${t.category} ${t.sample}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return `
      <div class="inv-head-bar">
        <div>
          <h2 class="page-title" style="font-size:1.22rem;">Laboratory &amp; Diagnostic Price Management</h2>
          <p class="page-subtitle">Dynamic catalogue including CBC, LFT, Thyroid, Electrolytes, Malaria Antigen, Biopsy, X-Ray, Ultrasound &amp; Colour Doppler.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn" id="ha-lab-bulk">Bulk Price Update</button>
          <button type="button" class="btn" id="ha-lab-history">Price History (${H.priceHistory.length})</button>
          <button type="button" class="btn btn-primary" id="ha-add-test">+ Add Test</button>
        </div>
      </div>
      <div class="ha-toolbar">
        <input type="search" class="input" id="ha-lab-search" placeholder="Search code, test name, category..." value="${escapeHtml(ha.labQuery)}" />
        <select class="select" id="ha-lab-dept">
          <option value="">All Departments</option>
          <option ${ha.labDept === 'Pathology' ? 'selected' : ''}>Pathology</option>
          <option ${ha.labDept === 'Radiology' ? 'selected' : ''}>Radiology</option>
        </select>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Code</th><th>Test Name / Category</th><th>Sample &amp; TAT</th><th>Mode</th><th>Internal Cost</th><th>Selling Price</th><th>Margin</th><th>Effective</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list
              .map((t) => {
                const margin = t.price > 0 ? Math.round(((t.price - t.cost) / t.price) * 100) : 0;
                return `
                  <tr>
                    <td class="mono cell-primary">${escapeHtml(t.code)}</td>
                    <td><span class="cell-primary">${escapeHtml(t.name)}</span><span class="cell-sub">${escapeHtml(t.dept)} · ${escapeHtml(t.category)}</span></td>
                    <td><span>${escapeHtml(t.sample)}</span><span class="cell-sub">TAT: ${escapeHtml(t.tat)}</span></td>
                    <td>${pill(t.mode)}</td>
                    <td class="mono">${formatINR(t.cost)}</td>
                    <td class="mono cell-primary" style="color:#15803d;">${formatINR(t.price)}</td>
                    <td class="mono">${margin}%</td>
                    <td style="white-space:nowrap;">${escapeHtml(t.effective)}</td>
                    <td>${pill(t.status)}</td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-sm" data-ha-edit-test="${escapeHtml(t.code)}">Edit Price</button>
                      <button type="button" class="btn btn-sm ${t.status === 'Active' ? 'btn-danger' : 'btn-teal'}" data-ha-toggle-test="${escapeHtml(t.code)}">${t.status === 'Active' ? 'Disable' : 'Activate'}</button>
                    </td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // 3. DOCTOR & COMMISSION MANAGEMENT
  function renderDoctors(ha) {
    const settles = H.settlements.filter((s) => ha.settleFilter === 'All' || s.type === ha.settleFilter);
    const totalRev = H.doctors.reduce((s, d) => s + d.revenue, 0);
    const totalComm = H.doctors.reduce(
      (s, d) => s + (d.commType === 'percentage' ? Math.round((d.revenue * d.commValue) / 100) : (d.newCount + d.followupCount) * d.commValue),
      0
    );

    return `
      <div class="inv-head-bar">
        <div>
          <h2 class="page-title" style="font-size:1.22rem;">Doctor &amp; Commission Management</h2>
          <p class="page-subtitle">OPD fee configuration, percentage or fixed commissions, live payout preview, and settlement history.</p>
        </div>
        <button type="button" class="btn btn-primary" id="ha-add-doc">+ Add Doctor Profile</button>
      </div>
      <div class="ha-kpi-row">
        <div class="ha-kpi"><span>Active Doctors</span><strong>${H.doctors.length}</strong></div>
        <div class="ha-kpi"><span>Doctor-wise Revenue</span><strong>${formatINR(totalRev)}</strong></div>
        <div class="ha-kpi"><span>Accrued Commission</span><strong style="color:#15803d;">${formatINR(totalComm)}</strong></div>
        <div class="ha-kpi"><span>Pending Settlements</span><strong style="color:#c2410c;">${H.settlements.filter((s) => s.status === 'Pending').length}</strong></div>
      </div>
      <div class="table-wrap" style="margin-bottom:18px;">
        <table class="table">
          <thead><tr><th>Doctor / Specialisation</th><th>New OPD Fee</th><th>Follow-up Fee</th><th>Commission Rule</th><th>Consults (New / F-U)</th><th>Revenue</th><th>Est. Commission</th><th>Action</th></tr></thead>
          <tbody>
            ${H.doctors
              .map((d) => {
                const comm =
                  d.commType === 'percentage'
                    ? Math.round((d.revenue * d.commValue) / 100)
                    : (d.newCount + d.followupCount) * d.commValue;
                return `
                  <tr>
                    <td><span class="cell-primary">${escapeHtml(d.name)}</span><span class="cell-sub">${escapeHtml(d.spec)} · ${escapeHtml(d.qualification)}</span></td>
                    <td class="mono">${formatINR(d.newFee)}</td>
                    <td class="mono">${formatINR(d.followupFee)}</td>
                    <td><span class="inv-status-pill info">${d.commType === 'percentage' ? `${d.commValue}% of Fee` : `${formatINR(d.commValue)} / Consult`}</span></td>
                    <td class="mono">${d.newCount} / ${d.followupCount}</td>
                    <td class="mono cell-primary">${formatINR(d.revenue)}</td>
                    <td class="mono" style="color:#15803d;font-weight:700;">${formatINR(comm)}</td>
                    <td><button type="button" class="btn btn-sm btn-teal" data-ha-edit-doc="${escapeHtml(d.id)}">Configure &amp; Preview</button></td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
        <h3 style="margin:0;font-size:0.95rem;color:#143622;">Commission Statements &amp; Settlement History</h3>
        <div class="seg-pills">
          ${['All', 'Weekly', 'Monthly'].map((f) => `<button type="button" class="seg-pill ${ha.settleFilter === f ? 'is-active' : ''}" data-ha-settle-f="${f}">${f}</button>`).join('')}
        </div>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Ref ID</th><th>Doctor</th><th>Period</th><th>Cycle</th><th>Gross Revenue</th><th>Commission</th><th>Settled On</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${settles
              .map(
                (s) => `
                <tr>
                  <td class="mono cell-primary">${escapeHtml(s.id)}</td>
                  <td class="cell-primary">${escapeHtml(s.doctor)}</td>
                  <td>${escapeHtml(s.period)}</td>
                  <td>${escapeHtml(s.type)}</td>
                  <td class="mono">${formatINR(s.gross)}</td>
                  <td class="mono cell-primary" style="color:#15803d;">${formatINR(s.commission)}</td>
                  <td>${escapeHtml(s.date)}</td>
                  <td>${pill(s.status)}</td>
                  <td>${s.status === 'Pending' ? `<button type="button" class="btn btn-sm btn-primary" data-ha-settle="${escapeHtml(s.id)}">Settle Payout</button>` : '—'}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // 4. PHARMACY & MEDICINE MASTER
  function renderMedicines(ha) {
    const q = ha.medQuery.trim().toLowerCase();
    const list = H.medicines.filter((m) => !q || `${m.generic} ${m.brand} ${m.salt} ${m.manufacturer} ${m.batch}`.toLowerCase().includes(q));
    return `
      <div class="inv-head-bar">
        <div>
          <h2 class="page-title" style="font-size:1.22rem;">Pharmacy &amp; Medicine Master</h2>
          <p class="page-subtitle">Automatic single tablet, strip &amp; box pricing calculated from pack quantities (with authorised manual override).</p>
        </div>
        <button type="button" class="btn btn-primary" id="ha-add-med">+ Add Medicine</button>
      </div>
      <div class="ha-toolbar">
        <input type="search" class="input" id="ha-med-search" placeholder="Search generic, brand, salt, batch..." value="${escapeHtml(ha.medQuery)}" />
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Generic / Brand</th>
              <th>Salt &amp; Manufacturer</th>
              <th>Pack Config</th>
              <th>Purc / MRP / Sale</th>
              <th>Single Unit</th>
              <th>Strip Price</th>
              <th>Box Price</th>
              <th>Batch / Exp</th>
              <th>Stock / Min</th>
              <th>GST / HSN</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((m) => {
                const u = calcUnitPrices(m);
                const isLow = m.stock <= m.minStock;
                return `
                  <tr>
                    <td><span class="cell-primary">${escapeHtml(m.generic)}</span><span class="cell-sub">${escapeHtml(m.brand)} · ${escapeHtml(m.form)}</span></td>
                    <td><span style="font-size:0.77rem;">${escapeHtml(m.salt)}</span><span class="cell-sub">${escapeHtml(m.manufacturer)}</span></td>
                    <td class="mono">${m.tabsPerStrip}/strip<span class="cell-sub">${m.stripsPerBox} strips/box</span></td>
                    <td class="mono">₹${m.purchasePrice} / ₹${m.mrp}<span class="cell-sub" style="color:#15803d;font-weight:700;">Sell: ₹${m.sellingPrice}</span></td>
                    <td class="mono cell-primary">₹${u.unit}${m.manualOverride ? '<span class="cell-sub" style="color:#b45309;">Manual</span>' : '<span class="cell-sub">Auto</span>'}</td>
                    <td class="mono cell-primary">₹${u.strip}</td>
                    <td class="mono cell-primary">₹${u.box}</td>
                    <td class="mono">${escapeHtml(m.batch)}<span class="cell-sub">${escapeHtml(m.expiry)}</span></td>
                    <td class="mono" style="${isLow ? 'color:#b91c1c;font-weight:700;' : ''}">${m.stock}<span class="cell-sub">min ${m.minStock}</span></td>
                    <td class="mono">${m.gst}%<span class="cell-sub">${escapeHtml(m.hsn)}</span></td>
                    <td><button type="button" class="btn btn-sm" data-ha-edit-med="${escapeHtml(m.id)}">Edit</button></td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // 5. SEPARATE BILLING CONFIGURATION + COMBINED FINANCIAL OVERVIEW
  function renderBillingConfig() {
    const t = H.billingConfig.treatment;
    const p = H.billingConfig.pharmacy;
    const treatSum = DATA.invoices.filter((i) => i.status !== 'Refunded').reduce((s, i) => s + i.amount, 0);
    const pharmSum = DATA.pharmacyBills.reduce((s, b) => s + b.amount, 0);

    return `
      <div class="inv-head-bar">
        <div>
          <h2 class="page-title" style="font-size:1.22rem;">Separate Billing Configuration &amp; Overview</h2>
          <p class="page-subtitle">Manage Treatment Billing and Pharmacy Billing independently with a combined Admin financial view.</p>
        </div>
        <button type="button" class="btn btn-primary" id="ha-save-billing">Save Billing Config</button>
      </div>
      <div class="ha-kpi-row">
        <div class="ha-kpi"><span>Treatment Billing</span><strong>${formatINR(treatSum)}</strong></div>
        <div class="ha-kpi"><span>Pharmacy Billing</span><strong>${formatINR(pharmSum)}</strong></div>
        <div class="ha-kpi"><span>Combined Gross</span><strong style="color:#15803d;">${formatINR(treatSum + pharmSum)}</strong></div>
        <div class="ha-kpi"><span>Historical Snapshots</span><strong>Locked</strong></div>
      </div>
      <div class="grid-2">
        <div class="bot-card">
          <h3 class="bot-card-title" style="margin-bottom:12px;">Treatment Billing Settings</h3>
          <div style="display:flex;flex-direction:column;gap:9px;">
            <div class="cc-toggle-card"><div><strong>OPD Consultation Billing</strong><div class="cell-sub">Doctor consultation &amp; follow-up receipts</div></div><label class="toggle"><input type="checkbox" id="bc-opd" ${t.opdEnabled ? 'checked' : ''}/><span class="toggle-track"></span></label></div>
            <div class="cc-toggle-card"><div><strong>Laboratory Investigations</strong><div class="cell-sub">Linked to Lab &amp; Diagnostic Price Catalogue</div></div><label class="toggle"><input type="checkbox" id="bc-lab" ${t.labEnabled ? 'checked' : ''}/><span class="toggle-track"></span></label></div>
            <div class="cc-toggle-card"><div><strong>Radiology &amp; Imaging</strong><div class="cell-sub">X-Ray, Ultrasound &amp; Colour Doppler</div></div><label class="toggle"><input type="checkbox" id="bc-rad" ${t.radiologyEnabled ? 'checked' : ''}/><span class="toggle-track"></span></label></div>
            <div class="cc-toggle-card"><div><strong>Biopsy, Procedures &amp; Services</strong><div class="cell-sub">Day-care &amp; hospital service tariffs</div></div><label class="toggle"><input type="checkbox" id="bc-proc" ${t.proceduresEnabled ? 'checked' : ''}/><span class="toggle-track"></span></label></div>
            <div class="form-grid" style="margin-top:4px;">
              <div class="form-field"><label>Invoice Prefix</label><input class="input mono" id="bc-trt-prefix" value="${escapeHtml(t.invoicePrefix)}"/></div>
              <div class="form-field"><label>Max Discount (%)</label><input class="input mono" id="bc-trt-disc" type="number" value="${t.maxDiscountPct}"/></div>
            </div>
          </div>
        </div>
        <div class="bot-card">
          <h3 class="bot-card-title" style="margin-bottom:12px;">Pharmacy Billing Settings</h3>
          <div style="display:flex;flex-direction:column;gap:9px;">
            <div class="cc-toggle-card"><div><strong>Individual Tablet / Loose Sales</strong><div class="cell-sub">Allow single tablet/capsule billing where permitted</div></div><label class="toggle"><input type="checkbox" id="bc-loose" ${p.looseTabletSales ? 'checked' : ''}/><span class="toggle-track"></span></label></div>
            <div class="cc-toggle-card"><div><strong>Strip &amp; Box Sales</strong><div class="cell-sub">Auto-calculated from Medicine Master quantities</div></div><label class="toggle"><input type="checkbox" id="bc-strip" ${p.stripBoxSales ? 'checked' : ''}/><span class="toggle-track"></span></label></div>
            <div class="form-grid" style="margin-top:4px;">
              <div class="form-field"><label>Invoice Prefix</label><input class="input mono" id="bc-phm-prefix" value="${escapeHtml(p.invoicePrefix)}"/></div>
              <div class="form-field"><label>Max Discount (%)</label><input class="input mono" id="bc-phm-disc" type="number" value="${p.maxDiscountPct}"/></div>
              <div class="form-field"><label>Return Window (Days)</label><input class="input mono" id="bc-phm-ret" type="number" value="${p.returnsWindowDays}"/></div>
              <div class="form-field"><label>Default GST (%)</label><input class="input mono" id="bc-phm-gst" type="number" value="${p.defaultGstPct}"/></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 6. DASHBOARD & MODULE MANAGEMENT (Synced with Nursing toggle!)
  function renderModules() {
    const nursingOn = Boolean(DATA.moduleFlags.nursing);
    return `
      <div class="inv-head-bar">
        <div>
          <h2 class="page-title" style="font-size:1.22rem;">Dashboard &amp; Module Management</h2>
          <p class="page-subtitle">Optional dashboards disappear from staff navigation when disabled without deleting existing patient records.</p>
        </div>
        <button type="button" class="btn ${nursingOn ? 'btn-danger' : 'btn-teal'}" id="ha-toggle-nursing-btn">
          ${nursingOn ? 'Disable Nursing Dashboard' : 'Restore Nursing Dashboard'}
        </button>
      </div>
      <div class="callout ${nursingOn ? '' : 'warn'}">
        <span><strong>Data preservation notice:</strong> Turning off the optional Nursing Dashboard hides it from navigation and blocks Nursing role redirects, while keeping all historical vitals, notes, and MAR entries intact.</span>
      </div>
      <div class="grid-3">
        ${Object.keys(DASHBOARDS)
          .map((k) => {
            const d = DASHBOARDS[k];
            const on = Boolean(DATA.moduleFlags[k]);
            return `
              <div class="module-card ${on ? '' : 'is-disabled'}">
                <div class="module-head">
                  <div>
                    <div class="module-name">${escapeHtml(d.name)}</div>
                    <span class="badge ${d.optional ? 'warn' : 'info'} no-dot" style="margin-top:5px;">${d.optional ? 'Optional Module' : 'Core Module'}</span>
                  </div>
                  <label class="toggle">
                    <input type="checkbox" ${on ? 'checked' : ''} ${d.optional ? 'id="ha-nursing-chk"' : 'disabled'} />
                    <span class="toggle-track"></span>
                  </label>
                </div>
                <p class="module-desc" style="margin:0;">${escapeHtml(d.description)}</p>
                <div class="module-foot"><span>${on ? 'Enabled' : 'Disabled (Data Safe)'}</span></div>
              </div>`;
          })
          .join('')}
      </div>
    `;
  }

  // 7. ACCESS & PERMISSION MANAGEMENT (Granular 6 Permissions + Custom Roles)
  function renderPermissions() {
    const perms = ['view', 'create', 'edit', 'approve', 'archive', 'export'];
    return `
      <div class="inv-head-bar">
        <div>
          <h2 class="page-title" style="font-size:1.22rem;">Access &amp; Permission Management</h2>
          <p class="page-subtitle">Granular RBAC matrix with protected system permissions and custom role creation.</p>
        </div>
        <button type="button" class="btn btn-primary" id="ha-add-role">+ Create Custom Role</button>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Protection</th>
              ${perms.map((p) => `<th style="text-align:center;text-transform:uppercase;">${p}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${H.roles
              .map(
                (r, ri) => `
                <tr>
                  <td class="cell-primary">${escapeHtml(r.name)}</td>
                  <td>${r.protected ? '<span class="inv-status-pill paid">Protected</span>' : '<span class="inv-status-pill info">Editable</span>'}</td>
                  ${perms
                    .map(
                      (p) => `
                      <td style="text-align:center;">
                        <input type="checkbox" data-ha-perm="${ri}:${p}" ${r.perms[p] ? 'checked' : ''} ${r.protected ? 'disabled' : ''} style="accent-color:#1b5e36;width:16px;height:16px;cursor:pointer;"/>
                      </td>`
                    )
                    .join('')}
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // 8. AUDIT & FINANCIAL CONTROLS
  function renderAudit(ha) {
    const tabs = [
      ['prices', 'Price Change History'],
      ['snapshots', 'Invoice Price Snapshots'],
      ['commissions', 'Commission History'],
      ['stock', 'Stock Adjustment History'],
    ];
    let body = '';
    if (ha.auditTab === 'prices') {
      body = `
        <table class="table">
          <thead><tr><th>ID</th><th>Item / Service</th><th>Type</th><th>Previous → Current</th><th>Changed By</th><th>Date &amp; Time</th><th>Reason</th><th>Approval</th><th>Action</th></tr></thead>
          <tbody>
            ${H.priceHistory
              .map(
                (p) => `
                <tr>
                  <td class="mono cell-primary">${escapeHtml(p.id)}</td>
                  <td class="cell-primary">${escapeHtml(p.item)}</td>
                  <td>${escapeHtml(p.type)}</td>
                  <td class="mono">${formatINR(p.oldPrice)} → <strong style="color:#15803d;">${formatINR(p.newPrice)}</strong></td>
                  <td>${escapeHtml(p.by)}</td>
                  <td style="white-space:nowrap;">${escapeHtml(p.at)}</td>
                  <td>${escapeHtml(p.reason)}</td>
                  <td>${pill(p.status)}</td>
                  <td style="white-space:nowrap;">${p.status === 'Pending Approval' ? `<button type="button" class="btn btn-sm btn-teal" data-ha-approve-ph="${escapeHtml(p.id)}">Approve</button> <button type="button" class="btn btn-sm btn-danger" data-ha-reject-ph="${escapeHtml(p.id)}">Reject</button>` : '—'}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>`;
    } else if (ha.auditTab === 'snapshots') {
      body = `
        <div class="callout" style="margin-bottom:12px;"><span><strong>Immutable historical pricing:</strong> Updating master test or medicine prices never alters previously issued invoices.</span></div>
        <table class="table">
          <thead><tr><th>Invoice No</th><th>Patient</th><th>Item</th><th>Original Billed Price</th><th>Current Master Price</th><th>Date</th><th>Integrity</th></tr></thead>
          <tbody>
            ${H.invoiceSnapshots
              .map(
                (s) => `
                <tr>
                  <td class="mono cell-primary">${escapeHtml(s.invNo)}</td>
                  <td>${escapeHtml(s.patient)}</td>
                  <td class="cell-primary">${escapeHtml(s.item)}</td>
                  <td class="mono cell-primary">${formatINR(s.billedPrice)}</td>
                  <td class="mono">${formatINR(s.currentMasterPrice)}</td>
                  <td>${escapeHtml(s.date)}</td>
                  <td><span class="inv-status-pill paid">${escapeHtml(s.note)}</span></td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>`;
    } else if (ha.auditTab === 'commissions') {
      body = `
        <table class="table">
          <thead><tr><th>Settlement ID</th><th>Doctor</th><th>Period</th><th>Gross</th><th>Commission</th><th>Mode</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            ${H.settlements.map((s) => `<tr><td class="mono cell-primary">${escapeHtml(s.id)}</td><td>${escapeHtml(s.doctor)}</td><td>${escapeHtml(s.period)}</td><td class="mono">${formatINR(s.gross)}</td><td class="mono cell-primary">${formatINR(s.commission)}</td><td>${escapeHtml(s.mode)}</td><td>${escapeHtml(s.date)}</td><td>${pill(s.status)}</td></tr>`).join('')}
          </tbody>
        </table>`;
    } else {
      body = `
        <table class="table">
          <thead><tr><th>Adj ID</th><th>Item</th><th>Batch</th><th>Adjustment</th><th>Reason</th><th>Adjusted By</th><th>Date &amp; Time</th></tr></thead>
          <tbody>
            ${H.stockAdjustments.map((a) => `<tr><td class="mono cell-primary">${escapeHtml(a.id)}</td><td class="cell-primary">${escapeHtml(a.item)}</td><td class="mono">${escapeHtml(a.batch)}</td><td class="mono cell-primary" style="color:${a.change.startsWith('-') ? '#b91c1c' : '#15803d'};">${escapeHtml(a.change)}</td><td>${escapeHtml(a.reason)}</td><td>${escapeHtml(a.by)}</td><td>${escapeHtml(a.at)}</td></tr>`).join('')}
          </tbody>
        </table>`;
    }

    return `
      <div class="inv-head-bar">
        <div>
          <h2 class="page-title" style="font-size:1.22rem;">Audit &amp; Financial Controls</h2>
          <p class="page-subtitle">Sensitive price-change approvals, immutable invoice snapshots, commissions, and stock adjustments.</p>
        </div>
      </div>
      <div class="ops-row-tabs">
        ${tabs.map(([k, l]) => `<button type="button" class="tab-underline ${ha.auditTab === k ? 'is-active' : ''}" data-ha-audit="${k}">${l}</button>`).join('')}
      </div>
      <div class="table-wrap">${body}</div>
    `;
  }

  function render() {
    const ha = haState();
    let content = '';
    if (ha.tab === 'staff') content = renderStaff(ha);
    else if (ha.tab === 'lab') content = renderLabPrices(ha);
    else if (ha.tab === 'doctors') content = renderDoctors(ha);
    else if (ha.tab === 'medicines') content = renderMedicines(ha);
    else if (ha.tab === 'billing') content = renderBillingConfig();
    else if (ha.tab === 'modules') content = renderModules();
    else if (ha.tab === 'permissions') content = renderPermissions();
    else if (ha.tab === 'audit') content = renderAudit(ha);

    return `
      <div class="page-header" style="margin-bottom:12px;">
        <div>
          <h1 class="page-title">Hospital Administration &amp; Control Centre</h1>
          <p class="page-subtitle">Centralised control over staff, diagnostic pricing, doctor commissions, medicine master, billing rules, modules, permissions &amp; audit.</p>
        </div>
      </div>
      ${renderTabs(ha.tab)}
      <div class="bot-card" style="padding:18px 20px;">${content}</div>
    `;
  }

  function bindEvents(root, rerender, openModal, closeModal, toast) {
    const ha = haState();

    function confirmAction(title, msg, confirmLabel, onConfirm) {
      openModal(
        title,
        `<p style="margin:0;font-size:0.86rem;color:#334155;line-height:1.5;">${escapeHtml(msg)}</p>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button>
         <button type="button" class="btn btn-primary" id="ha-confirm-ok">${escapeHtml(confirmLabel)}</button>`
      );
      document.getElementById('ha-confirm-ok').addEventListener('click', () => {
        onConfirm();
        closeModal();
        rerender();
      });
    }

    root.querySelectorAll('[data-ha-tab]').forEach((b) => b.addEventListener('click', () => { ha.tab = b.getAttribute('data-ha-tab'); rerender(); }));
    root.querySelectorAll('[data-ha-audit]').forEach((b) => b.addEventListener('click', () => { ha.auditTab = b.getAttribute('data-ha-audit'); rerender(); }));
    root.querySelectorAll('[data-ha-settle-f]').forEach((b) => b.addEventListener('click', () => { ha.settleFilter = b.getAttribute('data-ha-settle-f'); rerender(); }));

    // Search & filter bindings
    const bindSearch = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        ha[key] = el.value;
        const pos = el.selectionStart;
        rerender();
        const r = document.getElementById(id);
        if (r) { r.focus(); r.setSelectionRange(pos, pos); }
      });
    };
    bindSearch('ha-staff-search', 'staffQuery');
    bindSearch('ha-lab-search', 'labQuery');
    bindSearch('ha-med-search', 'medQuery');
    const sd = document.getElementById('ha-staff-dept');
    if (sd) sd.addEventListener('change', () => { ha.staffDept = sd.value; rerender(); });
    const ld = document.getElementById('ha-lab-dept');
    if (ld) ld.addEventListener('change', () => { ha.labDept = ld.value; rerender(); });

    function syncStaffLogins() {
      try {
        localStorage.setItem(
          'yopac_hms_staff_logins_v1',
          JSON.stringify(H.staff.map((s) => ({ id: s.id, username: s.username, name: s.name, role: s.role, status: s.status })))
        );
      } catch {
        // Ignore storage errors
      }
    }

    // 1. Staff actions (including Login Credentials: Username & Password!)
    function openStaffModal(existing) {
      const isEdit = Boolean(existing);
      openModal(
        isEdit ? `Edit Employee — ${existing.id}` : 'Create Employee Account',
        `<form id="ha-staff-form" class="form-grid">
          <div class="form-field"><label>Employee ID *</label><input class="input mono" name="id" required value="${escapeHtml(existing?.id || `YPC-${170 + H.staff.length}`)}"/></div>
          <div class="form-field"><label>Full Name *</label><input class="input" name="name" required value="${escapeHtml(existing?.name || '')}" placeholder="e.g. Dr. Rohit Verma"/></div>
          <div class="form-field"><label>Department</label><input class="input" name="dept" value="${escapeHtml(existing?.dept || 'OPD')}"/></div>
          <div class="form-field"><label>Designation</label><input class="input" name="designation" value="${escapeHtml(existing?.designation || 'Coordinator')}"/></div>
          <div class="form-field"><label>Role</label><select class="select" name="role">${H.roles.map((r) => `<option ${existing?.role === r.name ? 'selected' : ''}>${escapeHtml(r.name)}</option>`).join('')}</select></div>
          <div class="form-field"><label>Assigned Dashboards</label><input class="input" name="dashboards" value="${escapeHtml((existing?.dashboards || ['Reception']).join(', '))}"/></div>

          <div class="form-field span-2" style="padding-top:10px;border-top:1px solid #e2e8f0;margin-top:2px;">
            <strong style="font-size:0.8rem;color:#143622;">Login Credentials (Frontend Preview)</strong>
          </div>
          <div class="form-field">
            <label>Username *</label>
            <input class="input mono" name="username" required value="${escapeHtml(existing?.username || '')}" placeholder="e.g. rohit.verma"/>
          </div>
          <div class="form-field">
            <label style="display:flex;justify-content:space-between;align-items:center;">
              <span>${isEdit ? 'New Password (optional)' : 'Password *'}</span>
              <button type="button" class="text-btn" id="ha-gen-pw" style="font-size:0.7rem;">Generate</button>
            </label>
            <input class="input mono" id="ha-staff-pw" name="password" type="password" ${isEdit ? '' : 'required'} minlength="6" placeholder="${isEdit ? 'Leave blank to keep current' : 'Min 6 characters'}"/>
          </div>
          <div class="form-field">
            <label>${isEdit ? 'Confirm New Password' : 'Confirm Password *'}</label>
            <input class="input mono" id="ha-staff-pw2" name="passwordConfirm" type="password" ${isEdit ? '' : 'required'} minlength="6" placeholder="Re-enter password"/>
          </div>
          <div class="form-field" style="justify-content:flex-end;gap:6px;">
            <label class="check-inline"><input type="checkbox" id="ha-show-pw"/> Show password</label>
            <label class="check-inline"><input type="checkbox" name="forceChange" checked/> Require change on first login</label>
          </div>
          <div class="form-field span-2" id="ha-pw-err" style="color:#b91c1c;font-size:0.75rem;display:none;"></div>
        </form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="ha-staff-form" class="btn btn-teal">${isEdit ? 'Save Changes' : 'Create Account'}</button>`
      );

      const pw1 = document.getElementById('ha-staff-pw');
      const pw2 = document.getElementById('ha-staff-pw2');
      const errEl = document.getElementById('ha-pw-err');

      document.getElementById('ha-show-pw').addEventListener('change', (e) => {
        const type = e.target.checked ? 'text' : 'password';
        pw1.type = type;
        pw2.type = type;
      });

      document.getElementById('ha-gen-pw').addEventListener('click', () => {
        const gen = `Ypc@${Math.floor(1000 + Math.random() * 8999)}`;
        pw1.type = 'text';
        pw2.type = 'text';
        pw1.value = gen;
        pw2.value = gen;
        document.getElementById('ha-show-pw').checked = true;
      });

      document.getElementById('ha-staff-form').addEventListener('submit', (e) => {
        e.preventDefault();
        errEl.style.display = 'none';
        const fd = new FormData(e.target);
        const p1 = String(fd.get('password') || '');
        const p2 = String(fd.get('passwordConfirm') || '');
        if ((p1 || p2) && p1 !== p2) {
          errEl.textContent = 'Passwords do not match. Please re-enter carefully.';
          errEl.style.display = 'block';
          return;
        }
        const rec = {
          id: fd.get('id').trim(),
          username: fd.get('username').trim(),
          name: fd.get('name').trim(),
          dept: fd.get('dept').trim(),
          designation: fd.get('designation').trim(),
          role: fd.get('role'),
          dashboards: String(fd.get('dashboards')).split(',').map((s) => s.trim()).filter(Boolean),
          status: existing?.status || 'Active',
          lastActive: 'Just now',
          log: isEdit ? 'Profile / login updated by Admin' : `Login created (@${fd.get('username').trim()})`,
        };
        if (isEdit) Object.assign(existing, rec);
        else H.staff.unshift(rec);
        syncStaffLogins();
        closeModal();
        toast(`${rec.name} saved with login @${rec.username} (demo-synced with login page).`);
        rerender();
      });
    }
    const addStaff = document.getElementById('ha-add-staff');
    if (addStaff) addStaff.addEventListener('click', () => openStaffModal(null));
    root.querySelectorAll('[data-ha-edit-staff]').forEach((b) => b.addEventListener('click', () => openStaffModal(H.staff.find((s) => s.id === b.getAttribute('data-ha-edit-staff')))));
    root.querySelectorAll('[data-ha-reset-pw]').forEach((b) => b.addEventListener('click', () => {
      const s = H.staff.find((x) => x.id === b.getAttribute('data-ha-reset-pw'));
      openModal(
        `Reset Password — @${s.username}`,
        `<form id="ha-reset-form" class="form-grid">
          <div class="form-field span-2"><span class="cell-sub">Employee: <strong>${escapeHtml(s.name)}</strong> (${escapeHtml(s.id)})</span></div>
          <div class="form-field"><label>New Temporary Password *</label><input class="input mono" name="newPw" required minlength="6" value="Ypc@${Math.floor(1000 + Math.random() * 8999)}"/></div>
          <div class="form-field" style="justify-content:flex-end;"><label class="check-inline"><input type="checkbox" checked/> Force reset on next login</label></div>
        </form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="ha-reset-form" class="btn btn-teal">Set Temporary Password</button>`
      );
      document.getElementById('ha-reset-form').addEventListener('submit', (e) => {
        e.preventDefault();
        s.log = 'Password reset by Hospital Admin';
        s.lastActive = 'Just now';
        closeModal();
        toast(`Temporary password set for @${s.username} (mock preview).`);
        rerender();
      });
    }));
    root.querySelectorAll('[data-ha-toggle-staff]').forEach((b) => b.addEventListener('click', () => {
      const s = H.staff.find((x) => x.id === b.getAttribute('data-ha-toggle-staff'));
      const next = s.status === 'Active' ? 'Inactive' : 'Active';
      confirmAction(`${next === 'Active' ? 'Reactivate' : 'Deactivate'} Account`, `Are you sure you want to mark ${s.name} (${s.id}) as ${next}? Historical audit records remain preserved.`, 'Confirm', () => {
        s.status = next;
        s.log = next === 'Active' ? 'Account reactivated' : 'Account deactivated';
        syncStaffLogins();
        toast(`${s.name} is now ${next}.`);
      });
    }));

    // 2. Lab catalogue actions
    function openTestModal(existing) {
      openModal(
        existing ? `Edit Test — ${existing.code}` : 'Add Diagnostic Test',
        `<form id="ha-test-form" class="form-grid">
          <div class="form-field"><label>Test Code *</label><input class="input mono" name="code" required value="${escapeHtml(existing?.code || `LAB-T${H.labCatalogue.length + 1}`)}"/></div>
          <div class="form-field"><label>Test Name *</label><input class="input" name="name" required value="${escapeHtml(existing?.name || '')}"/></div>
          <div class="form-field"><label>Department</label><select class="select" name="dept"><option ${existing?.dept === 'Pathology' ? 'selected' : ''}>Pathology</option><option ${existing?.dept === 'Radiology' ? 'selected' : ''}>Radiology</option></select></div>
          <div class="form-field"><label>Category</label><input class="input" name="category" value="${escapeHtml(existing?.category || 'Biochemistry')}"/></div>
          <div class="form-field"><label>Sample Type</label><input class="input" name="sample" value="${escapeHtml(existing?.sample || 'Serum')}"/></div>
          <div class="form-field"><label>Mode</label><select class="select" name="mode"><option ${existing?.mode === 'In-House' ? 'selected' : ''}>In-House</option><option ${existing?.mode === 'Outsourced' ? 'selected' : ''}>Outsourced</option></select></div>
          <div class="form-field"><label>Internal Cost (₹)</label><input class="input mono" name="cost" type="number" value="${existing?.cost ?? 200}"/></div>
          <div class="form-field"><label>Selling Price (₹)</label><input class="input mono" name="price" type="number" value="${existing?.price ?? 500}"/></div>
          <div class="form-field span-2"><label>Reason for Price Change (logged to Audit)</label><input class="input" name="reason" placeholder="e.g. Tariff revision 2026" value="Tariff revision"/></div>
        </form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="ha-test-form" class="btn btn-teal">Save Test</button>`
      );
      document.getElementById('ha-test-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const newPrice = Number(fd.get('price')) || 0;
        if (existing && existing.price !== newPrice) {
          H.priceHistory.unshift({
            id: `PH-${104 + H.priceHistory.length}`,
            item: `${existing.code} · ${existing.name}`,
            type: existing.dept,
            oldPrice: existing.price,
            newPrice,
            by: 'Dr. Ananya Rao',
            at: 'Just now',
            reason: fd.get('reason').trim() || 'Admin edit',
            status: 'Approved',
          });
        }
        const rec = {
          code: fd.get('code').trim(),
          name: fd.get('name').trim(),
          dept: fd.get('dept'),
          category: fd.get('category').trim(),
          sample: fd.get('sample').trim(),
          tat: existing?.tat || '4 hrs',
          mode: fd.get('mode'),
          cost: Number(fd.get('cost')) || 0,
          price: newPrice,
          effective: '25 Dec 2026',
          status: existing?.status || 'Active',
        };
        if (existing) Object.assign(existing, rec);
        else H.labCatalogue.unshift(rec);
        closeModal(); toast(`${rec.name} saved (price history updated).`); rerender();
      });
    }
    const addTest = document.getElementById('ha-add-test');
    if (addTest) addTest.addEventListener('click', () => openTestModal(null));
    const labHistBtn = document.getElementById('ha-lab-history');
    if (labHistBtn) labHistBtn.addEventListener('click', () => { ha.tab = 'audit'; ha.auditTab = 'prices'; rerender(); });
    root.querySelectorAll('[data-ha-edit-test]').forEach((b) => b.addEventListener('click', () => openTestModal(H.labCatalogue.find((t) => t.code === b.getAttribute('data-ha-edit-test')))));
    root.querySelectorAll('[data-ha-toggle-test]').forEach((b) => b.addEventListener('click', () => {
      const t = H.labCatalogue.find((x) => x.code === b.getAttribute('data-ha-toggle-test'));
      t.status = t.status === 'Active' ? 'Inactive' : 'Active';
      toast(`${t.name} marked ${t.status}.`); rerender();
    }));
    const bulkBtn = document.getElementById('ha-lab-bulk');
    if (bulkBtn) bulkBtn.addEventListener('click', () => {
      openModal(
        'Bulk Price Update',
        `<form id="ha-bulk-form" class="form-grid">
          <div class="form-field"><label>Department</label><select class="select" name="dept"><option value="">All Departments</option><option>Pathology</option><option>Radiology</option></select></div>
          <div class="form-field"><label>Adjustment (%)</label><input class="input mono" name="pct" type="number" value="5"/></div>
          <div class="form-field span-2"><label>Reason (logged for audit) *</label><input class="input" name="reason" required value="Annual tariff adjustment"/></div>
        </form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="ha-bulk-form" class="btn btn-teal">Apply Bulk Update</button>`
      );
      document.getElementById('ha-bulk-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const dept = fd.get('dept');
        const pct = Number(fd.get('pct')) || 0;
        let count = 0;
        H.labCatalogue.forEach((t) => {
          if (!dept || t.dept === dept) {
            const old = t.price;
            t.price = Math.round(t.price * (1 + pct / 100));
            t.effective = '25 Dec 2026';
            H.priceHistory.unshift({ id: `PH-${104 + H.priceHistory.length}`, item: `${t.code} · ${t.name}`, type: t.dept, oldPrice: old, newPrice: t.price, by: 'Dr. Ananya Rao', at: 'Just now', reason: `${fd.get('reason')} (${pct}%)`, status: 'Approved' });
            count++;
          }
        });
        closeModal(); toast(`Updated ${count} test prices by ${pct}%. Historical invoices remain unchanged.`); rerender();
      });
    });

    // 3. Doctor & live commission preview modal
    root.querySelectorAll('[data-ha-edit-doc]').forEach((b) => b.addEventListener('click', () => {
      const d = H.doctors.find((x) => x.id === b.getAttribute('data-ha-edit-doc'));
      openModal(
        `Commission Config — ${d.name}`,
        `<form id="ha-doc-form" class="form-grid">
          <div class="form-field"><label>New OPD Fee (₹)</label><input class="input mono" name="newFee" type="number" value="${d.newFee}"/></div>
          <div class="form-field"><label>Follow-up Fee (₹)</label><input class="input mono" name="followupFee" type="number" value="${d.followupFee}"/></div>
          <div class="form-field"><label>Commission Type</label><select class="select" name="commType"><option value="percentage" ${d.commType === 'percentage' ? 'selected' : ''}>Percentage (%)</option><option value="fixed" ${d.commType === 'fixed' ? 'selected' : ''}>Fixed ₹ / Consultation</option></select></div>
          <div class="form-field"><label>Commission Value</label><input class="input mono" name="commValue" type="number" value="${d.commValue}"/></div>
          <div class="form-field"><label>Preview New Consults</label><input class="input mono" name="nc" type="number" value="${d.newCount}"/></div>
          <div class="form-field"><label>Preview Follow-ups</label><input class="input mono" name="fc" type="number" value="${d.followupCount}"/></div>
          <div class="form-field span-2"><div class="ha-preview-box" id="ha-comm-preview"></div></div>
        </form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="ha-doc-form" class="btn btn-teal">Save Configuration</button>`
      );
      const form = document.getElementById('ha-doc-form');
      const prev = document.getElementById('ha-comm-preview');
      const updatePrev = () => {
        const nf = Number(form.newFee.value) || 0;
        const ff = Number(form.followupFee.value) || 0;
        const nc = Number(form.nc.value) || 0;
        const fc = Number(form.fc.value) || 0;
        const cv = Number(form.commValue.value) || 0;
        const gross = nf * nc + ff * fc;
        const comm = form.commType.value === 'percentage' ? Math.round((gross * cv) / 100) : (nc + fc) * cv;
        prev.innerHTML = `<strong>Live Preview:</strong> Gross <strong>${formatINR(gross)}</strong> · Doctor Commission <strong style="color:#15803d;">${formatINR(comm)}</strong> · Hospital Net <strong>${formatINR(gross - comm)}</strong>`;
      };
      form.addEventListener('input', updatePrev);
      updatePrev();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        d.newFee = Number(form.newFee.value) || d.newFee;
        d.followupFee = Number(form.followupFee.value) || d.followupFee;
        d.commType = form.commType.value;
        d.commValue = Number(form.commValue.value) || d.commValue;
        closeModal(); toast(`Updated commission rule for ${d.name}.`); rerender();
      });
    }));

    const addDoc = document.getElementById('ha-add-doc');
    if (addDoc) addDoc.addEventListener('click', () => toast('Add Doctor Profile modal (UI demo).'));
    root.querySelectorAll('[data-ha-settle]').forEach((b) => b.addEventListener('click', () => {
      const s = H.settlements.find((x) => x.id === b.getAttribute('data-ha-settle'));
      confirmAction('Settle Doctor Payout', `Confirm payout of ${formatINR(s.commission)} to ${s.doctor} for ${s.period}?`, 'Confirm Payout', () => {
        s.status = 'Settled'; s.mode = 'Bank NEFT'; s.date = '25 Dec 2026';
        toast(`Payout ${s.id} settled.`);
      });
    }));

    // 4. Medicine Master modal with LIVE auto unit-price calculation!
    function openMedModal(existing) {
      const m = existing || { id: `MM-${106 + H.medicines.length}`, generic: '', brand: '', salt: '', manufacturer: '', form: 'Tablet', purchasePrice: 50, mrp: 100, sellingPrice: 90, tabsPerStrip: 10, stripsPerBox: 10, manualOverride: false, batch: 'YP26Z01', expiry: '2028-01', supplier: 'Apex Generics', stock: 100, minStock: 50, gst: 12, hsn: '30049099' };
      openModal(
        existing ? `Edit Medicine — ${m.brand}` : 'Add Medicine to Master',
        `<form id="ha-med-form" class="form-grid">
          <div class="form-field"><label>Generic Name *</label><input class="input" name="generic" required value="${escapeHtml(m.generic)}"/></div>
          <div class="form-field"><label>Brand Name *</label><input class="input" name="brand" required value="${escapeHtml(m.brand)}"/></div>
          <div class="form-field"><label>Salt / Composition</label><input class="input" name="salt" value="${escapeHtml(m.salt)}"/></div>
          <div class="form-field"><label>Manufacturer</label><input class="input" name="manufacturer" value="${escapeHtml(m.manufacturer)}"/></div>
          <div class="form-field"><label>Purchase Price (₹)</label><input class="input mono" name="purchasePrice" type="number" step="0.01" value="${m.purchasePrice}"/></div>
          <div class="form-field"><label>MRP (₹)</label><input class="input mono" name="mrp" type="number" step="0.01" value="${m.mrp}"/></div>
          <div class="form-field"><label>Strip Selling Price (₹)</label><input class="input mono" name="sellingPrice" type="number" step="0.01" value="${m.sellingPrice}"/></div>
          <div class="form-field"><label>Tablets / Strip</label><input class="input mono" name="tabsPerStrip" type="number" min="1" value="${m.tabsPerStrip}"/></div>
          <div class="form-field"><label>Strips / Box</label><input class="input mono" name="stripsPerBox" type="number" min="1" value="${m.stripsPerBox}"/></div>
          <div class="form-field"><label>GST (%) / HSN</label><input class="input mono" name="gst" type="number" value="${m.gst}"/></div>
          <div class="form-field span-2"><div class="ha-preview-box" id="ha-unit-preview"></div></div>
          <div class="form-field span-2"><label class="check-inline"><input type="checkbox" name="manualOverride" ${m.manualOverride ? 'checked' : ''}/> Authorised manual override for single tablet/capsule price</label></div>
        </form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="ha-med-form" class="btn btn-teal">Save Medicine</button>`
      );
      const form = document.getElementById('ha-med-form');
      const prev = document.getElementById('ha-unit-preview');
      const updateUnits = () => {
        const sp = Number(form.sellingPrice.value) || 0;
        const tps = Math.max(1, Number(form.tabsPerStrip.value) || 1);
        const spb = Math.max(1, Number(form.stripsPerBox.value) || 1);
        prev.innerHTML = `<strong>Auto-Calculated Unit Prices:</strong> Single Unit <strong style="color:#15803d;">₹${(sp / tps).toFixed(2)}</strong> · Strip <strong>₹${sp.toFixed(2)}</strong> · Box (${spb} strips) <strong>₹${(sp * spb).toFixed(2)}</strong>`;
      };
      form.addEventListener('input', updateUnits);
      updateUnits();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const rec = {
          ...m,
          generic: fd.get('generic').trim(),
          brand: fd.get('brand').trim(),
          salt: fd.get('salt').trim(),
          manufacturer: fd.get('manufacturer').trim(),
          purchasePrice: Number(fd.get('purchasePrice')) || 0,
          mrp: Number(fd.get('mrp')) || 0,
          sellingPrice: Number(fd.get('sellingPrice')) || 0,
          tabsPerStrip: Math.max(1, Number(fd.get('tabsPerStrip')) || 1),
          stripsPerBox: Math.max(1, Number(fd.get('stripsPerBox')) || 1),
          gst: Number(fd.get('gst')) || 12,
          manualOverride: Boolean(fd.get('manualOverride')),
        };
        if (existing) Object.assign(existing, rec);
        else H.medicines.unshift(rec);
        closeModal(); toast(`${rec.brand} saved with calculated pack pricing.`); rerender();
      });
    }
    const addMed = document.getElementById('ha-add-med');
    if (addMed) addMed.addEventListener('click', () => openMedModal(null));
    root.querySelectorAll('[data-ha-edit-med]').forEach((b) => b.addEventListener('click', () => openMedModal(H.medicines.find((m) => m.id === b.getAttribute('data-ha-edit-med')))));

    // 5. Billing Config save
    const saveBill = document.getElementById('ha-save-billing');
    if (saveBill) saveBill.addEventListener('click', () => {
      H.billingConfig.treatment.opdEnabled = document.getElementById('bc-opd').checked;
      H.billingConfig.treatment.labEnabled = document.getElementById('bc-lab').checked;
      H.billingConfig.treatment.radiologyEnabled = document.getElementById('bc-rad').checked;
      H.billingConfig.treatment.proceduresEnabled = document.getElementById('bc-proc').checked;
      H.billingConfig.pharmacy.looseTabletSales = document.getElementById('bc-loose').checked;
      H.billingConfig.pharmacy.stripBoxSales = document.getElementById('bc-strip').checked;
      toast('Separate Treatment & Pharmacy billing configs saved (mock).');
    });

    // 6. Optional Nursing toggle with confirmation
    const toggleNursing = () => {
      const next = !DATA.moduleFlags.nursing;
      confirmAction(
        next ? 'Restore Nursing Dashboard' : 'Disable Nursing Dashboard',
        next
          ? 'Re-enable the Nursing Dashboard across employee navigation and login redirects?'
          : 'Disabling hides the Nursing Dashboard from navigation and Nurse logins. Existing patient vitals and MAR records will NOT be deleted.',
        next ? 'Restore Module' : 'Disable Module',
        () => {
          DATA.moduleFlags.nursing = next;
          saveModuleFlags(DATA.moduleFlags);
          toast(`Nursing Dashboard ${next ? 'restored' : 'disabled (records preserved)'}.`);
        }
      );
    };
    const nb = document.getElementById('ha-toggle-nursing-btn');
    if (nb) nb.addEventListener('click', toggleNursing);
    const nc = document.getElementById('ha-nursing-chk');
    if (nc) nc.addEventListener('change', (e) => { e.target.checked = DATA.moduleFlags.nursing; toggleNursing(); });

    // 7. RBAC matrix & custom roles
    root.querySelectorAll('[data-ha-perm]').forEach((chk) => chk.addEventListener('change', () => {
      const [ri, p] = chk.getAttribute('data-ha-perm').split(':');
      H.roles[Number(ri)].perms[p] = chk.checked;
      toast(`Permission '${p}' updated for ${H.roles[Number(ri)].name}.`);
    }));
    const addRole = document.getElementById('ha-add-role');
    if (addRole) addRole.addEventListener('click', () => {
      openModal(
        'Create Custom Role',
        `<form id="ha-role-form" class="form-field"><label>Role Name *</label><input class="input" name="name" required placeholder="e.g. Junior Pathologist"/></form>`,
        `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="ha-role-form" class="btn btn-teal">Create Role</button>`
      );
      document.getElementById('ha-role-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = new FormData(e.target).get('name').trim();
        H.roles.push({ name, protected: false, perms: { view: true, create: false, edit: false, approve: false, archive: false, export: false } });
        closeModal(); toast(`Custom role '${name}' added.`); rerender();
      });
    });

    // 8. Price-change approval buttons
    root.querySelectorAll('[data-ha-approve-ph]').forEach((b) => b.addEventListener('click', () => {
      const item = H.priceHistory.find((p) => p.id === b.getAttribute('data-ha-approve-ph'));
      confirmAction('Approve Price Change', `Approve price change for ${item.item}: ${formatINR(item.oldPrice)} → ${formatINR(item.newPrice)}?`, 'Approve', () => {
        item.status = 'Approved'; toast(`${item.id} approved.`);
      });
    }));
    root.querySelectorAll('[data-ha-reject-ph]').forEach((b) => b.addEventListener('click', () => {
      const item = H.priceHistory.find((p) => p.id === b.getAttribute('data-ha-reject-ph'));
      item.status = 'Rejected'; toast(`${item.id} rejected.`); rerender();
    }));
  }

  window.YopacHospitalAdmin = { render, bindEvents };
})();
