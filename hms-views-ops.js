/**
 * YOPAC HMS — Operations Dashboards (Laboratory, Treatment Billing, Pharmacy)
 * Pure frontend UI renderers with live mock-state interactions.
 */
(function () {
  'use strict';

  const { ICONS, DATA, escapeHtml, formatINR } = window.YopacHMSData;
  const { statusBadge, kpi } = window.YopacViewsCore;

  // =========================================================================
  // 5. LABORATORY DASHBOARD
  // =========================================================================
  function renderLaboratory(section) {
    const filterMap = {
      requests: ['Requested'],
      samples: ['Requested', 'Collected'],
      processing: ['Processing'],
      results: ['Collected', 'Processing', 'Result Entered'],
      verify: ['Result Entered', 'Verified'],
    };
    const allowed = filterMap[section] || null;
    const q = (window.YopacHMSState?.globalQuery || '').toLowerCase();
    const list = DATA.labOrders.filter((o) => {
      const okStatus = !allowed || allowed.includes(o.status);
      const okQ = !q || `${o.id} ${o.sampleId} ${o.patient} ${o.test} ${o.category}`.toLowerCase().includes(q);
      return okStatus && okQ;
    });

    const pendingCount = DATA.labOrders.filter((o) => o.status !== 'Verified').length;
    const awaitingVerify = DATA.labOrders.filter((o) => o.status === 'Result Entered').length;
    const statCount = DATA.labOrders.filter((o) => o.priority === 'STAT' || o.priority === 'Urgent').length;

    const titles = {
      overview: ['Laboratory Dashboard', 'Incoming test requests, sample tracking, CBC/LFT/Thyroid/Biopsy processing & report publishing.'],
      requests: ['Incoming Test Requests', 'New investigation orders from OPD and IPD doctors.'],
      samples: ['Sample Collection & Tracking', 'Barcode tracking from phlebotomy to lab receipt.'],
      processing: ['Test Processing', 'Active analyzer runs across Hematology, Biochemistry & Pathology.'],
      results: ['Result Entry', 'Enter quantitative values with reference range checks.'],
      verify: ['Report Verification & Publishing', 'Pathologist sign-off and patient report release.'],
    };
    const [title, subtitle] = titles[section] || titles.overview;

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(title)}</h1>
          <p class="page-subtitle">${escapeHtml(subtitle)}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" id="lab-quick-result-btn">${ICONS.file}<span>Enter Results</span></button>
        </div>
      </div>

      ${
        section === 'overview'
          ? `
        <div class="kpi-grid">
          ${kpi('Total Lab Orders', String(DATA.labOrders.length), 'CBC, LFT, TSH, Biopsy', 'flask', 'teal')}
          ${kpi('Pending Processing', String(pendingCount), 'Across 4 benches', 'clock', 'amber', 'warn')}
          ${kpi('Awaiting Verification', String(awaitingVerify), 'Ready to publish', 'check', '')}
          ${kpi('STAT / Urgent', String(statCount), 'Priority tracking', 'alert', 'red', 'down')}
        </div>`
          : ''
      }

      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" class="input" id="lab-filter-input" placeholder="Search sample, test, or patient..." value="${escapeHtml(q)}" />
            <span class="badge neutral no-dot">Panels: CBC · LFT · Thyroid · Biopsy</span>
          </div>
          <span class="badge neutral no-dot">${list.length} orders</span>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Order / Sample</th>
                <th>Patient</th>
                <th>Investigation</th>
                <th>Sample Type</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                list.length
                  ? list
                      .map(
                        (o) => `
                        <tr>
                          <td><span class="mono cell-primary">${escapeHtml(o.id)}</span><span class="cell-sub mono">${escapeHtml(o.sampleId)}</span></td>
                          <td><span class="cell-primary">${escapeHtml(o.patient)}</span><span class="cell-sub mono">${escapeHtml(o.uhid)}</span></td>
                          <td><span class="cell-primary">${escapeHtml(o.test)}</span><span class="cell-sub">${escapeHtml(o.category)}</span></td>
                          <td>${escapeHtml(o.sampleType)}</td>
                          <td>${statusBadge(o.priority)}</td>
                          <td>${statusBadge(o.status)}</td>
                          <td>
                            ${
                              o.status === 'Requested'
                                ? `<button type="button" class="btn btn-sm btn-teal" data-lab-advance="${escapeHtml(o.id)}">Collect Sample</button>`
                                : o.status === 'Collected'
                                ? `<button type="button" class="btn btn-sm" data-lab-advance="${escapeHtml(o.id)}">Start Processing</button>`
                                : o.status === 'Processing'
                                ? `<button type="button" class="btn btn-sm btn-teal" data-lab-enter="${escapeHtml(o.id)}">Enter Result</button>`
                                : o.status === 'Result Entered'
                                ? `<button type="button" class="btn btn-sm btn-primary" data-lab-verify="${escapeHtml(o.id)}">Verify &amp; Publish</button>`
                                : `<button type="button" class="btn btn-sm" data-lab-view="${escapeHtml(o.id)}">View Report</button>`
                            }
                          </td>
                        </tr>`
                      )
                      .join('')
                  : '<tr><td colspan="7"><div class="empty-state">No laboratory orders match this filter.</div></td></tr>'
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 6. TREATMENT BILLING DASHBOARD (Separate from Pharmacy Billing!)
  // =========================================================================
  function renderBilling(section) {
    const typeFilter = {
      opd: 'OPD',
      lab: 'Lab',
      procedures: 'Procedure',
    }[section];
    const q = (window.YopacHMSState?.globalQuery || '').toLowerCase();

    const list = DATA.invoices.filter((inv) => {
      if (section === 'refunds' && inv.status !== 'Refunded' && inv.status !== 'Partial' && inv.status !== 'Pending') return false;
      if (typeFilter && !inv.type.toLowerCase().includes(typeFilter.toLowerCase()) && !(typeFilter === 'Lab' && inv.type.toLowerCase().includes('radiology'))) return false;
      if (q && !`${inv.id} ${inv.patient} ${inv.uhid} ${inv.items}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const gross = DATA.invoices.reduce((s, i) => s + i.amount, 0);
    const collected = DATA.invoices.filter((i) => i.status !== 'Refunded').reduce((s, i) => s + i.paid, 0);
    const outstanding = DATA.invoices
      .filter((i) => i.status === 'Pending' || i.status === 'Partial')
      .reduce((s, i) => s + (i.amount - i.paid), 0);
    const refunded = DATA.invoices.filter((i) => i.status === 'Refunded').reduce((s, i) => s + i.amount, 0);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Treatment &amp; Diagnostics Billing</h1>
          <p class="page-subtitle">OPD consultations, lab, radiology &amp; procedure billing (Pharmacy is billed separately).</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" id="bill-new-inv-btn">${ICONS.plus}<span>Generate Invoice</span></button>
        </div>
      </div>

      <div class="kpi-grid">
        ${kpi('Total Billed', formatINR(gross), `${DATA.invoices.length} invoices`, 'receipt', '')}
        ${kpi('Collected', formatINR(collected), 'UPI / Card / Ins.', 'creditCard', 'teal')}
        ${kpi('Outstanding Dues', formatINR(outstanding), 'Follow up today', 'clock', 'amber', 'warn')}
        ${kpi('Refunds Issued', formatINR(refunded), 'Mock ledger', 'alert', 'red', 'down')}
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" class="input" id="bill-filter-input" placeholder="Search invoice, patient, or service..." value="${escapeHtml(q)}" />
          </div>
          <span class="badge neutral no-dot">${list.length} invoices</span>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Patient</th>
                <th>Category / Items</th>
                <th>Amount</th>
                <th>Paid / Mode</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list
                .map(
                  (inv) => `
                  <tr>
                    <td><span class="mono cell-primary">${escapeHtml(inv.id)}</span><span class="cell-sub">${escapeHtml(inv.date)}</span></td>
                    <td><span class="cell-primary">${escapeHtml(inv.patient)}</span><span class="cell-sub mono">${escapeHtml(inv.uhid)}</span></td>
                    <td><span class="cell-primary">${escapeHtml(inv.type)}</span><span class="cell-sub">${escapeHtml(inv.items)}</span></td>
                    <td class="mono cell-primary">${formatINR(inv.amount)}</td>
                    <td>${formatINR(inv.paid)} <span class="cell-sub">${escapeHtml(inv.mode)}</span></td>
                    <td>${statusBadge(inv.status)}</td>
                    <td style="white-space:nowrap;">
                      ${
                        inv.status === 'Pending' || inv.status === 'Partial'
                          ? `<button type="button" class="btn btn-sm btn-teal" data-collect-inv="${escapeHtml(inv.id)}">Collect</button>`
                          : ''
                      }
                      <button type="button" class="btn btn-sm" data-print-inv="${escapeHtml(inv.id)}">${ICONS.print}<span>Invoice</span></button>
                    </td>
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
  // 7. PHARMACY DASHBOARD (Separate Pharmacy Billing + Batch/Expiry + Alerts)
  // =========================================================================
  function renderPharmacy(section) {
    const lowStock = DATA.inventory.filter((m) => m.stock <= m.min);
    const expiringSoon = DATA.inventory.filter((m) => m.expiry <= '2027-02');
    const pendingRx = DATA.pharmacyRx.filter((r) => r.status === 'Pending');
    const pharmTotal = DATA.pharmacyBills.reduce((s, b) => s + b.amount, 0);

    if (section === 'billing') {
      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Pharmacy Billing (Separate Ledger)</h1>
            <p class="page-subtitle">Dedicated dispensary billing kept separate from OPD and hospital treatment billing.</p>
          </div>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Bill ID</th><th>Rx ID</th><th>Patient</th><th>Items</th><th>Amount</th><th>Mode</th><th>Date</th><th>Status</th></tr></thead>
              <tbody>
                ${DATA.pharmacyBills
                  .map(
                    (b) => `<tr><td class="mono cell-primary">${escapeHtml(b.id)}</td><td class="mono">${escapeHtml(b.rxId)}</td><td class="cell-primary">${escapeHtml(b.patient)}</td><td>${b.items}</td><td class="mono cell-primary">${formatINR(b.amount)}</td><td>${escapeHtml(b.mode)}</td><td>${escapeHtml(b.date)}</td><td>${statusBadge(b.status)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (section === 'suppliers') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">Purchases &amp; Suppliers</h1><p class="page-subtitle">Active distributors and pending purchase orders.</p></div>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Supplier</th><th>Category</th><th>Latest PO</th><th>Value</th><th>Status</th></tr></thead>
              <tbody>
                ${DATA.suppliers
                  .map((s) => `<tr><td class="cell-primary">${escapeHtml(s.name)}</td><td>${escapeHtml(s.category)}</td><td class="mono">${escapeHtml(s.pendingPO)}</td><td class="mono cell-primary">${escapeHtml(s.value)}</td><td>${statusBadge(s.status)}</td></tr>`)
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (section === 'inventory' || section === 'batches' || section === 'alerts') {
      const items = section === 'alerts' ? lowStock : section === 'batches' ? expiringSoon : DATA.inventory;
      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">${section === 'alerts' ? 'Low-Stock Alerts' : section === 'batches' ? 'Batch &amp; Expiry Tracking' : 'Medicine Inventory'}</h1>
            <p class="page-subtitle">Monitor batch numbers, upcoming expiries, reorder levels, and suppliers.</p>
          </div>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Code</th><th>Medicine</th><th>Batch</th><th>Expiry</th><th>Stock / Min</th><th>MRP</th><th>Supplier</th><th>Alert</th></tr></thead>
              <tbody>
                ${items
                  .map(
                    (m) => `
                    <tr>
                      <td class="mono">${escapeHtml(m.code)}</td>
                      <td class="cell-primary">${escapeHtml(m.name)}</td>
                      <td class="mono">${escapeHtml(m.batch)}</td>
                      <td class="mono">${escapeHtml(m.expiry)}</td>
                      <td><strong>${m.stock}</strong> <span style="color:#64748b;">/ ${m.min}</span></td>
                      <td class="mono">${formatINR(m.mrp)}</td>
                      <td>${escapeHtml(m.supplier)}</td>
                      <td>${m.stock <= m.min ? statusBadge('Low') : m.expiry <= '2027-02' ? statusBadge('Urgent') : statusBadge('Normal')}</td>
                    </tr>`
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
          <h1 class="page-title">Pharmacy Dashboard</h1>
          <p class="page-subtitle">Doctor prescriptions, medicine dispensing, separate pharmacy billing, batch/expiry &amp; low-stock alerts.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn" data-nav-role="pharmacy" data-nav-sec="billing">${ICONS.receipt}<span>Pharmacy Bills</span></button>
          <button type="button" class="btn btn-teal" data-nav-role="pharmacy" data-nav-sec="alerts">${ICONS.alert}<span>Low Stock (${lowStock.length})</span></button>
        </div>
      </div>

      <div class="kpi-grid">
        ${kpi('Pending Prescriptions', String(pendingRx.length), 'Ready to dispense', 'file', 'amber', 'warn')}
        ${kpi('Pharmacy Billing', formatINR(pharmTotal), 'Separate ledger', 'receipt', 'teal')}
        ${kpi('Expiring Soon', String(expiringSoon.length), 'Within 90 days', 'clock', 'red', 'down')}
        ${kpi('Low-Stock Items', String(lowStock.length), 'Reorder needed', 'alert', 'amber', 'warn')}
      </div>

      <div class="grid-2-1">
        <div class="card">
          <div class="card-head">
            <div><h2 class="card-title">Doctor Prescriptions &amp; Dispensing Queue</h2><p class="card-sub">Dispensing automatically creates a separate Pharmacy Bill (mock)</p></div>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Rx ID</th><th>Patient</th><th>Medications</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${DATA.pharmacyRx
                  .map(
                    (r) => `
                    <tr>
                      <td class="mono cell-primary">${escapeHtml(r.id)}</td>
                      <td><span class="cell-primary">${escapeHtml(r.patient)}</span><span class="cell-sub">${escapeHtml(r.doctor)}</span></td>
                      <td>${escapeHtml(r.meds)}</td>
                      <td class="mono cell-primary">${formatINR(r.total)}</td>
                      <td>${statusBadge(r.status)}</td>
                      <td>${r.status === 'Dispensed' ? '—' : `<button type="button" class="btn btn-sm btn-teal" data-dispense-rx="${escapeHtml(r.id)}">Dispense &amp; Bill</button>`}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Low-Stock &amp; Expiry Alerts</h2></div>
          <div class="feed-list">
            ${lowStock
              .map(
                (m) => `
                <div class="feed-item">
                  <div class="feed-main">
                    <span class="feed-dot red"></span>
                    <div>
                      <div class="feed-text"><strong>${escapeHtml(m.name)}</strong></div>
                      <div class="feed-sub">Batch ${escapeHtml(m.batch)} · Exp ${escapeHtml(m.expiry)} · ${m.stock} left (min ${m.min})</div>
                    </div>
                  </div>
                  ${statusBadge('Low')}
                </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  window.YopacViewsOps = {
    renderLaboratory,
    renderBilling,
    renderPharmacy,
  };
})();
