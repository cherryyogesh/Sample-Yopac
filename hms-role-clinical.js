/**
 * YOPAC HMS — Upgraded Clinical & Front-Desk Dashboards
 * Reception, Doctor, and Nursing (Optional) matching the botanical glass Admin
 * benchmark with sparkline KPIs, alert rails, live master-data integration,
 * duplicate phone checks, Ward Bed Board, shift MAR, and printable Token/Rx.
 */
(function () {
  'use strict';

  const { ICONS, DATA, escapeHtml, formatINR } = window.YopacHMSData;
  const H = window.YopacHospitalAdminData;

  function spark(points, id, stroke = '#1b5e36') {
    const w = 180;
    const h = 30;
    const pts = points.map((p, i) => [(i / (points.length - 1)) * w, h - 4 - (p / 100) * (h - 8)]);
    const d = pts.map((c, i) => (i === 0 ? `M${c[0]},${c[1]}` : `L${c[0]},${c[1]}`)).join(' ');
    return `<svg class="role-kpi-wave" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${stroke}" stop-opacity="0.22"/><stop offset="100%" stop-color="${stroke}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${w},${h} L0,${h} Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  }

  function roleKpi(label, val, sub, pts, id, color = '#1b5e36') {
    return `
      <div class="role-kpi">
        <div class="role-kpi-top"><span class="role-kpi-lbl">${escapeHtml(label)}</span><span class="trend-pill" style="background:#e8f5e6;color:${color};">Live</span></div>
        <div class="role-kpi-val">${escapeHtml(val)}</div>
        <div class="role-kpi-sub">${escapeHtml(sub)}</div>
        ${spark(pts, id, color)}
      </div>
    `;
  }

  function pill(status) {
    const s = String(status || '').toLowerCase();
    let cls = 'info';
    if (['linked', 'completed', 'checked in', 'given', 'verified', 'dispensed', 'normal', 'stable', 'done'].includes(s)) cls = 'paid';
    else if (['waiting', 'pending', 'observe', 'routine', 'in vitals'].includes(s)) cls = 'due';
    else if (['critical', 'unlinked', 'priority', 'high', 'overdue'].includes(s)) cls = 'overdue';
    return `<span class="inv-status-pill ${cls}">${escapeHtml(status)}</span>`;
  }

  function docFee(name, isFollowup = false) {
    const d = H?.doctors?.find((x) => x.name === name);
    if (!d) return isFollowup ? 400 : 700;
    return isFollowup ? d.followupFee : d.newFee;
  }

  function printHeader(docTitle, refNo) {
    return `
      <div class="print-doc-head">
        <div>
          <img src="assets/yopac-logo-login.png" alt="Yopac" class="print-doc-logo" />
          <div style="font-size:0.73rem;color:#475569;margin-top:4px;">${escapeHtml(DATA.hospitalSettings.name)} · ${escapeHtml(DATA.hospitalSettings.branch)}</div>
        </div>
        <div style="text-align:right;">
          <strong style="font-size:0.9rem;color:#143622;">${escapeHtml(docTitle)}</strong>
          <div class="mono" style="font-size:0.74rem;color:#64748b;">${escapeHtml(refNo)}</div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // RECEPTION DASHBOARD (Upgraded)
  // =========================================================================
  function renderReception(section) {
    const s = window.YopacHMSState || {};
    const q = (s.globalQuery || '').toLowerCase();

    if (section === 'register') {
      const nextNum = 1042 + DATA.patients.length;
      const nextOpd = `OPD-0${18 + DATA.patients.length}`;
      const doctors = H?.doctors || [{ name: 'Dr. Vikram Kulkarni', newFee: 700, followupFee: 400 }];
      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">New Patient Registration</h1>
            <p class="page-subtitle">Demographics, duplicate phone check, ABHA link &amp; instant OPD token + master-fee billing hand-off.</p>
          </div>
          <span class="date-pill mono">Next: UHID-YPC-2026-${nextNum} · ${nextOpd}</span>
        </div>
        <div class="bot-card" style="padding:20px;">
          <form id="rc-reg-form" class="form-grid cols-3">
            <div class="form-field"><label>Full Name *</label><input class="input" name="name" required placeholder="e.g. Rohan Nair" /></div>
            <div class="form-field"><label>Age *</label><input class="input mono" name="age" type="number" min="0" max="120" required placeholder="34" /></div>
            <div class="form-field"><label>Gender</label><select class="select" name="gender"><option>Male</option><option>Female</option><option>Other</option></select></div>
            <div class="form-field">
              <label>Mobile Number * (Duplicate Check)</label>
              <input class="input mono" id="rc-phone-input" name="phone" required placeholder="90000 55110" />
              <span id="rc-dup-warn" style="font-size:0.7rem;color:#b45309;display:none;"></span>
            </div>
            <div class="form-field"><label>ABHA Number (Optional UI)</label><input class="input mono" name="abha" placeholder="91-XXXX-XXXX-XXXX" /></div>
            <div class="form-field"><label>Visit Type</label><select class="select" id="rc-visit-type" name="visitType"><option value="new">New Consultation</option><option value="followup">Follow-up Visit</option></select></div>
            <div class="form-field"><label>Department</label><select class="select" name="dept"><option>Internal Medicine</option><option>Cardiology</option><option>Orthopedics</option><option>Obstetrics &amp; Gynecology</option><option>General Medicine</option></select></div>
            <div class="form-field"><label>Assign Doctor (Live Master Fee)</label><select class="select" id="rc-doc-select" name="doctor">${doctors.map((d) => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)}</option>`).join('')}</select></div>
            <div class="form-field"><label>OPD Consultation Fee</label><div class="inv-ctrl mono" id="rc-fee-preview" style="font-weight:700;color:#15803d;">₹700</div></div>
            <div class="form-field span-2"><label>Chief Complaint</label><input class="input" name="complaint" placeholder="Reason for visit..." /></div>
            <div class="form-field" style="justify-content:flex-end;"><label class="check-inline"><input type="checkbox" name="autoBill" checked/> Hand off OPD invoice to Billing</label></div>
            <div class="form-field" style="grid-column:1 / -1;flex-direction:row;justify-content:flex-end;gap:10px;padding-top:6px;">
              <button type="reset" class="btn">Clear</button>
              <button type="submit" class="btn btn-teal">${ICONS.plus}<span>Register &amp; Print Token Slip</span></button>
            </div>
          </form>
        </div>
      `;
    }

    if (section === 'abha') {
      return `
        <div class="page-header"><div><h1 class="page-title">ABHA Registration &amp; Linking</h1><p class="page-subtitle">Frontend mock linking workflow (no live ABDM API connected).</p></div></div>
        <div class="bot-card" style="padding:18px 20px;">
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Patient</th><th>UHID</th><th>Phone</th><th>ABHA ID</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${DATA.patients.map((p) => `<tr><td class="cell-primary">${escapeHtml(p.name)}</td><td class="mono">${escapeHtml(p.uhid)}</td><td class="mono">${escapeHtml(p.phone)}</td><td class="mono">${escapeHtml(p.abha)}</td><td>${pill(p.abhaStatus)}</td><td>${p.abhaStatus === 'Linked' ? '<span class="inv-status-pill paid">Verified</span>' : `<button type="button" class="btn btn-sm btn-teal" data-rc-link-abha="${escapeHtml(p.uhid)}">Link Mock ABHA</button>`}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
      `;
    }

    if (section === 'appointments') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">Appointment Schedule</h1><p class="page-subtitle">Advance day slots with one-click check-in status flow.</p></div>
          <button type="button" class="btn btn-teal" data-nav-role="reception" data-nav-sec="register">+ New Walk-in</button>
        </div>
        <div class="bot-card" style="padding:18px 20px;">
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Time</th><th>Patient / UHID</th><th>Doctor</th><th>Department</th><th>Type</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${DATA.appointments.map((a, idx) => `<tr><td class="mono cell-primary">${escapeHtml(a.time)}</td><td><span class="cell-primary">${escapeHtml(a.patient)}</span><span class="cell-sub mono">${escapeHtml(a.uhid)}</span></td><td>${escapeHtml(a.doctor)}</td><td>${escapeHtml(a.dept)}</td><td>${escapeHtml(a.type)}</td><td>${pill(a.status)}</td><td>${a.status === 'Checked In' ? '—' : `<button type="button" class="btn btn-sm btn-teal" data-rc-checkin="${idx}">Check In</button>`}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
      `;
    }

    const waiting = DATA.patients.filter((p) => p.status === 'Waiting');
    const linked = DATA.patients.filter((p) => p.abhaStatus === 'Linked');
    const list = DATA.patients.filter((p) => !q || `${p.name} ${p.uhid} ${p.phone} ${p.abha}`.toLowerCase().includes(q));

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Reception Desk Overview</h1>
          <p class="page-subtitle">Live OPD tokens, ABHA link queue, appointments &amp; master-fee registration hand-off.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn" data-nav-role="reception" data-nav-sec="abha">ABHA Queue (${DATA.patients.length - linked.length})</button>
          <button type="button" class="btn btn-teal" data-nav-role="reception" data-nav-sec="register">${ICONS.userPlus}<span>New Registration (F2)</span></button>
        </div>
      </div>

      <div class="role-kpi-4">
        ${roleKpi('Registrations Today', String(DATA.patients.length + 28), '+6 in last hour', [32, 44, 52, 48, 66, 78, 84], 'rk-1')}
        ${roleKpi('OPD Waiting Queue', String(waiting.length), 'Avg wait ~14 mins', [45, 55, 62, 50, 40, 35, 38], 'rk-2', '#b45309')}
        ${roleKpi('ABHA Linked', `${linked.length} / ${DATA.patients.length}`, 'Mock verification', [20, 35, 42, 55, 60, 72, 75], 'rk-3')}
        ${roleKpi('Appointments', String(DATA.appointments.length), '1 priority cardiac slot', [30, 40, 60, 58, 70, 65, 80], 'rk-4')}
      </div>

      <div class="role-main-rail">
        <div class="bot-card" style="padding:16px 18px;">
          <div class="bot-card-head">
            <h2 class="bot-card-title">${section === 'search' ? 'Patient Directory' : 'Live OPD Token Queue'}</h2>
            <span class="badge teal no-dot">${list.length} patients</span>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Token / UHID</th><th>Patient</th><th>ABHA</th><th>Doctor / Fee</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${list.map((p) => `
                  <tr>
                    <td><span class="mono cell-primary">${escapeHtml(p.opd)}</span><span class="cell-sub mono">${escapeHtml(p.uhid)}</span></td>
                    <td><span class="cell-primary">${escapeHtml(p.name)}</span><span class="cell-sub">${p.age}y · ${escapeHtml(p.gender)} · ${escapeHtml(p.phone)}</span></td>
                    <td>${pill(p.abhaStatus)}</td>
                    <td><span>${escapeHtml(p.doctor)}</span><span class="cell-sub mono">${formatINR(docFee(p.doctor, false))}</span></td>
                    <td>${pill(p.status)}</td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-sm" data-rc-token="${escapeHtml(p.uhid)}">${ICONS.print}<span>Token</span></button>
                    </td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="bot-card">
            <div class="bot-card-head"><h2 class="bot-card-title">Front-Desk Alerts</h2><span class="overdue-pill">${DATA.patients.length - linked.length} ABHA</span></div>
            <div class="feed-list">
              ${DATA.patients.filter((p) => p.abhaStatus !== 'Linked').map((p) => `
                <div class="due-item">
                  <div class="due-top"><strong style="font-size:0.8rem;color:#143622;">${escapeHtml(p.name)}</strong>${pill(p.abhaStatus)}</div>
                  <div class="cell-sub mono">${escapeHtml(p.uhid)}</div>
                  <div class="due-actions"><button type="button" class="due-link remind" data-rc-link-abha="${escapeHtml(p.uhid)}">link ABHA now &gt;</button></div>
                </div>`).join('') || '<div class="cell-sub">All patients linked!</div>'}
            </div>
          </div>

          <div class="bot-card">
            <div class="bot-card-head"><h2 class="bot-card-title">Upcoming Slots</h2><button type="button" class="text-btn" data-nav-role="reception" data-nav-sec="appointments">View all →</button></div>
            ${DATA.appointments.slice(0, 4).map((a) => `
              <div class="due-item" style="display:flex;justify-content:space-between;gap:8px;">
                <div><div style="font-size:0.79rem;font-weight:700;color:#143622;">${escapeHtml(a.patient)}</div><div class="cell-sub">${escapeHtml(a.doctor)} · ${escapeHtml(a.type)}</div></div>
                <span class="mono" style="font-size:0.72rem;color:#1b5e36;font-weight:700;">${escapeHtml(a.time)}</span>
              </div>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // DOCTOR DASHBOARD (Upgraded Consultation Console)
  // =========================================================================
  function renderDoctor(section) {
    const s = window.YopacHMSState || {};
    const pt = DATA.patients.find((p) => p.uhid === s.selectedPatient) || DATA.patients[0];

    if (section === 'orders') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">Lab &amp; Radiology Orders</h1><p class="page-subtitle">Diagnostic requests synced with Hospital Admin test prices &amp; Laboratory bench.</p></div>
          <button type="button" class="btn btn-teal" id="dr-order-btn">+ Order Bundle / Test</button>
        </div>
        <div class="bot-card" style="padding:16px 18px;">
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Order</th><th>Patient</th><th>Investigation</th><th>Priority</th><th>Status</th></tr></thead>
            <tbody>${DATA.labOrders.map((o) => `<tr><td class="mono cell-primary">${escapeHtml(o.id)}</td><td>${escapeHtml(o.patient)}</td><td>${escapeHtml(o.test)}</td><td>${pill(o.priority)}</td><td>${pill(o.status)}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
      `;
    }

    if (section === 'followups') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">Follow-up Schedule</h1><p class="page-subtitle">Upcoming patient reviews and post-report consultations.</p></div>
          <button type="button" class="btn btn-teal" id="dr-followup-btn">+ Schedule Follow-up</button>
        </div>
        <div class="bot-card" style="padding:16px 18px;">
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Patient</th><th>UHID</th><th>Follow-up Date</th><th>Reason</th><th>Priority</th></tr></thead>
            <tbody>${DATA.doctorFollowups.map((f) => `<tr><td class="cell-primary">${escapeHtml(f.patient)}</td><td class="mono">${escapeHtml(f.uhid)}</td><td class="mono">${escapeHtml(f.date)}</td><td>${escapeHtml(f.reason)}</td><td>${pill(f.priority)}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
      `;
    }

    const allergies = pt.history.filter((h) => h.toLowerCase().includes('allerg') && !h.toLowerCase().includes('no known'));

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Doctor Consultation Console</h1>
          <p class="page-subtitle">Select a patient from today's queue for vitals, history, ABHA timeline, Rx builder &amp; lab orders.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn" id="dr-order-btn">${ICONS.flask}<span>Order Lab / Imaging</span></button>
          <button type="button" class="btn btn-teal" id="dr-rx-btn">${ICONS.pill}<span>Smart Rx Builder</span></button>
          <button type="button" class="btn" id="dr-print-rx">${ICONS.print}<span>Print Rx</span></button>
        </div>
      </div>

      <div class="role-kpi-4">
        ${roleKpi("Today's Queue", String(DATA.patients.length), '1 in consultation', [20, 35, 50, 48, 70, 62, 74], 'dk-1')}
        ${roleKpi('ABHA Records', String(DATA.patients.filter((p) => p.abhaStatus === 'Linked').length), 'Ready to review', [40, 48, 52, 60, 66, 72, 78], 'dk-2')}
        ${roleKpi('Pending Reports', String(DATA.labOrders.filter((o) => o.status !== 'Verified').length), '2 marked urgent', [60, 50, 44, 58, 46, 38, 42], 'dk-3', '#b45309')}
        ${roleKpi('Follow-ups Due', String(DATA.doctorFollowups.length), '1 high priority', [30, 34, 46, 52, 40, 48, 55], 'dk-4')}
      </div>

      <div class="split-panel">
        <div class="bot-card" style="padding:0;overflow:hidden;">
          <div class="card-head"><h2 class="card-title">Today's Queue</h2><span class="badge teal no-dot">${DATA.patients.length}</span></div>
          <div class="queue-list">
            ${DATA.patients.map((p) => `
              <button type="button" class="queue-item ${p.uhid === pt.uhid ? 'is-selected' : ''}" data-dr-select="${escapeHtml(p.uhid)}">
                <div><div class="queue-name">${escapeHtml(p.name)}</div><div class="queue-meta">${escapeHtml(p.opd)} · ${p.age}y ${escapeHtml(p.gender)}</div></div>
                ${pill(p.status)}
              </button>`).join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="bot-card">
            <div class="bot-card-head" style="border-bottom:1px solid rgba(22,58,36,0.08);padding-bottom:10px;">
              <div>
                <h2 class="bot-card-title" style="font-size:1.05rem;">${escapeHtml(pt.name)} <span class="mono" style="font-size:0.76rem;color:#5b7261;font-weight:500;">${escapeHtml(pt.uhid)}</span></h2>
                <div class="cell-sub">${pt.age} yrs · ${escapeHtml(pt.gender)} · ABHA: <span class="mono">${escapeHtml(pt.abha)}</span> · ${escapeHtml(pt.ward)}</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${allergies.map((a) => `<span class="allergy-pill">⚠ ${escapeHtml(a)}</span>`).join('')}
                ${pill(pt.abhaStatus)}
              </div>
            </div>
            <div class="vitals-grid" style="margin:12px 0 14px;">
              <div class="vital-tile"><div class="vital-label">Blood Pressure</div><div class="vital-val">${escapeHtml(pt.vitals.bp)} <span class="vital-unit">mmHg</span></div></div>
              <div class="vital-tile"><div class="vital-label">Temperature</div><div class="vital-val">${escapeHtml(pt.vitals.temp)} <span class="vital-unit">°F</span></div></div>
              <div class="vital-tile"><div class="vital-label">Pulse Rate</div><div class="vital-val">${escapeHtml(pt.vitals.pulse)} <span class="vital-unit">bpm</span></div></div>
              <div class="vital-tile"><div class="vital-label">SpO₂</div><div class="vital-val" style="${Number(pt.vitals.spo2) < 95 ? 'color:#b91c1c;' : ''}">${escapeHtml(pt.vitals.spo2)} <span class="vital-unit">%</span></div></div>
            </div>
            <div class="grid-2" style="margin:0;">
              <div>
                <strong style="font-size:0.78rem;color:#143622;">Complaint &amp; History</strong>
                <p style="font-size:0.81rem;color:#415c49;margin:5px 0 8px;">${escapeHtml(pt.complaint)}</p>
                <ul style="margin:0;padding-left:18px;font-size:0.79rem;color:#415c49;line-height:1.6;">
                  ${pt.history.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                </ul>
              </div>
              <form id="dr-consult-form" class="form-field">
                <label>Provisional Diagnosis &amp; Notes</label>
                <input class="input" name="dx" placeholder="e.g. J06.9 · Acute URI" style="margin-bottom:6px;" />
                <textarea class="textarea" name="note" placeholder="Clinical findings, advice &amp; precautions..." style="min-height:70px;"></textarea>
                <div style="display:flex;justify-content:space-between;margin-top:8px;">
                  <button type="button" class="btn btn-sm" id="dr-followup-btn">Schedule Follow-up</button>
                  <button type="submit" class="btn btn-sm btn-primary">Save Note</button>
                </div>
              </form>
            </div>
          </div>

          <div class="bot-card">
            <div class="bot-card-head"><h2 class="bot-card-title">Recent Prescriptions</h2></div>
            <div class="table-wrap"><table class="table">
              <thead><tr><th>Rx ID</th><th>Patient</th><th>Medications</th><th>Status</th></tr></thead>
              <tbody>${DATA.pharmacyRx.slice(0, 4).map((r) => `<tr><td class="mono cell-primary">${escapeHtml(r.id)}</td><td>${escapeHtml(r.patient)}</td><td>${escapeHtml(r.meds)}</td><td>${pill(r.status)}</td></tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // NURSING DASHBOARD (Optional — Ward Bed Board + Shift MAR)
  // =========================================================================
  function renderNursing(section) {
    const lowSpo2 = DATA.patients.filter((p) => Number(p.vitals.spo2) < 95);
    const pendingMar = DATA.marList.filter((m) => m.status === 'Pending');

    if (section === 'mar') {
      return `
        <div class="page-header"><div><h1 class="page-title">Medication Administration Record (MAR)</h1><p class="page-subtitle">Shift-based medication schedule — mark doses administered live.</p></div></div>
        <div class="bot-card" style="padding:16px 18px;">
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Patient / Bed</th><th>Medication</th><th>Dose</th><th>Time</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${DATA.marList.map((m) => `<tr><td><span class="cell-primary">${escapeHtml(m.patient)}</span><span class="cell-sub">Bed ${escapeHtml(m.bed)}</span></td><td class="cell-primary">${escapeHtml(m.med)}</td><td>${escapeHtml(m.dose)}</td><td class="mono">${escapeHtml(m.time)}</td><td>${pill(m.status)}${m.givenAt ? `<span class="cell-sub">${escapeHtml(m.givenAt)}</span>` : ''}</td><td>${m.status === 'Given' ? '—' : `<button type="button" class="btn btn-sm btn-teal" data-nr-give="${escapeHtml(m.id)}">Mark Given</button>`}</td></tr>`).join('')}</tbody>
          </table></div>
        </div>
      `;
    }

    if (section === 'instructions' || section === 'notes') {
      return `
        <div class="page-header">
          <div><h1 class="page-title">${section === 'notes' ? 'Shift Handover Notes' : 'Doctor Instructions'}</h1><p class="page-subtitle">Clinical orders and bedside observations.</p></div>
          ${section === 'notes' ? '<button type="button" class="btn btn-teal" id="nr-add-note">+ Add Shift Note</button>' : ''}
        </div>
        <div class="grid-2">
          <div class="bot-card"><h2 class="bot-card-title" style="margin-bottom:8px;">Doctor Instructions</h2>${DATA.doctorInstructions.map((i) => `<div class="due-item"><strong style="font-size:0.81rem;color:#143622;">${escapeHtml(i.patient)}</strong><div style="font-size:0.79rem;color:#415c49;margin:3px 0;">${escapeHtml(i.note)}</div><span class="cell-sub">${escapeHtml(i.by)} · ${escapeHtml(i.time)}</span></div>`).join('')}</div>
          <div class="bot-card"><h2 class="bot-card-title" style="margin-bottom:8px;">Nursing Notes</h2>${DATA.nursingNotes.map((n) => `<div class="due-item"><strong style="font-size:0.81rem;color:#143622;">${escapeHtml(n.patient)} (Bed ${escapeHtml(n.bed)})</strong><div style="font-size:0.79rem;color:#415c49;margin:3px 0;">${escapeHtml(n.note)}</div><span class="cell-sub">${escapeHtml(n.nurse)} · ${escapeHtml(n.time)}</span></div>`).join('')}</div>
        </div>
      `;
    }

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Nursing Ward Board <span class="badge warn no-dot" style="vertical-align:middle;margin-left:6px;">Optional Module</span></h1>
          <p class="page-subtitle">Bedside vitals (BP, Temp, Pulse, SpO₂), monitoring alerts, doctor instructions &amp; shift MAR.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn" id="nr-add-note">+ Shift Note</button>
          <button type="button" class="btn btn-teal" id="nr-vitals-btn">${ICONS.heart}<span>Record Vitals</span></button>
        </div>
      </div>

      <div class="role-kpi-4">
        ${roleKpi('Monitored Beds', String(DATA.patients.length), 'Active ward patients', [50, 56, 62, 60, 68, 70, 72], 'nk-1')}
        ${roleKpi('Pending MAR Doses', String(pendingMar.length), 'Next scheduled 10:00', [70, 60, 52, 48, 56, 44, 42], 'nk-2', '#b45309')}
        ${roleKpi('SpO₂ Alerts (<95%)', String(lowSpo2.length), lowSpo2[0] ? lowSpo2[0].ward : 'All normal', [20, 28, 45, 32, 24, 38, 30], 'nk-3', '#b91c1c')}
        ${roleKpi('Doctor Orders', String(DATA.doctorInstructions.length), 'Active instructions', [40, 46, 52, 50, 60, 64, 62], 'nk-4')}
      </div>

      <div class="bed-grid">
        ${DATA.patients.map((p) => {
          const spo2 = Number(p.vitals.spo2);
          const temp = Number(p.vitals.temp);
          const cls = spo2 < 94 ? 'is-critical' : spo2 < 96 || temp >= 100 ? 'is-observe' : '';
          const stateLbl = spo2 < 94 ? 'Critical' : spo2 < 96 || temp >= 100 ? 'Observe' : 'Stable';
          return `
            <div class="bed-card ${cls}">
              <div class="due-top">
                <div><strong style="font-size:0.88rem;color:#143622;">${escapeHtml(p.name)}</strong><div class="cell-sub">${escapeHtml(p.ward)}</div></div>
                ${pill(stateLbl)}
              </div>
              <div class="bed-vitals-mini">
                <div>BP<strong>${escapeHtml(p.vitals.bp)}</strong></div>
                <div>Temp<strong style="${temp >= 100 ? 'color:#b45309;' : ''}">${escapeHtml(p.vitals.temp)}°</strong></div>
                <div>Pulse<strong>${escapeHtml(p.vitals.pulse)}</strong></div>
                <div>SpO₂<strong style="${spo2 < 95 ? 'color:#b91c1c;' : ''}">${escapeHtml(p.vitals.spo2)}%</strong></div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid rgba(22,58,36,0.08);">
                <span class="cell-sub">${escapeHtml(p.doctor)}</span>
                <button type="button" class="btn btn-sm" data-nr-edit-vitals="${escapeHtml(p.uhid)}">Update</button>
              </div>
            </div>`;
        }).join('')}
      </div>

      <div class="grid-2">
        <div class="bot-card"><h2 class="bot-card-title" style="margin-bottom:8px;">Doctor Instructions</h2>${DATA.doctorInstructions.map((i) => `<div class="due-item"><strong style="font-size:0.8rem;color:#143622;">${escapeHtml(i.patient)}</strong><div style="font-size:0.78rem;color:#415c49;margin:2px 0;">${escapeHtml(i.note)}</div><span class="cell-sub">${escapeHtml(i.by)} · ${escapeHtml(i.time)}</span></div>`).join('')}</div>
        <div class="bot-card">
          <div class="bot-card-head"><h2 class="bot-card-title">Shift MAR Timeline</h2><button type="button" class="text-btn" data-nav-role="nursing" data-nav-sec="mar">Full MAR →</button></div>
          ${DATA.marList.slice(0, 4).map((m) => `<div class="due-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><div><strong style="font-size:0.8rem;color:#143622;">${escapeHtml(m.med)}</strong><div class="cell-sub">${escapeHtml(m.patient)} · Bed ${escapeHtml(m.bed)} · ${escapeHtml(m.time)}</div></div>${m.status === 'Given' ? pill('Given') : `<button type="button" class="btn btn-sm btn-teal" data-nr-give="${escapeHtml(m.id)}">Give</button>`}</div>`).join('')}
        </div>
      </div>
    `;
  }

  function bindEvents(role, root, rerender, openModal, closeModal, toast) {
    // Reception handlers
    if (role === 'reception') {
      const phoneInp = document.getElementById('rc-phone-input');
      const warnEl = document.getElementById('rc-dup-warn');
      if (phoneInp && warnEl) {
        phoneInp.addEventListener('input', () => {
          const val = phoneInp.value.replace(/\D/g, '').slice(-6);
          const match = val.length >= 6 && DATA.patients.find((p) => p.phone.replace(/\D/g, '').includes(val));
          if (match) { warnEl.textContent = `Possible duplicate: ${match.name} (${match.uhid})`; warnEl.style.display = 'block'; }
          else warnEl.style.display = 'none';
        });
      }
      const docSel = document.getElementById('rc-doc-select');
      const vtSel = document.getElementById('rc-visit-type');
      const feeEl = document.getElementById('rc-fee-preview');
      const updateFee = () => { if (docSel && vtSel && feeEl) feeEl.textContent = formatINR(docFee(docSel.value, vtSel.value === 'followup')); };
      if (docSel) docSel.addEventListener('change', updateFee);
      if (vtSel) vtSel.addEventListener('change', updateFee);
      updateFee();

      const regForm = document.getElementById('rc-reg-form');
      if (regForm) regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(regForm);
        const seq = 1042 + DATA.patients.length;
        const uhid = `UHID-YPC-2026-${seq}`;
        const opd = `OPD-0${18 + DATA.patients.length}`;
        const fee = docFee(fd.get('doctor'), fd.get('visitType') === 'followup');
        const abhaVal = (fd.get('abha') || '').trim();
        DATA.patients.unshift({
          uhid, opd, name: fd.get('name').trim(), age: Number(fd.get('age')) || 30,
          gender: fd.get('gender'), phone: fd.get('phone').trim(),
          abha: abhaVal || 'Pending KYC', abhaStatus: abhaVal ? 'Linked' : 'Pending',
          dept: fd.get('dept'), doctor: fd.get('doctor'), visitTime: 'Just now',
          status: 'Waiting', ward: 'OPD Waiting', complaint: fd.get('complaint').trim() || 'OPD consultation',
          history: ['New registration'], vitals: { bp: '120/80', temp: '98.6', pulse: '76', spo2: '99' },
        });
        if (fd.get('autoBill')) {
          DATA.invoices.unshift({ id: `INV-2026-${4106 + DATA.invoices.length}`, patient: fd.get('name').trim(), uhid, type: 'OPD Consultation', items: `${fd.get('visitType') === 'followup' ? 'Follow-up' : 'New OPD'} (${formatINR(fee)})`, amount: fee, paid: 0, mode: '—', date: '25 Dec 2026', status: 'Pending' });
        }
        openModal('OPD Token Slip', `<div class="print-doc">${printHeader('OPD TOKEN SLIP', uhid)}<div class="print-token-big">${opd}</div><div class="form-grid"><div><span class="cell-sub">Patient</span><strong>${escapeHtml(fd.get('name'))}</strong></div><div><span class="cell-sub">Doctor</span><strong>${escapeHtml(fd.get('doctor'))}</strong></div><div><span class="cell-sub">Department</span><strong>${escapeHtml(fd.get('dept'))}</strong></div><div><span class="cell-sub">Consultation Fee</span><strong class="mono">${formatINR(fee)}</strong></div></div></div>`, `<button type="button" class="btn" data-close-modal>Close</button><button type="button" class="btn btn-primary" onclick="window.print()">${ICONS.print}<span>Print Token</span></button>`);
        toast(`Registered ${fd.get('name')} — ${opd}`);
      });

      root.querySelectorAll('[data-rc-token]').forEach((b) => b.addEventListener('click', () => {
        const pt = DATA.patients.find((p) => p.uhid === b.getAttribute('data-rc-token'));
        if (!pt) return;
        openModal('OPD Token Slip', `<div class="print-doc">${printHeader('OPD TOKEN SLIP', pt.uhid)}<div class="print-token-big">${escapeHtml(pt.opd)}</div><div class="form-grid"><div><span class="cell-sub">Patient</span><strong>${escapeHtml(pt.name)}</strong></div><div><span class="cell-sub">Doctor</span><strong>${escapeHtml(pt.doctor)}</strong></div><div><span class="cell-sub">ABHA</span><strong class="mono">${escapeHtml(pt.abha)}</strong></div><div><span class="cell-sub">Status</span>${pill(pt.status)}</div></div></div>`, `<button type="button" class="btn" data-close-modal>Close</button><button type="button" class="btn btn-primary" onclick="window.print()">${ICONS.print}<span>Print Token</span></button>`);
      }));

      root.querySelectorAll('[data-rc-link-abha]').forEach((b) => b.addEventListener('click', () => {
        const pt = DATA.patients.find((p) => p.uhid === b.getAttribute('data-rc-link-abha'));
        if (!pt) return;
        pt.abha = `91-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`;
        pt.abhaStatus = 'Linked';
        toast(`Mock ABHA linked for ${pt.name}.`);
        rerender();
      }));

      root.querySelectorAll('[data-rc-checkin]').forEach((b) => b.addEventListener('click', () => {
        DATA.appointments[Number(b.getAttribute('data-rc-checkin'))].status = 'Checked In';
        toast('Patient checked in to OPD queue.');
        rerender();
      }));
    }

    // Doctor handlers
    if (role === 'doctor') {
      root.querySelectorAll('[data-dr-select]').forEach((b) => b.addEventListener('click', () => {
        window.YopacHMSState.selectedPatient = b.getAttribute('data-dr-select');
        rerender();
      }));
      const cForm = document.getElementById('dr-consult-form');
      if (cForm) cForm.addEventListener('submit', (e) => { e.preventDefault(); toast('Diagnosis & consultation note saved (mock).'); cForm.reset(); });

      const pt = DATA.patients.find((p) => p.uhid === window.YopacHMSState.selectedPatient) || DATA.patients[0];
      const rxBtn = document.getElementById('dr-rx-btn');
      if (rxBtn) rxBtn.addEventListener('click', () => {
        const meds = H?.medicines || [];
        openModal(`Smart Rx Builder — ${pt.name}`, `<form id="dr-rx-form" class="form-grid">
          <div class="form-field span-2"><label>Select from Medicine Master</label><select class="select" name="pick">${meds.map((m) => `<option value="${escapeHtml(m.brand)} (${m.tabsPerStrip})">${escapeHtml(m.generic)} — ${escapeHtml(m.brand)} (₹${m.sellingPrice}/strip)</option>`).join('')}</select></div>
          <div class="form-field span-2"><label>Additional Medications / Dosage</label><textarea class="textarea" name="extra" placeholder="1-0-1 after food for 5 days"></textarea></div>
          <div class="form-field"><label>Est. Total (₹)</label><input class="input mono" name="total" type="number" value="240"/></div>
        </form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="dr-rx-form" class="btn btn-teal">Send to Pharmacy</button>`);
        document.getElementById('dr-rx-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          DATA.pharmacyRx.unshift({ id: `RX-${885 + DATA.pharmacyRx.length}`, patient: pt.name, uhid: pt.uhid, doctor: pt.doctor, meds: `${fd.get('pick')}${fd.get('extra') ? ', ' + fd.get('extra').trim() : ''}`, total: Number(fd.get('total')) || 200, status: 'Pending' });
          closeModal(); toast(`Prescription sent to Pharmacy for ${pt.name}.`); rerender();
        });
      });

      const orderBtn = document.getElementById('dr-order-btn');
      if (orderBtn) orderBtn.addEventListener('click', () => {
        const tests = H?.labCatalogue || [];
        openModal(`Order Lab / Radiology — ${pt.name}`, `<form id="dr-ord-form" class="form-grid">
          <div class="form-field span-2"><label>Investigation (Live Catalogue Tariff)</label><select class="select" name="test">${tests.map((t) => `<option value="${escapeHtml(t.name)}">${escapeHtml(t.code)} · ${escapeHtml(t.name)} (${formatINR(t.price)})</option>`).join('')}</select></div>
          <div class="form-field"><label>Priority</label><select class="select" name="priority"><option>Normal</option><option>Urgent</option><option>STAT</option></select></div>
        </form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="dr-ord-form" class="btn btn-teal">Submit Lab Order</button>`);
        document.getElementById('dr-ord-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          DATA.labOrders.unshift({ id: `LAB-${2607 + DATA.labOrders.length}`, sampleId: `SMP-${9050 + DATA.labOrders.length}`, patient: pt.name, uhid: pt.uhid, doctor: pt.doctor, test: fd.get('test'), category: 'OPD Ordered', sampleType: 'Pending Collection', priority: fd.get('priority'), status: 'Requested', requestedAt: 'Just now', params: [{ name: 'Result', value: '', unit: '—', range: 'Ref', flag: 'Pending' }] });
          closeModal(); toast(`Order sent to Laboratory for ${pt.name}.`); rerender();
        });
      });

      const prRx = document.getElementById('dr-print-rx');
      if (prRx) prRx.addEventListener('click', () => {
        const rx = DATA.pharmacyRx.find((r) => r.patient === pt.name) || DATA.pharmacyRx[0];
        openModal('Prescription (Rx) Preview', `<div class="print-doc">${printHeader('PRESCRIPTION (Rx)', rx.id)}<div style="margin-bottom:10px;font-size:0.84rem;"><strong>Patient:</strong> ${escapeHtml(pt.name)} (${pt.age}y ${escapeHtml(pt.gender)}) · <span class="mono">${escapeHtml(pt.uhid)}</span></div><div style="padding:12px;border-radius:10px;background:#f4f8f1;font-size:0.84rem;"><strong>℞</strong> &nbsp;${escapeHtml(rx.meds)}</div><div style="margin-top:16px;text-align:right;font-size:0.78rem;color:#475569;"><strong>${escapeHtml(pt.doctor)}</strong><br/>Digital Preview Signature</div></div>`, `<button type="button" class="btn" data-close-modal>Close</button><button type="button" class="btn btn-primary" onclick="window.print()">${ICONS.print}<span>Print Rx</span></button>`);
      });

      root.querySelectorAll('#dr-followup-btn').forEach((b) => b.addEventListener('click', () => {
        openModal(`Schedule Follow-up — ${pt.name}`, `<form id="dr-fu-form" class="form-grid"><div class="form-field"><label>Date</label><input class="input" type="date" name="date" value="2027-01-02"/></div><div class="form-field"><label>Priority</label><select class="select" name="priority"><option>Normal</option><option>Routine</option><option>High</option></select></div><div class="form-field span-2"><label>Reason</label><input class="input" name="reason" required value="Post-lab report review"/></div></form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="dr-fu-form" class="btn btn-teal">Save Follow-up</button>`);
        document.getElementById('dr-fu-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          DATA.doctorFollowups.unshift({ patient: pt.name, uhid: pt.uhid, date: fd.get('date'), reason: fd.get('reason'), priority: fd.get('priority') });
          closeModal(); toast(`Follow-up scheduled for ${pt.name}.`); rerender();
        });
      }));
    }

    // Nursing handlers
    if (role === 'nursing') {
      root.querySelectorAll('[data-nr-give]').forEach((b) => b.addEventListener('click', () => {
        const m = DATA.marList.find((x) => x.id === b.getAttribute('data-nr-give'));
        if (m) { m.status = 'Given'; m.givenAt = 'Just now'; toast(`Administered ${m.med} to ${m.patient}.`); rerender(); }
      }));
      const openVit = (uhid) => {
        const pt = DATA.patients.find((p) => p.uhid === uhid) || DATA.patients[2];
        openModal(`Update Vitals — ${pt.name}`, `<form id="nr-vit-form" class="form-grid"><div class="form-field"><label>Blood Pressure</label><input class="input mono" name="bp" value="${escapeHtml(pt.vitals.bp)}"/></div><div class="form-field"><label>Temperature (°F)</label><input class="input mono" name="temp" value="${escapeHtml(pt.vitals.temp)}"/></div><div class="form-field"><label>Pulse (bpm)</label><input class="input mono" name="pulse" value="${escapeHtml(pt.vitals.pulse)}"/></div><div class="form-field"><label>SpO₂ (%)</label><input class="input mono" name="spo2" value="${escapeHtml(pt.vitals.spo2)}"/></div></form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="nr-vit-form" class="btn btn-teal">Save Vitals</button>`);
        document.getElementById('nr-vit-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          pt.vitals = { bp: fd.get('bp'), temp: fd.get('temp'), pulse: fd.get('pulse'), spo2: fd.get('spo2') };
          closeModal(); toast(`Vitals saved for ${pt.name}.`); rerender();
        });
      };
      const vb = document.getElementById('nr-vitals-btn');
      if (vb) vb.addEventListener('click', () => openVit(DATA.patients[2].uhid));
      root.querySelectorAll('[data-nr-edit-vitals]').forEach((b) => b.addEventListener('click', () => openVit(b.getAttribute('data-nr-edit-vitals'))));
      root.querySelectorAll('#nr-add-note').forEach((b) => b.addEventListener('click', () => {
        openModal('Add Shift Handover Note', `<form id="nr-note-form" class="form-grid"><div class="form-field span-2"><label>Patient</label><select class="select" name="patient">${DATA.patients.map((p) => `<option>${escapeHtml(p.name)}</option>`).join('')}</select></div><div class="form-field span-2"><label>Observation *</label><textarea class="textarea" name="note" required placeholder="Shift observation..."></textarea></div></form>`, `<button type="button" class="btn" data-close-modal>Cancel</button><button type="submit" form="nr-note-form" class="btn btn-teal">Save Note</button>`);
        document.getElementById('nr-note-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          DATA.nursingNotes.unshift({ patient: fd.get('patient'), bed: 'Ward', nurse: 'Sr. Meera Joseph', time: 'Just now', note: fd.get('note').trim() });
          closeModal(); toast('Shift handover note added.'); rerender();
        });
      }));
    }
  }

  window.YopacRoleClinical = { renderReception, renderDoctor, renderNursing, bindEvents, printHeader };
})();
