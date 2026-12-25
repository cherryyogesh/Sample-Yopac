/**
 * YOPAC Admin — Invoices Suite (Sales, Purchases, Sale Returns, Purchase Returns)
 * Exact options, columns, KPIs, filter/sort controls, empty states, and modals
 * styled inside the sunlit botanical frosted-glass Admin UI.
 */
(function () {
  'use strict';

  const { DATA, escapeHtml } = window.YopacHMSData;

  function money(n, decimals = 2) {
    const val = Number(n || 0);
    return '₹' + val.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function statusPill(status, sub) {
    const s = String(status || '').toLowerCase();
    const cls = s === 'paid' || s === 'refunded' ? 'paid' : s === 'overdue' ? 'overdue' : 'due';
    return `
      <span class="inv-status-pill ${cls}">${escapeHtml(status)}</span>
      ${sub ? `<span class="cell-sub" style="margin-top:3px;">${escapeHtml(sub)}</span>` : ''}
    `;
  }

  function getUIState() {
    const s = (window.YopacHMSState = window.YopacHMSState || {});
    if (!s.invUI) {
      s.invUI = {
        showFilters: true,
        searchBy: 'invNo',
        query: '',
        dateRange: 'JUN 24, 2026 - DEC 24, 2026',
        filterStatus: 'all',
        sortBy: 'latest',
      };
    }
    return s.invUI;
  }

  function applyQuery(rows, partyField, amtField) {
    const ui = getUIState();
    const q = ui.query.trim().toLowerCase();
    let list = rows.filter((r) => {
      if (ui.filterStatus !== 'all' && String(r.status).toLowerCase() !== ui.filterStatus) return false;
      if (q) {
        const hay = ui.searchBy === 'invNo' ? String(r.invNo) : String(r[partyField] || '');
        if (!hay.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    list = [...list];
    if (ui.sortBy === 'high') list.sort((a, b) => (b[amtField] || 0) - (a[amtField] || 0));
    else if (ui.sortBy === 'low') list.sort((a, b) => (a[amtField] || 0) - (b[amtField] || 0));
    else if (ui.sortBy === 'balance') list.sort((a, b) => (b.balance || 0) - (a.balance || 0));
    return list;
  }

  function renderSubTabs(active) {
    const tabs = [
      ['invoices-sales', 'Sales'],
      ['invoices-purchases', 'Purchases'],
      ['invoices-sale-returns', 'Sale Returns'],
      ['invoices-purchase-returns', 'Purchase Returns'],
    ];
    return `
      <div class="seg-pills" style="margin-bottom:14px;">
        ${tabs
          .map(
            ([id, label]) =>
              `<button type="button" class="seg-pill ${id === active ? 'is-active' : ''}" data-nav-role="admin" data-nav-sec="${id}">${label}</button>`
          )
          .join('')}
      </div>
    `;
  }

  function renderToolbar(partyLabel) {
    const ui = getUIState();
    return `
      <button type="button" class="inv-filter-toggle" id="inv-toggle-filters">
        Search | Filter | Sort ${ui.showFilters ? '▲' : '▼'}
      </button>
      <div class="inv-toolbar" id="inv-toolbar" ${ui.showFilters ? '' : 'hidden'}>
        <div class="inv-search-combo">
          <select id="inv-search-by" aria-label="Search field">
            <option value="invNo" ${ui.searchBy === 'invNo' ? 'selected' : ''}>INVOICE NO</option>
            <option value="party" ${ui.searchBy === 'party' ? 'selected' : ''}>${escapeHtml(partyLabel)}</option>
          </select>
          <input type="search" id="inv-search-input" placeholder="Search using ${ui.searchBy === 'invNo' ? 'Invoice No' : partyLabel}" value="${escapeHtml(ui.query)}" />
        </div>
        <select class="inv-ctrl" id="inv-date-range" aria-label="Date range">
          <option ${ui.dateRange === 'JUN 24, 2026 - DEC 24, 2026' ? 'selected' : ''}>JUN 24, 2026 - DEC 24, 2026</option>
          <option ${ui.dateRange === 'DEC 17, 2026 - DEC 24, 2026' ? 'selected' : ''}>DEC 17, 2026 - DEC 24, 2026</option>
          <option ${ui.dateRange === 'DEC 01, 2026 - DEC 24, 2026' ? 'selected' : ''}>DEC 01, 2026 - DEC 24, 2026</option>
        </select>
        <select class="inv-ctrl" id="inv-filter-status" aria-label="Filter by status">
          <option value="all" ${ui.filterStatus === 'all' ? 'selected' : ''}>FILTER BY: All</option>
          <option value="paid" ${ui.filterStatus === 'paid' ? 'selected' : ''}>Paid</option>
          <option value="due" ${ui.filterStatus === 'due' ? 'selected' : ''}>Due</option>
          <option value="overdue" ${ui.filterStatus === 'overdue' ? 'selected' : ''}>Overdue</option>
        </select>
        <select class="inv-ctrl" id="inv-sort-by" aria-label="Sort by">
          <option value="latest" ${ui.sortBy === 'latest' ? 'selected' : ''}>SORT BY: Latest</option>
          <option value="high" ${ui.sortBy === 'high' ? 'selected' : ''}>Highest Amount</option>
          <option value="low" ${ui.sortBy === 'low' ? 'selected' : ''}>Lowest Amount</option>
          <option value="balance" ${ui.sortBy === 'balance' ? 'selected' : ''}>Highest Balance</option>
        </select>
      </div>
    `;
  }

  function renderEmptyState() {
    return `
      <div class="inv-empty-state">
        <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
          <rect x="14" y="14" width="60" height="44" rx="10" fill="#eef5e9" stroke="#adc4a6" stroke-width="1.5"/>
          <path d="M26 30H62M26 39H50M26 48H42" stroke="#5b9a58" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
          <circle cx="62" cy="45" r="8" fill="#1b5e36"/>
          <path d="M62 41.5V48.5M58.5 45H65.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
        <p>No records in this register yet. Add your first entry to get started.</p>
      </div>
    `;
  }

  function renderSales() {
    const rows = applyQuery(DATA.salesTransactions, 'customer', 'invAmt');
    const sumAmt = rows.reduce((s, r) => s + r.invAmt, 0);
    const sumProfit = rows.reduce((s, r) => s + r.netProfit, 0);
    const sumPayable = rows.reduce((s, r) => s + r.payable, 0);
    const sumReceive = rows.reduce((s, r) => s + r.balance, 0);

    return `
      ${renderSubTabs('invoices-sales')}
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Sales Transactions</h1>
            <p class="page-subtitle">Complete register of patient bills, counter sales, and receipt statuses.</p>
          </div>
          <div class="inv-kpis">
            <div class="inv-kpi"><div class="inv-kpi-val">${rows.length}</div><div class="inv-kpi-lbl">Sales Count</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${money(sumAmt, 0)}</div><div class="inv-kpi-lbl">Sales Amt Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val pos">${money(sumProfit, 0)}</div><div class="inv-kpi-lbl">Sales Net Profit</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${money(sumPayable, 0)}</div><div class="inv-kpi-lbl">Payable Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val pos">${money(sumReceive, 0)}</div><div class="inv-kpi-lbl">You'll Receive</div></div>
          </div>
        </div>
        ${renderToolbar('CUSTOMER')}
        <div class="table-wrap">
          ${
            rows.length
              ? `<table class="table">
                  <thead><tr>
                    <th>Invoice No</th><th>Customer Name / Info</th><th>Billed On</th><th>Inv Amt</th><th>Net Profit</th><th>Adj Amt</th><th>Payable</th><th>Balance</th><th>Paid / Due</th><th>Username</th>
                  </tr></thead>
                  <tbody>
                    ${rows
                      .map(
                        (r) => `
                        <tr class="inv-row-click" data-inv-detail="sales" data-inv-no="${escapeHtml(r.invNo)}">
                          <td class="mono cell-primary">${escapeHtml(r.invNo)}</td>
                          <td><span class="cell-primary">${escapeHtml(r.customer)}</span>${r.contact ? `<span class="cell-sub mono">${escapeHtml(r.contact)}</span>` : ''}</td>
                          <td><span class="cell-primary">${escapeHtml(r.billedDate)}</span><span class="cell-sub">${escapeHtml(r.billedTime)}</span></td>
                          <td class="mono cell-primary">${money(r.invAmt)}</td>
                          <td><span class="mono" style="color:#15803d;font-weight:700;">${money(r.netProfit)}</span><span class="cell-sub">${escapeHtml(r.marginPct)}</span></td>
                          <td class="mono">${money(r.adjAmt)}</td>
                          <td><span class="mono cell-primary">${money(r.payable)}</span>${r.dueDate ? `<span class="cell-sub">${escapeHtml(r.dueDate)}</span>` : ''}</td>
                          <td class="mono" style="${r.balance > 0 ? 'color:#15803d;font-weight:700;' : ''}">${r.balance > 0 ? money(r.balance) : '—'}</td>
                          <td>${statusPill(r.status, r.statusSub)}</td>
                          <td>${escapeHtml(r.user)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
              : renderEmptyState()
          }
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;">
          <span class="inv-hotkey-hint">Create New Sales - <strong>F2</strong> &nbsp;|&nbsp; Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; To Open - <strong>Enter</strong></span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary" data-inv-create="sales">Create Sales Invoice</button>
            <button type="button" class="btn" data-inv-directory="customers">View Customers</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPurchases() {
    const rows = applyQuery(DATA.purchaseTransactions, 'distributor', 'invAmt');
    const sumAmt = rows.reduce((s, r) => s + r.invAmt, 0);
    const sumPayable = rows.reduce((s, r) => s + r.payable, 0);
    const sumBalance = rows.reduce((s, r) => s + r.balance, 0);
    const sumPaid = Math.max(0, sumPayable - sumBalance);

    return `
      ${renderSubTabs('invoices-purchases')}
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Purchases Transactions</h1>
            <p class="page-subtitle">Track supplier bills, goods received numbers, and settlement schedules.</p>
          </div>
          <div class="inv-kpis">
            <div class="inv-kpi"><div class="inv-kpi-val">${rows.length}</div><div class="inv-kpi-lbl">Purc Count</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${money(sumAmt, 0)}</div><div class="inv-kpi-lbl">Purc Amt Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${money(sumPayable, 0)}</div><div class="inv-kpi-lbl">Payable Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${money(sumPaid, 0)}</div><div class="inv-kpi-lbl">Amt Paid Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val neg">${money(sumBalance, 0)}</div><div class="inv-kpi-lbl">You'll Pay</div></div>
          </div>
        </div>
        ${renderToolbar('DISTRIBUTOR')}
        <div class="table-wrap">
          ${
            rows.length
              ? `<table class="table">
                  <thead><tr>
                    <th>Invoice No</th><th>Distributor / GSTIN</th><th>GRN No</th><th>GST</th><th>Billed On</th><th>Inv Amt</th><th>Adj Amt</th><th>Payable</th><th>Balance</th><th>Paid / Due</th>
                  </tr></thead>
                  <tbody>
                    ${rows
                      .map(
                        (r) => `
                        <tr class="inv-row-click" data-inv-detail="purchases" data-inv-no="${escapeHtml(r.invNo)}">
                          <td class="mono cell-primary">${escapeHtml(r.invNo)}</td>
                          <td><span class="cell-primary">${escapeHtml(r.distributor)}</span><span class="cell-sub mono">${escapeHtml(r.gstin)}</span></td>
                          <td class="mono">${escapeHtml(r.grn)}</td>
                          <td>${escapeHtml(r.gst)}</td>
                          <td class="cell-primary">${escapeHtml(r.billedDate)}</td>
                          <td class="mono cell-primary">${money(r.invAmt)}</td>
                          <td class="mono">${money(r.adjAmt)}</td>
                          <td><span class="mono cell-primary">${money(r.payable)}</span>${r.dueDate ? `<span class="cell-sub">${escapeHtml(r.dueDate)}</span>` : ''}</td>
                          <td class="mono" style="${r.balance > 0 ? 'color:#b91c1c;font-weight:700;' : ''}">${r.balance > 0 ? money(r.balance) : '—'}</td>
                          <td>${statusPill(r.status, r.statusSub)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
              : renderEmptyState()
          }
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;">
          <span class="inv-hotkey-hint">Create New Purchases - <strong>F2</strong> &nbsp;|&nbsp; Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; To Open - <strong>Enter</strong></span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary" data-inv-create="purchases">Add Purchase Invoice</button>
            <button type="button" class="btn" data-inv-directory="distributors">View Distributors</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderSaleReturns() {
    const rows = applyQuery(DATA.saleReturnTransactions, 'customer', 'retAmt');
    const sumRet = rows.reduce((s, r) => s + r.retAmt, 0);
    const sumRef = rows.reduce((s, r) => s + r.refund, 0);
    const sumBal = rows.reduce((s, r) => s + r.balance, 0);

    return `
      ${renderSubTabs('invoices-sale-returns')}
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Sale Returns Transactions</h1>
            <p class="page-subtitle">Manage patient refunds, credit notes, and returned dispensary items.</p>
          </div>
          <div class="inv-kpis">
            <div class="inv-kpi"><div class="inv-kpi-val">${rows.length || '—'}</div><div class="inv-kpi-lbl">Returns Count</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${sumRet ? money(sumRet, 0) : '—'}</div><div class="inv-kpi-lbl">Return Amt Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">—</div><div class="inv-kpi-lbl">Profit Lost</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${sumRef ? money(sumRef, 0) : '—'}</div><div class="inv-kpi-lbl">Refundable Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val neg">${money(sumBal, 0)}</div><div class="inv-kpi-lbl">You'll Pay</div></div>
          </div>
        </div>
        ${renderToolbar('CUSTOMER')}
        <div class="table-wrap">
          ${
            rows.length
              ? `<table class="table">
                  <thead><tr>
                    <th>Invoice No</th><th>Customer / Contact</th><th>Billed On</th><th>Ret Amt</th><th>Adj Amt</th><th>Refund</th><th>Balance</th><th>Paid / Due</th>
                  </tr></thead>
                  <tbody>
                    ${rows
                      .map(
                        (r) => `
                        <tr class="inv-row-click" data-inv-detail="sale-returns" data-inv-no="${escapeHtml(r.invNo)}">
                          <td class="mono cell-primary">${escapeHtml(r.invNo)}</td>
                          <td><span class="cell-primary">${escapeHtml(r.customer)}</span><span class="cell-sub">${escapeHtml(r.contact)}</span></td>
                          <td><span class="cell-primary">${escapeHtml(r.billedDate)}</span><span class="cell-sub">${escapeHtml(r.billedTime)}</span></td>
                          <td class="mono cell-primary">${money(r.retAmt)}</td>
                          <td class="mono">${money(r.adjAmt)}</td>
                          <td><span class="mono cell-primary">${money(r.refund)}</span><span class="cell-sub">${escapeHtml(r.refundDate)}</span></td>
                          <td class="mono" style="color:#b91c1c;font-weight:700;">${money(r.balance)}</td>
                          <td>${statusPill(r.status, r.statusSub)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
              : renderEmptyState()
          }
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;">
          <span class="inv-hotkey-hint">Create New Sale Returns - <strong>F2</strong> &nbsp;|&nbsp; Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; To Open - <strong>Enter</strong></span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary" data-inv-create="sale-returns">Add Sales Return</button>
            <button type="button" class="btn" data-inv-directory="customers">View Customers</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPurchaseReturns() {
    const rows = applyQuery(DATA.purchaseReturnTransactions, 'distributor', 'retAmt');
    const sumRet = rows.reduce((s, r) => s + r.retAmt, 0);
    const sumRef = rows.reduce((s, r) => s + r.refund, 0);
    const sumBal = rows.reduce((s, r) => s + r.balance, 0);

    return `
      ${renderSubTabs('invoices-purchase-returns')}
      <div class="bot-card" style="padding:18px 20px 0;">
        <div class="inv-head-bar">
          <div>
            <h1 class="page-title" style="font-size:1.3rem;">Purchase Returns Transactions</h1>
            <p class="page-subtitle">Record debit notes and stock returns dispatched back to distributors.</p>
          </div>
          <div class="inv-kpis">
            <div class="inv-kpi"><div class="inv-kpi-val">${rows.length || '—'}</div><div class="inv-kpi-lbl">Returns Count</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${sumRet ? money(sumRet, 0) : '—'}</div><div class="inv-kpi-lbl">Return Amt Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${sumRef ? money(sumRef, 0) : '—'}</div><div class="inv-kpi-lbl">Refundable Sum</div></div>
            <div class="inv-kpi"><div class="inv-kpi-val">${money(sumBal, 0)}</div><div class="inv-kpi-lbl">Balance Sum</div></div>
          </div>
        </div>
        ${renderToolbar('DISTRIBUTOR')}
        <div class="table-wrap">
          ${
            rows.length
              ? `<table class="table">
                  <thead><tr>
                    <th>Invoice No</th><th>Distributor / GSTIN</th><th>Billed On</th><th>Ret Amt</th><th>Adj Amt</th><th>Refund</th><th>Balance</th><th>Paid / Due</th>
                  </tr></thead>
                  <tbody>
                    ${rows
                      .map(
                        (r) => `
                        <tr class="inv-row-click" data-inv-detail="purchase-returns" data-inv-no="${escapeHtml(r.invNo)}">
                          <td class="mono cell-primary">${escapeHtml(r.invNo)}</td>
                          <td><span class="cell-primary">${escapeHtml(r.distributor)}</span><span class="cell-sub mono">${escapeHtml(r.gstin)}</span></td>
                          <td class="cell-primary">${escapeHtml(r.billedDate)}</td>
                          <td class="mono cell-primary">${money(r.retAmt)}</td>
                          <td class="mono">${money(r.adjAmt)}</td>
                          <td class="mono cell-primary">${money(r.refund)}</td>
                          <td class="mono">${money(r.balance)}</td>
                          <td>${statusPill(r.status, r.statusSub)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
              : renderEmptyState()
          }
        </div>
        <div class="inv-bottom-bar" style="margin:0 -20px;">
          <span class="inv-hotkey-hint">Create New Purchase Returns - <strong>F2</strong> &nbsp;|&nbsp; Move Up or Down - <strong>Arrow Keys</strong> &nbsp;|&nbsp; To Open - <strong>Enter</strong></span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary" data-inv-create="purchase-returns">Add Purchases Return</button>
            <button type="button" class="btn" data-inv-directory="distributors">View Distributors</button>
          </div>
        </div>
      </div>
    `;
  }

  function render(section) {
    if (section === 'invoices-purchases' || section === 'purchases') return renderPurchases();
    if (section === 'invoices-sale-returns') return renderSaleReturns();
    if (section === 'invoices-purchase-returns') return renderPurchaseReturns();
    return renderSales();
  }

  function bindEvents(root, rerender, openModal, closeModal, toast) {
    const ui = getUIState();

    const toggleBtn = document.getElementById('inv-toggle-filters');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        ui.showFilters = !ui.showFilters;
        rerender();
      });
    }

    const searchBy = document.getElementById('inv-search-by');
    if (searchBy) {
      searchBy.addEventListener('change', () => {
        ui.searchBy = searchBy.value;
        rerender();
      });
    }

    const searchInput = document.getElementById('inv-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        ui.query = searchInput.value;
        const pos = searchInput.selectionStart;
        rerender();
        const el = document.getElementById('inv-search-input');
        if (el) {
          el.focus();
          el.setSelectionRange(pos, pos);
        }
      });
    }

    const dateSel = document.getElementById('inv-date-range');
    if (dateSel) {
      dateSel.addEventListener('change', () => {
        ui.dateRange = dateSel.value;
        toast(`Date filter applied: ${ui.dateRange}`);
      });
    }

    const filterSel = document.getElementById('inv-filter-status');
    if (filterSel) {
      filterSel.addEventListener('change', () => {
        ui.filterStatus = filterSel.value;
        rerender();
      });
    }

    const sortSel = document.getElementById('inv-sort-by');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        ui.sortBy = sortSel.value;
        rerender();
      });
    }

    // Create / Add modals for all 4 types
    root.querySelectorAll('[data-inv-create]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-inv-create');
        const cfg = {
          sales: ['Create Sales Invoice (Mock)', 'Customer Name', 'Walk-in Cash Sale', 'Invoice Amount (₹)', '450'],
          purchases: ['Add Purchase Invoice (Mock)', 'Distributor Name', 'Horizon Care Pharma', 'Invoice Amount (₹)', '12500'],
          'sale-returns': ['Add Sales Return (Mock)', 'Customer Name', 'Deepak Sharma', 'Return Amount (₹)', '220'],
          'purchase-returns': ['Add Purchases Return (Mock)', 'Distributor Name', 'ClearLeaf Distributors', 'Return Amount (₹)', '1850'],
        }[type];

        openModal(
          cfg[0],
          `<form id="inv-create-form" class="form-grid">
            <div class="form-field"><label>${cfg[1]} *</label><input class="input" name="party" required value="${cfg[2]}" /></div>
            <div class="form-field"><label>${cfg[3]} *</label><input class="input mono" name="amount" type="number" step="0.01" required value="${cfg[4]}" /></div>
            <div class="form-field"><label>Status</label><select class="select" name="status"><option>Paid</option><option>Due</option><option>Overdue</option></select></div>
            <div class="form-field"><label>Contact / GSTIN</label><input class="input mono" name="meta" placeholder="Optional" /></div>
          </form>`,
          `<button type="button" class="btn" data-close-modal>Cancel</button>
           <button type="submit" form="inv-create-form" class="btn btn-teal">Save Entry</button>`
        );

        document.getElementById('inv-create-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const amt = Number(fd.get('amount')) || 0;
          const st = fd.get('status');
          const party = fd.get('party').trim();
          const meta = (fd.get('meta') || '').trim();

          if (type === 'sales') {
            DATA.salesTransactions.unshift({
              invNo: `YPC-S-${4576 + DATA.salesTransactions.length}`,
              customer: party,
              contact: meta,
              billedDate: '24 Dec 26',
              billedTime: 'Just now',
              invAmt: amt,
              netProfit: Math.round(amt * 0.34 * 100) / 100,
              marginPct: '34.00%',
              adjAmt: 0,
              payable: amt,
              dueDate: st === 'Paid' ? '' : '23-Jan-27',
              balance: st === 'Paid' ? 0 : amt,
              status: st,
              statusSub: st === 'Paid' ? '' : 'Due in 30 days',
              user: 'Desk Staff A',
            });
          } else if (type === 'purchases') {
            DATA.purchaseTransactions.unshift({
              invNo: `YPC-P-${1974 + DATA.purchaseTransactions.length}`,
              distributor: party,
              gstin: meta || '29DEMO0001A1Z5',
              grn: `GRN-${157 + DATA.purchaseTransactions.length}`,
              gst: 'Intrastate',
              billedDate: '24 Dec 26',
              invAmt: amt,
              adjAmt: 0,
              payable: amt,
              dueDate: st === 'Paid' ? '' : '23-Jan-27',
              balance: st === 'Paid' ? 0 : amt,
              status: st,
              statusSub: st === 'Paid' ? '' : 'Due in 30 days',
            });
          } else if (type === 'sale-returns') {
            DATA.saleReturnTransactions.unshift({
              invNo: `YPC-SR-0${42 + DATA.saleReturnTransactions.length}`,
              customer: party,
              contact: meta || '—',
              billedDate: '24 Dec 26',
              billedTime: 'Just now',
              retAmt: amt,
              adjAmt: 0,
              refund: amt,
              refundDate: '24 Dec 26',
              balance: st === 'Paid' ? 0 : amt,
              status: st,
              statusSub: '',
            });
          } else {
            DATA.purchaseReturnTransactions.unshift({
              invNo: `YPC-PR-0${11 + DATA.purchaseReturnTransactions.length}`,
              distributor: party,
              gstin: meta || '29DEMO0003C1Z2',
              billedDate: '24 Dec 26',
              retAmt: amt,
              adjAmt: 0,
              refund: amt,
              balance: st === 'Paid' ? 0 : amt,
              status: st,
              statusSub: '',
            });
          }
          closeModal();
          toast(`${cfg[0].replace(' (Mock)', '')} added.`);
          rerender();
        });
      });
    });

    // View Customers / View Distributors directory modals
    root.querySelectorAll('[data-inv-directory]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = btn.getAttribute('data-inv-directory');
        if (dir === 'customers') {
          openModal(
            'Customers Directory',
            `<table class="table"><thead><tr><th>Name</th><th>Phone</th><th>UHID</th></tr></thead><tbody>${DATA.patients.map((p) => `<tr><td class="cell-primary">${escapeHtml(p.name)}</td><td class="mono">${escapeHtml(p.phone)}</td><td class="mono">${escapeHtml(p.uhid)}</td></tr>`).join('')}</tbody></table>`
          );
        } else {
          openModal(
            'Distributors Directory',
            `<table class="table"><thead><tr><th>Distributor</th><th>Category</th><th>Latest PO</th></tr></thead><tbody>${DATA.suppliers.map((s) => `<tr><td class="cell-primary">${escapeHtml(s.name)}</td><td>${escapeHtml(s.category)}</td><td class="mono">${escapeHtml(s.pendingPO)}</td></tr>`).join('')}</tbody></table>`
          );
        }
      });
    });
  }

  window.YopacAdminInvoices = { render, bindEvents };
})();
