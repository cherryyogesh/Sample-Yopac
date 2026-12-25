/**
 * YOPAC Assistant — Context-Aware Chatbot Widget for All 7 Dashboards
 * Reads live frontend mock data (YopacHMSData) and offers quick-jump actions
 * into Invoices, Laboratory, Nursing, Pharmacy, Billing, Reception & Doctor views.
 */
(function () {
  'use strict';

  const { DATA, DASHBOARDS, escapeHtml, formatINR } = window.YopacHMSData || {};
  if (!DATA || !DASHBOARDS) return;

  const ROLE_CHIPS = {
    admin: ['Low-stock items', 'Due payments', 'Nursing module status', 'Open Sales Invoices'],
    reception: ['Patients waiting', 'Pending ABHA links', 'Today appointments'],
    doctor: ['Next patient in queue', 'Urgent lab orders', 'Follow-ups due'],
    nursing: ['Low SpO2 alerts', 'Pending MAR doses', 'Doctor instructions'],
    laboratory: ['STAT test requests', 'Awaiting verification', 'Open Result Entry'],
    billing: ['Outstanding dues', 'Refund summary', 'Open Treatment Billing'],
    pharmacy: ['Low-stock alerts', 'Pending prescriptions', 'Expiring soon'],
  };

  function getRole() {
    return window.YopacHMSState?.role || 'admin';
  }

  function nowTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Mount DOM once
  const root = document.createElement('div');
  root.className = 'ypc-chat-root';
  root.innerHTML = `
    <div class="ypc-chat-panel" id="ypc-chat-panel" role="dialog" aria-label="YOPAC Assistant" hidden>
      <div class="ypc-chat-head">
        <div class="ypc-head-brand">
          <span class="ypc-head-logo"><img src="assets/yopac-symbol.png" alt="" /></span>
          <div>
            <div class="ypc-head-title">YOPAC Assistant</div>
            <div class="ypc-head-sub" id="ypc-chat-role-sub">Hospital Admin · Online</div>
          </div>
        </div>
        <div class="ypc-head-actions">
          <button type="button" class="ypc-head-btn" id="ypc-chat-clear" title="Clear conversation" aria-label="Clear conversation">
            <svg viewBox="0 0 20 20" fill="none"><path d="M4.5 6H15.5M8 6V4.5H12V6M6 6L6.7 15.5H13.3L14 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button type="button" class="ypc-head-btn" id="ypc-chat-close" title="Minimize" aria-label="Minimize chatbot">
            <svg viewBox="0 0 20 20" fill="none"><path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          </button>
        </div>
      </div>

      <div class="ypc-chat-body" id="ypc-chat-body"></div>
      <div class="ypc-chat-chips" id="ypc-chat-chips"></div>

      <form class="ypc-chat-form" id="ypc-chat-form">
        <input type="text" class="ypc-chat-input" id="ypc-chat-input" placeholder="Ask about patients, stock, bills, reports..." autocomplete="off" />
        <button type="submit" class="ypc-chat-send" aria-label="Send message">
          <svg viewBox="0 0 20 20" fill="none"><path d="M3.5 9.8L16.5 3.5L11.5 16.5L9.2 10.8L3.5 9.8Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
        </button>
      </form>
      <div class="ypc-chat-note">Frontend preview assistant · Reads live mock dashboard data</div>
    </div>

    <button type="button" class="ypc-chat-fab" id="ypc-chat-fab" aria-label="Open YOPAC Assistant">
      <span class="ypc-fab-icon">
        <svg viewBox="0 0 20 20" fill="none">
          <path d="M10 2.5L11.8 7.6L17 9.5L11.8 11.4L10 16.5L8.2 11.4L3 9.5L8.2 7.6L10 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>
        <span class="ypc-fab-dot"></span>
      </span>
      <span class="ypc-fab-label">YOPAC Assistant</span>
    </button>
  `;
  document.body.appendChild(root);

  const fab = document.getElementById('ypc-chat-fab');
  const panel = document.getElementById('ypc-chat-panel');
  const body = document.getElementById('ypc-chat-body');
  const chipsEl = document.getElementById('ypc-chat-chips');
  const roleSub = document.getElementById('ypc-chat-role-sub');
  const form = document.getElementById('ypc-chat-form');
  const input = document.getElementById('ypc-chat-input');

  function appendMsg(sender, htmlText, actions = []) {
    const wrap = document.createElement('div');
    wrap.className = `ypc-msg ${sender}`;
    wrap.innerHTML = `
      <div class="ypc-bubble">${htmlText}</div>
      ${
        actions.length
          ? `<div class="ypc-msg-actions">${actions
              .map(
                (a) =>
                  `<button type="button" class="ypc-action-pill" data-chat-nav-role="${escapeHtml(a.role)}" data-chat-nav-sec="${escapeHtml(a.sec)}">${escapeHtml(a.label)}</button>`
              )
              .join('')}</div>`
          : ''
      }
      <span class="ypc-msg-time">${nowTime()}</span>
    `;
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
  }

  function renderChips() {
    const role = getRole();
    const d = DASHBOARDS[role] || DASHBOARDS.admin;
    roleSub.textContent = `${d.shortName} · Online`;
    const list = ROLE_CHIPS[role] || ROLE_CHIPS.admin;
    chipsEl.innerHTML = list
      .map((c) => `<button type="button" class="ypc-chip" data-chip="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join('');
  }

  function welcome() {
    body.innerHTML = '';
    const d = DASHBOARDS[getRole()] || DASHBOARDS.admin;
    appendMsg(
      'bot',
      `Hi! I'm your <strong>YOPAC Assistant</strong> for the <strong>${escapeHtml(d.shortName)}</strong> dashboard. Ask me for live summaries, alerts, or quick shortcuts.`,
      getRole() === 'admin'
        ? [
            { label: 'Sales Invoices →', role: 'admin', sec: 'invoices-sales' },
            { label: 'Manage Modules →', role: 'admin', sec: 'modules' },
          ]
        : []
    );
  }

  function generateReply(query) {
    const q = query.toLowerCase();

    if (q.includes('low') && q.includes('stock')) {
      const low = DATA.inventory.filter((m) => m.stock <= m.min);
      return {
        text: `There are <strong>${low.length} low-stock items</strong> right now:<br>${low
          .map((m) => `• ${escapeHtml(m.name)} (<strong>${m.stock}</strong> left, min ${m.min})`)
          .join('<br>')}`,
        actions: [
          { label: 'Open Low-Stock Alerts →', role: 'pharmacy', sec: 'alerts' },
          { label: 'Open Orderbook →', role: 'admin', sec: 'orderbook' },
        ],
      };
    }

    if (q.includes('expir')) {
      const exp = DATA.inventory.filter((m) => m.expiry <= '2027-02');
      return {
        text: `<strong>${exp.length} batches</strong> are expiring within 90 days (e.g., ${exp
          .slice(0, 3)
          .map((m) => escapeHtml(m.name))
          .join(', ')}).`,
        actions: [{ label: 'Batch & Expiry →', role: 'pharmacy', sec: 'batches' }],
      };
    }

    if (q.includes('due') || q.includes('overdue') || q.includes('outstanding')) {
      const cDue = DATA.duePaymentsCustomer.reduce((s, d) => s + d.amount, 0);
      const bDue = DATA.invoices
        .filter((i) => i.status === 'Pending' || i.status === 'Partial')
        .reduce((s, i) => s + (i.amount - i.paid), 0);
      return {
        text: `Current receivables:<br>• Admin Customer Dues: <strong>${formatINR(cDue)}</strong> (${DATA.duePaymentsCustomer.length} overdue)<br>• Treatment Billing Dues: <strong>${formatINR(bDue)}</strong>`,
        actions: [
          { label: 'Sales Invoices →', role: 'admin', sec: 'invoices-sales' },
          { label: 'Treatment Billing →', role: 'billing', sec: 'refunds' },
        ],
      };
    }

    if (q.includes('nursing') || q.includes('module')) {
      const on = Boolean(DATA.moduleFlags.nursing);
      return {
        text: `The optional <strong>Nursing Dashboard</strong> is currently <strong>${on ? 'ON (Enabled)' : 'OFF (Hidden)'}</strong>. Existing patient vitals and MAR records remain preserved regardless of toggle state.`,
        actions: [{ label: 'Dashboard & Modules →', role: 'admin', sec: 'modules' }],
      };
    }

    if (q.includes('sales') || q.includes('invoice')) {
      const sCount = DATA.salesTransactions.length;
      const pCount = DATA.purchaseTransactions.length;
      return {
        text: `Invoices overview:<br>• Sales Transactions: <strong>${sCount}</strong><br>• Purchases: <strong>${pCount}</strong><br>• Sale Returns: <strong>${DATA.saleReturnTransactions.length}</strong><br>• Purchase Returns: <strong>${DATA.purchaseReturnTransactions.length}</strong>`,
        actions: [
          { label: 'Open Sales →', role: 'admin', sec: 'invoices-sales' },
          { label: 'Open Purchases →', role: 'admin', sec: 'invoices-purchases' },
        ],
      };
    }

    if (q.includes('abha')) {
      const pending = DATA.patients.filter((p) => p.abhaStatus !== 'Linked');
      return {
        text: `<strong>${pending.length} patient(s)</strong> need ABHA linking: ${pending.map((p) => escapeHtml(p.name)).join(', ')}.`,
        actions: [{ label: 'ABHA Linking →', role: 'reception', sec: 'abha' }],
      };
    }

    if (q.includes('wait') || q.includes('queue') || q.includes('patient') || q.includes('next')) {
      const waiting = DATA.patients.filter((p) => p.status === 'Waiting');
      const next = waiting[0] || DATA.patients[0];
      return {
        text: `<strong>${waiting.length} patient(s)</strong> waiting in OPD queue. Next up: <strong>${escapeHtml(next.name)}</strong> (${escapeHtml(next.opd)}, ${escapeHtml(next.dept)}).`,
        actions: [
          { label: 'Reception Queue →', role: 'reception', sec: 'queue' },
          { label: 'Doctor Workspace →', role: 'doctor', sec: 'overview' },
        ],
      };
    }

    if (q.includes('spo2') || q.includes('vital') || q.includes('alert')) {
      const low = DATA.patients.filter((p) => Number(p.vitals.spo2) < 95);
      return {
        text: low.length
          ? `<strong>${low.length} SpO₂ alert(s)</strong>: ${low.map((p) => `${escapeHtml(p.name)} (${escapeHtml(p.ward)} · <strong>${p.vitals.spo2}%</strong>)`).join(', ')}.`
          : 'All monitored patients currently have SpO₂ ≥ 95%.',
        actions: DATA.moduleFlags.nursing
          ? [{ label: 'Open Nursing →', role: 'nursing', sec: 'overview' }]
          : [{ label: 'Enable Nursing →', role: 'admin', sec: 'modules' }],
      };
    }

    if (q.includes('mar') || q.includes('dose')) {
      const pending = DATA.marList.filter((m) => m.status === 'Pending');
      return {
        text: `There are <strong>${pending.length} pending MAR doses</strong>: ${pending.slice(0, 3).map((m) => `${escapeHtml(m.med)} (${escapeHtml(m.time)})`).join(', ')}.`,
        actions: DATA.moduleFlags.nursing ? [{ label: 'Open MAR →', role: 'nursing', sec: 'mar' }] : [],
      };
    }

    if (q.includes('stat') || q.includes('urgent') || q.includes('lab') || q.includes('verify') || q.includes('result')) {
      const urgent = DATA.labOrders.filter((o) => o.priority === 'STAT' || o.priority === 'Urgent');
      const verify = DATA.labOrders.filter((o) => o.status === 'Result Entered');
      return {
        text: `Laboratory snapshot:<br>• STAT/Urgent orders: <strong>${urgent.length}</strong><br>• Awaiting verification: <strong>${verify.length}</strong><br>• Total active orders: <strong>${DATA.labOrders.length}</strong>`,
        actions: [
          { label: 'Result Entry →', role: 'laboratory', sec: 'results' },
          { label: 'Verify & Publish →', role: 'laboratory', sec: 'verify' },
        ],
      };
    }

    if (q.includes('rx') || q.includes('prescription')) {
      const pend = DATA.pharmacyRx.filter((r) => r.status === 'Pending');
      return {
        text: `<strong>${pend.length} prescription(s)</strong> awaiting dispensing in Pharmacy.`,
        actions: [{ label: 'Dispensing Queue →', role: 'pharmacy', sec: 'overview' }],
      };
    }

    if (q.includes('refund')) {
      const refs = DATA.invoices.filter((i) => i.status === 'Refunded');
      return {
        text: `<strong>${refs.length} refunded invoice(s)</strong> totaling <strong>${formatINR(refs.reduce((s, r) => s + r.amount, 0))}</strong> in Treatment Billing.`,
        actions: [{ label: 'Refunds & Dues →', role: 'billing', sec: 'refunds' }],
      };
    }

    if (q.includes('instruction')) {
      return {
        text: `<strong>${DATA.doctorInstructions.length} active instructions</strong>: e.g., "${escapeHtml(DATA.doctorInstructions[0].note)}"`,
        actions: DATA.moduleFlags.nursing ? [{ label: 'Instructions →', role: 'nursing', sec: 'instructions' }] : [],
      };
    }

    if (q.includes('follow')) {
      return {
        text: `<strong>${DATA.followupPatients.length} patient follow-ups</strong> scheduled in Admin Followups and <strong>${DATA.doctorFollowups.length}</strong> clinical follow-ups due.`,
        actions: [
          { label: 'Patient Followups →', role: 'admin', sec: 'followups' },
          { label: 'Doctor Follow-ups →', role: 'doctor', sec: 'followups' },
        ],
      };
    }

    return {
      text: `I can help check <strong>low stock</strong>, <strong>due payments</strong>, <strong>STAT lab orders</strong>, <strong>OPD queue</strong>, <strong>SpO₂ alerts</strong>, <strong>sales invoices</strong>, or <strong>Nursing module status</strong>. Try tapping a quick chip below!`,
      actions: [],
    };
  }

  function sendQuery(text) {
    const clean = text.trim();
    if (!clean) return;
    appendMsg('user', escapeHtml(clean));
    input.value = '';

    const typing = document.createElement('div');
    typing.className = 'ypc-msg bot';
    typing.innerHTML = '<div class="ypc-bubble ypc-typing"><span></span><span></span><span></span></div>';
    body.appendChild(typing);
    body.scrollTop = body.scrollHeight;

    setTimeout(() => {
      typing.remove();
      const reply = generateReply(clean);
      appendMsg('bot', reply.text, reply.actions);
    }, 420);
  }

  function toggleOpen(open) {
    panel.hidden = !open;
    fab.classList.toggle('is-hidden', open);
    if (open) {
      renderChips();
      if (!body.children.length) welcome();
      setTimeout(() => input.focus(), 80);
    }
  }

  fab.addEventListener('click', () => toggleOpen(true));
  document.getElementById('ypc-chat-close').addEventListener('click', () => toggleOpen(false));
  document.getElementById('ypc-chat-clear').addEventListener('click', welcome);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sendQuery(input.value);
  });

  chipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (btn) sendQuery(btn.getAttribute('data-chip'));
  });

  body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chat-nav-role]');
    if (!btn) return;
    const role = btn.getAttribute('data-chat-nav-role');
    const sec = btn.getAttribute('data-chat-nav-sec');
    if (typeof window.YopacHMSNavigate === 'function') {
      window.YopacHMSNavigate(role, sec);
    } else {
      window.location.href = `dashboard.html?role=${encodeURIComponent(role)}&sec=${encodeURIComponent(sec)}`;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggleOpen(false);
  });

  renderChips();
  if (new URLSearchParams(window.location.search).get('chat') === 'open') {
    toggleOpen(true);
  }

  window.YopacChatbot = {
    syncRole() {
      renderChips();
    },
    open() {
      toggleOpen(true);
    },
  };
})();
