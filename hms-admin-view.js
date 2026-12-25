/**
 * YOPAC Admin Dashboard — Image 1 Botanical Glass UI + Image 2 Feature Set
 * Renders Admin Overview and every YOPAC Hospital Admin module using pure
 * frontend mock data & interactive switches (including optional Nursing toggle).
 */
(function () {
  'use strict';

  const { ICONS, DASHBOARDS, DATA, escapeHtml, formatINR } = window.YopacHMSData;
  const { statusBadge } = window.YopacViewsCore;

  // Sparkline SVG helper (soft botanical green area curve like Image 1)
  function sparkSvg(points, id, stroke = '#1f6f3f', dashedBaseline = false) {
    const w = 220;
    const h = 68;
    const coords = points.map((p, i) => [
      (i / (points.length - 1)) * (w - 8) + 4,
      h - 8 - (p / 100) * (h - 18),
    ]);
    const line = coords
      .map((c, i) => {
        if (i === 0) return `M${c[0]},${c[1]}`;
        const prev = coords[i - 1];
        const mx = (prev[0] + c[0]) / 2;
        return `C${mx},${prev[1]} ${mx},${c[1]} ${c[0]},${c[1]}`;
      })
      .join(' ');
    const area = `${line} L${coords[coords.length - 1][0]},${h} L${coords[0][0]},${h} Z`;
    return `
      <svg class="spark-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${stroke}" stop-opacity="0.24"/>
            <stop offset="100%" stop-color="${stroke}" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${dashedBaseline ? `<line x1="0" y1="${h * 0.56}" x2="${w}" y2="${h * 0.56}" stroke="#d97706" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/>` : ''}
        <path d="${area}" fill="url(#${id})"/>
        <path d="${line}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  }

  function renderOverview() {
    const dueTab = window.YopacHMSState?.adminDueTab || 'customer';
    const moveTab = window.YopacHMSState?.adminMoveTab || 'slow';
    const dueList = dueTab === 'customer' ? DATA.duePaymentsCustomer : DATA.duePaymentsDistributor;
    const totalDue = dueList.reduce((s, d) => s + d.amount, 0);
    const moveList = moveTab === 'slow' ? DATA.slowMoving : DATA.fastMoving;
    const nursingOn = Boolean(DATA.moduleFlags.nursing);

    return `
      <div class="page-header" style="margin-bottom:14px;">
        <div>
          <h1 class="page-title">Admin Overview</h1>
          <p class="page-subtitle">Welcome back, Admin! Live business, billing, stock &amp; hospital operations summary.</p>
        </div>
        <div class="page-actions">
          <div class="date-pill">${ICONS.calendar}<span>17 Dec 2026 – 24 Dec 2026</span></div>
        </div>
      </div>

      <div class="admin-grid-layout">
        <!-- Left Main Columns -->
        <div class="admin-left-stack">
          <!-- Row 1: Net Sales | Stock Value | Customers -->
          <div class="admin-kpi-row">
            <div class="bot-card">
              <div class="bot-card-head">
                <h2 class="bot-card-title">Net Sales</h2>
                <span class="trend-pill">↑ 15.1%</span>
              </div>
              <div class="bot-metric">₹1,16,410.00</div>
              <div class="bot-metric-sub">from ₹1,01,110.00</div>
              ${sparkSvg([74, 68, 52, 62, 60, 44, 58], 'sp-sales', '#1b5e36')}
            </div>

            <div class="bot-card">
              <div class="bot-card-head">
                <h2 class="bot-card-title">Stock Value</h2>
                <span class="trend-pill neutral">MRP · GST</span>
              </div>
              <div class="stock-lines">
                <div class="stock-line">
                  <span class="stock-line-label">MRP (incl GST)</span>
                  <span class="stock-line-val">₹13,72,483.77</span>
                </div>
                <div class="stock-line">
                  <span class="stock-line-label">Sale Rate (incl GST)</span>
                  <span class="stock-line-val">₹13,72,310.76</span>
                </div>
                <div class="stock-line">
                  <span class="stock-line-label">Purchase Rate (incl GST)</span>
                  <span class="stock-line-val">₹7,13,633.61</span>
                </div>
              </div>
            </div>

            <div class="bot-card">
              <div class="bot-card-head">
                <h2 class="bot-card-title">Customers</h2>
                <button type="button" class="text-btn" data-nav-role="admin" data-nav-sec="followups">View entire list →</button>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:6px;">
                <div>
                  <span class="stock-line-label">Total Customers</span>
                  <div class="bot-metric" style="font-size:1.38rem;">168</div>
                </div>
                <div style="text-align:right;">
                  <span class="stock-line-label">Avg Order Value</span>
                  <div style="font-size:1.05rem;font-weight:700;color:#153a24;">₹692</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:14px;margin-top:8px;">
                <svg width="64" height="64" viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#dbe9d6" stroke-width="6"/>
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#1b5e36" stroke-width="6" stroke-dasharray="60 88" transform="rotate(-90 18 18)"/>
                </svg>
                <div style="display:flex;flex-direction:column;gap:5px;font-size:0.74rem;color:#415c49;">
                  <div><strong style="color:#1b5e36;">●</strong> New Customers: <strong>114</strong></div>
                  <div><strong style="color:#89a88d;">●</strong> Repeat Customers: <strong>54</strong></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Row 2: Net Purchase | Net Payment Collection -->
          <div class="admin-mid-row">
            <div class="bot-card">
              <div class="bot-card-head">
                <h2 class="bot-card-title">Net Purchase</h2>
                <span class="trend-pill neutral">7 days</span>
              </div>
              <div class="bot-metric">₹24,800.00</div>
              <div class="bot-metric-sub">from ₹18,200.00</div>
              ${sparkSvg([18, 30, 26, 48, 42, 66, 54], 'sp-purch', '#3d854b')}
            </div>

            <div class="bot-card">
              <div class="bot-card-head">
                <h2 class="bot-card-title">Net Payment Collection</h2>
                <span class="trend-pill">↑ 31.2%</span>
              </div>
              <div style="display:grid;grid-template-columns:160px 1fr;gap:14px;align-items:end;">
                <div>
                  <div class="bot-metric">₹1,09,240</div>
                  <div class="bot-metric-sub" style="margin-top:8px;">Payment In: <strong style="color:#15803d;">₹1,09,240</strong></div>
                  <div class="bot-metric-sub">Payment Out: <strong>₹0.00</strong></div>
                </div>
                <div class="pay-bars">
                  ${DATA.paymentModes
                    .map(
                      (m) => `
                      <div class="pay-bar-col">
                        <div class="pay-bar-track"><div class="pay-bar-fill" style="height:${m.pct}%"></div></div>
                        <span class="pay-bar-lbl">${escapeHtml(m.label)}</span>
                      </div>`
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- Row 3: Profit | Slow Moving / Fast Moving -->
          <div class="admin-low-row">
            <div class="bot-card">
              <div class="bot-card-head">
                <h2 class="bot-card-title">Profit</h2>
                <span class="trend-pill">↑ 12.1%</span>
              </div>
              <div class="bot-metric">₹54,999.30</div>
              <div class="bot-metric-sub">from ₹49,068.40</div>
              ${sparkSvg([78, 56, 38, 66, 68, 46, 32], 'sp-profit', '#2e7d47', true)}
            </div>

            <div class="bot-card" style="padding-bottom:8px;">
              <div class="bot-card-head" style="margin-bottom:4px;">
                <div class="tab-underline-bar" style="margin:0;border:0;">
                  <button type="button" class="tab-underline ${moveTab === 'slow' ? 'is-active' : ''}" data-admin-move="slow">Slow Moving</button>
                  <button type="button" class="tab-underline ${moveTab === 'fast' ? 'is-active' : ''}" data-admin-move="fast">Fast Moving</button>
                </div>
                <button type="button" class="text-btn" data-nav-role="admin" data-nav-sec="audit">View entire list →</button>
              </div>
              <div class="table-wrap">
                <table class="table">
                  <thead><tr><th>Product Name</th><th>Company</th><th>Qty Sold</th><th>Stock</th><th>Last Sold</th></tr></thead>
                  <tbody>
                    ${moveList
                      .map(
                        (item) => `
                        <tr>
                          <td class="cell-primary">${escapeHtml(item.name)}</td>
                          <td>${escapeHtml(item.company)}</td>
                          <td class="mono">${item.qty}</td>
                          <td class="mono">${item.stock}</td>
                          <td style="white-space:nowrap;">${escapeHtml(item.lastSold)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Operational Rail (Due Payments & Refill Reminders from Image 2) -->
        <div class="admin-right-stack">
          <div class="bot-card">
            <div class="bot-card-head">
              <h2 class="bot-card-title">Due Payments</h2>
              <span style="font-size:0.74rem;color:#15803d;font-weight:700;">Total ${formatINR(totalDue)}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
              <div class="seg-pills">
                <button type="button" class="seg-pill ${dueTab === 'customer' ? 'is-active' : ''}" data-admin-due="customer">Customer</button>
                <button type="button" class="seg-pill ${dueTab === 'distributor' ? 'is-active' : ''}" data-admin-due="distributor">Distributor</button>
              </div>
            </div>
            ${dueList
              .map(
                (d) => `
                <div class="due-item">
                  <div class="due-top">
                    <div class="due-user">
                      <span class="due-avatar">${escapeHtml(d.initials)}</span>
                      <span class="due-name">${escapeHtml(d.name)}</span>
                    </div>
                    <span class="overdue-pill">${escapeHtml(d.status)}</span>
                  </div>
                  <div class="due-meta">
                    <div>Sale<strong>${escapeHtml(d.ref)}</strong></div>
                    <div>Due Date<strong>${escapeHtml(d.dueDate)}</strong></div>
                    <div class="due-amt" style="text-align:right;">You'll Receive<strong>${formatINR(d.amount)}</strong></div>
                  </div>
                  <div class="due-actions">
                    <button type="button" class="due-link" data-admin-add-pay="${escapeHtml(d.name)}">add payment &gt;</button>
                    <button type="button" class="due-link remind" data-admin-remind="${escapeHtml(d.name)}">remind now &gt;</button>
                  </div>
                </div>`
              )
              .join('')}
          </div>

          <div class="bot-card">
            <div class="bot-card-head">
              <h2 class="bot-card-title">Refill Reminders</h2>
              <button type="button" class="text-btn" data-nav-role="admin" data-nav-sec="followups">View all →</button>
            </div>
            ${DATA.refillReminders
              .map(
                (r) => `
                <div class="due-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                  <div class="due-user">
                    <span class="due-avatar">${escapeHtml(r.initials)}</span>
                    <div>
                      <div class="due-name">${escapeHtml(r.name)}</div>
                      <div style="font-size:0.71rem;color:#5c7262;">${escapeHtml(r.phone)} · ${escapeHtml(r.item)}</div>
                      <div style="font-size:0.68rem;color:#718577;">Last Sale: ${escapeHtml(r.lastSale)}</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-sm btn-primary" data-admin-followup="${escapeHtml(r.name)}">Follow Up &gt;</button>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Signature Image 1 Bottom Full-Width Dashboard & Module Management Bar -->
      <div class="bottom-module-bar">
        <div class="bmb-left">
          <span class="bmb-shield">${ICONS.shield}</span>
          <div>
            <strong style="font-size:0.9rem;color:#143622;display:block;">Dashboard &amp; Module Management</strong>
            <span style="font-size:0.75rem;color:#516b58;">Enable or disable optional dashboards and modules as per your hospital's needs.</span>
          </div>
        </div>
        <div class="bmb-divider"></div>
        <div class="bmb-right">
          <div>
            <strong style="font-size:0.84rem;color:#143622;">Nursing Dashboard</strong>
            <span style="font-size:0.68rem;color:#627868;margin-left:5px;">(OPTIONAL)</span>
            <div style="font-size:0.72rem;color:#5b7261;">Turning off hides its navigation &amp; access without deleting any records.</div>
          </div>
          <label class="toggle">
            <input type="checkbox" class="module-toggle-input" data-module-key="nursing" ${nursingOn ? 'checked' : ''} />
            <span class="toggle-track"></span>
            <strong style="font-size:0.8rem;color:#143622;min-width:26px;">${nursingOn ? 'On' : 'Off'}</strong>
          </label>
        </div>
      </div>
    `;
  }

  function renderAdminPage(section) {
    if (section === 'hospital-admin') {
      if (window.YopacHospitalAdmin) return window.YopacHospitalAdmin.render();
    }
    if (section === 'overview' || section === 'dashboard') return renderOverview();

    if (
      section === 'control' ||
      section === 'modules' ||
      section === 'employees' ||
      section === 'settings' ||
      section === 'logs'
    ) {
      if (window.YopacAdminControl) {
        const subMap = { modules: 'modules', employees: 'users', settings: 'profile', logs: 'logs' };
        return window.YopacAdminControl.render(subMap[section] || null);
      }
      return window.YopacViewsCore.renderAdmin(section === 'control' ? 'modules' : section);
    }
    if (section === 'reports') return window.YopacAdminOps ? window.YopacAdminOps.render('reports') : window.YopacViewsCore.renderAdmin('reports');

    if (
      section === 'invoices' ||
      section === 'invoices-sales' ||
      section === 'invoices-purchases' ||
      section === 'invoices-sale-returns' ||
      section === 'invoices-purchase-returns' ||
      section === 'sales' ||
      section === 'purchases'
    ) {
      if (window.YopacAdminInvoices) return window.YopacAdminInvoices.render(section);
    }

    if (window.YopacAdminOps) {
      const opsHtml = window.YopacAdminOps.render(section);
      if (opsHtml !== null) return opsHtml;
    }

    if (section === 'support') {
      return `
        <div class="page-header"><div><h1 class="page-title">Support</h1><p class="page-subtitle">Yochap Tech Solutions Pvt. Ltd. — enterprise onboarding &amp; helpdesk preview.</p></div></div>
        <div class="bot-card"><strong style="color:#143622;">Need help with YOPAC HMS?</strong><p style="font-size:0.82rem;color:#556b5b;">Contact your account coordinator or raise a ticket once backend support integration is enabled.</p></div>
      `;
    }

    if (section === 'install') {
      return `
        <div class="page-header"><div><h1 class="page-title">Install on Desktop</h1><p class="page-subtitle">Run YOPAC as a standalone desktop app window (PWA preview).</p></div></div>
        <div class="bot-card"><strong style="color:#143622;">Desktop App Ready (UI Preview)</strong><p style="font-size:0.82rem;color:#556b5b;margin:8px 0 12px;">Use your browser's "Install app" / "Create shortcut" option to pin YOPAC HMS to your desktop taskbar.</p></div>
      `;
    }

    return renderOverview();
  }

  window.YopacAdminView = { renderAdminPage };
})();
