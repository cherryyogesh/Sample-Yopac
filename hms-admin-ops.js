/**
 * YOPAC Admin — All 10 Additional Operations Pages
 * Customer Orders, Orderbook, Business Reports, Patient Followups, Expenses,
 * Payment Accounts, Manage Cheques, Branch Transfer, Stock Audit, Integrations.
 */
(function () {
  'use strict';

  const { DATA, escapeHtml, formatINR } = window.YopacHMSData;

  function state() {
    const s = (window.YopacHMSState = window.YopacHMSState || {});
    if (!s.opsUI) {
      s.opsUI = {
        reportTab: 'sales',
        fuTab: 'Arriving',
        fuSelected: DATA.followupPatients[0]?.id || 'FU-1',
        gstOnly: false,
        chequeTab: 'open',
        transferTab: 'received',
        integTab: 'active',
      };
    }
    return s.opsUI;
  }

  function money(v) {
    const n = Number(v || 0);
    const abs = Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? '-₹' : '₹') + abs;
  }

  function emptyDrawer(text = 'No records in this register yet. Add your first entry to get started.') {
    return `
      <div class="inv-empty-state">
        <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
          <rect x="14" y="14" width="60" height="44" rx="10" fill="#eef5e9" stroke="#adc4a6" stroke-width="1.5"/>
          <path d="M26 30H62M26 39H50M26 48H42" stroke="#5b9a58" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
          <circle cx="62" cy="45" r="8" fill="#1b5e36"/>
          <path d="M62 41.5V48.5M58.5 45H65.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
        <p>${escapeHtml(text)}</p>
      </div>
    `;
  }

  function noDataBox() {
    return `<div class="inv-empty-state" style="padding:52px 20px;"><svg width="46" height="38" viewBox="0 0 46 38" fill="none" aria-hidden="true"><path d="M5 13L11 5H35L41 13V31C41 32.6 39.6 34 38 34H8C6.4 34 5 32.6 5 31V13Z" stroke="#9db2a2" stroke-width="1.6" fill="#f3f7ef"/><path d="M5 13H17C17 16.5 19.7 19 23 19C26.3 19 29 16.5 29 13H41" stroke="#9db2a2" stroke-width="1.6"/></svg><p style="color:#85978a;font-weight:500;">No data</p></div>`;
  }

  // 1. Customer Orders
  function renderOrders() {
    const rows = DATA.adminCustomerOrders;
    return `
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Customer Orders <button type="button" class="text-btn" id="ord-refresh" style="font-size:0.78rem;margin-left:8px;">↻ Refresh</button></h1>
            <p class="page-subtitle">List of Online &amp; Offline Customer Orders</p>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="text-btn" id="ord-bulk-cart">+ ADD SHORT ITEMS TO CART IN BULK</button>
            <button type="button" class="btn btn-primary" id="ord-add-btn">Add New Order (F2)</button>
            <button type="button" class="btn" id="ord-promote-btn">Promote Online Store</button>
          </div>
        </div>
        <div class="inv-toolbar">
          <div class="inv-search-combo"><input type="search" placeholder="Search By Customer Name, Order No..." /></div>
          <div class="inv-ctrl">JUN 24, 2026 - DEC 24, 2026</div>
          <select class="inv-ctrl"><option>FILTER BY: All</option><option>Online</option><option>Offline</option></select>
          <select class="inv-ctrl"><option>SORT BY: Latest</option><option>Highest Amount</option></select>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Patient Name</th><th>Order No</th><th>Source</th><th>Fulfillment</th><th>Created</th><th>Age</th><th>Ord Status</th><th>Updated</th><th>SKUs</th><th>For Billing?</th><th>Amount</th></tr></thead>
            <tbody>
              ${rows.length ? rows.map((r) => `<tr><td class="cell-primary">${escapeHtml(r.patient)}</td><td class="mono">${escapeHtml(r.orderNo)}</td><td>${escapeHtml(r.source)}</td><td>${escapeHtml(r.fulfillment)}</td><td>${escapeHtml(r.created)}</td><td>${escapeHtml(r.age)}</td><td><span class="inv-status-pill due">${escapeHtml(r.status)}</span></td><td>${escapeHtml(r.updated)}</td><td class="mono">${r.skus}</td><td>${escapeHtml(r.billing)}</td><td class="mono cell-primary">${formatINR(r.amount)}</td></tr>`).join('') : ''}
            </tbody>
          </table>
          ${rows.length ? '' : noDataBox()}
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;justify-content:center;">
          <span class="inv-hotkey-hint">Add Customer Order - <strong>F2</strong> &nbsp;|&nbsp; To Select - <strong>Up or Down Key</strong> &nbsp;|&nbsp; To Open - <strong>Enter</strong></span>
        </div>
      </div>
    `;
  }

  // 2. Orderbook Dashboard
  function renderOrderbook() {
    const dists = [
      ['HC', 'Horizon Care Pharma', 'MG Road Medical Corridor, Bengaluru'],
      ['VM', 'Vertex MedSupply', 'Whitefield Industrial Hub, Bengaluru'],
      ['CL', 'ClearLeaf Distributors', 'Koramangala 4th Block, Bengaluru'],
      ['MB', 'Meridian BioCare', 'Jayanagar 3rd Block, Bengaluru'],
    ];
    const brands = ['Apex Generics', 'Meridian Bio', 'CardiaCare', 'ClearLeaf', 'NovaPharm', 'PrimeLabs'];
    const cats = ['Mother & Baby Care', 'Ayurvedic Care', 'Personal Care & Hygiene', 'Medication', 'Surgicals & Devices', 'Beauty & Skin'];
    return `
      <div class="bot-card" style="padding:18px 20px;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Orderbook Dashboard</h1>
            <p class="page-subtitle">Monitor low-stock items, preferred suppliers, and purchase replenishment drafts.</p>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <button type="button" class="text-btn" id="ob-how-btn">View Guide</button>
            <button type="button" class="btn btn-primary" id="ob-settings-btn">Shortbook Settings (F2)</button>
          </div>
        </div>
        <div class="ob-kpi-grid">
          <div class="ob-tile c1"><div class="ob-num">0</div><div class="ob-lbl">Shortbook Items</div><div class="ob-sub">Items flagged for reorder</div></div>
          <div class="ob-tile c2"><div class="ob-num">48</div><div class="ob-lbl">Distributors</div><div class="ob-sub">Active supply partners</div></div>
          <div class="ob-tile c3"><div class="ob-num">15</div><div class="ob-lbl">Items in Cart</div><div class="ob-sub">Ready for purchase order</div></div>
          <div class="ob-tile c4"><div class="ob-num">0</div><div class="ob-lbl">Ordered Items</div><div class="ob-sub">Awaiting dispatch</div></div>
          <div class="ob-tile c5"><div class="ob-num">0</div><div class="ob-lbl">Order Analysis</div><div class="ob-sub">Fulfilment metrics</div></div>
        </div>
        <div style="margin-bottom:18px;">
          <div class="bot-card-head"><h2 class="bot-card-title">Local Distributors <span style="font-weight:400;color:#627868;font-size:0.74rem;margin-left:6px;">Approved regional supply partners</span></h2><button type="button" class="text-btn" data-nav-role="admin" data-nav-sec="invoices-purchases">View All &gt;</button></div>
          <div class="h-strip">
            ${dists.map(([i, n, a]) => `<div class="dist-card"><div class="due-user"><span class="due-avatar">${i}</span><div><div class="due-name">${escapeHtml(n)}</div><div style="font-size:0.69rem;color:#607666;">${escapeHtml(a)}</div></div></div><button type="button" class="text-btn" style="align-self:flex-start;margin-top:4px;" data-ob-order="${escapeHtml(n)}">Order Now &gt;</button></div>`).join('')}
          </div>
        </div>
        <div style="margin-bottom:18px;">
          <div class="bot-card-head"><h2 class="bot-card-title">Popular Brands <span style="font-weight:400;color:#627868;font-size:0.74rem;margin-left:6px;">Frequently stocked formulary brands</span></h2></div>
          <div class="h-strip brands">
            ${brands.map((b) => `<div class="brand-card">${escapeHtml(b)}</div>`).join('')}
          </div>
        </div>
        <div>
          <div class="bot-card-head"><h2 class="bot-card-title">Categories <span style="font-weight:400;color:#627868;font-size:0.74rem;margin-left:6px;">Browse products by stock category</span></h2></div>
          <div class="h-strip cats">
            ${cats.map((c) => `<div class="cat-card"><div class="cat-thumb">${escapeHtml(c.split(' ')[0])}</div><div class="cat-name">${escapeHtml(c)}</div></div>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // 3. Business Reports
  function renderReports() {
    const ui = state();
    const tabs = [
      ['sales', 'SALES REPORTS'],
      ['stock', 'STOCK REPORTS'],
      ['purchase', 'PURCHASE REPORTS'],
      ['payments', 'PAYMENTS REPORTS'],
      ['gst', 'GST REPORTS'],
      ['party', 'PARTY REPORTS'],
      ['order', 'ORDER REPORTS'],
    ];
    const rows = DATA.businessReports[ui.reportTab] || [];
    return `
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Business Reports</h1>
            <p class="page-subtitle">View &amp; Download Reports in CSV, PDF or XLS</p>
          </div>
          <button type="button" class="text-btn" id="rep-how-btn">View Guide</button>
        </div>
        <div class="ops-row-tabs">
          ${tabs.map(([k, l]) => `<button type="button" class="tab-underline ${ui.reportTab === k ? 'is-active' : ''}" data-rep-tab="${k}">${l}</button>`).join('')}
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th style="width:44px;"></th><th>Report Name / View By</th><th>Report Description</th><th style="width:44px;"></th></tr></thead>
            <tbody>
              ${rows.map((r) => {
                const starred = Boolean(DATA.reportStars[r.name]);
                return `<tr class="inv-row-click" data-rep-open="${escapeHtml(r.name)}">
                  <td><button type="button" class="star-btn ${starred ? 'is-starred' : ''}" data-rep-star="${escapeHtml(r.name)}" aria-label="Favorite">${starred ? '★' : '☆'}</button></td>
                  <td><span class="cell-primary">${escapeHtml(r.name)}</span><span class="cell-sub">${escapeHtml(r.by)}</span></td>
                  <td><span class="cell-primary" style="font-weight:500;">${escapeHtml(r.desc)}</span><span class="cell-sub">${escapeHtml(r.filter)}</span></td>
                  <td style="text-align:right;font-weight:700;color:#1b5e36;">&gt;</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;">
          <span class="inv-hotkey-hint">← GO BACK (CTRL+LEFT)</span>
          <span class="inv-hotkey-hint">Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; To Open a Report - <strong>Enter</strong></span>
          <span class="inv-hotkey-hint" style="color:#1b5e36;font-weight:700;">GO FRONT (CTRL+RIGHT) →</span>
        </div>
      </div>
    `;
  }

  // 4. Patient Followups
  function renderFollowups() {
    const ui = state();
    const list = DATA.followupPatients;
    const sel = list.find((p) => p.id === ui.fuSelected) || list[0];
    return `
      <div class="fu-split">
        <div class="bot-card">
          <div style="margin-bottom:10px;">
            <strong style="font-size:0.88rem;color:#143622;letter-spacing:0.03em;">PATIENT FOLLOW-UPS</strong>
            <div style="font-size:0.74rem;color:#5b7261;">Coordinate timely patient callbacks and refills</div>
          </div>
          <div class="seg-pills" style="margin-bottom:10px;">
            <button type="button" class="seg-pill ${ui.fuTab === 'Arriving' ? 'is-active' : ''}" data-fu-tab="Arriving">Arriving</button>
            <button type="button" class="seg-pill ${ui.fuTab === 'Expired' ? 'is-active' : ''}" data-fu-tab="Expired">Expired</button>
          </div>
          <div class="fu-banner">Showing follow-ups from 17 Dec 2026 to 30 Dec 2026</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
            <select class="inv-ctrl"><option>FILTER BY</option></select>
            <select class="inv-ctrl"><option>SORT BY</option></select>
          </div>
          <input type="search" class="input" style="width:100%;margin-bottom:10px;" placeholder="Customer using Name or Contacts" />
          <div class="queue-list" style="border:1px solid rgba(22,58,36,0.08);border-radius:12px;overflow:hidden;">
            ${list.map((p) => `
              <button type="button" class="queue-item ${p.id === sel.id ? 'is-selected' : ''}" data-fu-select="${escapeHtml(p.id)}">
                <div>
                  <div class="queue-name">${escapeHtml(p.name)}</div>
                  <div class="queue-meta">${escapeHtml(p.phone)} · ${escapeHtml(p.gender)}</div>
                  <div class="queue-meta">Last Sale: ${escapeHtml(p.lastSale)}</div>
                </div>
                <div style="text-align:right;">
                  <span class="inv-status-pill due">1 Pending</span>
                  <div class="queue-meta" style="margin-top:4px;">${escapeHtml(p.followupDate)}</div>
                </div>
              </button>`).join('')}
          </div>
        </div>

        <div class="bot-card">
          <div class="inv-head-bar" style="border-bottom:1px solid rgba(22,58,36,0.08);padding-bottom:12px;">
            <div class="due-user" style="gap:12px;">
              <span class="due-avatar" style="width:46px;height:46px;font-size:0.95rem;">${escapeHtml(sel.initials)}</span>
              <div>
                <h2 class="page-title" style="font-size:1.15rem;">${escapeHtml(sel.name.toUpperCase())}</h2>
                <div style="font-size:0.75rem;color:#526a58;">First Sale: <strong>${escapeHtml(sel.firstSale)}</strong> · Contact: <strong>${escapeHtml(sel.phone)} - ${escapeHtml(sel.gender)}</strong></div>
                <button type="button" class="text-btn" style="margin-top:3px;" data-nav-role="admin" data-nav-sec="invoices-sales">View Sales History &gt;</button>
              </div>
            </div>
            <button type="button" class="btn btn-primary" id="fu-edit-btn">Edit Customer</button>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0;">
            <label class="check-inline"><input type="checkbox" checked /> <strong>Select All (1 follow up)</strong></label>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn" id="fu-wa-btn">WhatsApp</button>
              <button type="button" class="btn btn-teal" id="fu-done-btn">Followed up</button>
            </div>
          </div>

          <div class="fu-med-box">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <strong style="font-size:0.92rem;color:#143622;text-decoration:underline;">${escapeHtml(sel.med)}</strong>
                <div style="margin-top:4px;display:flex;align-items:center;gap:8px;">
                  <span class="inv-status-pill due">${escapeHtml(sel.schedule)}</span>
                  <span style="font-size:0.74rem;color:#5c7262;">${escapeHtml(sel.rate)}</span>
                </div>
              </div>
              <div style="font-size:0.73rem;color:#5b7261;">Mark As <button type="button" class="text-btn" id="fu-helpful">Helpful</button> | <button type="button" class="text-btn" style="color:#b91c1c;" id="fu-nothelpful">Not Helpful</button></div>
            </div>
            <div class="fu-metrics">
              <div><span class="stock-line-label">LAST BOUGHT</span><strong style="display:block;font-size:0.9rem;">${escapeHtml(sel.lastBought)}</strong><span class="cell-sub">on ${escapeHtml(sel.firstSale)}</span></div>
              <div><span class="stock-line-label">NEXT REFILL*</span><strong style="display:block;font-size:0.9rem;">${escapeHtml(sel.nextRefill)}</strong><span class="cell-sub">on ${escapeHtml(sel.followupDate)}</span></div>
              <div><span class="stock-line-label">BRAND(S)</span><strong style="display:block;font-size:0.84rem;">${escapeHtml(sel.brand)}</strong><button type="button" class="text-btn" data-nav-role="admin" data-nav-sec="stock">Check Current Stock &gt;</button></div>
              <div><span class="stock-line-label">UNITS LEFT*</span><strong style="display:block;font-size:0.9rem;color:#b91c1c;">${escapeHtml(sel.unitsLeft)}</strong><span class="cell-sub">over by ${escapeHtml(sel.followupDate)}</span></div>
            </div>
          </div>

          <form id="fu-remark-form" style="display:flex;gap:10px;margin-top:14px;">
            <input type="text" class="input" name="remark" style="flex:1;" placeholder="Add Followup Remarks or Post an Update" required />
            <button type="submit" class="btn btn-primary">Update</button>
          </form>

          <div style="margin-top:14px;">
            ${sel.updates.map((u) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;font-size:0.78rem;color:#415c49;"><span class="due-avatar" style="width:28px;height:28px;">YP</span><div><strong>${escapeHtml(u.by)}</strong> ${escapeHtml(u.text)}<div style="font-size:0.69rem;color:#6c8071;">${escapeHtml(u.when)}</div></div></div>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // 5. Business Expenses
  function renderExpenses() {
    const ui = state();
    const rows = DATA.adminExpenses.filter((e) => !ui.gstOnly || e.gst);
    return `
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Business Expenses</h1>
            <p class="page-subtitle">Monitor facility rent, utilities, reagents, salaries, and vendor operating expenses.</p>
          </div>
          <button type="button" class="btn btn-primary" id="exp-add-btn">Add New Expense (F2)</button>
        </div>
        <div style="display:grid;grid-template-columns:1.2fr 1fr 0.9fr;gap:12px;margin-bottom:14px;align-items:end;">
          <div class="form-field"><label>SEARCH EXPENSES</label><input type="search" class="input" placeholder="Search by No or Party Name" /></div>
          <div class="form-field"><label>ADDED BETWEEN</label><div class="inv-ctrl" style="width:100%;">17-12-2026 &nbsp;–&nbsp; 24-12-2026</div></div>
          <div class="inv-ctrl" style="justify-content:space-between;"><span>Expense with GST Only</span><label class="toggle"><input type="checkbox" id="exp-gst-toggle" ${ui.gstOnly ? 'checked' : ''} /><span class="toggle-track"></span></label></div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Expense No</th><th>Expense Date</th><th>Category</th><th>Nature</th><th>Paid to Party</th><th>Pay Mode / UTR</th><th>Amount</th><th>Added On</th><th>Added By</th></tr></thead>
            <tbody>
              ${rows.map((e) => `<tr><td class="mono cell-primary">${escapeHtml(e.no)}</td><td>${escapeHtml(e.date)}</td><td>${escapeHtml(e.cat)}</td><td>${escapeHtml(e.nature)}</td><td>${escapeHtml(e.party)}</td><td>${escapeHtml(e.mode)}</td><td class="mono cell-primary">${formatINR(e.amount)}</td><td>${escapeHtml(e.addedOn)}</td><td>${escapeHtml(e.addedBy)}</td></tr>`).join('')}
            </tbody>
          </table>
          ${rows.length ? '' : noDataBox()}
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;justify-content:center;">
          <span class="inv-hotkey-hint">Add New Expense - <strong>F2</strong> &nbsp;|&nbsp; Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; View Expense Detail - <strong>Enter</strong></span>
        </div>
      </div>
    `;
  }

  // 6. Cash and Bank -> Payment Accounts
  function renderPaymentAccounts() {
    return `
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Payment Accounts</h1>
            <p class="page-subtitle">Centralized overview of facility bank accounts, UPI wallets, and cash registers.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn" id="acc-tut-btn">View Guide</button>
            <button type="button" class="btn btn-primary" id="acc-txn-btn">Add New Txn (F2)</button>
            <button type="button" class="btn btn-teal" id="acc-new-btn">Add New Acc (F4)</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1.4fr 0.7fr 0.7fr;gap:10px;margin-bottom:12px;">
          <input type="search" class="input" placeholder="Search by Acc no, Acc Holder Name, IFSC Code" />
          <select class="inv-ctrl"><option>FILTER BY: All</option><option>CASH</option><option>BANK</option><option>POS/EDC</option><option>WALLET</option></select>
          <select class="inv-ctrl"><option>SORT BY: Balance</option><option>Latest Txn</option></select>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Account Name / Branch</th><th>Type</th><th>Acc Holder Name / UPI</th><th>IFSC Code</th><th>Balance</th><th>Latest Txn</th><th></th></tr></thead>
            <tbody>
              ${DATA.paymentAccounts.map((a) => `
                <tr>
                  <td><div class="due-user"><span class="acc-logo" style="background:${a.iconBg};color:${a.iconColor};">${escapeHtml(a.icon)}</span><div><span class="cell-primary">${escapeHtml(a.name)}</span><span class="cell-sub">${escapeHtml(a.branch)}</span></div></div></td>
                  <td><span class="inv-status-pill ${a.badgeCls}">${escapeHtml(a.badge)}</span></td>
                  <td><span class="cell-primary">${escapeHtml(a.holder)}</span>${a.subHolder ? `<span class="cell-sub mono">${escapeHtml(a.subHolder)}</span>` : ''}</td>
                  <td class="mono">${escapeHtml(a.ifsc)}</td>
                  <td class="mono" style="font-weight:700;color:${a.balance < 0 ? '#b91c1c' : '#15803d'};">${money(a.balance)}</td>
                  <td><span class="cell-primary">${escapeHtml(a.updated)}</span><span class="cell-sub">${escapeHtml(a.time)}</span></td>
                  <td style="font-weight:700;color:#1b5e36;">&gt;</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;justify-content:center;">
          <span class="inv-hotkey-hint">Add Txn - <strong>F2</strong> &nbsp;|&nbsp; Add Acc - <strong>F4</strong> &nbsp;|&nbsp; Select a Card - <strong>Up or Down Key</strong> &nbsp;|&nbsp; Open - <strong>Enter</strong></span>
        </div>
      </div>
    `;
  }

  // 7. Cash and Bank -> Manage Cheques
  function renderCheques() {
    const ui = state();
    const rows = DATA.adminCheques[ui.chequeTab] || [];
    return `
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Manage Cheques</h1>
            <p class="page-subtitle">Track pending, issued, and cleared cheque instruments across accounts.</p>
          </div>
          <div class="inv-kpis">
            <div class="inv-kpi"><div class="inv-kpi-val">${rows.length || '—'}</div><div class="inv-kpi-lbl">Paid-In Chqs</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">—</div><div class="inv-kpi-lbl">Amount Received</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">—</div><div class="inv-kpi-lbl">Paid-Out Chqs</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">—</div><div class="inv-kpi-lbl">Amount Paid</div></div>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <div class="ops-row-tabs" style="margin:0;border:0;align-items:center;">
            <span style="font-size:0.78rem;color:#5b7261;padding-bottom:8px;">Clearing Status:</span>
            <button type="button" class="tab-underline ${ui.chequeTab === 'open' ? 'is-active' : ''}" data-chq-tab="open">OPEN CHEQUES</button>
            <button type="button" class="tab-underline ${ui.chequeTab === 'cleared' ? 'is-active' : ''}" data-chq-tab="cleared">CLEARED CHEQUES</button>
          </div>
          <button type="button" class="text-btn" id="chq-add-btn">+ ADD OPEN CHEQUE (F2)</button>
        </div>
        <div style="display:grid;grid-template-columns:1.3fr 1fr 0.7fr 0.7fr;gap:10px;margin-bottom:12px;">
          <input type="search" class="input" placeholder="Search by Cheque No or MICR or Amount" />
          <div class="inv-ctrl">17-12-2026 – 24-12-2026</div>
          <select class="inv-ctrl"><option>FILTER BY</option></select>
          <select class="inv-ctrl"><option>SORT BY</option></select>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Cheque</th><th>No / MICR</th><th>Cheque Issued</th><th>Amt / Issued</th><th>Issued For</th><th>Invoice No</th><th>Txn Added By</th></tr></thead>
            <tbody>
              ${rows.map((c) => `<tr><td class="cell-primary">${escapeHtml(c.bank)}</td><td class="mono">${escapeHtml(c.no)}</td><td>${escapeHtml(c.date)}</td><td class="mono cell-primary">${formatINR(c.amount)}</td><td>${escapeHtml(c.party)}</td><td class="mono">${escapeHtml(c.inv)}</td><td>Admin</td></tr>`).join('')}
            </tbody>
          </table>
          ${rows.length ? '' : emptyDrawer()}
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;">
          <span class="inv-hotkey-hint">← GO BACK (CTRL+LEFT)</span>
          <span class="inv-hotkey-hint">Add New Cheque - <strong>F2</strong> &nbsp;|&nbsp; Open - <strong>Enter</strong></span>
          <span class="inv-hotkey-hint" style="color:#1b5e36;font-weight:700;">GO FRONT (CTRL+RIGHT) →</span>
        </div>
      </div>
    `;
  }

  // 8. Branch Transfer Requests
  function renderTransfers() {
    const ui = state();
    const rows = DATA.adminTransfers[ui.transferTab] || [];
    const tabs = [['received', 'RECEIVED'], ['sent', 'SENT'], ['preturn', 'PURCHASE RETURN'], ['rreceived', 'RETURN RECEIVED']];
    return `
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Branch Transfer Requests</h1>
            <p class="page-subtitle">Coordinate stock transfers between main campus, clinics, and lab hubs.</p>
          </div>
          <button type="button" class="btn btn-primary" id="trf-add-btn">Branch Transfer (F2)</button>
        </div>
        <div class="ops-row-tabs" style="align-items:center;">
          <span style="font-size:0.78rem;color:#5b7261;padding-bottom:8px;">Branch Transfer Type:</span>
          ${tabs.map(([k, l]) => `<button type="button" class="tab-underline ${ui.transferTab === k ? 'is-active' : ''}" data-trf-tab="${k}">${l}</button>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:1.2fr 0.9fr 0.9fr;gap:10px;margin-bottom:12px;">
          <input type="search" class="input" placeholder="Search By Transfer No" />
          <select class="inv-ctrl"><option>Filter By Branch</option><option>Whitefield Clinic</option><option>Jayanagar Lab Hub</option></select>
          <div class="inv-ctrl">25/10/26 – 25/12/26</div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Transfer No</th><th>Requested On</th><th>Status</th><th>Last Change</th><th>Transferred To / GSTIN</th><th>SKU Count</th><th>Amount / GST</th><th>Total Amt</th><th>Added By</th></tr></thead>
            <tbody>
              ${rows.map((t) => `<tr><td class="mono cell-primary">${escapeHtml(t.no)}</td><td>${escapeHtml(t.date)}</td><td><span class="inv-status-pill info">${escapeHtml(t.status)}</span></td><td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.branch)}</td><td class="mono">${t.skus}</td><td class="mono">${formatINR(t.amount)}</td><td class="mono cell-primary">${formatINR(t.amount)}</td><td>Admin</td></tr>`).join('')}
            </tbody>
          </table>
          ${rows.length ? '' : emptyDrawer()}
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;justify-content:center;">
          <span class="inv-hotkey-hint">Branch Transfer - <strong>F2</strong> &nbsp;|&nbsp; Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; To Open - <strong>Enter</strong></span>
        </div>
      </div>
    `;
  }

  // 9. Physical Stock Audit
  function renderAudit() {
    const rows = DATA.adminAudits;
    return `
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Physical Stock Audit</h1>
            <p class="page-subtitle">Reconcile physical inventory counts against recorded stock batches.</p>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <button type="button" class="text-btn" id="aud-how-btn">View Guide</button>
            <button type="button" class="btn btn-primary" id="aud-add-btn">+ New Audit (F2)</button>
          </div>
        </div>
        <div class="inv-toolbar">
          <div class="inv-search-combo"><input type="search" placeholder="Search by audit no" /></div>
          <div class="inv-ctrl">Dec 17, 2026 – Dec 24, 2026</div>
          <select class="inv-ctrl"><option>FILTER BY</option></select>
          <select class="inv-ctrl"><option>SORT BY</option></select>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Audit Number</th><th>Audit Status</th><th>Audit Type</th><th>Audit End / Start</th><th>Progress in SKUs</th><th>Adjusted</th><th>Adjusted By</th></tr></thead>
            <tbody>
              ${rows.map((a) => `<tr><td class="mono cell-primary">${escapeHtml(a.no)}</td><td><span class="inv-status-pill info">${escapeHtml(a.status)}</span></td><td>${escapeHtml(a.type)}</td><td>${escapeHtml(a.date)}</td><td class="mono">${escapeHtml(a.progress)}</td><td>${escapeHtml(a.adjusted)}</td><td>Admin</td></tr>`).join('')}
            </tbody>
          </table>
          ${rows.length ? '' : emptyDrawer()}
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;justify-content:center;">
          <span class="inv-hotkey-hint">New Audit - <strong>F2</strong> &nbsp;|&nbsp; Select a Card - <strong>Up or Down Key</strong> &nbsp;|&nbsp; Open - <strong>Enter</strong></span>
        </div>
      </div>
    `;
  }

  // 10. Partner Integrations
  function renderIntegrations() {
    const ui = state();
    const tabs = [
      ['active', '★ ACTIVE NOW'],
      ['payments', 'PAYMENTS & POS'],
      ['ecommerce', 'E-COMMERCE ENABLERS'],
      ['automations', 'AUTOMATIONS'],
    ];
    const rows = DATA.partnerIntegrations[ui.integTab] || [];
    return `
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Partner Integrations</h1>
            <p class="page-subtitle">View &amp; Integrate with one or more of our listed partners</p>
          </div>
        </div>
        <div class="ops-row-tabs">
          ${tabs.map(([k, l]) => `<button type="button" class="tab-underline ${ui.integTab === k ? 'is-active' : ''}" data-int-tab="${k}">${l}</button>`).join('')}
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Partner</th><th>Description</th><th>Status</th><th>Updated</th><th></th></tr></thead>
            <tbody>
              ${rows.map((p) => `
                <tr class="inv-row-click" data-int-open="${escapeHtml(p.name)}">
                  <td><div class="due-user"><span class="acc-logo" style="background:#dcfce7;color:#14532d;">${escapeHtml(p.code)}</span><strong>${escapeHtml(p.name)}</strong></div></td>
                  <td><span class="cell-primary" style="font-weight:500;">${escapeHtml(p.desc)}</span></td>
                  <td><span class="inv-status-pill ${p.status === 'Active Now' ? 'paid' : 'info'}">${escapeHtml(p.status)}</span></td>
                  <td><span class="cell-primary">${escapeHtml(p.updated)}</span><span class="cell-sub">${escapeHtml(p.time)}</span></td>
                  <td style="text-align:right;font-weight:700;color:#1b5e36;">&gt;</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;">
          <span class="inv-hotkey-hint">← PREV (CTRL+LEFT)</span>
          <span class="inv-hotkey-hint">Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; To Open a Partner - <strong>Enter</strong></span>
          <span class="inv-hotkey-hint" style="color:#1b5e36;font-weight:700;">NEXT (CTRL+RIGHT) →</span>
        </div>
      </div>
    `;
  }

  function render(section) {
    if (section === 'orders') return renderOrders();
    if (section === 'orderbook') return renderOrderbook();
    if (section === 'reports') return renderReports();
    if (section === 'followups') return renderFollowups();
    if (section === 'expenses') return renderExpenses();
    if (section === 'cashbank' || section === 'cashbank-accounts') return renderPaymentAccounts();
    if (section === 'cashbank-cheques') return renderCheques();
    if (section === 'transfers') return renderTransfers();
    if (section === 'audit' || section === 'stock') return renderAudit();
    if (section === 'integrations') return renderIntegrations();
    return null;
  }

  function bindEvents(root, rerender, openModal, closeModal, toast) {
    const ui = state();

    root.querySelectorAll('[data-rep-tab]').forEach((b) => b.addEventListener('click', () => { ui.reportTab = b.getAttribute('data-rep-tab'); rerender(); }));
    root.querySelectorAll('[data-rep-star]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const k = b.getAttribute('data-rep-star');
      DATA.reportStars[k] = !DATA.reportStars[k];
      rerender();
    }));
    root.querySelectorAll('[data-rep-open]').forEach((r) => r.addEventListener('click', () => toast(`Opening ${r.getAttribute('data-rep-open')} preview (mock).`)));

    root.querySelectorAll('[data-fu-tab]').forEach((b) => b.addEventListener('click', () => { ui.fuTab = b.getAttribute('data-fu-tab'); rerender(); }));
    root.querySelectorAll('[data-fu-select]').forEach((b) => b.addEventListener('click', () => { ui.fuSelected = b.getAttribute('data-fu-select'); rerender(); }));
    const fuForm = document.getElementById('fu-remark-form');
    if (fuForm) fuForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = new FormData(fuForm).get('remark').trim();
      const sel = DATA.followupPatients.find((p) => p.id === ui.fuSelected);
      if (sel && text) {
        sel.updates.unshift({ by: 'Yopac Hospital Admin', text: `noted: "${text}"`, when: 'Just now' });
        toast('Follow-up remark posted.');
        rerender();
      }
    });
    ['fu-wa-btn', 'fu-done-btn', 'fu-edit-btn', 'fu-helpful', 'fu-nothelpful', 'ord-refresh', 'ord-bulk-cart', 'ord-promote-btn', 'ob-how-btn', 'ob-settings-btn', 'rep-how-btn', 'aud-how-btn', 'acc-tut-btn'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => toast(`${el.textContent.trim()} — UI demo action.`));
    });
    root.querySelectorAll('[data-ob-order]').forEach((b) => b.addEventListener('click', () => toast(`Order draft opened for ${b.getAttribute('data-ob-order')}.`)));

    const gstToggle = document.getElementById('exp-gst-toggle');
    if (gstToggle) gstToggle.addEventListener('change', () => { ui.gstOnly = gstToggle.checked; rerender(); });

    root.querySelectorAll('[data-chq-tab]').forEach((b) => b.addEventListener('click', () => { ui.chequeTab = b.getAttribute('data-chq-tab'); rerender(); }));
    root.querySelectorAll('[data-trf-tab]').forEach((b) => b.addEventListener('click', () => { ui.transferTab = b.getAttribute('data-trf-tab'); rerender(); }));
    root.querySelectorAll('[data-int-tab]').forEach((b) => b.addEventListener('click', () => { ui.integTab = b.getAttribute('data-int-tab'); rerender(); }));
    root.querySelectorAll('[data-int-open]').forEach((r) => r.addEventListener('click', () => toast(`${r.getAttribute('data-int-open')} settings (mock preview).`)));

    // Quick Add Modals
    const addOrd = document.getElementById('ord-add-btn');
    if (addOrd) addOrd.addEventListener('click', () => {
      openModal('Add New Order (Mock)', `<form id="m-ord" class="form-grid"><div class="form-field"><label>Patient Name *</label><input class="input" name="patient" required value="Arjun Menon"/></div><div class="form-field"><label>Source</label><select class="select" name="source"><option>Online</option><option>Offline</option></select></div><div class="form-field"><label>Amount (₹)</label><input class="input mono" name="amount" type="number" value="480"/></div><div class="form-field"><label>SKUs</label><input class="input mono" name="skus" type="number" value="3"/></div></form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="m-ord" class="btn btn-teal">Save Order</button>`);
      document.getElementById('m-ord').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        DATA.adminCustomerOrders.unshift({ patient: fd.get('patient'), orderNo: `ORD-${910 + DATA.adminCustomerOrders.length}`, source: fd.get('source'), fulfillment: 'Pickup', created: '24 Dec 26', age: 'Just now', status: 'Pending', updated: 'Now', skus: Number(fd.get('skus')) || 1, billing: 'Yes', amount: Number(fd.get('amount')) || 0 });
        closeModal(); toast('Order added.'); rerender();
      });
    });

    const addExp = document.getElementById('exp-add-btn');
    if (addExp) addExp.addEventListener('click', () => {
      openModal('Add New Expense (Mock)', `<form id="m-exp" class="form-grid"><div class="form-field"><label>Category</label><input class="input" name="cat" value="Clinic Rent"/></div><div class="form-field"><label>Paid To Party *</label><input class="input" name="party" required value="Indiranagar Estates"/></div><div class="form-field"><label>Amount (₹)</label><input class="input mono" name="amount" type="number" value="25000"/></div><div class="form-field"><label>Mode</label><select class="select" name="mode"><option>Bank NEFT</option><option>UPI</option><option>Cash</option></select></div></form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="m-exp" class="btn btn-teal">Save Expense</button>`);
      document.getElementById('m-exp').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        DATA.adminExpenses.unshift({ no: `EXP-${301 + DATA.adminExpenses.length}`, date: '24 Dec 26', cat: fd.get('cat'), nature: 'Operating', party: fd.get('party'), mode: fd.get('mode'), amount: Number(fd.get('amount')) || 0, addedOn: '24 Dec 26', addedBy: 'Admin', gst: true });
        closeModal(); toast('Expense recorded.'); rerender();
      });
    });

    const addAcc = document.getElementById('acc-new-btn');
    if (addAcc) addAcc.addEventListener('click', () => toast('Add Payment Account modal (UI demo).'));
    const addTxn = document.getElementById('acc-txn-btn');
    if (addTxn) addTxn.addEventListener('click', () => toast('Add Account Transaction modal (UI demo).'));

    const addChq = document.getElementById('chq-add-btn');
    if (addChq) addChq.addEventListener('click', () => {
      DATA.adminCheques[ui.chequeTab].unshift({ bank: 'Primary Current Account', no: `CHQ-${4410 + DATA.adminCheques[ui.chequeTab].length}`, date: '24 Dec 26', amount: 8500, party: 'Horizon Care Pharma', inv: 'YPC-P-1973' });
      toast('Open cheque added (mock).'); rerender();
    });

    const addTrf = document.getElementById('trf-add-btn');
    if (addTrf) addTrf.addEventListener('click', () => {
      DATA.adminTransfers[ui.transferTab].unshift({ no: `TRF-${201 + DATA.adminTransfers[ui.transferTab].length}`, date: '24 Dec 26', status: 'Pending', branch: 'Whitefield Clinic', skus: 6, amount: 14200 });
      toast('Branch transfer request added.'); rerender();
    });

    const addAud = document.getElementById('aud-add-btn');
    if (addAud) addAud.addEventListener('click', () => {
      DATA.adminAudits.unshift({ no: `AUD-${101 + DATA.adminAudits.length}`, status: 'In Progress', type: 'Full Physical', date: '24 Dec 26', progress: '12 / 140 SKUs', adjusted: '0' });
      toast('New physical stock audit started.'); rerender();
    });
  }

  window.YopacAdminOps = { render, bindEvents };
})();
