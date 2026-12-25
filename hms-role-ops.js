/**
 * YOPAC HMS — Upgraded Operations Dashboards
 * Laboratory, Treatment Billing, and Pharmacy (with POS Single/Strip/Box cart,
 * live Medicine Master & Lab Catalogue pricing, barcode chips, printable
 * Diagnostic Reports & Invoices, and one-click Low-Stock → Orderbook).
 */
(function () {
  'use strict';

  const { ICONS, DATA, escapeHtml, formatINR } = window.YopacHMSData;
  const H = window.YopacHospitalAdminData;
  const { printHeader } = window.YopacRoleClinical || {};

  function pill(status) {
    const s = String(status || '').toLowerCase();
    let cls = 'info';
    if (['verified', 'paid', 'dispensed', 'normal', 'active', 'in-house'].includes(s)) cls = 'paid';
    else if (['pending', 'partial', 'processing', 'requested', 'due', 'low'].includes(s)) cls = 'due';
    else if (['stat', 'urgent', 'high', 'critical', 'refunded', 'outsourced', 'overdue'].includes(s)) cls = 'overdue';
    return `<span class="inv-status-pill ${cls}">${escapeHtml(status)}</span>`;
  }

  function kpi(label, val, sub, color = '#1b5e36') {
    return `<div class="role-kpi"><div class="role-kpi-top"><span class="role-kpi-lbl">${escapeHtml(label)}</span><span class="trend-pill" style="background:#e8f5e6;color:${color};">Live</span></div><div class="role-kpi-val">${escapeHtml(val)}</div><div class="role-kpi-sub">${escapeHtml(sub)}</div></div>`;
  }

  function getPosCart() {
    const s = (window.YopacHMSState = window.YopacHMSState || {});
    if (!s.posCart) s.posCart = [];
    return s.posCart;
  }

  // =========================================================================
  // LABORATORY DASHBOARD (Upgraded with stage tabs, barcode & report preview)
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
    const list = DATA.labOrders.filter((o) => (!allowed || allowed.includes(o.status)) && (!q || `${o.id} ${o.sampleId} ${o.patient} ${o.test}`.toLowerCase().includes(q)));

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Laboratory &amp; Diagnostics</h1>
          <p class="page-subtitle">Stage-by-stage sample tracking, CBC/LFT/Thyroid/Biopsy entry, flagging &amp; printable diagnostic reports.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" id="lb-enter-btn">${ICONS.file}<span>Enter Results</span></button>
        </div>
      </div>

      <div class="role-kpi-4">
        ${kpi('Total Lab Orders', String(DATA.labOrders.length), 'Synced with catalogue')}
        ${kpi('Pending Processing', String(DATA.labOrders.filter((o) => o.status !== 'Verified').length), 'Active benches', '#b45309')}
        ${kpi('Awaiting Verify', String(DATA.labOrders.filter((o) => o.status === 'Result Entered').length), 'Ready to publish')}
        ${kpi('STAT / Urgent', String(DATA.labOrders.filter((o) => o.priority === 'STAT' || o.priority === 'Urgent').length), 'Priority queue', '#b91c1c')}
      </div>

      <div class="seg-pills" style="margin-bottom:14px;">
        ${[['overview', 'All'], ['requests', 'Requested'], ['samples', 'Samples'], ['processing', 'Processing'], ['results', 'Result Entry'], ['verify', 'Verify & Publish']].map(([k, l]) => `<button type="button" class="seg-pill ${section === k ? 'is-active' : ''}" data-nav-role="laboratory" data-nav-sec="${k}">${l}</button>`).join('')}
      </div>

      <div class="bot-card" style="padding:16px 18px;">
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Order / Barcode</th><th>Patient</th><th>Investigation</th><th>Sample / Mode</th><th>Priority</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map((o) => {
              const cat = H?.labCatalogue?.find((c) => o.test.toLowerCase().includes(c.name.split(' ')[0].toLowerCase()));
              return `
                <tr>
                  <td><span class="mono cell-primary">${escapeHtml(o.id)}</span><div style="margin-top:3px;"><span class="barcode-chip"><span class="barcode-bars"></span>${escapeHtml(o.sampleId)}</span></div></td>
                  <td><span class="cell-primary">${escapeHtml(o.patient)}</span><span class="cell-sub mono">${escapeHtml(o.uhid)}</span></td>
                  <td><span class="cell-primary">${escapeHtml(o.test)}</span><span class="cell-sub">${escapeHtml(o.category)}${cat ? ` · ${formatINR(cat.price)}` : ''}</span></td>
                  <td>${escapeHtml(o.sampleType)}<span class="cell-sub">${cat ? escapeHtml(cat.mode) : 'In-House'}</span></td>
                  <td>${pill(o.priority)}</td>
                  <td>${pill(o.status)}</td>
                  <td style="white-space:nowrap;">
                    ${o.status === 'Requested' ? `<button type="button" class="btn btn-sm btn-teal" data-lb-adv="${escapeHtml(o.id)}">Collect</button>`
                      : o.status === 'Collected' ? `<button type="button" class="btn btn-sm" data-lb-adv="${escapeHtml(o.id)}">Process</button>`
                      : o.status === 'Processing' ? `<button type="button" class="btn btn-sm btn-teal" data-lb-res="${escapeHtml(o.id)}">Enter Result</button>`
                      : o.status === 'Result Entered' ? `<button type="button" class="btn btn-sm btn-primary" data-lb-ver="${escapeHtml(o.id)}">Verify &amp; Publish</button>`
                      : `<button type="button" class="btn btn-sm" data-lb-rpt="${escapeHtml(o.id)}">${ICONS.print}<span>Report</span></button>`}
                  </td>
                </tr>`;
            }).join('') || '<tr><td colspan="7"><div class="empty-state">No orders in this stage.</div></td></tr>'}
          </tbody>
        </table></div>
      </div>
    `;
  }

  // =========================================================================
  // TREATMENT BILLING (Upgraded with live tariff builder, split pay & aging rail)
  // =========================================================================
  function renderBilling(section) {
    const q = (window.YopacHMSState?.globalQuery || '').toLowerCase();
    const list = DATA.invoices.filter((inv) => {
      if (section === 'refunds' && !['Pending', 'Partial', 'Refunded'].includes(inv.status)) return false;
      if (section === 'opd' && !inv.type.toLowerCase().includes('opd')) return false;
      if (section === 'lab' && !/lab|radiology/i.test(inv.type)) return false;
      if (section === 'procedures' && !/procedure|treatment/i.test(inv.type)) return false;
      if (q && !`${inv.id} ${inv.patient} ${inv.items}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const gross = DATA.invoices.reduce((s, i) => s + i.amount, 0);
    const collected = DATA.invoices.filter((i) => i.status !== 'Refunded').reduce((s, i) => s + i.paid, 0);
    const pendingList = DATA.invoices.filter((i) => i.status === 'Pending' || i.status === 'Partial');
    const dues = pendingList.reduce((s, i) => s + (i.amount - i.paid), 0);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Treatment &amp; Diagnostics Billing</h1>
          <p class="page-subtitle">Separate from Pharmacy — pulls live Doctor OPD &amp; Lab tariffs while locking billed invoice snapshots.</p>
        </div>
        <button type="button" class="btn btn-teal" id="bl-new-btn">${ICONS.plus}<span>Itemized Invoice (F2)</span></button>
      </div>

      <div class="role-kpi-4">
        ${kpi('Total Billed', formatINR(gross), `${DATA.invoices.length} invoices`)}
        ${kpi('Collected', formatINR(collected), 'Cash / UPI / Card')}
        ${kpi('Outstanding Dues', formatINR(dues), `${pendingList.length} pending`, '#b45309')}
        ${kpi('Refunded', formatINR(DATA.invoices.filter((i) => i.status === 'Refunded').reduce((s, i) => s + i.amount, 0)), 'Credit notes', '#b91c1c')}
      </div>

      <div class="role-main-rail">
        <div class="bot-card" style="padding:16px 18px;">
          <div class="bot-card-head"><h2 class="bot-card-title">Treatment Invoices Ledger</h2><span class="badge teal no-dot">${list.length} records</span></div>
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Invoice</th><th>Patient</th><th>Items / Tariff</th><th>Amount</th><th>Paid / Mode</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${list.map((inv) => `
              <tr>
                <td><span class="mono cell-primary">${escapeHtml(inv.id)}</span><span class="cell-sub">${escapeHtml(inv.date)}</span></td>
                <td><span class="cell-primary">${escapeHtml(inv.patient)}</span><span class="cell-sub mono">${escapeHtml(inv.uhid)}</span></td>
                <td><span class="cell-primary">${escapeHtml(inv.type)}</span><span class="cell-sub">${escapeHtml(inv.items)}</span></td>
                <td class="mono cell-primary">${formatINR(inv.amount)}</td>
                <td class="mono">${formatINR(inv.paid)}<span class="cell-sub">${escapeHtml(inv.mode)}</span></td>
                <td>${pill(inv.status)}</td>
                <td style="white-space:nowrap;">
                  ${inv.status === 'Pending' || inv.status === 'Partial' ? `<button type="button" class="btn btn-sm btn-teal" data-bl-pay="${escapeHtml(inv.id)}">Collect</button>` : inv.status === 'Paid' ? `<button type="button" class="btn btn-sm btn-danger" data-bl-refund="${escapeHtml(inv.id)}">Refund</button>` : ''}
                  <button type="button" class="btn btn-sm" data-bl-print="${escapeHtml(inv.id)}">${ICONS.print}<span>Receipt</span></button>
                </td>
              </tr>`).join('')}</tbody>
          </table></div>
        </div>

        <div class="bot-card">
          <div class="bot-card-head"><h2 class="bot-card-title">Outstanding Aging</h2><span style="font-size:0.75rem;color:#b45309;font-weight:700;">${formatINR(dues)}</span></div>
          ${pendingList.map((inv) => `
            <div class="due-item">
              <div class="due-top"><strong style="font-size:0.81rem;color:#143622;">${escapeHtml(inv.patient)}</strong>${pill(inv.status)}</div>
              <div class="due-meta"><div>Invoice<strong>${escapeHtml(inv.id)}</strong></div><div>Date<strong>${escapeHtml(inv.date)}</strong></div><div class="due-amt" style="text-align:right;">Due<strong style="color:#b91c1c;">${formatINR(inv.amount - inv.paid)}</strong></div></div>
              <div class="due-actions"><button type="button" class="due-link remind" data-bl-pay="${escapeHtml(inv.id)}">collect now &gt;</button></div>
            </div>`).join('') || '<div class="cell-sub">No outstanding treatment dues.</div>'}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // PHARMACY DASHBOARD (POS Single/Strip/Box + Rx Queue + Orderbook Sync)
  // =========================================================================
  function renderPharmacy(section) {
    const meds = H?.medicines || [];
    const lowStock = DATA.inventory.filter((m) => m.stock <= m.min);
    const expiring = DATA.inventory.filter((m) => m.expiry <= '2027-02');
    const cart = getPosCart();
    const cartTotal = cart.reduce((s, c) => s + c.price * c.qty, 0);

    if (section === 'dispensing') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">Pharmacy POS Dispensing</h1><p class="page-subtitle">Sell by Single Tablet, Strip, or Box — auto-priced live from Hospital Admin Medicine Master.</p></div>
        </div>
        <div class="pos-layout">
          <div class="bot-card" style="padding:16px 18px;">
            <h2 class="bot-card-title" style="margin-bottom:10px;">Medicine Catalogue (Live Pack Pricing)</h2>
            <div class="table-wrap"><table class="table">
              <thead><tr><th>Medicine</th><th>Unit Price</th><th>Strip Price</th><th>Box Price</th><th>Add to Cart</th></tr></thead>
              <tbody>
                ${meds.map((m) => {
                  const unit = m.manualOverride && m.manualUnitPrice ? Number(m.manualUnitPrice) : m.sellingPrice / m.tabsPerStrip;
                  const box = m.sellingPrice * m.stripsPerBox;
                  return `
                    <tr>
                      <td><span class="cell-primary">${escapeHtml(m.brand)}</span><span class="cell-sub">${escapeHtml(m.generic)} · ${m.tabsPerStrip}/strip</span></td>
                      <td class="mono">₹${unit.toFixed(2)}</td>
                      <td class="mono cell-primary">₹${m.sellingPrice.toFixed(2)}</td>
                      <td class="mono">₹${box.toFixed(2)}</td>
                      <td style="white-space:nowrap;">
                        <button type="button" class="btn btn-sm" data-pos-add="${m.id}:unit">+ Tab</button>
                        <button type="button" class="btn btn-sm btn-teal" data-pos-add="${m.id}:strip">+ Strip</button>
                        <button type="button" class="btn btn-sm" data-pos-add="${m.id}:box">+ Box</button>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table></div>
          </div>

          <div class="bot-card">
            <div class="bot-card-head"><h2 class="bot-card-title">Dispensing Bill Cart</h2><span class="badge teal no-dot">${cart.length} items</span></div>
            ${cart.length ? cart.map((c, idx) => `<div class="pos-line"><div><strong style="color:#143622;">${escapeHtml(c.name)}</strong><div class="cell-sub">${escapeHtml(c.unitLabel)} × ${c.qty} @ ₹${c.price.toFixed(2)}</div></div><div style="display:flex;align-items:center;gap:8px;"><strong class="mono">₹${(c.price * c.qty).toFixed(2)}</strong><button type="button" class="text-btn" style="color:#b91c1c;" data-pos-rem="${idx}">✕</button></div></div>`).join('') : '<div class="empty-state" style="padding:26px 12px;">Click + Tab, + Strip, or + Box to add medicines.</div>'}
            <div class="pos-total-row"><span>Subtotal</span><span class="mono">₹${cartTotal.toFixed(2)}</span></div>
            <div class="pos-total-row"><span>GST (Included)</span><span class="mono">12%</span></div>
            <div class="pos-total-row grand"><span>Net Payable</span><span class="mono">₹${cartTotal.toFixed(2)}</span></div>
            <button type="button" class="btn btn-primary" id="pos-checkout-btn" style="width:100%;justify-content:center;margin-top:12px;" ${cart.length ? '' : 'disabled'}>Complete Separate Pharmacy Bill</button>
          </div>
        </div>
      `;
    }

    if (section === 'billing') {
      return `
        <div class="page-header"><div><h1 class="page-title">Pharmacy Billing (Separate Ledger)</h1><p class="page-subtitle">Kept completely independent from hospital treatment billing.</p></div></div>
        <div class="bot-card" style="padding:16px 18px;"><div class="table-wrap"><table class="table">
          <thead><tr><th>Bill ID</th><th>Rx ID</th><th>Patient</th><th>Items</th><th>Amount</th><th>Mode</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>${DATA.pharmacyBills.map((b) => `<tr><td class="mono cell-primary">${escapeHtml(b.id)}</td><td class="mono">${escapeHtml(b.rxId)}</td><td class="cell-primary">${escapeHtml(b.patient)}</td><td>${b.items}</td><td class="mono cell-primary">${formatINR(b.amount)}</td><td>${escapeHtml(b.mode)}</td><td>${escapeHtml(b.date)}</td><td>${pill(b.status)}</td></tr>`).join('')}</tbody>
        </table></div></div>
      `;
    }

    if (section === 'alerts' || section === 'batches' || section === 'inventory') {
      const items = section === 'alerts' ? lowStock : section === 'batches' ? expiring : DATA.inventory;
      return `
        <div class="page-header">
          <div><h1 class="page-title">${section === 'alerts' ? 'Low-Stock Alerts' : section === 'batches' ? 'Batch &amp; Expiry Tracker' : 'Medicine Inventory'}</h1><p class="page-subtitle">Push shortages straight into the Admin Orderbook in one click.</p></div>
          ${section === 'alerts' ? '<button type="button" class="btn btn-teal" id="ph-send-orderbook">Send Low-Stock to Orderbook</button>' : ''}
        </div>
        <div class="bot-card" style="padding:16px 18px;"><div class="table-wrap"><table class="table">
          <thead><tr><th>Code</th><th>Medicine</th><th>Batch</th><th>Expiry</th><th>Stock / Min</th><th>MRP</th><th>Supplier</th><th>Status</th></tr></thead>
          <tbody>${items.map((m) => `<tr><td class="mono">${escapeHtml(m.code)}</td><td class="cell-primary">${escapeHtml(m.name)}</td><td class="mono">${escapeHtml(m.batch)}</td><td class="mono">${escapeHtml(m.expiry)}</td><td class="mono"><strong>${m.stock}</strong> / ${m.min}</td><td class="mono">${formatINR(m.mrp)}</td><td>${escapeHtml(m.supplier)}</td><td>${m.stock <= m.min ? pill('Low') : pill('Urgent')}</td></tr>`).join('')}</tbody>
        </table></div></div>
      `;
    }

    if (section === 'suppliers') {
      return `
        <div class="page-header"><div><h1 class="page-title">Purchases &amp; Suppliers</h1><p class="page-subtitle">Active distributors and pending purchase orders.</p></div></div>
        <div class="bot-card" style="padding:16px 18px;"><div class="table-wrap"><table class="table">
          <thead><tr><th>Supplier</th><th>Category</th><th>Latest PO</th><th>Value</th><th>Status</th></tr></thead>
          <tbody>${DATA.suppliers.map((s) => `<tr><td class="cell-primary">${escapeHtml(s.name)}</td><td>${escapeHtml(s.category)}</td><td class="mono">${escapeHtml(s.pendingPO)}</td><td class="mono cell-primary">${escapeHtml(s.value)}</td><td>${pill(s.status)}</td></tr>`).join('')}</tbody>
        </table></div></div>
      `;
    }

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Pharmacy Dashboard</h1>
          <p class="page-subtitle">POS dispensing (Single / Strip / Box), Rx queue, separate pharmacy billing &amp; low-stock alerts.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn" id="ph-send-orderbook">Push Low-Stock → Orderbook</button>
          <button type="button" class="btn btn-teal" data-nav-role="pharmacy" data-nav-sec="dispensing">${ICONS.pill}<span>Open POS Counter</span></button>
        </div>
      </div>

      <div class="role-kpi-4">
        ${kpi('Pending Rx', String(DATA.pharmacyRx.filter((r) => r.status === 'Pending').length), 'Ready to dispense', '#b45309')}
        ${kpi('Pharmacy Billing', formatINR(DATA.pharmacyBills.reduce((s, b) => s + b.amount, 0)), 'Separate ledger')}
        ${kpi('Expiring Soon', String(expiring.length), 'Within 90 days', '#b91c1c')}
        ${kpi('Low-Stock Items', String(lowStock.length), 'Reorder recommended', '#b45309')}
      </div>

      <div class="role-main-rail">
        <div class="bot-card" style="padding:16px 18px;">
          <div class="bot-card-head"><h2 class="bot-card-title">Doctor Prescriptions Queue</h2><button type="button" class="text-btn" data-nav-role="pharmacy" data-nav-sec="dispensing">POS Counter →</button></div>
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Rx ID</th><th>Patient</th><th>Medications</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${DATA.pharmacyRx.map((r) => `<tr><td class="mono cell-primary" style="white-space:nowrap;">${escapeHtml(r.id)}</td><td style="white-space:nowrap;"><span class="cell-primary">${escapeHtml(r.patient)}</span><span class="cell-sub">${escapeHtml(r.doctor)}</span></td><td>${escapeHtml(r.meds)}</td><td class="mono cell-primary">${formatINR(r.total)}</td><td>${pill(r.status)}</td><td style="white-space:nowrap;">${r.status === 'Dispensed' ? '—' : `<button type="button" class="btn btn-sm btn-teal" data-ph-disp="${escapeHtml(r.id)}">Dispense &amp; Bill</button>`}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>

        <div class="bot-card">
          <div class="bot-card-head"><h2 class="bot-card-title">Low-Stock Alerts</h2><span class="overdue-pill">${lowStock.length} items</span></div>
          ${lowStock.map((m) => `<div class="due-item"><div class="due-top"><strong style="font-size:0.8rem;color:#143622;">${escapeHtml(m.name)}</strong>${pill('Low')}</div><div class="cell-sub">Batch ${escapeHtml(m.batch)} · Exp ${escapeHtml(m.expiry)} · ${m.stock}/${m.min}</div></div>`).join('')}
        </div>
      </div>
    `;
  }

  function bindEvents(role, root, rerender, openModal, closeModal, toast) {
    // Lab events
    if (role === 'laboratory') {
      root.querySelectorAll('[data-lb-adv]').forEach((b) => b.addEventListener('click', () => {
        const o = DATA.labOrders.find((x) => x.id === b.getAttribute('data-lb-adv'));
        if (o) { o.status = o.status === 'Requested' ? 'Collected' : 'Processing'; toast(`${o.id} → ${o.status}`); rerender(); }
      }));
      const openEntry = (id) => {
        const o = DATA.labOrders.find((x) => x.id === id) || DATA.labOrders[1];
        openModal(`Result Entry — ${o.test}`, `<p style="margin:0 0 10px;font-size:0.8rem;color:#556b5b;">Patient: <strong>${escapeHtml(o.patient)}</strong> · Sample <span class="mono">${escapeHtml(o.sampleId)}</span></p><form id="lb-res-form" style="display:flex;flex-direction:column;gap:10px;">${o.params.map((p, idx) => `<div class="form-grid" style="grid-template-columns:1.2fr 1fr 0.9fr;align-items:center;"><div><strong style="font-size:0.8rem;">${escapeHtml(p.name)}</strong><span class="cell-sub">Ref: ${escapeHtml(p.range)} ${escapeHtml(p.unit)}</span></div><input class="input mono" name="v_${idx}" value="${escapeHtml(p.value)}" placeholder="Value"/><select class="select" name="f_${idx}"><option ${p.flag === 'Normal' ? 'selected' : ''}>Normal</option><option ${p.flag === 'High' ? 'selected' : ''}>High</option><option ${p.flag === 'Low' ? 'selected' : ''}>Low</option><option ${p.flag === 'Critical' ? 'selected' : ''}>Critical</option></select></div>`).join('')}</form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="lb-res-form" class="btn btn-teal">Save Results</button>`);
        document.getElementById('lb-res-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          o.params.forEach((p, idx) => { p.value = fd.get(`v_${idx}`) || 'Recorded'; p.flag = fd.get(`f_${idx}`); });
          o.status = 'Result Entered'; closeModal(); toast(`Results saved for ${o.id}.`); rerender();
        });
      };
      const eb = document.getElementById('lb-enter-btn');
      if (eb) eb.addEventListener('click', () => openEntry(DATA.labOrders[1].id));
      root.querySelectorAll('[data-lb-res]').forEach((b) => b.addEventListener('click', () => openEntry(b.getAttribute('data-lb-res'))));
      root.querySelectorAll('[data-lb-ver]').forEach((b) => b.addEventListener('click', () => {
        const o = DATA.labOrders.find((x) => x.id === b.getAttribute('data-lb-ver'));
        if (o) { o.status = 'Verified'; toast(`Report ${o.id} verified & published.`); rerender(); }
      }));
      root.querySelectorAll('[data-lb-rpt]').forEach((b) => b.addEventListener('click', () => {
        const o = DATA.labOrders.find((x) => x.id === b.getAttribute('data-lb-rpt'));
        if (!o) return;
        openModal('Diagnostic Report Preview', `<div class="print-doc">${printHeader ? printHeader('DIAGNOSTIC REPORT', o.id) : ''}<strong>${escapeHtml(o.test)}</strong><div class="cell-sub" style="margin-bottom:10px;">${escapeHtml(o.patient)} · ${escapeHtml(o.uhid)} · Sample ${escapeHtml(o.sampleId)}</div><table class="table"><thead><tr><th>Parameter</th><th>Result</th><th>Reference</th><th>Flag</th></tr></thead><tbody>${o.params.map((p) => `<tr><td>${escapeHtml(p.name)}</td><td class="mono cell-primary">${escapeHtml(p.value || '—')} ${escapeHtml(p.unit)}</td><td class="mono">${escapeHtml(p.range)}</td><td>${pill(p.flag)}</td></tr>`).join('')}</tbody></table></div>`, `<button type="button" class="btn" data-close-modal>Close</button><button type="button" class="btn btn-primary" onclick="window.print()">${ICONS.print}<span>Print Report</span></button>`);
      }));
    }

    // Billing events
    if (role === 'billing') {
      const nb = document.getElementById('bl-new-btn');
      if (nb) nb.addEventListener('click', () => {
        const tests = H?.labCatalogue || [];
        openModal('Itemized Treatment Invoice', `<form id="bl-inv-form" class="form-grid">
          <div class="form-field"><label>Patient</label><select class="select" name="patient">${DATA.patients.map((p) => `<option value="${escapeHtml(p.uhid)}">${escapeHtml(p.name)}</option>`).join('')}</select></div>
          <div class="form-field"><label>Master Service / Test</label><select class="select" id="bl-svc" name="svc">${tests.map((t) => `<option value="${t.price}" data-name="${escapeHtml(t.name)}">${escapeHtml(t.name)} (${formatINR(t.price)})</option>`).join('')}</select></div>
          <div class="form-field"><label>Discount (%)</label><input class="input mono" id="bl-disc" name="disc" type="number" value="0" min="0" max="50"/></div>
          <div class="form-field"><label>Payment Mode</label><select class="select" name="mode"><option>UPI</option><option>Cash</option><option>Card</option><option>Split (Cash+UPI)</option></select></div>
          <div class="form-field span-2"><div class="ha-preview-box" id="bl-prev">Net Total: <strong>₹450</strong> (snapshot locked at billing time)</div></div>
        </form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="bl-inv-form" class="btn btn-teal">Generate Invoice</button>`);
        const f = document.getElementById('bl-inv-form');
        const upd = () => {
          const base = Number(f.svc.value) || 0;
          const disc = Number(f.disc.value) || 0;
          document.getElementById('bl-prev').innerHTML = `Net Total: <strong>${formatINR(Math.round(base * (1 - disc / 100)))}</strong> (snapshot locked at billing time)`;
        };
        f.addEventListener('input', upd);
        f.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(f);
          const pt = DATA.patients.find((p) => p.uhid === fd.get('patient')) || DATA.patients[0];
          const opt = f.svc.options[f.svc.selectedIndex];
          const amt = Math.round((Number(fd.get('svc')) || 0) * (1 - (Number(fd.get('disc')) || 0) / 100));
          DATA.invoices.unshift({ id: `INV-2026-${4106 + DATA.invoices.length}`, patient: pt.name, uhid: pt.uhid, type: 'Lab & Diagnostics', items: opt.getAttribute('data-name'), amount: amt, paid: amt, mode: fd.get('mode'), date: '25 Dec 2026', status: 'Paid' });
          closeModal(); toast('Invoice generated with immutable price snapshot.'); rerender();
        });
      });

      root.querySelectorAll('[data-bl-pay]').forEach((b) => b.addEventListener('click', () => {
        const inv = DATA.invoices.find((i) => i.id === b.getAttribute('data-bl-pay'));
        if (inv) { inv.paid = inv.amount; inv.mode = 'UPI'; inv.status = 'Paid'; toast(`Collected ${formatINR(inv.amount)} for ${inv.id}.`); rerender(); }
      }));
      root.querySelectorAll('[data-bl-refund]').forEach((b) => b.addEventListener('click', () => {
        const inv = DATA.invoices.find((i) => i.id === b.getAttribute('data-bl-refund'));
        if (inv) { inv.status = 'Refunded'; toast(`Refund issued for ${inv.id} (mock credit note).`); rerender(); }
      }));
      root.querySelectorAll('[data-bl-print]').forEach((b) => b.addEventListener('click', () => {
        const inv = DATA.invoices.find((i) => i.id === b.getAttribute('data-bl-print'));
        if (!inv) return;
        openModal('Treatment Receipt Preview', `<div class="print-doc">${printHeader ? printHeader('TREATMENT INVOICE', inv.id) : ''}<div style="margin-bottom:8px;font-size:0.84rem;"><strong>Patient:</strong> ${escapeHtml(inv.patient)} (<span class="mono">${escapeHtml(inv.uhid)}</span>)</div><div style="padding:10px 12px;border-radius:8px;background:#f4f8f1;font-size:0.82rem;"><strong>${escapeHtml(inv.type)}:</strong> ${escapeHtml(inv.items)}</div><div class="invoice-total">Total: ${formatINR(inv.amount)} &nbsp;·&nbsp; Paid: ${formatINR(inv.paid)} (${escapeHtml(inv.status)})</div></div>`, `<button type="button" class="btn" data-close-modal>Close</button><button type="button" class="btn btn-primary" onclick="window.print()">${ICONS.print}<span>Print Receipt</span></button>`);
      }));
    }

    // Pharmacy POS & Orderbook sync events
    if (role === 'pharmacy') {
      const cart = getPosCart();
      root.querySelectorAll('[data-pos-add]').forEach((b) => b.addEventListener('click', () => {
        const [id, unit] = b.getAttribute('data-pos-add').split(':');
        const m = H?.medicines?.find((x) => x.id === id);
        if (!m) return;
        const price = unit === 'unit' ? (m.manualOverride && m.manualUnitPrice ? Number(m.manualUnitPrice) : m.sellingPrice / m.tabsPerStrip) : unit === 'box' ? m.sellingPrice * m.stripsPerBox : m.sellingPrice;
        const lbl = unit === 'unit' ? 'Tablet' : unit === 'box' ? 'Box' : 'Strip';
        const ex = cart.find((c) => c.id === id && c.unit === unit);
        if (ex) ex.qty++;
        else cart.push({ id, unit, name: m.brand, unitLabel: lbl, price, qty: 1 });
        toast(`Added ${m.brand} (${lbl}) to bill.`);
        rerender();
      }));
      root.querySelectorAll('[data-pos-rem]').forEach((b) => b.addEventListener('click', () => {
        cart.splice(Number(b.getAttribute('data-pos-rem')), 1);
        rerender();
      }));
      const co = document.getElementById('pos-checkout-btn');
      if (co) co.addEventListener('click', () => {
        const total = Math.round(cart.reduce((s, c) => s + c.price * c.qty, 0));
        DATA.pharmacyBills.unshift({ id: `PHB-${3092 + DATA.pharmacyBills.length}`, rxId: 'POS-WALKIN', patient: 'Walk-in Patient', items: cart.length, amount: total, mode: 'UPI', date: '25 Dec 2026', status: 'Paid' });
        cart.length = 0;
        toast(`Separate Pharmacy Bill created (${formatINR(total)}).`);
        rerender();
      });
      root.querySelectorAll('[data-ph-disp]').forEach((b) => b.addEventListener('click', () => {
        const rx = DATA.pharmacyRx.find((r) => r.id === b.getAttribute('data-ph-disp'));
        if (rx) {
          rx.status = 'Dispensed';
          DATA.pharmacyBills.unshift({ id: `PHB-${3092 + DATA.pharmacyBills.length}`, rxId: rx.id, patient: rx.patient, items: rx.meds.split(',').length, amount: rx.total, mode: 'UPI', date: '25 Dec 2026', status: 'Paid' });
          toast(`Dispensed ${rx.id} & added to separate Pharmacy ledger.`);
          rerender();
        }
      }));
      const ob = document.getElementById('ph-send-orderbook');
      if (ob) ob.addEventListener('click', () => {
        const low = DATA.inventory.filter((m) => m.stock <= m.min);
        low.forEach((m) => {
          if (!DATA.orderbookItems.some((x) => x.medicine === m.name)) {
            DATA.orderbookItems.unshift({ medicine: m.name, supplier: m.supplier, qty: m.min * 2, priority: 'Urgent', status: 'Draft' });
          }
        });
        toast(`${low.length} low-stock items synced to Admin Orderbook.`);
      });
    }
  }

  window.YopacRoleOps = { renderLaboratory, renderBilling, renderPharmacy, bindEvents };
})();
