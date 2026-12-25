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
          <button type="button" class="ypc-head-btn" id="ypc-voice-speak" title="Voice reply: On" aria-label="Toggle spoken replies" aria-pressed="true">
            <svg class="ypc-ico-on" viewBox="0 0 20 20" fill="none"><path d="M3.5 8H6.5L10.5 4.75V15.25L6.5 12H3.5V8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.25 7.5C14.15 8.2 14.7 9.05 14.7 10C14.7 10.95 14.15 11.8 13.25 12.5M15.4 5.5C16.85 6.7 17.6 8.25 17.6 10C17.6 11.75 16.85 13.3 15.4 14.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            <svg class="ypc-ico-off" viewBox="0 0 20 20" fill="none" style="display:none;"><path d="M3.5 8H6.5L10.5 4.75V15.25L6.5 12H3.5V8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.5 8L17.5 12M17.5 8L13.5 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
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

      <div class="ypc-voice-bar" id="ypc-voice-bar" hidden>
        <span class="ypc-voice-wave" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
        <span class="ypc-voice-status" id="ypc-voice-status">Ready</span>
        <select class="ypc-voice-lang" id="ypc-voice-lang" aria-label="Voice language" title="Recognition language">
          <option value="en-IN">EN-IN</option>
          <option value="en-US">EN-US</option>
          <option value="hi-IN">HI-IN</option>
          <option value="te-IN">TE-IN</option>
          <option value="ta-IN">TA-IN</option>
        </select>
        <button type="button" class="ypc-voice-stop" id="ypc-voice-stop">Stop</button>
      </div>

      <form class="ypc-chat-form" id="ypc-chat-form">
        <input type="text" class="ypc-chat-input" id="ypc-chat-input" placeholder="Ask or tap mic to speak..." autocomplete="off" />
        <button type="button" class="ypc-chat-mic" id="ypc-voice-btn" title="Voice Mode (push to talk)" aria-label="Start voice mode" aria-pressed="false">
          <svg viewBox="0 0 20 20" fill="none">
            <rect x="7.25" y="2.75" width="5.5" height="9" rx="2.75" stroke="currentColor" stroke-width="1.5"/>
            <path d="M4.5 9.75C4.5 12.79 6.96 15.25 10 15.25C13.04 15.25 15.5 12.79 15.5 9.75M10 15.25V17.5M7.5 17.5H12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
        <button type="submit" class="ypc-chat-send" aria-label="Send message">
          <svg viewBox="0 0 20 20" fill="none"><path d="M3.5 9.8L16.5 3.5L11.5 16.5L9.2 10.8L3.5 9.8Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
        </button>
      </form>
      <div class="ypc-chat-note">Frontend preview · Voice uses browser Web Speech API</div>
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
  const voiceBtn = document.getElementById('ypc-voice-btn');
  const speakBtn = document.getElementById('ypc-voice-speak');
  const voiceBar = document.getElementById('ypc-voice-bar');
  const voiceStatus = document.getElementById('ypc-voice-status');
  const voiceLang = document.getElementById('ypc-voice-lang');
  const voiceStop = document.getElementById('ypc-voice-stop');

  // ---------------------------------------------------------------------------
  // Frontend Voice Adapter (Web Speech API)
  // Structured as a single adapter so a backend Gemini Live API WebSocket
  // implementation can later replace listen() / speak() without UI changes.
  // ---------------------------------------------------------------------------
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let ttsEnabled = true;
  try {
    const savedTts = localStorage.getItem('yopac_chat_tts_v1');
    if (savedTts === '0') ttsEnabled = false;
    const savedLang = localStorage.getItem('yopac_chat_lang_v1');
    if (savedLang && voiceLang) voiceLang.value = savedLang;
  } catch {
    // Ignore storage errors
  }

  let voiceBarTimer = null;
  const VoiceAdapter = {
    rec: null,
    listening: false,
    speaking: false,
    finalTranscript: '',

    setBar(text, { animating = false, error = false, autoHideMs = 0 } = {}) {
      clearTimeout(voiceBarTimer);
      voiceStatus.textContent = text;
      voiceBar.hidden = false;
      voiceBar.classList.toggle('is-animating', animating);
      voiceBar.classList.toggle('is-error', error);
      if (autoHideMs > 0) {
        voiceBarTimer = setTimeout(() => {
          if (!this.listening && !this.speaking) voiceBar.hidden = true;
        }, autoHideMs);
      }
    },

    hideBar() {
      clearTimeout(voiceBarTimer);
      voiceBar.hidden = true;
      voiceBar.classList.remove('is-animating', 'is-error');
    },

    syncButtons() {
      voiceBtn.classList.toggle('is-listening', this.listening);
      voiceBtn.classList.toggle('is-speaking', !this.listening && this.speaking);
      voiceBtn.setAttribute('aria-pressed', String(this.listening));
      voiceBtn.setAttribute('aria-label', this.listening ? 'Stop listening' : 'Start voice mode');
      speakBtn.classList.toggle('is-muted', !ttsEnabled);
      speakBtn.setAttribute('aria-pressed', String(ttsEnabled));
      speakBtn.title = ttsEnabled ? 'Voice reply: On' : 'Voice reply: Muted';
      const icoOn = speakBtn.querySelector('.ypc-ico-on');
      const icoOff = speakBtn.querySelector('.ypc-ico-off');
      if (icoOn && icoOff) {
        icoOn.style.display = ttsEnabled ? '' : 'none';
        icoOff.style.display = ttsEnabled ? 'none' : '';
      }
    },

    stopSpeaking() {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      this.speaking = false;
      this.syncButtons();
    },

    stopListening() {
      if (this.rec && this.listening) {
        try {
          this.rec.stop();
        } catch {
          // Ignore stop race
        }
      }
      this.listening = false;
      this.syncButtons();
    },

    stopAll() {
      this.stopListening();
      this.stopSpeaking();
      this.hideBar();
    },

    speak(htmlText) {
      if (!ttsEnabled || !('speechSynthesis' in window)) return;
      const plain = String(htmlText || '')
        .replace(/<br\s*\/?>/gi, '. ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/₹/g, 'rupees ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!plain) return;

      this.stopSpeaking();
      const utter = new SpeechSynthesisUtterance(plain);
      utter.lang = voiceLang.value || 'en-IN';
      utter.rate = 1.02;
      utter.onstart = () => {
        this.speaking = true;
        this.setBar('Speaking reply...', { animating: true });
        this.syncButtons();
      };
      utter.onend = () => {
        this.speaking = false;
        this.syncButtons();
        if (!this.listening) this.hideBar();
      };
      utter.onerror = () => {
        this.speaking = false;
        this.syncButtons();
        if (!this.listening) this.hideBar();
      };
      window.speechSynthesis.speak(utter);
    },

    toggleListen() {
      if (this.listening) {
        this.stopListening();
        this.hideBar();
        return;
      }

      this.stopSpeaking();

      if (!SpeechRec) {
        this.setBar('Voice input works in Chrome or Edge. You can still type below.', {
          error: true,
          autoHideMs: 4200,
        });
        return;
      }

      if (window.location.protocol === 'file:') {
        this.setBar('Open via http://127.0.0.1:4173 or HTTPS for microphone access.', {
          error: true,
          autoHideMs: 5000,
        });
        return;
      }

      const rec = new SpeechRec();
      this.rec = rec;
      this.finalTranscript = '';
      rec.lang = voiceLang.value || 'en-IN';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      rec.onstart = () => {
        this.listening = true;
        this.setBar(`Listening (${rec.lang})...`, { animating: true });
        this.syncButtons();
      };

      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) this.finalTranscript += piece;
          else interim += piece;
        }
        input.value = `${this.finalTranscript}${interim}`.trim();
      };

      rec.onerror = (event) => {
        this.listening = false;
        this.syncButtons();
        const msg =
          event.error === 'not-allowed' || event.error === 'service-not-allowed'
            ? 'Mic permission blocked — allow microphone in browser address bar.'
            : event.error === 'no-speech'
              ? 'No speech detected. Tap the mic to try again.'
              : `Voice error (${event.error}). Try again or type below.`;
        this.setBar(msg, { error: true, autoHideMs: 4200 });
      };

      rec.onend = () => {
        this.listening = false;
        this.syncButtons();
        const spoken = this.finalTranscript.trim() || input.value.trim();
        if (spoken && !voiceBar.classList.contains('is-error')) {
          this.hideBar();
          sendQuery(spoken, { fromVoice: true });
        } else if (!voiceBar.classList.contains('is-error')) {
          this.hideBar();
        }
      };

      try {
        rec.start();
      } catch {
        this.setBar('Could not start microphone. Please try again.', {
          error: true,
          autoHideMs: 3500,
        });
      }
    },
  };
  VoiceAdapter.syncButtons();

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

  function resolveVoiceNavigation(query) {
    const q = query.toLowerCase();
    const wantsNav = /\b(open|go to|show|switch to|navigate|take me to)\b/.test(q);
    if (!wantsNav) return null;

    const rules = [
      { match: /pos|dispens/, role: 'pharmacy', sec: 'dispensing', label: 'Pharmacy POS Counter' },
      { match: /low.?stock|shortage/, role: 'pharmacy', sec: 'alerts', label: 'Low-Stock Alerts' },
      { match: /expir|batch/, role: 'pharmacy', sec: 'batches', label: 'Batch & Expiry Tracker' },
      { match: /pharmacy/, role: 'pharmacy', sec: 'overview', label: 'Pharmacy Dashboard' },
      { match: /sales invoice|invoices?\b.*sales/, role: 'admin', sec: 'invoices-sales', label: 'Sales Invoices' },
      { match: /purchase invoice|purchases/, role: 'admin', sec: 'invoices-purchases', label: 'Purchase Invoices' },
      { match: /orderbook/, role: 'admin', sec: 'orderbook', label: 'Orderbook' },
      { match: /module|nursing toggle/, role: 'admin', sec: 'modules', label: 'Dashboard & Modules' },
      { match: /hospital admin|staff|medicine master/, role: 'admin', sec: 'hospital-admin', label: 'Hospital Admin Centre' },
      { match: /admin/, role: 'admin', sec: 'overview', label: 'Hospital Admin Overview' },
      { match: /register|registration/, role: 'reception', sec: 'register', label: 'New Patient Registration' },
      { match: /abha/, role: 'reception', sec: 'abha', label: 'ABHA Linking' },
      { match: /reception|front desk/, role: 'reception', sec: 'overview', label: 'Reception Desk' },
      { match: /doctor|consult/, role: 'doctor', sec: 'overview', label: 'Doctor Console' },
      { match: /nursing|ward|bed|mar\b/, role: 'nursing', sec: 'overview', label: 'Nursing Ward Board' },
      { match: /result entry/, role: 'laboratory', sec: 'results', label: 'Lab Result Entry' },
      { match: /verify|publish/, role: 'laboratory', sec: 'verify', label: 'Lab Verification' },
      { match: /lab|diagnostic/, role: 'laboratory', sec: 'overview', label: 'Laboratory Dashboard' },
      { match: /billing|refund|dues/, role: 'billing', sec: 'overview', label: 'Treatment Billing' },
    ];

    const hit = rules.find((r) => r.match.test(q));
    if (!hit) return null;
    if (hit.role === 'nursing' && !DATA.moduleFlags.nursing) {
      return {
        text: 'The <strong>Nursing Dashboard</strong> is currently disabled by Hospital Admin. I can open Module Management so you can review it.',
        actions: [{ label: 'Open Module Management →', role: 'admin', sec: 'modules' }],
      };
    }
    if (typeof window.YopacHMSNavigate === 'function') {
      window.YopacHMSNavigate(hit.role, hit.sec);
    }
    return {
      text: `Opened <strong>${escapeHtml(hit.label)}</strong>.`,
      actions: [],
    };
  }

  function sendQuery(text, { fromVoice = false } = {}) {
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
      const navReply = resolveVoiceNavigation(clean);
      const reply = navReply || generateReply(clean);
      appendMsg('bot', reply.text, reply.actions);
      if (fromVoice) VoiceAdapter.speak(reply.text);
    }, 320);
  }

  function toggleOpen(open) {
    panel.hidden = !open;
    fab.classList.toggle('is-hidden', open);
    if (open) {
      renderChips();
      if (!body.children.length) welcome();
      setTimeout(() => input.focus(), 80);
    } else {
      VoiceAdapter.stopAll();
    }
  }

  fab.addEventListener('click', () => toggleOpen(true));
  document.getElementById('ypc-chat-close').addEventListener('click', () => toggleOpen(false));
  document.getElementById('ypc-chat-clear').addEventListener('click', () => {
    VoiceAdapter.stopSpeaking();
    welcome();
  });

  voiceBtn.addEventListener('click', () => VoiceAdapter.toggleListen());
  voiceStop.addEventListener('click', () => VoiceAdapter.stopAll());
  speakBtn.addEventListener('click', () => {
    ttsEnabled = !ttsEnabled;
    if (!ttsEnabled) VoiceAdapter.stopSpeaking();
    try {
      localStorage.setItem('yopac_chat_tts_v1', ttsEnabled ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    VoiceAdapter.syncButtons();
  });
  voiceLang.addEventListener('change', () => {
    try {
      localStorage.setItem('yopac_chat_lang_v1', voiceLang.value);
    } catch {
      // Ignore storage errors
    }
    if (VoiceAdapter.listening) {
      VoiceAdapter.stopListening();
      VoiceAdapter.toggleListen();
    }
  });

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
