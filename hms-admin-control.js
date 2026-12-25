/**
 * YOPAC Admin — Control Center (Existing Modules + All Video Options)
 * Keeps Dashboard & Module Management (optional Nursing toggle), Employee
 * Access Matrix, and Activity Logs alongside Business Profile (5 tabs),
 * Users & Devices, Product Settings, Sale Settings (5 tabs), Order Settings,
 * Prefix & Sequences, Plans & Pricing (+ Add-Ons modal), and Refer & Earn.
 */
(function () {
  'use strict';

  const { DATA, DASHBOARDS, escapeHtml, formatINR } = window.YopacHMSData;

  function ccState() {
    const s = (window.YopacHMSState = window.YopacHMSState || {});
    if (!s.cc) {
      s.cc = {
        sub: 'modules', // 'modules' | 'logs' | 'profile' | 'users' | 'products' | 'sales' | 'orders' | 'prefixes' | 'plans' | 'refer'
        profileTab: 'basic',
        saleTab: 'quantity',
        open24x7: true,
        gstType: 'GST REGISTERED',
        toggles: {
          zeroQty: false,
          saleRateBesideMrp: false,
          fullyPaidDefault: true,
          docH: false,
          docH1: true,
          docX: true,
          rxNrx: true,
          mobileReq: true,
          smsInv: true,
          patRem: true,
          picklist: false,
        },
        users: [
          {
            id: 'U-1',
            badge: 'Owner',
            badgeBg: '#155e3c',
            name: 'YOPAC MULTISPECIALITY HOSPITAL',
            phone: '90000 10001',
            email: 'ops@yopachospital.in',
            devices: [
              { kind: 'Web Session', tag: '(Current)', sub: 'Desktop Browser · Active', ago: '4 mins ago', dot: '#16a34a' },
              { kind: 'Mobile Session', tag: '', sub: 'Staff Companion App', ago: '11 hours ago', dot: '#16a34a' },
            ],
          },
          {
            id: 'U-2',
            badge: 'Admin',
            badgeBg: '#0f766e',
            name: 'NITIN KULKARNI',
            phone: '90000 10002',
            email: 'nitin.k@yopachospital.in',
            devices: [
              { kind: 'Mobile Session', tag: '', sub: 'Tablet · OPD Desk', ago: '2 hours ago', dot: '#d97706' },
            ],
          },
          {
            id: 'U-3',
            badge: 'Employee',
            badgeBg: '#1e3a5f',
            name: 'AARTI VERMA',
            phone: '90000 10003',
            email: 'aarti.v@yopachospital.in',
            devices: [],
          },
        ],
        prefixes: [
          ['SALES INVOICE', '', '4576'],
          ['SALES RETURN', '', '2'],
          ['GRN NO', '', '57'],
          ['PURCHASE RETURN', '', '1'],
          ['DELIVERY CHALLAN', '', '1'],
          ['EXPENSE', '', '1'],
          ['PAYMENT IN', '', '4209'],
          ['PAYMENT OUT', '', '48'],
          ['STOCK TRANSFER', '', '1'],
          ['RETURN TRANSFER', '', '1'],
          ['AUDIT', '', '1'],
          ['CUSTOMER ORDER', '', '1'],
          ['PURCHASE ORDER', '', '1'],
          ['NON GST SALE', '', '1'],
          ['SALE RETURN CHALLAN', '', '1'],
          ['PURCHASE RETURN CHALLAN', '', '1'],
          ['SALE RETURN NON GST', '', '1'],
          ['PURCHASE RETURN NON GST', '', '1'],
          ['QUOTATION', '', '9'],
        ],
      };
    }
    return s.cc;
  }

  const MENU = [
    { group: 'HOSPITAL & MODULES' },
    { id: 'modules', label: 'Dashboard & Modules', badge: '' },
    { id: 'logs', label: 'Activity Logs', badge: '' },
    { group: 'BUSINESS' },
    { id: 'profile', label: 'Business Profile', badge: 'NEW' },
    { id: 'users', label: 'Users & Devices', badge: '' },
    { group: 'SETTINGS' },
    { id: 'products', label: 'Product Settings', badge: '' },
    { id: 'sales', label: 'Sale Settings', badge: 'NEW' },
    { id: 'orders', label: 'Order Settings', badge: 'NEW' },
    { id: 'prefixes', label: 'Prefix & Sequences', badge: '' },
    { group: 'PLANS & BILLING' },
    { id: 'plans', label: 'Plans & Pricing', badge: '' },
    { id: 'refer', label: 'Refer & Earn ₹1000', badge: 'NEW' },
  ];

  function toggleRow(key, title, desc, checked) {
    return `
      <div class="cc-toggle-card">
        <div>
          <strong style="font-size:0.84rem;color:#143622;">${escapeHtml(title)}</strong>
          <div style="font-size:0.74rem;color:#5b7261;margin-top:2px;">${escapeHtml(desc)}</div>
        </div>
        <label class="toggle">
          <input type="checkbox" data-cc-toggle="${escapeHtml(key)}" ${checked ? 'checked' : ''} />
          <span class="toggle-track"></span>
        </label>
      </div>
    `;
  }

  function renderProfile(cc) {
    const tabs = [['basic', 'BASIC'], ['license', 'LICENSE'], ['taxation', 'TAXATION'], ['location', 'LOCATION'], ['timings', 'TIMINGS']];
    let body = '';
    if (cc.profileTab === 'basic') {
      body = `
        <div class="form-grid" style="max-width:540px;">
          <div class="form-field span-2"><label>BUSINESS NAME *</label><input class="input" value="${escapeHtml(DATA.hospitalSettings.name)}" /></div>
          <div class="form-field span-2"><label>AYUSHMAN HFR ID (Optional · 0/12)</label><input class="input mono" placeholder="Enter Health Facility Registry ID here..." value="${escapeHtml(DATA.hospitalSettings.abhaFacilityId)}" /></div>
          <div class="form-field span-2">
            <label>HOSPITAL / STORE FRONT PICTURE</label>
            <div class="cc-dropzone">Drag and Drop or Browse to Upload</div>
          </div>
        </div>`;
    } else if (cc.profileTab === 'license') {
      body = `
        <div class="form-grid">
          <div class="form-field"><label>DRUG LIC FORM-20 *</label><input class="input mono" value="DL-YPC-2026-0020" /></div>
          <div class="form-field"><label>FORM 20 EXPIRY *</label><input class="input mono" value="28/08/2028" /></div>
          <div class="form-field"><label>DRUG LIC FORM-21 (Optional)</label><input class="input mono" value="DL-YPC-2026-0021" /></div>
          <div class="form-field"><label>FORM 21 EXPIRY</label><input class="input mono" value="28/08/2028" /></div>
          <div class="form-field"><label>FORM 20 IMAGE</label><div class="cc-dropzone" style="height:86px;">Form-20.pdf uploaded (preview)</div></div>
          <div class="form-field"><label>FORM 21 IMAGE</label><div class="cc-dropzone" style="height:86px;">Form-21.pdf uploaded (preview)</div></div>
          <div class="form-field"><label>FSSAI LICENSE NO (Optional)</label><input class="input mono" placeholder="Enter FSSAI License (0/14)" /></div>
          <div class="form-field"><label>FSSAI LIC EXPIRY</label><input class="input mono" placeholder="Enter Date here" /></div>
        </div>`;
    } else if (cc.profileTab === 'taxation') {
      body = `
        <div class="form-grid" style="max-width:580px;">
          <div class="form-field span-2"><label>ENTITY TYPE *</label><select class="select"><option>Private Limited</option><option>Sole Proprietorship</option><option>Partnership / LLP</option><option>Trust / Society</option></select></div>
          <div class="form-field span-2">
            <label>TAXATION TYPE</label>
            <div style="display:flex;gap:14px;margin-top:4px;">
              <label class="check-inline"><input type="radio" name="taxtype" ${cc.gstType === 'GST REGISTERED' ? 'checked' : ''} data-cc-gst="GST REGISTERED"/> GST REGISTERED</label>
              <label class="check-inline"><input type="radio" name="taxtype" ${cc.gstType === 'NON-REGISTERED' ? 'checked' : ''} data-cc-gst="NON-REGISTERED"/> NON-REGISTERED</label>
            </div>
          </div>
          <div class="form-field"><label>BUSINESS GSTIN (15/15)</label><input class="input mono" value="${escapeHtml(DATA.hospitalSettings.gstin)}" /></div>
          <div class="form-field"><label>BUSINESS PAN (0/10)</label><input class="input mono" placeholder="Enter PAN Here" /></div>
          <div class="form-field span-2"><label>TRADE NAME ON GST RECORDS</label><input class="input" value="YOCHAP TECH SOLUTIONS PVT LTD (DEMO)" /></div>
          <div class="form-field span-2"><label class="check-inline"><input type="checkbox" /> Are you registered under the Composition Scheme?</label></div>
        </div>`;
    } else if (cc.profileTab === 'location') {
      body = `
        <div class="form-grid" style="max-width:600px;">
          <div class="form-field span-2"><label>SET MAP LOCATION *</label><input class="input" value="Indiranagar 100 Feet Rd, Bengaluru - 560038" /></div>
          <div class="form-field span-2">
            <div class="cc-map-preview">
              <div class="cc-map-pin">📍 YOPAC Multispeciality Hospital</div>
              <span style="font-size:0.72rem;color:#516b58;">Map preview placeholder · Move pin to set pickup/delivery address</span>
            </div>
          </div>
          <div class="form-field span-2"><label>BUSINESS ADDRESS LINE 1 *</label><input class="input" value="${escapeHtml(DATA.hospitalSettings.branch)}" /></div>
        </div>`;
    } else {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      body = `
        <div style="max-width:560px;">
          <div class="cc-toggle-card" style="max-width:220px;margin-bottom:14px;">
            <strong style="font-size:0.84rem;">Open 24×7</strong>
            <label class="toggle"><input type="checkbox" id="cc-open-24" ${cc.open24x7 ? 'checked' : ''} /><span class="toggle-track"></span></label>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${days.map((d) => `<div style="display:grid;grid-template-columns:130px 1fr 1fr;gap:10px;align-items:center;"><label class="check-inline"><input type="checkbox" ${cc.open24x7 ? 'disabled' : 'checked'} /> ${d}</label><input class="input" ${cc.open24x7 ? 'disabled' : ''} placeholder="Open Timings" value="${cc.open24x7 ? '' : '09:00 AM'}" /><input class="input" ${cc.open24x7 ? 'disabled' : ''} placeholder="Close Timings" value="${cc.open24x7 ? '' : '09:00 PM'}" /></div>`).join('')}
          </div>
        </div>`;
    }

    return `
      <div class="inv-head-bar">
        <div><h2 class="page-title" style="font-size:1.2rem;">Business Profile</h2><p class="page-subtitle">View or Update facility details below</p></div>
        <button type="button" class="btn btn-primary" data-cc-save="Business Profile">Save (Ctrl+S)</button>
      </div>
      <div class="ops-row-tabs">
        ${tabs.map(([k, l]) => `<button type="button" class="tab-underline ${cc.profileTab === k ? 'is-active' : ''}" data-cc-ptab="${k}">${l}</button>`).join('')}
      </div>
      ${body}
      <div class="inv-bottom-bar" style="margin:18px -20px -18px;">
        <span class="inv-hotkey-hint">← PREV (CTRL+LEFT)</span>
        <span class="inv-hotkey-hint">To Save - <strong>Ctrl+S</strong> &nbsp;|&nbsp; Dismiss - <strong>Esc</strong></span>
        <span class="inv-hotkey-hint" style="color:#1b5e36;font-weight:700;">NEXT (CTRL+RIGHT) →</span>
      </div>
    `;
  }

  function renderUsers(cc) {
    return `
      <div class="inv-head-bar">
        <div><h2 class="page-title" style="font-size:1.2rem;">Users &amp; Devices</h2><p class="page-subtitle">View, Add &amp; Manage users &amp; their active login devices from one place</p></div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="badge neutral no-dot">No More Logins Available</span>
          <button type="button" class="btn" id="cc-buy-logins">Buy More Logins</button>
          <button type="button" class="btn btn-primary" id="cc-add-user">Add New User (F2)</button>
        </div>
      </div>
      <div class="grid-3">
        ${cc.users.map((u) => `
          <div class="bot-card" style="padding:14px;">
            <span style="display:inline-block;padding:2px 10px;border-radius:999px;background:${u.badgeBg};color:#fff;font-size:0.68rem;font-weight:700;margin-bottom:8px;">${escapeHtml(u.badge)}</span>
            <div style="font-weight:700;font-size:0.86rem;color:#143622;">${escapeHtml(u.name)}</div>
            <div class="cell-sub mono">${escapeHtml(u.phone)}</div>
            <div class="cell-sub" style="margin-bottom:10px;">${escapeHtml(u.email)}</div>
            <div style="display:flex;justify-content:space-between;font-size:0.76rem;padding:4px 0;"><span>Web Login</span><span class="inv-status-pill paid">Allowed</span></div>
            <div style="display:flex;justify-content:space-between;font-size:0.76rem;padding:4px 0 8px;border-bottom:1px solid rgba(22,58,36,0.08);"><span>Mobile Login</span><span class="inv-status-pill paid">Allowed</span></div>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
              ${u.devices.length ? u.devices.map((d, di) => `
                <div style="padding:9px 10px;border-radius:10px;border:1px solid rgba(22,58,36,0.09);background:#fff;display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div>
                    <div style="font-size:0.77rem;font-weight:700;color:#143622;"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${d.dot};margin-right:5px;"></span>${escapeHtml(d.kind)} <span style="font-weight:400;color:#647b69;">${escapeHtml(d.tag)}</span></div>
                    <div style="font-size:0.69rem;color:#5c7262;margin-top:2px;">${escapeHtml(d.sub)}</div>
                    <div style="font-size:0.66rem;color:#788c7d;">${escapeHtml(d.ago)}</div>
                  </div>
                  <button type="button" class="text-btn" style="color:#b91c1c;font-size:0.72rem;" data-cc-del-dev="${u.id}:${di}" title="Remove device">✕</button>
                </div>`).join('') : '<div style="font-size:0.73rem;color:#718577;padding:8px 0;">No active device logins</div>'}
            </div>
          </div>`).join('')}
      </div>
    `;
  }

  function renderProductSettings() {
    const items = [
      ['Atorvastatin 40mg Tab', 'CardiaCare Labs', 'Tablet', 'Enabled · Pack 10', 'Cardiology', '52.10%', '52.10%'],
      ['Ambroxol Cough Syrup', 'ClearLeaf Labs', 'Syrup', 'Enabled · Pack 1', 'Respiratory', '48.40%', '48.40%'],
      ['Pantoprazole 40mg Tab', 'Apex Generics', 'Tablet', 'Enabled · Pack 15', 'Gastro', '54.00%', '54.00%'],
      ['Cefixime 200mg Tab', 'Horizon Care Pharma', 'Tablet', 'Enabled · Pack 10', 'Antibiotic', '49.25%', '49.25%'],
      ['Cilnidipine 10mg Tab', 'Meridian BioCare', 'Tablet', 'Enabled · Pack 10', 'Cardiology', '51.80%', '51.80%'],
      ['Metformin 500mg ER', 'Vertex MedSupply', 'Tablet', 'Enabled · Pack 10', 'Endocrine', '46.90%', '46.90%'],
    ];
    return `
      <div class="inv-head-bar">
        <div><h2 class="page-title" style="font-size:1.2rem;">Product Settings</h2><p class="page-subtitle">View or Modify settings for stock products</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn" data-cc-toast="Bulk Update (F2) preview">Bulk Update (F2)</button>
          <button type="button" class="btn btn-primary" data-cc-toast="Stock Droplist (F6) preview">Stock Droplist (F6)</button>
          <button type="button" class="btn btn-teal" data-cc-toast="Barcode Generator (F10) preview">Create Barcodes (F10)</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Product</th><th>Location</th><th>Loose Sale</th><th>Category</th><th>Margin</th><th>Net Mar</th><th>Sell Online</th></tr></thead>
          <tbody>
            ${items.map(([n, c, l, loose, cat, m, nm]) => `<tr><td><span class="cell-primary">${escapeHtml(n)}</span><span class="cell-sub">${escapeHtml(c)}</span></td><td>${escapeHtml(l)}</td><td>${escapeHtml(loose)}</td><td>${escapeHtml(cat)}</td><td class="mono">${m}</td><td class="mono">${nm}</td><td><span class="inv-status-pill paid">Online</span></td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="inv-bottom-bar" style="margin:12px -20px -18px;justify-content:center;">
        <span class="inv-hotkey-hint">Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; To Edit - <strong>F4</strong> &nbsp;|&nbsp; Bulk Update - <strong>F2</strong></span>
      </div>
    `;
  }

  function renderSaleSettings(cc) {
    const tabs = [['quantity', 'QUANTITY'], ['rate', 'SALE RATE'], ['payment', 'PAYMENT'], ['doctor', 'DOCTOR'], ['notif', 'NOTIFICATION']];
    const t = cc.toggles;
    let body = '';
    if (cc.saleTab === 'quantity') {
      body = `
        ${toggleRow('zeroQty', 'Allow Zero Qty Batches for Sale', 'Display zero qty batches of a product for billing', t.zeroQty)}
        <div class="form-grid" style="max-width:460px;margin-top:12px;">
          <div class="form-field span-2"><label>Barcode Scan Qty Unit</label><select class="select"><option>Packs</option><option>Loose Units</option></select></div>
          <div class="form-field span-2"><label>Omit Batches Expiring In (months)</label><input class="input" placeholder="e.g. 3 months" /></div>
        </div>`;
    } else if (cc.saleTab === 'rate') {
      body = `
        ${toggleRow('saleRateBesideMrp', 'Show Sale Rate besides MRP', 'Useful for stores selling generics at lower than MRP', t.saleRateBesideMrp)}
        <div class="form-field" style="max-width:460px;margin-top:12px;"><label>Default Stock Transfer Rate</label><select class="select"><option>Purchase Rate</option><option>MRP</option><option>Sale Rate</option></select></div>`;
    } else if (cc.saleTab === 'payment') {
      body = `
        ${toggleRow('fullyPaidDefault', 'Show Sale as Fully Paid by Default', 'Use this option when most sales are paid on the same day', t.fullyPaidDefault)}
        <div class="form-field" style="max-width:460px;margin-top:12px;"><label>Set Payment Due Date</label><select class="select"><option>Same Day</option><option>Net 15 Days</option><option>Net 30 Days</option></select></div>`;
    } else if (cc.saleTab === 'doctor') {
      body = `
        <div class="form-field" style="max-width:460px;margin-bottom:12px;"><label>Set Default Doctor for Sale</label><select class="select"><option>None selected</option><option>Dr. Vikram Kulkarni</option><option>Dr. Shalini Menon</option></select></div>
        ${toggleRow('docH', 'Doctor must for H Drugs', 'Ensure no Schedule H Drug bill gets added without selecting a Doctor', t.docH)}
        ${toggleRow('docH1', 'Doctor must for H1 Drugs', 'Ensure no Schedule H1 Drug bill gets added without selecting a Doctor', t.docH1)}
        ${toggleRow('docX', 'Doctor must for X Drugs', 'Ensure no Schedule X Drug bill gets added without selecting a Doctor', t.docX)}
        ${toggleRow('rxNrx', 'Prescription must for NRX Drugs', 'Ensure no NRX Drug bill gets added without attaching a Prescription', t.rxNrx)}`;
    } else {
      body = `
        ${toggleRow('mobileReq', 'Customer Mobile for Sale Required', 'Customer mobile number can be set mandatory for adding customer', t.mobileReq)}
        ${toggleRow('smsInv', 'Auto-send Invoice on SMS', 'Automatically send SMS to customer upon addition of their sale', t.smsInv)}
        ${toggleRow('patRem', 'Patient Reminders', 'Send reminders to patients about pending prescriptions or medicines', t.patRem)}`;
    }
    return `
      <div class="inv-head-bar">
        <div><h2 class="page-title" style="font-size:1.2rem;">Sale Settings</h2><p class="page-subtitle">View or update billing &amp; compliance rules</p></div>
        <button type="button" class="btn btn-primary" data-cc-save="Sale Settings">Save (F2)</button>
      </div>
      <div class="ops-row-tabs">
        ${tabs.map(([k, l]) => `<button type="button" class="tab-underline ${cc.saleTab === k ? 'is-active' : ''}" data-cc-stab="${k}">${l}</button>`).join('')}
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;max-width:560px;">${body}</div>
    `;
  }

  function renderOrderSettings(cc) {
    return `
      <div class="inv-head-bar">
        <div><h2 class="page-title" style="font-size:1.2rem;">Order Settings</h2><p class="page-subtitle">View or update order fulfilment settings below</p></div>
        <button type="button" class="btn btn-primary" data-cc-save="Order Settings">Save (F2)</button>
      </div>
      <div class="ops-row-tabs"><button type="button" class="tab-underline is-active">PICKLIST</button></div>
      <div style="max-width:520px;">
        ${toggleRow('picklist', 'Billing through Picklist', 'Mandate picklist generation before creating a sale bill from customer orders', cc.toggles.picklist)}
      </div>
    `;
  }

  function renderPrefixes(cc) {
    return `
      <div class="inv-head-bar">
        <div><h2 class="page-title" style="font-size:1.2rem;">Prefix &amp; Sequences</h2><p class="page-subtitle">Prefix &amp; Sequence together will form Invoice No</p></div>
        <button type="button" class="btn btn-primary" data-cc-save="Prefix & Sequences">Save (F2)</button>
      </div>
      <div class="table-wrap" style="max-height:500px;overflow-y:auto;">
        <table class="table">
          <thead><tr><th style="width:36px;"></th><th>Transaction Type</th><th>Prefix</th><th>Sequence</th></tr></thead>
          <tbody>
            ${cc.prefixes.map(([t, p, seq], i) => `
              <tr>
                <td><input type="checkbox" style="accent-color:#1b5e36;" /></td>
                <td class="cell-primary" style="font-size:0.78rem;">${escapeHtml(t)}</td>
                <td><input class="input mono" style="height:32px;width:150px;" data-cc-prefix="${i}" value="${escapeHtml(p)}" placeholder="Type here..." /></td>
                <td><input class="input mono" style="height:32px;width:110px;" data-cc-seq="${i}" value="${escapeHtml(seq)}" /></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderPlans() {
    const history = [
      ['YPC-SUB-3724', 'YOPAC Care Pro + Alerts Pack', 'Multi-Role Hospital Workspace', '11-Nov-26', '11-Nov-27', '₹5,311', 'Ongoing'],
      ['YPC-SUB-1017', 'Extra Mobile Seats', 'Additional Companion Devices', '03-Jun-26', '19-Oct-26', '₹714', 'Expired'],
      ['YPC-SUB-0357', 'YOPAC Standard Workspace', 'Core Facility License', '19-Apr-26', '19-Oct-26', '₹2,713', 'Expired'],
      ['YPC-SUB-4801', 'POS & Billing Bridge', 'Annual Sync Add-On', '24-Mar-26', '24-Mar-27', '₹2,181', 'Ongoing'],
    ];
    return `
      <div class="inv-head-bar">
        <div><h2 class="page-title" style="font-size:1.2rem;">Plan &amp; Billing</h2><p class="page-subtitle">Manage your YOPAC workspace subscription, add-ons, and billing statements.</p></div>
        <button type="button" class="btn btn-primary" id="cc-addons-btn">♦ Manage Plan &amp; Add-Ons</button>
      </div>
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="cc-plan-hero">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.74rem;opacity:0.8;">Current Workspace Plan</span>
            <span class="badge ok no-dot">♦ Active</span>
          </div>
          <div style="font-size:1.55rem;font-weight:700;margin:6px 0 4px;">YOPAC Care Pro</div>
          <div style="font-size:0.78rem;opacity:0.88;">7 Role Dashboards &nbsp;·&nbsp; 12 Months Term</div>
          <div class="progress-track" style="margin:14px 0 10px;background:rgba(255,255,255,0.2);"><div class="progress-fill" style="width:16%;background:#4ade80;"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:0.73rem;opacity:0.9;"><span>Start: 11 Nov 2026</span><span>End: 11 Nov 2027</span></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="cc-addon-row" data-cc-open-addons><div><strong>Extra Device Logins</strong><div class="cell-sub">Scale concurrent desktop &amp; mobile desks</div></div><span style="font-weight:700;color:#1b5e36;">&gt;</span></div>
          <div class="cc-addon-row" data-cc-open-addons><div><strong>Notification Credit Packs</strong><div class="cell-sub">Balance for SMS &amp; automated alerts</div></div><strong>1127 &gt;</strong></div>
          <div class="cc-addon-row" data-cc-open-addons><div><strong>E-Invoicing &amp; Compliance Bridge</strong><div class="cell-sub">Optional GST &amp; e-way integration</div></div><span>— &gt;</span></div>
        </div>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Inv No</th><th>Plan Description</th><th>Valid From</th><th>Valid Till</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            ${history.map(([inv, n, d, vf, vt, a, st]) => `<tr><td class="mono cell-primary">${inv}</td><td><span class="cell-primary">${n}</span><span class="cell-sub">${d}</span></td><td>${vf}</td><td>${vt}</td><td class="mono cell-primary">${a}</td><td><span class="inv-status-pill ${st === 'Ongoing' ? 'paid' : 'overdue'}">${st}</span></td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderRefer() {
    return `
      <div class="inv-head-bar">
        <div><h2 class="page-title" style="font-size:1.2rem;">Refer &amp; Earn ₹1000</h2><p class="page-subtitle">Invite another hospital or pharmacy to YOPAC HMS</p></div>
      </div>
      <div class="bot-card" style="max-width:560px;">
        <strong style="font-size:0.98rem;color:#143622;">Share your referral code</strong>
        <p style="font-size:0.81rem;color:#516b58;margin:6px 0 12px;">Earn ₹1,000 subscription credit when a referred facility activates their YOPAC workspace (UI preview).</p>
        <div style="display:flex;gap:8px;">
          <input class="input mono" readonly value="YOPAC-REF-2026-8841" style="flex:1;" />
          <button type="button" class="btn btn-teal" data-cc-toast="Referral code copied!">Copy Code</button>
        </div>
      </div>
    `;
  }

  function render(initialSub) {
    const cc = ccState();
    if (initialSub) cc.sub = initialSub;

    let content = '';
    if (cc.sub === 'modules') content = window.YopacViewsCore.renderAdmin('modules');
    else if (cc.sub === 'logs') content = window.YopacViewsCore.renderAdmin('logs');
    else if (cc.sub === 'profile') content = renderProfile(cc);
    else if (cc.sub === 'users') content = renderUsers(cc);
    else if (cc.sub === 'products') content = renderProductSettings();
    else if (cc.sub === 'sales') content = renderSaleSettings(cc);
    else if (cc.sub === 'orders') content = renderOrderSettings(cc);
    else if (cc.sub === 'prefixes') content = renderPrefixes(cc);
    else if (cc.sub === 'plans') content = renderPlans();
    else if (cc.sub === 'refer') content = renderRefer();

    return `
      <div class="cc-layout">
        <aside class="bot-card cc-sidebar">
          <div style="margin-bottom:10px;">
            <strong style="font-size:0.98rem;color:#143622;display:block;">Control Centre</strong>
            <span style="font-size:0.73rem;color:#5c7262;">Select an option below to edit</span>
          </div>
          ${MENU.map((m) => {
            if (m.group) return `<div class="cc-group-lbl">${escapeHtml(m.group)}</div>`;
            return `<button type="button" class="cc-nav-btn ${cc.sub === m.id ? 'is-active' : ''}" data-cc-sub="${m.id}"><span>${escapeHtml(m.label)}</span>${m.badge ? `<span class="cc-new-pill">${m.badge}</span>` : ''}</button>`;
          }).join('')}
        </aside>
        <div class="bot-card cc-content">${content}</div>
      </div>
    `;
  }

  function bindEvents(root, rerender, openModal, closeModal, toast) {
    const cc = ccState();

    root.querySelectorAll('[data-cc-sub]').forEach((b) => b.addEventListener('click', () => {
      cc.sub = b.getAttribute('data-cc-sub');
      if (window.YopacHMSState) window.YopacHMSState.section = 'control';
      rerender();
    }));
    root.querySelectorAll('[data-cc-ptab]').forEach((b) => b.addEventListener('click', () => {
      cc.profileTab = b.getAttribute('data-cc-ptab');
      rerender();
    }));
    root.querySelectorAll('[data-cc-stab]').forEach((b) => b.addEventListener('click', () => {
      cc.saleTab = b.getAttribute('data-cc-stab');
      rerender();
    }));
    root.querySelectorAll('[data-cc-toggle]').forEach((chk) => chk.addEventListener('change', () => {
      cc.toggles[chk.getAttribute('data-cc-toggle')] = chk.checked;
      toast('Setting updated (session state).');
    }));
    const open24 = document.getElementById('cc-open-24');
    if (open24) open24.addEventListener('change', () => { cc.open24x7 = open24.checked; rerender(); });
    root.querySelectorAll('[data-cc-gst]').forEach((r) => r.addEventListener('change', () => { cc.gstType = r.getAttribute('data-cc-gst'); }));
    root.querySelectorAll('[data-cc-save]').forEach((b) => b.addEventListener('click', () => toast(`${b.getAttribute('data-cc-save')} saved (mock).`)));
    root.querySelectorAll('[data-cc-toast]').forEach((b) => b.addEventListener('click', () => toast(b.getAttribute('data-cc-toast'))));

    root.querySelectorAll('[data-cc-del-dev]').forEach((b) => b.addEventListener('click', () => {
      const [uid, idx] = b.getAttribute('data-cc-del-dev').split(':');
      const u = cc.users.find((x) => x.id === uid);
      if (u) {
        u.devices.splice(Number(idx), 1);
        toast('Device login removed.');
        rerender();
      }
    }));

    const addUserBtn = document.getElementById('cc-add-user');
    if (addUserBtn) addUserBtn.addEventListener('click', () => toast('Add New User modal (UI preview).'));
    const buyBtn = document.getElementById('cc-buy-logins');
    if (buyBtn) buyBtn.addEventListener('click', () => { cc.sub = 'plans'; rerender(); });

    function openAddons() {
      openModal(
        'Your Plan Add-Ons',
        `<div style="display:flex;flex-direction:column;gap:10px;">
          ${[
            ['Extra Desktop Login', '1 Login per 40 daily customers'],
            ['Extra Mobile Login', '1 Login per 20 daily customers'],
            ['ERP ↔ POS Integration', 'Integrate your POS device directly'],
            ['SMS Credits Pack', 'For sending invoices & reminders'],
            ['E-Invoicing API Pack', 'Annual Turnover > INR 5 Crores'],
          ].map(([n, d]) => `<div class="cc-toggle-card"><div><strong style="font-size:0.84rem;color:#143622;">${n}</strong><div class="cell-sub">${d}</div></div><select class="select" style="height:32px;"><option>0</option><option>1</option><option>2</option><option>5</option></select></div>`).join('')}
        </div>`,
        `<button type="button" class="btn" data-close-modal>Close</button><button type="button" class="btn btn-teal" data-close-modal>Add to Cart (F2)</button>`
      );
    }

    const addonsBtn = document.getElementById('cc-addons-btn');
    if (addonsBtn) addonsBtn.addEventListener('click', openAddons);
    root.querySelectorAll('[data-cc-open-addons]').forEach((el) => el.addEventListener('click', openAddons));
  }

  window.YopacAdminControl = { render, bindEvents };
})();
