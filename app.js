// js/app.js
// UI LAYER: turns data + logic into pages.
// How it works:
//  1. The URL hash (#/astronaut/dashboard) says which page to show.
//  2. render() builds that page as HTML text and puts it in <div id="app">.
//  3. Clicks on elements with data-action="..." are handled in one place (handleClick).
//  4. Anything the user saves goes to the browser's localStorage (store object below).

// ---------------------------------------------------------------
// 1. Storage: a safe wrapper around localStorage
// ---------------------------------------------------------------
const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem('beanovators.' + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('beanovators.' + key, JSON.stringify(value)); } catch (e) { /* storage blocked: app still works for this visit */ }
  },
  clearAll() {
    try {
      Object.keys(localStorage).filter((k) => k.indexOf('beanovators.') === 0).forEach((k) => localStorage.removeItem(k));
    } catch (e) { /* ignore */ }
  }
};

// Page state that does not need saving
const ui = { range: 7, metric: 'heartRate', loginTab: 'signin', loginRole: 'astronaut', loginError: '', formError: '' };

const ROLE_NAMES = { astronaut: 'Astronaut', surgeon: 'Doctor', general: 'General user' };
const SPECIALTY_NAMES = { physical: 'Flight surgeon (physical health)', mental: 'Psychologist (mental health)' };
const DOCTOR_TITLE = { physical: 'Flight surgeon', mental: 'Psychologist' };
// The two doctors: the flight surgeon looks after the body, the psychologist after the mind.
function mySpecialty() { const s = getSession(); return s && s.role === 'surgeon' && s.specialty === 'mental' ? 'mental' : 'physical'; }
function roleName(session) { return session.role === 'surgeon' ? DOCTOR_TITLE[session.specialty === 'mental' ? 'mental' : 'physical'] : ROLE_NAMES[session.role]; }
// Which alerts each doctor sees
const MENTAL_ALERT_IDS = ['stress-high', 'fatigue-high', 'sleep-short', 'disoriented', 'checkin-missing'];
function inMyDomain(a) {
  const s = getSession();
  if (!s || s.role !== 'surgeon') return true;
  return s.specialty === 'mental' ? MENTAL_ALERT_IDS.indexOf(a.id) !== -1 : a.id !== 'stress-high';
}

// ---------------------------------------------------------------
// 2. Reading data (simulated history + what the user saved)
// ---------------------------------------------------------------
function getSession() { return store.get('session', null); }

function getMember(id) { return CREW.find((m) => m.id === id); }

// The astronaut account always uses the simulated profile "nova".
const MY_ASTRONAUT_ID = 'nova';

// Simulated history with the user's own check-in for today applied on top.
function getHistory(memberId) {
  const base = JSON.parse(JSON.stringify(CREW_HISTORY[memberId]));
  const saved = store.get('checkins', {})[memberId];
  if (saved) {
    const today = base[base.length - 1];
    today.sleep = { hours: saved.hours, quality: saved.quality, fatigue: saved.fatigue };
    today.checkin = { mood: saved.mood, stress: saved.stress, note: saved.note, disoriented: !!saved.disoriented };
    today.enteredByUser = true;
  }
  return base;
}

function getAlerts(memberId) {
  const acked = store.get('acknowledged', {})[memberId] || [];
  return evaluateAlerts(getHistory(memberId)).map((a) => Object.assign({}, a, { acknowledged: acked.indexOf(a.id) !== -1 }));
}

function activeAlerts(memberId) { return getAlerts(memberId).filter((a) => !a.acknowledged && inMyDomain(a)); }

function sharesMood(memberId) {
  const prefs = store.get('shareMood', {});
  if (memberId in prefs) return prefs[memberId];
  return getMember(memberId).sharesMoodByDefault;
}

// General user's personal log (starts with clearly labelled sample entries)
function getPersonalLog() {
  const log = store.get('personalLog', null);
  if (log) return log;
  const sample = [
    { label: 'Mon', hours: 7.1, quality: 4, fatigue: 2, mood: 4, stress: 2, heartRate: 70, sample: true },
    { label: 'Tue', hours: 6.4, quality: 3, fatigue: 3, mood: 3, stress: 3, heartRate: 73, sample: true },
    { label: 'Wed', hours: 7.5, quality: 4, fatigue: 2, mood: 4, stress: 2, heartRate: 69, sample: true },
    { label: 'Thu', hours: 5.9, quality: 2, fatigue: 4, mood: 3, stress: 4, heartRate: 75, sample: true },
    { label: 'Fri', hours: 7.2, quality: 4, fatigue: 2, mood: 4, stress: 2, heartRate: 71, sample: true }
  ];
  return sample;
}

// ---------------------------------------------------------------
// 3. Small reusable UI pieces ("components")
// ---------------------------------------------------------------
const ICONS = {
  logo: '<svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true"><defs><radialGradient id="lg-core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6DA"/><stop offset="1" stop-color="#F7C873"/></radialGradient></defs><g class="logo-orbit"><ellipse cx="24" cy="24" rx="21" ry="9" stroke="#B69CFF" stroke-opacity=".7" stroke-width="1.5" transform="rotate(-28 24 24)"/><circle cx="43" cy="17" r="2" fill="#6FE7F2"/></g><path d="M22 14l2.6 6.6L31 23l-6.4 2.4L22 32l-2.6-6.6L13 23l6.4-2.4z" fill="url(#lg-core)"/><circle class="logo-suha" cx="34" cy="13" r="2.6" fill="#FFE3A8"/></svg>',
  pulse: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5B8DEF" stroke-width="2" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
  moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9B87F5" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  smile: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3FD0E0" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/></svg>',
  lock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
  warn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  info: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
};

// Cute original astronaut mascot. mood: 'happy' | 'calm' | 'concerned'
function mascot(mood, size) {
  // A cute human astronaut: white suit, round helmet, glass visor showing a friendly face.
  const w = size || 120;
  const mouths = {
    happy: '<path d="M73 86 Q80 93 87 86" stroke="#7A3B2E" stroke-width="2.6" stroke-linecap="round" fill="#E9787A"/>',
    calm: '<path d="M74 87 Q80 90 86 87" stroke="#7A3B2E" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
    concerned: '<path d="M74 89 Q80 84 86 89" stroke="#7A3B2E" stroke-width="2.6" stroke-linecap="round" fill="none"/>'
  };
  const brows = mood === 'concerned'
    ? '<path d="M64 66 L72 63 M96 66 L88 63" stroke="#4A2C22" stroke-width="2.4" stroke-linecap="round"/>'
    : '<path d="M64 64 Q68 61 72 63 M88 63 Q92 61 96 64" stroke="#4A2C22" stroke-width="2.2" stroke-linecap="round" fill="none"/>';
  const u = 'm' + Math.random().toString(36).slice(2, 7); // unique ids per drawing
  return '<svg class="mascot" width="' + w + '" height="' + Math.round(w * 1.12) + '" viewBox="0 0 160 180" role="img" aria-label="Suha mascot, a little astronaut">' +
    '<defs><linearGradient id="' + u + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3E0F5"/></linearGradient>' +
    '<radialGradient id="' + u + 'h" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".8" stop-color="#ECEAF8"/><stop offset="1" stop-color="#CFCBE6"/></radialGradient>' +
    '<linearGradient id="' + u + 'v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B2F6E" stop-opacity=".28"/><stop offset="1" stop-color="#0E1240" stop-opacity=".08"/></linearGradient>' +
    '<clipPath id="' + u + 'c"><ellipse cx="80" cy="74" rx="34" ry="27"/></clipPath></defs>' +
    '<g class="mascot-float">' +
    '<rect x="42" y="104" width="76" height="46" rx="16" fill="#D9D5EE"/>' +
    '<rect x="50" y="108" width="60" height="48" rx="22" fill="url(#' + u + 's)"/>' +
    '<path d="M54 112 Q80 122 106 112" stroke="#E8505B" stroke-width="6" stroke-linecap="round" fill="none"/>' +
    '<rect x="66" y="122" width="28" height="20" rx="6" fill="#4C6FE0"/><rect x="70" y="126" width="20" height="12" rx="3" fill="#2B3F9E"/>' +
    '<circle cx="75" cy="132" r="2.6" fill="#FFCB57"/><circle cx="85" cy="132" r="2.6" fill="#FFCB57"/>' +
    '<rect x="38" y="114" width="16" height="30" rx="8" fill="url(#' + u + 's)"/><rect x="38" y="136" width="16" height="7" rx="3" fill="#4C6FE0"/><circle cx="46" cy="147" r="7" fill="#F3F1FF" stroke="#CFCBE6"/>' +
    '<g class="mascot-arm"><rect x="106" y="98" width="16" height="30" rx="8" fill="url(#' + u + 's)" transform="rotate(-30 114 113)"/><circle cx="124" cy="96" r="7" fill="#F3F1FF" stroke="#CFCBE6"/></g>' +
    '<rect x="56" y="150" width="20" height="18" rx="9" fill="url(#' + u + 's)"/><rect x="84" y="150" width="20" height="18" rx="9" fill="url(#' + u + 's)"/>' +
    '<rect x="55" y="160" width="22" height="9" rx="4.5" fill="#4C6FE0"/><rect x="83" y="160" width="22" height="9" rx="4.5" fill="#4C6FE0"/>' +
    '<path class="mascot-heart" d="M101 128c-3-2.2-4.5-3.7-4.5-5.3 0-1.3 1-2.2 2.2-2.2.9 0 1.7.5 2.3 1.3.6-.8 1.4-1.3 2.3-1.3 1.2 0 2.2.9 2.2 2.2 0 1.6-1.5 3.1-4.5 5.3z" fill="#FF6F9E"/>' +
    '<circle cx="80" cy="68" r="50" fill="url(#' + u + 'h)" stroke="#CFCBE6"/>' +
    '<circle cx="31" cy="72" r="9" fill="#4C6FE0"/><circle cx="129" cy="72" r="9" fill="#4C6FE0"/><circle cx="31" cy="72" r="4" fill="#7E97F0"/><circle cx="129" cy="72" r="4" fill="#7E97F0"/>' +
    '<ellipse cx="80" cy="74" rx="38" ry="31" fill="#D9D5EE"/>' +
    '<ellipse cx="80" cy="74" rx="34" ry="27" fill="#26285E"/>' +
    '<g clip-path="url(#' + u + 'c)">' +
    '<ellipse cx="80" cy="80" rx="25" ry="24" fill="#F5CDB0"/>' +
    '<path d="M55 72 Q56 50 80 50 Q104 50 105 72 Q98 60 88 62 Q84 56 76 60 Q66 58 55 72Z" fill="#4A2C22"/>' +
    brows +
    '<g class="mascot-eyes"><ellipse cx="69" cy="74" rx="3.6" ry="4.4" fill="#2A1A14"/><ellipse cx="91" cy="74" rx="3.6" ry="4.4" fill="#2A1A14"/>' +
    '<circle cx="70.3" cy="72.4" r="1.3" fill="#fff"/><circle cx="92.3" cy="72.4" r="1.3" fill="#fff"/></g>' +
    '<ellipse cx="63" cy="83" rx="4.5" ry="2.8" fill="#FF8FA3" opacity=".7"/><ellipse cx="97" cy="83" rx="4.5" ry="2.8" fill="#FF8FA3" opacity=".7"/>' +
    (mouths[mood] || mouths.happy) +
    '<ellipse cx="80" cy="74" rx="34" ry="27" fill="url(#' + u + 'v)"/>' +
    '</g>' +
    '<path d="M54 64 Q60 50 76 48" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round" fill="none"/>' +
    '<circle cx="104" cy="58" r="2" fill="#fff" opacity=".8"/><circle cx="99" cy="64" r="1.2" fill="#fff" opacity=".7"/>' +
    '<path class="mascot-star" d="M80 22l1.8 4.2L86 28l-4.2 1.8L80 34l-1.8-4.2L74 28l4.2-1.8z" fill="#FFCB57"/>' +
    '</g></svg>';
}

const NAV_ICONS = {
  'Dashboard': '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
  'Daily check-in': '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  'Physical health': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  'Sleep & fatigue': '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  'Mood & wellbeing': '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  'Alerts': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'Crew alerts': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'Crew overview': '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 12 0v1"/><circle cx="17" cy="9" r="3"/><path d="M16 15a5 5 0 0 1 6 5v1"/>',
  'Home': '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  'Log today': '<path d="M12 5v14M5 12h14"/>',
  'NASA space hazards': '<path d="M12 2l2.9 6.9L22 10l-5.5 4.6L18 22l-6-3.7L6 22l1.5-7.4L2 10l7.1-1.1z"/>',
  'Wasl · Medical team': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'Wasl messages': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'Crew & chat': '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 12 0v1"/><path d="M16 4h6v5h-3l-3 2z"/>',
  'Crew tracker': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  'Weekly report': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  'Devices': '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V2h6v4M9 18v4h6v-4M12 10v2l1.5 1"/>',
  'Crew wellbeing': '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  'Wellbeing alerts': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'Space Academy': '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  'Space games': '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v4M5 13h4M15 12h.01M18 14h.01"/>',
  'About & data': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'
};

function navIcon(label) {
  return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (NAV_ICONS[label] || '') + '</svg>';
}

// Animated night sky behind every page (built once)
function buildSky() {
  if (document.querySelector('.sky')) return;
  const sky = document.createElement('div');
  sky.className = 'sky';
  sky.setAttribute('aria-hidden', 'true');
  let html = '<div class="nebula a"></div><div class="nebula b"></div><div class="shooting"></div><div class="shooting two"></div>';
  const rand = makeRandom(2026);
  for (let i = 0; i < 140; i++) {
    const size = (rand() * 2 + 0.6).toFixed(1);
    const gold = rand() < 0.06 ? ' gold' : '';
    html += '<span class="star' + gold + '" style="left:' + (rand() * 100).toFixed(2) + '%;top:' + (rand() * 100).toFixed(2) + '%;width:' + size + 'px;height:' + size + 'px;--d:' + (2.5 + rand() * 4).toFixed(1) + 's;--delay:' + (rand() * 5).toFixed(1) + 's"></span>';
  }
  sky.innerHTML = html;
  document.body.prepend(sky);
}

// ---------- Emergency (SOS) and Wasl messages ----------
function nowUtc() { return new Date().toISOString().slice(11, 16) + ' UTC'; }
function getEmergency() { return store.get('emergency', null); }
// Two Wasl channels per astronaut: 'physical' (flight surgeon) and 'mental' (psychologist)
function chKey(ch) { return ch === 'mental' ? 'messagesPsy' : 'messages'; }
function chStarter(ch) { return JSON.parse(JSON.stringify(ch === 'mental' ? STARTER_MESSAGES_PSY : STARTER_MESSAGES)); }
function getMessages(memberId, ch) {
  ch = ch || mySpecialty();
  const all = store.get(chKey(ch), null) || chStarter(ch);
  return all[memberId] || [];
}
function addMessage(memberId, from, text, kind, ch) {
  ch = ch || mySpecialty();
  const all = store.get(chKey(ch), null) || chStarter(ch);
  all[memberId] = (all[memberId] || []).concat({ from: from, text: text, time: nowUtc(), kind: kind || '', arriveAt: marsArriveAt() });
  store.set(chKey(ch), all);
}
function openConsults(ch) {
  return CREW.filter((m) => {
    const msgs = getMessages(m.id, ch);
    const lastConsult = msgs.map((x, i) => (x.kind === 'consult' ? i : -1)).filter((i) => i >= 0).pop();
    return lastConsult !== undefined && !msgs.slice(lastConsult + 1).some((x) => x.from === 'surgeon');
  });
}
function memberStatus(id) {
  const em = getEmergency();
  return overallStatus(activeAlerts(id), em && em.memberId === id && em.status !== 'resolved');
}
const STATUS_TEXT = { green: 'All clear', yellow: 'Watch closely', red: 'Needs medical attention' };
const STATUS_HINT = {
  green: 'Readings are within your demo ranges.',
  yellow: 'A faint sign needs a closer look. No emergency.',
  red: 'The medical team has been alerted automatically.'
};
function statusLight(status) {
  return '<span class="light light-' + status + '" aria-hidden="true"></span>';
}
function statusPill(status) {
  return '<span class="chip chip-' + (status === 'green' ? 'ok' : status === 'yellow' ? 'attention' : 'contact') + '">' + statusLight(status) + t(STATUS_TEXT[status]) + '</span>';
}

const SEVERITY_LABEL = { contact: 'Contact medical team', attention: 'Attention', info: 'Info', ok: 'In range' };

function chip(kind, text, icon) {
  return '<span class="chip chip-' + kind + '">' + (icon || '') + escapeHtml(text) + '</span>';
}

function statusChip(severity) {
  if (severity === 'ok') return chip('ok', 'In range', ICONS.check);
  if (severity === 'info') return chip('info', 'Info', ICONS.info);
  return chip(severity, SEVERITY_LABEL[severity], ICONS.warn);
}

function stat(label, value, unit) {
  return '<div><div class="stat-label">' + escapeHtml(label) + '</div><div class="stat-value">' + escapeHtml(value) +
    '<span class="stat-unit"> ' + escapeHtml(unit) + '</span></div></div>';
}

function rangeToggle() {
  return '<div class="segmented" role="group" aria-label="Time range">' +
    '<button type="button" data-action="range" data-value="7" aria-pressed="' + (ui.range === 7) + '">7 days</button>' +
    '<button type="button" data-action="range" data-value="30" aria-pressed="' + (ui.range === 30) + '">30 days</button></div>';
}

function alertCard(a, memberId, canAck) {
  const risk = a.nasaRisk
    ? '<div class="small"><strong>NASA HRP risk:</strong> <a href="' + NASA_RESOURCES.risks.url + '" target="_blank" rel="noopener">' + escapeHtml(a.nasaRisk) + '</a></div>'
    : '';
  const ack = canAck && !a.acknowledged
    ? '<button type="button" class="btn btn-small btn-warn" data-action="ack" data-member="' + memberId + '" data-alert="' + a.id + '">Acknowledge</button>'
    : (a.acknowledged ? chip('neutral', 'Acknowledged', ICONS.check) : '');
  return '<article class="alert alert-' + a.severity + '">' +
    '<div class="alert-sev ' + a.severity + '">' + (a.severity === 'info' ? ICONS.info : ICONS.warn) + escapeHtml(SEVERITY_LABEL[a.severity]) + '</div>' +
    '<div class="alert-title">' + escapeHtml(a.title) + '</div>' +
    '<div class="small"><strong>Why:</strong> ' + escapeHtml(a.why) + '</div>' +
    '<div class="small"><strong>Suggestion:</strong> ' + escapeHtml(a.suggestion) + '</div>' +
    risk +
    '<div class="alert-actions">' + ack + chip('sim', 'Demo rule · simulated data') + '</div></article>';
}

function sliceRange(history) { return history.slice(-ui.range); }

function vitalPoints(history, key) {
  return sliceRange(history).filter((d) => d.vitals).map((d) => ({ label: 'D' + d.day, value: d.vitals[key] }));
}

// ---------------------------------------------------------------
// 4. Page shell: top bar, demo banner, side menu
// ---------------------------------------------------------------
function navFor(role) {
  if (role === 'astronaut') {
    const n = activeAlerts(MY_ASTRONAUT_ID).length;
    return [
      ['#/astronaut/dashboard', 'Dashboard'], ['#/astronaut/checkin', 'Daily check-in'],
      ['#/astronaut/physical', 'Physical health'], ['#/astronaut/sleep', 'Sleep & fatigue'],
      ['#/astronaut/mood', 'Mood & wellbeing'], ['#/astronaut/alerts', 'Alerts', n], ['#/astronaut/wasl', 'Wasl · Medical team'], ['#/astronaut/crew', 'Crew & chat'], ['#/astronaut/devices', 'Devices'], ['#/astronaut/tracker', 'Crew tracker'], ['#/astronaut/report', 'Weekly report'],
      ['sep'], ['#/astronaut/hazards', 'NASA space hazards'], ['#/astronaut/about', 'About & data']
    ];
  }
  if (role === 'surgeon') {
    const n = CREW.reduce((sum, m) => sum + activeAlerts(m.id).length, 0);
    return [
      ['#/surgeon/crew', mySpecialty() === 'mental' ? 'Crew wellbeing' : 'Crew overview'], ['#/surgeon/alerts', mySpecialty() === 'mental' ? 'Wellbeing alerts' : 'Crew alerts', n], ['#/surgeon/wasl', 'Wasl messages', openConsults().length], ['#/surgeon/tracker', 'Crew tracker'], ['#/surgeon/report', 'Weekly report'],
      ['sep'], ['#/surgeon/hazards', 'NASA space hazards'], ['#/surgeon/about', 'About & data']
    ];
  }
  return [
    ['#/general/home', 'Home'], ['#/general/academy', 'Space Academy'], ['#/general/games', 'Space games'], ['#/general/checkin', 'Log today'],
    ['sep'], ['#/general/hazards', 'NASA space hazards'], ['#/general/about', 'About & data']
  ];
}

function shell(session, content) {
  const route = location.hash;
  const nav = navFor(session.role).map((item) => {
    if (item[0] === 'sep') return '<div class="nav-sep"></div>';
    const active = route.indexOf(item[0]) === 0 ? ' active' : '';
    const badge = item[2] ? '<span class="count">' + item[2] + '</span>' : '';
    return '<a class="nav-link' + active + '" href="' + item[0] + '"' + (active ? ' aria-current="page"' : '') + '>' + navIcon(item[1]) + '<span class="label" dir="auto">' + escapeHtml(t(item[1])) + '</span>' + badge + '</a>';
  }).join('');
  const initials = (session.name || '?').replace(/^(Cmdr|Dr)\.\s*/, '').split(' ').filter((w) => /^[A-Za-z]/.test(w)).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const missionPill = session.role === 'general' ? '' : '<span class="pill"><span class="dot"></span>Mission ' + MISSION.code + ' · Day ' + MISSION.currentDay + '</span>';
  return '<header class="topbar"><div class="brand">' + ICONS.logo +
    '<div><div class="brand-name">Suha</div><div class="brand-sub">' + t('See the faint signs early') + '</div></div></div>' +
    '<div class="topbar-right">' + missionPill + (session.role === 'general' ? '' : marsToggle()) + langToggle() +
    '<div class="user"><div class="avatar">' + escapeHtml(initials) + '</div><div><div class="user-name">' + escapeHtml(session.name) +
    '</div><div class="user-role">' + escapeHtml(roleName(session)) + '</div></div></div>' +
    (session.role === 'astronaut' ? '<button type="button" class="btn btn-small btn-sos" data-action="sos-open" aria-label="Emergency SOS">SOS</button>' : '') +
    '<button type="button" class="btn btn-small btn-ghost" data-action="logout">' + t('Sign out') + '</button></div></header>' + emergencyBanner(session) + marsBanner() +
    '<div class="demo-banner" role="note">' + ICONS.info + '<span><strong>Demo mode:</strong> all readings are simulated and are not real astronaut measurements. This app does not diagnose or treat.</span></div>' +
    '<div class="layout"><nav class="sidenav" aria-label="Main">' + nav + '</nav><main class="main" id="main">' + content +
    '<footer class="footer">Suha by Team Beanovators · Prototype for NASA Space Apps Challenge 2026 · Not a medical device · All data is simulated</footer></main></div>' +
    (ui.modal === 'sos' ? sosModal() : '') + '<div id="agent-root">' + agentPanel(session) + '</div>';
}

function emergencyBanner(session) {
  const em = getEmergency();
  if (!em || em.status === 'resolved') return '';
  const m = getMember(em.memberId);
  const near = em.nearestId ? getMember(em.nearestId).name + ' (' + em.nearestDist + ' m) notified' : '';
  if (em.type === 'signal') {
    if (session.role === 'surgeon') {
      return '<div class="sos-banner" role="alert"><span class="sos-dot"></span><div><strong>Signal lost: ' + escapeHtml(m.name) + '</strong> · last seen ' + em.time + ' · ' + escapeHtml(em.location) +
        ' · Nearest crewmate ' + escapeHtml(near) + ' · Mission Control notified (simulated) · Sent automatically</div><a class="btn btn-small btn-light" href="#/surgeon/tracker">Open tracker</a></div>';
    }
    if (session.role === 'astronaut') {
      const meNearest = em.nearestId === MY_ASTRONAUT_ID;
      return '<div class="sos-banner" role="alert"><span class="sos-dot"></span><div><strong>Crew alert: ' + escapeHtml(m.name) + '’s signal was lost</strong> at ' + em.time + ', ' + escapeHtml(em.location) + '. ' +
        (meNearest ? 'You are the nearest crewmate (' + em.nearestDist + ' m). ' : '') + 'Flight surgeon and Mission Control were notified automatically (simulated).' + marsNote() + '</div><a class="btn btn-small btn-light" href="#/astronaut/tracker">Open tracker</a></div>';
    }
    return '';
  }
  if (session.role === 'surgeon') {
    return '<div class="sos-banner" role="alert"><span class="sos-dot"></span><div><strong>SOS from ' + escapeHtml(m.name) + '</strong> · ' + em.time + ' · Location: ' + escapeHtml(em.location) +
      ' · HR ' + em.heartRate + ' bpm · SpO2 ' + em.spo2 + '%' + (near ? ' · Nearest crewmate ' + escapeHtml(near) : '') + (em.status === 'acknowledged' ? ' · <em>You are responding</em>' : ' · Top priority') + '</div>' +
      (em.status === 'active' ? '<button type="button" class="btn btn-small btn-light" data-action="sos-ack">Respond now</button>' : '<a class="btn btn-small btn-light" href="#/surgeon/member/' + em.memberId + '">Open ' + escapeHtml(m.name) + '</a>') + '</div>';
  }
  if (session.role === 'astronaut' && em.memberId === MY_ASTRONAUT_ID) {
    return '<div class="sos-banner" role="alert"><span class="sos-dot"></span><div><strong>' + (em.status === 'acknowledged' ? 'The flight surgeon is responding.' : 'Emergency sent at ' + em.time + '.') + '</strong> Medical team and Mission Control were notified (simulated). Location shared: ' + escapeHtml(em.location) + '.' + (near ? ' Nearest crewmate ' + escapeHtml(near) + '.' : '') + marsNote() + '</div>' +
      '<button type="button" class="btn btn-small btn-light" data-action="sos-safe">I am safe now</button></div>';
  }
  return '';
}

// ---------- Crew tracker: positions from wearable beacons (simulated) ----------
function trackerState() { return store.get('tracker', { lost: null }); }

function crewPosition(id) {
  const t = trackerState();
  if (t.lost === id) return { x: EVA_LAST_KNOWN_X, signal: 0, lost: true, where: 'Outside, near the Airlock (last known)' };
  const p = CREW_POSITIONS[id];
  const mod = MODULES.find((m) => m.id === p.module);
  return { x: mod.x + p.offset, signal: p.signal, lost: false, where: mod.name };
}

function distanceM(a, b) { return Math.round(Math.abs(crewPosition(a).x - crewPosition(b).x)); }

function nearestCrewmate(id) {
  return CREW.filter((m) => m.id !== id && !crewPosition(m.id).lost)
    .map((m) => ({ member: m, dist: distanceM(id, m.id) }))
    .sort((a, b) => a.dist - b.dist)[0];
}

function signalBars(sig) {
  const n = sig >= 85 ? 4 : sig >= 60 ? 3 : sig >= 30 ? 2 : sig > 0 ? 1 : 0;
  let html = '<span class="bars" role="img" aria-label="Signal ' + sig + '%">';
  for (let i = 1; i <= 4; i++) html += '<i class="' + (i <= n ? 'on' : '') + (n === 0 ? ' lost' : '') + '" style="height:' + (4 + i * 4) + 'px"></i>';
  return html + '</span>';
}

function trackerMap() {
  const px = (m) => 200 + m * 12;
  const cy = 150;
  const yOff = { nova: -16, idris: 18, lyra: 0 };
  let svg = '<svg viewBox="0 0 760 300" class="tracker-map" role="img" aria-label="Station map with crew positions from wearable beacons">' +
    '<defs><radialGradient id="sweepG" cx="0" cy="0" r="1"><stop offset="0" stop-color="#6FE7F2" stop-opacity=".35"/><stop offset="1" stop-color="#6FE7F2" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="420" cy="150" rx="330" ry="130" fill="none" stroke="#6FE7F2" stroke-opacity=".25" stroke-dasharray="4 8"/>' +
    '<text x="700" y="40" class="map-label" text-anchor="end">Beacon range</text>' +
    '<g class="a-sweep" style="transform-origin:420px 150px"><path d="M420 150 L750 150 A330 130 0 0 0 690 70 Z" fill="url(#sweepG)"/></g>' +
    '<rect x="' + (px(9) - 60) + '" y="40" width="120" height="44" rx="4" fill="#2D3F99" stroke="#6F86FF"/><rect x="' + (px(9) - 60) + '" y="216" width="120" height="44" rx="4" fill="#2D3F99" stroke="#6F86FF"/>' +
    '<path d="M' + px(9) + ' 84 V116 M' + px(9) + ' 184 V216" stroke="#9FB6FF" stroke-width="3"/>' +
    '<path d="M' + (px(9) - 60) + ' 62 H' + (px(9) + 60) + ' M' + (px(9) - 60) + ' 238 H' + (px(9) + 60) + '" stroke="#6F86FF" stroke-width="1"/>' +
    '<rect x="' + px(0) + '" y="140" width="' + (px(37) - px(0)) + '" height="20" fill="#3B3570"/>';
  MODULES.forEach((m) => {
    const w = m.id === 'node' ? 60 : 88;
    svg += '<g class="module"><rect x="' + (px(m.x) - w / 2) + '" y="' + (cy - 36) + '" width="' + w + '" height="72" rx="' + (m.id === 'airlock' ? 30 : 16) + '" fill="#E7E3FF" fill-opacity=".14" stroke="#CFC8FF" stroke-opacity=".7"/>' +
      '<text x="' + px(m.x) + '" y="' + (cy + 54) + '" text-anchor="middle" class="map-label">' + escapeHtml(m.name.replace(' module', '')) + '</text></g>';
  });
  svg += '<text x="' + (px(EVA_LAST_KNOWN_X) - 10) + '" y="62" class="map-label" text-anchor="middle">Outside (EVA)</text>';
  CREW.forEach((m) => {
    const pos = crewPosition(m.id);
    const x = px(pos.x);
    const y = cy + (yOff[m.id] || 0);
    if (pos.lost) {
      svg += '<line x1="' + px(0) + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="#FF5266" stroke-dasharray="4 5"/>' +
        '<g class="a-lost"><circle cx="' + x + '" cy="' + y + '" r="22" fill="#FF5266" fill-opacity=".2" stroke="#FF5266" stroke-dasharray="4 4"/>' +
        '<text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" class="map-q">?</text></g>' +
        '<text x="' + x + '" y="' + (y + 40) + '" text-anchor="middle" class="map-lost">' + escapeHtml(m.name) + ': signal lost</text>';
    } else {
      svg += '<circle class="a-ping" cx="' + x + '" cy="' + y + '" r="12" fill="none" stroke="#6FE7F2"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="13" fill="url(#sweepG)"/><circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (m.id === MY_ASTRONAUT_ID ? '#F7C873' : '#B69CFF') + '" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" class="map-init">' + m.initials + '</text>';
    }
  });
  return svg + '</svg>';
}

function viewTracker(role) {
  const t = trackerState();
  const rows = CREW.map((m) => {
    const pos = crewPosition(m.id);
    const near = nearestCrewmate(m.id);
    return '<div class="crew-row' + (pos.lost ? ' lost' : '') + '"><span class="mini-avatar">' + m.initials + '</span><div class="grow"><strong>' + escapeHtml(m.name) + '</strong>' + (m.id === MY_ASTRONAUT_ID && role === 'astronaut' ? ' <span class="muted">(you)</span>' : '') +
      '<div class="muted">' + escapeHtml(pos.where) + (near ? ' · nearest: ' + escapeHtml(near.member.name) + ' (' + near.dist + ' m)' : '') + '</div></div>' +
      signalBars(pos.signal) + '<span class="sig">' + (pos.lost ? 'Lost' : pos.signal + '%') + '</span>' + statusPill(memberStatus(m.id)) + '</div>';
  }).join('');
  const button = t.lost
    ? '<button type="button" class="btn btn-ghost" data-action="restore-signal">Restore Lyra’s signal</button>'
    : '<button type="button" class="btn btn-sos-big" data-action="sim-lost">Simulate signal loss during a spacewalk</button>';
  return '<section class="tracker-card"><div class="tracker-head"><div><div class="eyebrow">Crew tracker · beacons in watch and suit</div><h1 class="title-grad">Where is everyone?</h1>' +
    '<p class="lead">Each astronaut’s watch and suit send a short-range signal. If a signal is lost, Suha raises the alarm by itself.</p></div>' + button + '</div>' +
    trackerMap() + '<p class="muted">Station map not to scale · Simulated beacon data</p></section>' +
    '<div class="row"><section class="card wide"><h2>Crew status</h2>' + rows + '</section>' +
    '<section class="card glow"><h2>When a signal is lost, Suha automatically…</h2><ol class="steps">' +
    '<li><b>Alerts the flight surgeon</b> with top priority</li><li><b>Notifies Mission Control</b> (simulated in this demo)</li>' +
    '<li><b>Tells the nearest crewmate</b> and how far away they are</li><li><b>Shares the last known location</b> and latest readings</li></ol>' +
    '<p class="small">The astronaut does not need to ask for help. This matters when they cannot.</p></section></div>';
}

// ---------- Crew directory and crew chat ----------
function getCrewChat() { return store.get('crewChat', null) || STARTER_CREW_CHAT.slice(); }
function addCrewChat(from, text) { store.set('crewChat', getCrewChat().concat({ from: from, text: text, time: nowUtc() })); }

function viewCrewPage() {
  const registered = store.get('accounts', []).filter((a) => a.role === 'astronaut');
  const near = nearestCrewmate(MY_ASTRONAUT_ID);
  const cards = CREW.map((m) => {
    const pos = crewPosition(m.id);
    const me = m.id === MY_ASTRONAUT_ID;
    return '<section class="card crew-card' + (pos.lost ? ' lost' : '') + '"><div class="card-head"><div class="card-title"><span class="mini-avatar big">' + m.initials + '</span><div><h3>' + escapeHtml(m.name) + (me ? ' <span class="muted">(you)</span>' : '') + '</h3><div class="muted">' + escapeHtml(m.role) + '</div></div></div>' + statusPill(memberStatus(m.id)) + '</div>' +
      '<div class="small">' + escapeHtml(pos.where) + '</div><div class="crew-sig">' + signalBars(pos.signal) + '<span class="muted">' + (pos.lost ? 'Signal lost' : (me ? 'Your beacon' : distanceM(MY_ASTRONAUT_ID, m.id) + ' m from you')) + '</span></div></section>';
  }).join('');
  const regList = registered.length
    ? '<ul class="list">' + registered.map((a) => '<li>' + ICONS.check + '<span class="small"><strong>' + escapeHtml(a.name) + '</strong> · registered in Suha · not yet assigned to this mission</span></li>').join('') + '</ul>'
    : '<p class="small">Astronauts who create an account in Suha appear here.</p>';
  const chat = getCrewChat().map((x) => {
    const who = x.from === 'suha' ? 'Suha (automatic)' : getMember(x.from).name;
    return '<div class="msg' + (x.from === MY_ASTRONAUT_ID ? ' mine' : '') + (x.from === 'suha' ? ' msg-auto' : '') + '"><div class="msg-meta">' + escapeHtml(who) + ' · ' + escapeHtml(x.time) + '</div><div dir="auto">' + escapeHtml(x.text) + '</div></div>';
  }).join('');
  return hero({ theme: 'tether', eyebrow: 'Crew', title: 'Your crew', lead: 'Everyone on the mission, where they are, and a group chat. Need a hand? Ask the nearest crewmate.', art: artTether(),
    actions: near ? '<button type="button" class="btn btn-gold" data-action="ask-nearest">Ask nearest crewmate for help (' + escapeHtml(near.member.name) + ', ' + near.dist + ' m)</button>' : '' }) +
    '<div class="grid">' + cards + '</div>' +
    '<div class="row"><section class="card wide"><div class="card-head"><h2>Crew chat</h2>' + chip('sim', 'Simulated') + '</div><div class="thread" id="thread">' + chat + '</div>' +
    '<form class="send" id="crew-form"><label for="cc-text" class="visually-hidden">Message to crew</label><input class="input" id="cc-text" dir="auto" name="text" maxlength="400" placeholder="Message the crew…" autocomplete="off"><button type="submit" class="btn btn-primary">Send</button></form></section>' +
    '<section class="card"><h2>Registered astronauts</h2>' + regList + '</section></div>';
}

function sosModal() {
  const m = getMember(MY_ASTRONAUT_ID);
  return '<div class="modal-back"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="sos-title">' +
    '<div class="sos-ring"><span>SOS</span></div><h2 id="sos-title">Send an emergency alert?</h2>' +
    '<p class="small">This sends your latest readings and location (' + escapeHtml(m.location) + ') to the flight surgeon with top priority, and notifies Mission Control. In this demo, nothing leaves your browser.</p>' +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="sos-cancel">Cancel</button><button type="button" class="btn btn-sos-big" data-action="sos-confirm">Send SOS now</button></div></div></div>';
}

// ---------------------------------------------------------------
// 5. Login and registration
// ---------------------------------------------------------------
function roleIcon(role) {
  if (role === 'astronaut') return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="10" r="6"/><path d="M9 10h6"/><path d="M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/></svg>';
  if (role === 'surgeon') return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3v6a6 6 0 0 0 12 0V3"/><path d="M12 15v2a4 4 0 0 0 8 0v-2"/><circle cx="20" cy="13" r="2"/></svg>';
  return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>';
}

function viewLogin() {
  const reg = ui.loginTab === 'register';
  const role = ui.loginRole;
  const hints = {
    astronaut: 'Log daily check-ins and see your own trends. Your mood stays private unless you share it.',
    surgeon: 'Two kinds of doctor: the flight surgeon (physical health) and the psychologist (mental health). Mood appears only when an astronaut shares it.',
    general: 'Explore the demo, or track your own sleep and mood on Earth.'
  };
  const roles = ['astronaut', 'surgeon', 'general'].map((r) =>
    '<button type="button" class="role-btn" data-action="pick-role" data-value="' + r + '" aria-pressed="' + (r === role) + '">' + roleIcon(r) + '<span>' + ROLE_NAMES[r] + '</span></button>').join('');

  let extra = '';
  if (reg) extra += '<div class="field"><label for="f-name">Full name</label><input class="input" id="f-name" name="name" autocomplete="name" required></div>';
  if (reg && role === 'astronaut') extra += '<div class="two"><div class="field"><label for="f-call">Call sign</label><input class="input" id="f-call" name="callsign" placeholder="e.g. NOVA"></div><div class="field"><label for="f-mission">Mission code</label><input class="input" id="f-mission" name="mission" placeholder="e.g. DEMO-01"></div></div>';
  if (reg && role === 'surgeon') extra += '<div class="field"><label for="f-spec">Specialty</label><select class="input" id="f-spec" name="specialty"><option value="physical">' + SPECIALTY_NAMES.physical + '</option><option value="mental">' + SPECIALTY_NAMES.mental + '</option></select></div>';
  if (reg && role === 'surgeon') extra += '<div class="field"><label for="f-code">Medical team access code</label><input class="input" id="f-code" name="code" placeholder="Demo code: MED-2026"></div>';

  return '<div class="login">' + '<div class="login-lang">' + langToggle() + '</div>' +
    '<section class="login-side">' +
    '<div class="brand">' + ICONS.logo + '<div><div class="brand-name">Suha</div><div class="brand-sub">by Team Beanovators</div></div></div>' +
    '<div class="login-hero"><h1 class="title-grad">See the faint signs before they grow.</h1><div class="login-art">' + artMoonCatch() + '</div></div>' +
    '<div class="story"><b>Why “Suha”?</b> Suha (السُّها) is a faint star beside a bright one in the Big Dipper. Our ancestors tested their eyesight on it: if you could see Suha, your sight was sharp. In space, health problems also start as faint signs — two short nights, three stressful days. Suha helps astronauts see them early.</div>' +
    '<ul class="list"><li>' + ICONS.check + '<span><strong>Astronauts</strong> log check-ins and see their own trends.</span></li>' +
    '<li>' + ICONS.check + '<span><strong>Doctors</strong>: a flight surgeon for the body and a psychologist for the mind, seeing only what astronauts choose to share.</span></li>' +
    '<li>' + ICONS.check + '<span><strong>General users</strong> explore the demo or track their health on Earth.</span></li></ul>' +
    '<div class="muted">Prototype for NASA Space Apps Challenge 2026 · Not a medical device · All data is simulated</div></section>' +
    '<main class="login-main"><div class="login-box">' +
    '<div class="tabs" role="tablist" aria-label="Account"><button type="button" role="tab" data-action="login-tab" data-value="signin" aria-selected="' + !reg + '">Sign in</button>' +
    '<button type="button" role="tab" data-action="login-tab" data-value="register" aria-selected="' + reg + '">Create account</button></div>' +
    '<div><h2 style="font-size:26px">' + (reg ? 'Create your account' : 'Welcome back') + '</h2><p class="lead">' + (reg ? 'Register as ' : 'Sign in as ') + ROLE_NAMES[role].toLowerCase() + '.</p></div>' +
    '<div class="field"><span style="font-size:13px;font-weight:600;color:var(--text-2)">I am a…</span><div class="roles">' + roles + '</div><p class="small">' + hints[role] + '</p></div>' +
    '<form class="form" id="login-form" novalidate>' + extra +
    '<div class="field"><label for="f-email">Email</label><input class="input" id="f-email" name="email" type="email" autocomplete="email" placeholder="name@example.com"></div>' +
    '<div class="field"><label for="f-pass">Password</label><input class="input" id="f-pass" name="password" type="password" autocomplete="' + (reg ? 'new-password' : 'current-password') + '" placeholder="At least 8 characters"></div>' +
    (ui.loginError ? '<p class="error" role="alert">' + escapeHtml(ui.loginError) + '</p>' : '') +
    '<button type="submit" class="btn btn-primary">' + (reg ? 'Create account' : 'Sign in') + '</button></form>' +
    '<div class="field"><span class="muted">Or try instantly with a demo account:</span><div class="quick">' +
    '<button type="button" class="btn btn-small btn-ghost" data-action="demo-login" data-value="astronaut">Demo astronaut</button>' +
    '<button type="button" class="btn btn-small btn-ghost" data-action="demo-login" data-value="surgeon">Demo flight surgeon</button>' +
    '<button type="button" class="btn btn-small btn-ghost" data-action="demo-login" data-value="psych">Demo psychologist</button>' +
    '<button type="button" class="btn btn-small btn-ghost" data-action="demo-login" data-value="general">Demo general user</button></div></div>' +
    '<div class="note-box">' + ICONS.lock + '<span>Demo sign-in only: passwords are checked for length but never stored or sent anywhere. Do not use a real password.</span></div>' +
    '</div></main></div>';
}

function submitLogin(form) {
  const data = new FormData(form);
  const email = String(data.get('email') || '').trim();
  const password = String(data.get('password') || '');
  const reg = ui.loginTab === 'register';
  const role = ui.loginRole;
  const accounts = store.get('accounts', []);

  if (reg && !String(data.get('name') || '').trim()) { ui.loginError = 'Please enter your name.'; return render(); }
  if (email.indexOf('@') < 1) { ui.loginError = 'Please enter a valid email address.'; return render(); }
  if (password.length < 8) { ui.loginError = 'Password must be at least 8 characters.'; return render(); }
  if (reg && role === 'surgeon' && String(data.get('code') || '').trim().toUpperCase() !== 'MED-2026') {
    ui.loginError = 'Medical team access code is not valid (demo code: MED-2026).'; return render();
  }

  let account = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
  if (reg) {
    if (account) { ui.loginError = 'An account with this email already exists. Sign in instead.'; return render(); }
    account = { name: String(data.get('name')).trim(), email: email, role: role, specialty: role === 'surgeon' ? (String(data.get('specialty')) === 'mental' ? 'mental' : 'physical') : undefined };
    accounts.push(account);
    store.set('accounts', accounts); // name, email and role only: never the password
  } else if (!account) {
    ui.loginError = 'No demo account with this email. Create an account, or use a demo button below.'; return render();
  } else if (account.role !== role) {
    ui.loginError = 'This account is registered as ' + ROLE_NAMES[account.role].toLowerCase() + '. Select that role to sign in.'; return render();
  }
  ui.loginError = '';
  startSession(account.role, account.name, account.specialty);
}

function startSession(role, name, specialty) {
  const spec = specialty === 'mental' ? 'mental' : 'physical';
  const defaults = { astronaut: 'Cmdr. Nova', surgeon: spec === 'mental' ? 'Dr. Rana (demo)' : 'Dr. Sami (demo)', general: 'Guest explorer' };
  store.set('session', { role: role, name: name || defaults[role], specialty: role === 'surgeon' ? spec : undefined });
  location.hash = role === 'astronaut' ? '#/astronaut/dashboard' : role === 'surgeon' ? '#/surgeon/crew' : '#/general/home';
}

// ---------------------------------------------------------------
// 6. Astronaut pages
// ---------------------------------------------------------------
function viewAstronautDashboard(session) {
  const h = getHistory(MY_ASTRONAUT_ID);
  const today = h[h.length - 1];
  const alerts = activeAlerts(MY_ASTRONAUT_ID);
  const physAlerts = alerts.filter((a) => ['hr-high', 'spo2-low', 'temp-out', 'exercise-low'].indexOf(a.id) !== -1);
  const sleepAlerts = alerts.filter((a) => ['sleep-short', 'fatigue-high'].indexOf(a.id) !== -1);
  const moodAlerts = alerts.filter((a) => a.id === 'stress-high');
  const avg7 = average(h.slice(-7).map((d) => d.sleep.hours));
  const mood = today.checkin;
  const lead = alerts.some((a) => a.severity !== 'info')
    ? 'Most readings are within your demo ranges. ' + alerts.filter((a) => a.severity !== 'info').length + ' item(s) need your attention.'
    : 'All readings are within your demo ranges.';

  const serious = alerts.some((a) => a.severity !== 'info');
  const say = serious ? 'I spotted a faint sign: ' + alerts.find((a) => a.severity !== 'info').title.toLowerCase() + '. Let\u2019s look at it together.' : (mood ? 'Everything looks calm today. Great job checking in!' : 'Hi! Your check-in takes under 2 minutes. Shall we?');
  return hero({ theme: 'swirl', eyebrow: 'Mission overview · Day ' + today.day, title: 'Good morning, ' + escapeHtml(session.name), lead: lead, art: artSwirl(),
    lead_art: '<div class="hero-mascot">' + mascot(serious ? 'concerned' : 'happy', 96) + '<div class="bubble">' + escapeHtml(say) + '</div></div>',
    actions: '<a class="btn btn-primary" href="#/astronaut/checkin">' + (mood ? 'Update today’s check-in' : '+ Start daily check-in') + '</a>' }) +
    statusHero(memberStatus(MY_ASTRONAUT_ID)) + noticedCard(MY_ASTRONAUT_ID) +
    '<div class="grid">' +
    '<section class="card"><div class="card-head"><h2 class="card-title"><span class="icon-bubble blue">' + ICONS.pulse + '</span>Physical</h2>' + statusChip(worstSeverity(physAlerts)) + '</div>' +
    '<div class="stats">' + stat('Heart rate', today.vitals.heartRate, 'bpm') + stat('SpO2', today.vitals.spo2, '%') + stat('Temp', today.vitals.temperature, '°C') + '</div>' +
    '<div class="card-foot">Day ' + today.day + ' · 08:30 UTC · Simulated · <a href="#/astronaut/physical">Details</a></div></section>' +
    '<section class="card"><div class="card-head"><h2 class="card-title"><span class="icon-bubble purple">' + ICONS.moon + '</span>Sleep & fatigue</h2>' + statusChip(worstSeverity(sleepAlerts)) + '</div>' +
    '<div class="stats">' + stat('Last night', today.sleep.hours, 'h') + stat('Quality', today.sleep.quality, '/ 5') + stat('Fatigue', today.sleep.fatigue, '/ 5') + '</div>' +
    '<div class="card-foot">7-day average ' + avg7.toFixed(1) + ' h · ' + (today.enteredByUser ? 'Entered by you' : 'Simulated') + ' · <a href="#/astronaut/sleep">Details</a></div></section>' +
    '<section class="card"><div class="card-head"><h2 class="card-title"><span class="icon-bubble pink">' + ICONS.smile + '</span>Mood & wellbeing</h2>' + chip('neutral', sharesMood(MY_ASTRONAUT_ID) ? 'Shared with medical team' : 'Private', ICONS.lock) + '</div>' +
    (mood ? '<div class="stats">' + stat('Mood', mood.mood, '/ 5') + stat('Stress', mood.stress, '/ 5') + '</div>' : '<p class="small">No check-in yet today. <a href="#/astronaut/checkin">Add one</a> (under 2 minutes).</p>') +
    '<div class="card-foot">Self-reported · ' + (moodAlerts.length ? 'Stress has been high' : 'No wellbeing alerts') + ' · <a href="#/astronaut/mood">Details</a></div></section></div>' +
    '<div class="row"><section class="card wide glow"><div class="card-head"><div><h2>Resting heart rate · last ' + ui.range + ' days</h2><p class="muted">Shaded band = demo range ' + METRICS.heartRate.low + '–' + METRICS.heartRate.high + ' bpm (configurable, not a medical threshold)</p></div>' + rangeToggle() + '</div>' +
    lineChart(vitalPoints(h, 'heartRate'), { band: [METRICS.heartRate.low, METRICS.heartRate.high], unit: 'bpm', ariaLabel: 'Simulated resting heart rate for the last ' + ui.range + ' days' }) +
    '<p class="muted">Simulated data</p></section>' +
    '<section class="card"><div class="card-head"><h2>Active alerts</h2><a href="#/astronaut/alerts" class="small">View all</a></div>' +
    (alerts.length ? alerts.slice(0, 2).map((a) => alertCard(a, MY_ASTRONAUT_ID, true)).join('') : '<p class="small">No active alerts.</p>') + '</section></div>' +
    '<div class="row">' + devicesCard() + checkupsCard() + waslPreview() + '</div>' +
    '<div class="row">' + radiationCard(MY_ASTRONAUT_ID) + marsCard() + '</div>';
}

function statusHero(status) {
  return '<section class="card status-hero status-' + status + '"><div class="status-orb">' + statusLight(status) + '</div>' +
    '<div style="flex:1 1 260px"><div class="eyebrow">' + t('Overall status') + '</div><h2 class="status-title">' + t(STATUS_TEXT[status]) + '</h2><p class="small">' + STATUS_HINT[status] + '</p></div>' +
    '<div class="legend"><span>' + statusLight('green') + t('Safe') + '</span><span>' + statusLight('yellow') + t('Watch') + '</span><span>' + statusLight('red') + t('Danger') + '</span></div></section>';
}

function devicesCard() {
  return '<section class="card"><div class="card-head"><h2>Connected devices</h2>' + chip('sim', 'Simulated') + '</div><ul class="list">' +
    DEVICE_CATALOG.filter((d) => deviceState(d.id).paired).map((d) => { const st = deviceState(d.id);
      return '<li><span class="device-dot' + (st.connected ? '' : ' off') + '"></span><span><strong>' + escapeHtml(d.name) + '</strong><span class="muted"> · ' + (st.connected ? 'Connected' : 'Disconnected') + ' · battery ' + st.battery + '%</span><br><span class="small">' + escapeHtml(d.short) + '</span></span></li>'; }).join('') +
    '</ul><p class="muted">Readings arrive automatically, so danger signs reach the medical team even if the astronaut does not ask.</p><a class="btn btn-small btn-ghost" href="#/astronaut/devices" style="align-self:flex-start">Manage devices</a></section>';
}

function checkupsCard() {
  return '<section class="card"><h2>Upcoming checkups</h2><ul class="list">' +
    CHECKUPS.map((c) => '<li><span class="tag">D' + c.day + '</span><span class="small">' + escapeHtml(c.title) + '<br><span class="muted">' + escapeHtml(c.type) + '</span></span></li>').join('') + '</ul></section>';
}

function waslPreview() {
  const msgs = getMessages(MY_ASTRONAUT_ID, 'physical').concat(getMessages(MY_ASTRONAUT_ID, 'mental')).filter((x) => !inTransit(x));
  const last = msgs[msgs.length - 1];
  return '<section class="card glow"><div class="card-head"><h2>Wasl</h2>' + chip('info', 'Medical team') + '</div>' +
    (last ? '<div class="msg msg-' + last.from + '" dir="auto"><div class="msg-meta">' + (last.from === 'surgeon' ? 'Medical team' : 'You') + ' · ' + escapeHtml(last.time) + '</div>' + escapeHtml(last.text) + '</div>' : '') +
    '<div class="quick"><a class="btn btn-small btn-primary" href="#/astronaut/wasl">Open Wasl</a><button type="button" class="btn btn-small btn-ghost" data-action="consult" data-ch="physical">Request consultation</button></div></section>';
}

function waslThread(memberId, me, ch) {
  ch = ch || mySpecialty();
  const msgs = getMessages(memberId, ch);
  const docName = DOCTOR_TITLE[ch];
  return '<div class="thread" id="thread-' + ch + '">' + visibleMsgs(msgs, me).map((x) => '<div class="msg msg-' + x.from + (x.from === me ? ' mine' : '') + (x.kind ? ' msg-' + x.kind : '') + '"><div class="msg-meta">' +
    (x.from === 'surgeon' ? docName : getMember(memberId).name) + ' · ' + escapeHtml(x.time) + (x.kind === 'consult' ? ' · Consultation request' : '') + (x.kind === 'auto' ? ' · Sent automatically' : '') + (x.kind === 'sim' ? ' · Simulated reply' : '') + (inTransit(x) ? ' · ' + transitTag(x) : '') + '</div><div dir="auto">' + escapeHtml(x.text) + '</div></div>').join('') + incomingNote(msgs, me) + '</div>' +
    '<form class="send wasl-form" data-member="' + memberId + '" data-from="' + me + '" data-ch="' + ch + '"><label for="w-text-' + ch + '" class="visually-hidden">Message</label><input class="input" id="w-text-' + ch + '" name="text" maxlength="400" dir="auto" placeholder="' + (me === 'surgeon' ? 'Write a daily note or reply…' : (ch === 'mental' ? 'Write to the psychologist…' : 'Write to the flight surgeon…')) + '" autocomplete="off"><button type="submit" class="btn btn-primary">Send</button></form>';
}

// Mission Control channel (simulated; not an official NASA channel)
const STARTER_MCC = [
  { from: 'mcc', text: 'Good morning, crew. Today: experiment run at 10:00 UTC, spacewalk preparation at 15:00 UTC.', time: '06:30 UTC' },
  { from: 'mcc', text: 'Reminder: daily health check-ins help the medical team plan your week.', time: '06:32 UTC' }
];
function getMcc() { return store.get('mcc', null) || STARTER_MCC.slice(); }
function addMcc(from, text) { store.set('mcc', getMcc().concat({ from: from, text: text, time: nowUtc(), arriveAt: marsArriveAt() })); }
function mccSection() {
  return '<section class="card"><div class="card-head"><h2>Mission Control</h2>' + chip('sim', 'Simulated channel · not an official NASA service') + '</div><div class="thread" id="thread-mcc">' +
    visibleMsgs(getMcc(), 'astronaut').map((x) => '<div class="msg' + (x.from === 'astronaut' ? ' mine' : '') + '"><div class="msg-meta">' + (x.from === 'mcc' ? 'Mission Control' : getMember(MY_ASTRONAUT_ID).name) + ' · ' + escapeHtml(x.time) + (inTransit(x) ? ' · ' + transitTag(x) : '') + '</div><div dir="auto">' + escapeHtml(x.text) + '</div></div>').join('') + incomingNote(getMcc(), 'astronaut') +
    '</div><form class="send" id="mcc-form"><label for="mcc-text" class="visually-hidden">Message to Mission Control</label><input class="input" id="mcc-text" dir="auto" name="text" maxlength="400" placeholder="Message Mission Control…" autocomplete="off"><button type="submit" class="btn btn-primary">Send</button></form></section>';
}

function viewAstronautWasl() {
  return hero({ theme: 'link', eyebrow: 'Wasl · وصل', title: 'Talk to your medical team', lead: 'Two doctors look after you: the flight surgeon for your body, and the psychologist for your mind. Write in Arabic or English. Replies in this demo are simulated.', art: artLink() }) +
    '<div class="row"><section class="card wide doc-phys"><div class="card-head"><h2 class="card-title"><span class="icon-bubble blue">' + ICONS.pulse + '</span>Flight surgeon</h2>' + chip('info', 'Physical health') + '</div><p class="small">Body: vital signs, sleep, exercise, food and injuries.</p>' + waslThread(MY_ASTRONAUT_ID, 'astronaut', 'physical') +
    '<button type="button" class="btn btn-small btn-ghost" data-action="consult" data-ch="physical" style="align-self:flex-start">Request consultation</button></section>' +
    '<section class="card wide doc-mental"><div class="card-head"><h2 class="card-title"><span class="icon-bubble pink">' + ICONS.smile + '</span>Psychologist</h2>' + chip('info', 'Mental health') + '</div><p class="small">Mind: mood, stress, loneliness, crew relations. A private, safe space.</p>' + waslThread(MY_ASTRONAUT_ID, 'astronaut', 'mental') +
    '<button type="button" class="btn btn-small btn-ghost" data-action="consult" data-ch="mental" style="align-self:flex-start">Request consultation</button></section></div>' +
    '<div class="row">' + mccSection() + '</div>';
}

function viewSurgeonWasl() {
  const consults = openConsults(mySpecialty()).map((m) => m.id);
  return hero({ theme: 'link', eyebrow: 'Wasl · وصل', title: 'Crew messages', lead: (mySpecialty() === 'mental' ? 'Your private wellbeing conversations with each astronaut.' : 'Daily notes to each astronaut.') + ' Consultation requests appear first.', art: artLink() }) +
    CREW.slice().sort((a, b) => consults.indexOf(b.id) - consults.indexOf(a.id)).map((m) => '<section class="card"><div class="card-head"><h2 style="display:flex;align-items:center"><span class="mini-avatar">' + m.initials + '</span>' + escapeHtml(m.name) + '</h2>' +
      (consults.indexOf(m.id) !== -1 ? chip('contact', 'Consultation requested', ICONS.warn) : statusPill(memberStatus(m.id))) + '</div>' + waslThread(m.id, 'surgeon', mySpecialty()) + '</section>').join('');
}

function checkinForm(opts) {
  const s = opts.saved || {};
  const scale = (name, labels, value) => '<fieldset class="field"><legend>' + labels.title + '</legend><div class="scale">' +
    [1, 2, 3, 4, 5].map((n) => '<input type="radio" id="' + name + n + '" name="' + name + '" value="' + n + '"' + (Number(value) === n ? ' checked' : '') + '>' +
      '<label for="' + name + n + '"><b>' + n + '</b>' + (n === 1 ? labels.low : n === 5 ? labels.high : '') + '</label>').join('') + '</div></fieldset>';
  return '<form class="form card" id="checkin-form" novalidate>' +
    '<h2>Sleep</h2><div class="two"><div class="field"><label for="c-bed">Bedtime</label><input class="input" type="time" id="c-bed" name="bedtime" value="' + (s.bedtime || '23:00') + '"></div>' +
    '<div class="field"><label for="c-wake">Wake time</label><input class="input" type="time" id="c-wake" name="wake" value="' + (s.wake || '06:30') + '"></div></div>' +
    '<div class="computed" id="c-hours" aria-live="polite">Hours slept: <strong>' + hoursBetween(s.bedtime || '23:00', s.wake || '06:30') + ' h</strong> (calculated)</div>' +
    scale('quality', { title: 'Sleep quality', low: 'Very poor', high: 'Very good' }, s.quality) +
    scale('fatigue', { title: 'How tired do you feel now?', low: 'Not at all', high: 'Exhausted' }, s.fatigue) +
    '<h2>Wellbeing</h2>' +
    scale('mood', { title: 'Mood', low: 'Very low', high: 'Very good' }, s.mood) +
    scale('stress', { title: 'Stress', low: 'Very low', high: 'Very high' }, s.stress) +
    (opts.showDisorientation ? '<fieldset class="field"><legend>Do you feel dizzy or disoriented right now?</legend><div class="yesno">' +
      '<input type="radio" id="dis-no" name="disoriented" value="no"' + (s.disoriented ? '' : ' checked') + '><label for="dis-no">No</label>' +
      '<input type="radio" id="dis-yes" name="disoriented" value="yes"' + (s.disoriented ? ' checked' : '') + '><label for="dis-yes">Yes</label></div></fieldset>' : '') +
    (opts.showHeartRate ? '<div class="field"><label for="c-hr">Resting heart rate (optional, bpm)</label><input class="input" type="number" id="c-hr" name="heartRate" min="30" max="200" value="' + (s.heartRate || '') + '"></div>' : '') +
    '<div class="field"><label for="c-note">Note (optional, never shared)</label><textarea class="input" id="c-note" name="note" maxlength="300" placeholder="Anything you want to remember about today">' + escapeHtml(s.note || '') + '</textarea></div>' +
    (ui.formError ? '<p class="error" role="alert">' + escapeHtml(ui.formError) + '</p>' : '') +
    '<button type="submit" class="btn btn-primary">Save check-in</button></form>';
}

function viewAstronautCheckin() {
  const saved = store.get('checkins', {})[MY_ASTRONAUT_ID];
  return hero({ theme: 'float', eyebrow: 'Day ' + MISSION.currentDay, title: 'Daily check-in', lead: 'Takes under 2 minutes. Mood and notes stay private unless you choose to share mood.', art: artFloat() }) +
    checkinForm({ saved: saved, showDisorientation: true });
}

function readCheckinForm(form, withHeartRate) {
  const d = new FormData(form);
  const values = { bedtime: d.get('bedtime'), wake: d.get('wake'), quality: Number(d.get('quality')), fatigue: Number(d.get('fatigue')),
    mood: Number(d.get('mood')), stress: Number(d.get('stress')), note: String(d.get('note') || '').trim() };
  values.hours = hoursBetween(values.bedtime, values.wake);
  values.disoriented = d.get('disoriented') === 'yes';
  if (withHeartRate && d.get('heartRate')) values.heartRate = Number(d.get('heartRate'));
  const missing = ['quality', 'fatigue', 'mood', 'stress'].filter((k) => !values[k]);
  if (!values.hours) return { error: 'Please enter bedtime and wake time.' };
  if (missing.length) return { error: 'Please answer: ' + missing.join(', ') + '.' };
  if (values.heartRate && (values.heartRate < 30 || values.heartRate > 200)) return { error: 'Heart rate should be between 30 and 200 bpm.' };
  return { values: values };
}

function viewPhysical() {
  const h = getHistory(MY_ASTRONAUT_ID);
  const today = h[h.length - 1];
  const keys = ['heartRate', 'spo2', 'temperature', 'systolic', 'balance', 'exerciseMin', 'calories', 'waterL'];
  const cards = keys.map((k) => {
    const m = METRICS[k];
    const v = today.vitals[k];
    const status = rangeStatus(k, v);
    const value = k === 'systolic' ? v + '/' + today.vitals.diastolic : v;
    return '<section class="card metric-card' + (status === 'out' ? ' out' : '') + '"><div class="card-head"><h3>' + escapeHtml(m.label) + '</h3>' +
      (status === 'out' ? chip('attention', 'Outside demo range', ICONS.warn) : chip('ok', 'In range', ICONS.check)) + '</div>' +
      '<div class="stat-value">' + escapeHtml(value) + '<span class="stat-unit"> ' + m.unit + '</span></div>' +
      '<p class="small">' + escapeHtml(m.explain) + '</p><div class="card-foot">Demo range ' + m.low + '–' + m.high + ' ' + m.unit + ' · Day ' + today.day + ' · Simulated</div></section>';
  }).join('');
  const m = METRICS[ui.metric];
  const picker = '<div class="segmented" role="group" aria-label="Metric">' + keys.map((k) =>
    '<button type="button" data-action="metric" data-value="' + k + '" aria-pressed="' + (ui.metric === k) + '">' + METRICS[k].label.replace(' (systolic)', '') + '</button>').join('') + '</div>';
  return hero({ theme: 'pulse', eyebrow: 'Physical health', title: 'Vital signs', lead: 'Readings arrive from the smartwatch and smart suit, and are compared with configurable demo ranges.', art: artPulse() }) +
    '<div class="grid-sm">' + cards + '</div>' +
    '<section class="card"><div class="card-head"><h2>' + m.label + ' trend · last ' + ui.range + ' days</h2>' + rangeToggle() + '</div>' + picker +
    lineChart(vitalPoints(h, ui.metric), { band: [m.low, m.high], unit: m.unit, decimals: m.decimals, ariaLabel: m.label + ' over the last ' + ui.range + ' days, simulated' }) +
    '<p class="muted">Shaded band = demo range. Orange points are outside it. Simulated data.</p></section>' +
    '<div class="row">' + radiationCard(MY_ASTRONAUT_ID) + '</div>';
}

function viewSleep() {
  const h = getHistory(MY_ASTRONAUT_ID);
  const week = h.slice(-7);
  const prev = h.slice(-14, -7);
  const avg = (arr, k) => average(arr.map((d) => d.sleep[k]));
  const diff = avg(week, 'hours') - avg(prev, 'hours');
  const pts = sliceRange(h).map((d) => ({ label: 'D' + d.day, value: d.sleep.hours }));
  const fat = sliceRange(h).map((d) => ({ label: 'D' + d.day, value: d.sleep.fatigue }));
  return hero({ theme: 'moon', eyebrow: 'Sleep & fatigue', title: 'Rest and recovery', lead: 'Noise, light and shifting schedules make sleep hard in a spacecraft.', art: artMobile(), actions: '<a class="btn btn-ghost" href="#/astronaut/checkin">Log last night</a>' }) +
    '<div class="grid-sm">' +
    '<section class="card">' + stat('Average sleep (7 days)', avg(week, 'hours').toFixed(1), 'h') + '<p class="small">' + (diff >= 0 ? '+' : '') + diff.toFixed(1) + ' h vs the previous 7 days</p></section>' +
    '<section class="card">' + stat('Average quality', avg(week, 'quality').toFixed(1), '/ 5') + '<p class="small">Self-rated, 1 = very poor, 5 = very good</p></section>' +
    '<section class="card">' + stat('Average fatigue', avg(week, 'fatigue').toFixed(1), '/ 5') + '<p class="small">Self-rated, 1 = not tired, 5 = exhausted</p></section>' +
    '<section class="card">' + stat('Nights under ' + METRICS.sleepHours.low + ' h', week.filter((d) => d.sleep.hours < METRICS.sleepHours.low).length, 'of 7') + '<p class="small">Demo target, not a medical threshold</p></section></div>' +
    '<section class="card"><div class="card-head"><h2>Hours slept · last ' + ui.range + ' days</h2>' + rangeToggle() + '</div>' +
    barChart(pts, { target: METRICS.sleepHours.low, unit: 'h', ariaLabel: 'Hours slept per night, simulated' }) +
    '<p class="muted">Dashed line = demo target of ' + METRICS.sleepHours.low + ' h. Orange bars are below it. Simulated data.</p></section>' +
    '<section class="card"><h2>Fatigue · last ' + ui.range + ' days</h2>' + lineChart(fat, { band: [1, 3], color: '#9B87F5', unit: '/ 5', ariaLabel: 'Self-rated fatigue, simulated' }) +
    '<p class="muted">Band = 1–3 (comfortable). Self-reported, simulated history.</p></section>';
}

function viewMood() {
  const h = getHistory(MY_ASTRONAUT_ID);
  const shared = sharesMood(MY_ASTRONAUT_ID);
  const withCheckin = sliceRange(h).filter((d) => d.checkin);
  const moodPts = withCheckin.map((d) => ({ label: 'D' + d.day, value: d.checkin.mood }));
  const stressPts = withCheckin.map((d) => ({ label: 'D' + d.day, value: d.checkin.stress }));
  const recent = h.slice(-5).reverse().map((d) => '<li><span class="tag">D' + d.day + '</span><span class="small">' +
    (d.checkin ? 'Mood ' + d.checkin.mood + '/5 · Stress ' + d.checkin.stress + '/5' + (d.checkin.note ? ' · “' + escapeHtml(d.checkin.note) + '”' : '') : 'No check-in') + '</span></li>').join('');
  const tips = WELLBEING_TIPS.map((t) => '<li>' + ICONS.check + '<span class="small">' + escapeHtml(t) + '</span></li>').join('');
  return hero({ theme: 'cup', eyebrow: 'Mood & wellbeing', title: 'How you are feeling', lead: 'A warm cup, a quiet minute, an honest check-in. Mood scores are self-reported, not a diagnosis.', art: artCup(), actions: '<a class="btn btn-primary" href="#/astronaut/checkin">Check in</a>' }) +
    '<section class="card"><div class="toggle-row"><div><h2>Share mood with the medical team</h2><p class="small">' + (shared ? 'Your mood and stress scores are visible to the medical team. Notes are never shared.' : 'Private: the medical team sees only that a check-in happened.') + '</p></div>' +
    '<button type="button" class="switch" role="switch" aria-checked="' + shared + '" aria-label="Share mood with the medical team" data-action="share-mood"></button></div></section>' +
    '<div class="row"><section class="card"><div class="card-head"><h2>Mood</h2>' + rangeToggle() + '</div>' + lineChart(moodPts, { color: '#3FD0E0', unit: '/ 5', ariaLabel: 'Mood scores' }) + '<p class="muted">1 = very low, 5 = very good · Simulated history</p></section>' +
    '<section class="card"><h2>Stress</h2>' + lineChart(stressPts, { color: '#9B87F5', unit: '/ 5', ariaLabel: 'Stress scores' }) + '<p class="muted">1 = very low, 5 = very high · Simulated history</p></section></div>' +
    '<div class="row"><section class="card"><h2>Recent check-ins</h2><ul class="list">' + recent + '</ul></section>' +
    '<section class="card"><h2>Wellbeing ideas</h2><ul class="list">' + tips + '</ul><p class="muted">General suggestions, not professional psychological support.</p></section></div>';
}

function viewAlerts(memberIds, canAck) {
  const blocks = memberIds.map((id) => {
    const all = getAlerts(id).filter(inMyDomain);
    const name = getMember(id).name;
    const header = memberIds.length > 1 ? '<h2>' + escapeHtml(name) + '</h2>' : '';
    const active = all.filter((a) => !a.acknowledged);
    const done = all.filter((a) => a.acknowledged);
    return header + (active.length ? active.map((a) => alertCard(a, id, canAck)).join('') : '<p class="small">No active alerts.</p>') +
      (done.length ? '<details><summary class="small">Acknowledged (' + done.length + ')</summary><div class="form" style="margin-top:10px">' + done.map((a) => alertCard(a, id, false)).join('') + '</div></details>' : '');
  }).join('');
  const rules = ALERT_RULES.map((r) => '<tr><td>' + escapeHtml(r.title) + '</td><td>' + statusChip(r.severity) + '</td><td>' + escapeHtml(r.nasaRisk || '—') + '</td></tr>').join('');
  return hero({ theme: 'beacon', eyebrow: 'Alerts', title: memberIds.length > 1 ? 'Crew alerts' : 'Your alerts', lead: 'Every alert says why it appeared and what to do next. Alerts describe readings; they never diagnose.', art: artBeacon() }) +
    '<div class="form">' + blocks + '</div>' +
    '<section class="card"><h2>All demo rules</h2><p class="small">Thresholds are demonstration values chosen by the team and can be changed in one config file (js/data.js). Each rule is linked to a risk from NASA’s Human Research Program.</p>' +
    '<div class="table-wrap"><table><thead><tr><th>Rule</th><th>Severity</th><th>Related NASA HRP risk</th></tr></thead><tbody>' + rules + '</tbody></table></div></section>';
}

// ---------------------------------------------------------------
// 7. Flight surgeon pages
// ---------------------------------------------------------------
function viewCrew() {
  if (mySpecialty() === 'mental') return viewCrewWellbeing();
  const rows = CREW.map((m) => {
    const h = getHistory(m.id);
    const t = h[h.length - 1];
    const alerts = activeAlerts(m.id);
    const sev = worstSeverity(alerts);
    const mood = sharesMood(m.id)
      ? (t.checkin ? t.checkin.mood + '/5 · stress ' + t.checkin.stress + '/5' : 'No check-in today')
      : '<span class="chip chip-neutral">' + ICONS.lock + 'Not shared</span>';
    const em = getEmergency();
    const sosRow = em && em.memberId === m.id && em.status !== 'resolved' ? ' sos-row' : '';
    return '<tr class="clickable' + sosRow + '" data-action="open-member" data-member="' + m.id + '" tabindex="0"><td style="display:flex;align-items:center"><span class="mini-avatar">' + m.initials + '</span><span><strong>' + escapeHtml(m.name) + '</strong><div class="muted">' + escapeHtml(m.role) + '</div></span></td>' +
      '<td>' + t.vitals.heartRate + ' bpm</td><td>' + t.vitals.spo2 + '%</td><td>' + average(h.slice(-3).map((d) => d.sleep.hours)).toFixed(1) + ' h</td>' +
      '<td>' + mood + '</td><td>' + escapeHtml(crewPosition(m.id).where) + '</td><td>' + statusPill(memberStatus(m.id)) + (alerts.length ? '<div class="muted">' + alerts.length + ' alert(s)' + (openConsults().some((c) => c.id === m.id) ? ' · consultation requested' : '') + '</div>' : '') + '</td></tr>';
  }).join('');
  const total = CREW.reduce((s, m) => s + activeAlerts(m.id).filter((a) => a.severity !== 'info').length, 0);
  return hero({ theme: 'swirl', eyebrow: 'Flight surgeon · Mission ' + MISSION.code, title: 'Crew overview', lead: total + ' item(s) need attention across ' + CREW.length + ' crew members. Select a row for details.', art: artSwirl(), actions: '<a class="btn btn-primary" href="#/surgeon/tracker">Open crew tracker</a>' }) +
    '<section class="card"><div class="table-wrap"><table><thead><tr><th>Crew member</th><th>Resting HR</th><th>SpO2</th><th>Sleep (3-night avg)</th><th>Mood</th><th>Location</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="muted">Today = Day ' + MISSION.currentDay + ' · Simulated data · Mood is shown only when the astronaut shares it. Notes are never shared.</p></section>';
}

function viewMember(id) {
  if (mySpecialty() === 'mental') return viewMemberWellbeing(id);
  const m = getMember(id);
  if (!m) return '<p>Crew member not found. <a href="#/surgeon/crew">Back to crew</a></p>';
  const h = getHistory(id);
  const t = h[h.length - 1];
  const shared = sharesMood(id);
  const moodBlock = shared
    ? '<section class="card"><h2>Mood (shared)</h2>' + lineChart(sliceRange(h).filter((d) => d.checkin).map((d) => ({ label: 'D' + d.day, value: d.checkin.mood })), { color: '#3FD0E0', unit: '/ 5', ariaLabel: 'Shared mood scores' }) + '<p class="muted">Self-reported · Simulated history</p></section>'
    : '<section class="card"><h2>Mood</h2><p class="small">' + ICONS.lock + ' ' + escapeHtml(m.name) + ' has not shared mood data. You can see whether a check-in happened, but not the scores.</p><p class="small">Today: ' + (t.checkin ? 'check-in completed' : 'no check-in yet') + '.</p></section>';
  const alerts = activeAlerts(id);
  return '<div class="page-head"><div><a href="#/surgeon/crew" class="small">← Crew overview</a><h1 style="margin-top:6px">' + escapeHtml(m.name) + '</h1><p class="lead">' + escapeHtml(m.role) + ' · Day ' + t.day + ' · Location: ' + escapeHtml(crewPosition(id).where) + '</p></div>' + rangeToggle() + '</div>' +
    statusHero(memberStatus(id)) +
    '<div class="grid-sm"><section class="card">' + stat('Resting HR', t.vitals.heartRate, 'bpm') + '</section><section class="card">' + stat('SpO2', t.vitals.spo2, '%') + '</section>' +
    '<section class="card">' + stat('Temperature', t.vitals.temperature, '°C') + '</section><section class="card">' + stat('Balance', t.vitals.balance, '/100') + '</section><section class="card">' + stat('Last night', t.sleep.hours, 'h') + '</section><section class="card">' + stat('Food energy', t.vitals.calories, 'kcal') + '</section></div>' +
    '<div class="row"><section class="card"><h2>Resting heart rate</h2>' + lineChart(vitalPoints(h, 'heartRate'), { band: [METRICS.heartRate.low, METRICS.heartRate.high], unit: 'bpm', ariaLabel: 'Heart rate, simulated' }) + '</section>' +
    '<section class="card"><h2>Hours slept</h2>' + barChart(sliceRange(h).map((d) => ({ label: 'D' + d.day, value: d.sleep.hours })), { target: METRICS.sleepHours.low, unit: 'h', ariaLabel: 'Sleep hours, simulated' }) + '</section></div>' +
    '<div class="row">' + radiationCard(id) + '<section class="card"><h2>Weekly report</h2><p class="small">A one-page summary of ' + escapeHtml(m.name) + '’s week, ready to print or save as PDF.</p><a class="btn btn-small btn-gold" href="#/surgeon/report/' + id + '" style="align-self:flex-start">Open weekly report</a></section></div>' +
    '<div class="row">' + moodBlock + '<section class="card"><h2>Active alerts</h2>' + (alerts.length ? alerts.map((a) => alertCard(a, id, false)).join('') : '<p class="small">No active alerts.</p>') + '</section></div>' +
    '<section class="card"><div class="card-head"><h2>Wasl with ' + escapeHtml(m.name) + '</h2>' + chip('info', 'Daily notes & replies') + '</div>' + waslThread(id, 'surgeon', 'physical') + '</section>';
}

// ---------------------------------------------------------------
// 8. General user pages
// ---------------------------------------------------------------
function viewGeneralHome(session) {
  const mode = store.get('generalMode', 'explore');
  const modes = [['explore', 'Explore the demo', 'See how astronauts and flight surgeons use the app.'],
    ['earth', 'Track my health on Earth', 'Log your own sleep, mood and heart rate.'],
    ['training', 'Analog mission training', 'A mission-style daily routine for trainees.']];
  const tabs = '<div class="mode-tabs" role="tablist" aria-label="Mode">' + modes.map((m) =>
    '<button type="button" class="mode-btn" role="tab" data-action="mode" data-value="' + m[0] + '" aria-selected="' + (mode === m[0]) + '"><span class="t">' + m[1] + '</span><span class="d">' + m[2] + '</span></button>').join('') + '</div>';
  const log = getPersonalLog();
  const last = log[log.length - 1];
  let body = '';
  if (mode === 'explore') {
    body = '<div class="grid">' +
      '<section class="card"><h2 class="card-title">' + ICONS.pulse + 'Astronaut console</h2><p class="small">Walk through a simulated crew member’s day: vitals, sleep, mood and alerts.</p><button type="button" class="btn btn-primary" data-action="demo-login" data-value="astronaut">Open astronaut demo</button></section>' +
      '<section class="card"><h2 class="card-title">' + roleIcon('surgeon') + 'Flight surgeon view</h2><p class="small">How the medical team sees crew summaries, and how privacy controls work.</p><button type="button" class="btn btn-ghost" data-action="demo-login" data-value="surgeon">Open surgeon demo</button></section>' +
      '<section class="card"><h2 class="card-title">' + ICONS.info + 'Why health changes in space</h2><p class="small">NASA’s five hazards of human spaceflight, and which ones this app helps with.</p><a class="btn btn-ghost" href="#/general/hazards">Read the 5 hazards</a></section></div>';
  } else if (mode === 'earth') {
    const sleepPts = log.map((e) => ({ label: e.label, value: e.hours }));
    const moodPts = log.map((e) => ({ label: e.label, value: e.mood }));
    body = '<div class="page-head"><div><h2>My health on Earth</h2><p class="small">The same tools astronauts use, for your daily life. ' + (log.some((e) => e.sample) ? 'Mon–Fri are sample entries; your own entries are labelled "You".' : '') + '</p></div><a class="btn btn-primary" href="#/general/checkin">Log today</a></div>' +
      '<div class="grid-sm"><section class="card">' + stat('Last sleep', last.hours, 'h') + '<p class="muted">' + (last.sample ? 'Sample' : 'Entered by you') + '</p></section>' +
      '<section class="card">' + stat('Mood', last.mood, '/ 5') + '<p class="muted">Stress ' + last.stress + ' / 5</p></section>' +
      '<section class="card">' + stat('Resting HR', last.heartRate || '—', 'bpm') + '<p class="muted">Entered manually</p></section>' +
      '<section class="card">' + stat('Entries', log.length, 'days') + '<p class="muted">Keep going</p></section></div>' +
      '<div class="row"><section class="card"><h2>Sleep</h2>' + barChart(sleepPts, { target: 7, unit: 'h', ariaLabel: 'Your sleep hours' }) + '<p class="muted">Dashed line = 7 h reference</p></section>' +
      '<section class="card"><h2>Mood</h2>' + lineChart(moodPts, { color: '#3FD0E0', unit: '/ 5', ariaLabel: 'Your mood' }) + '<p class="muted">Self-reported</p></section></div>' +
      '<section class="card"><div class="card-title">' + ICONS.moon + '<h2>Astronaut tip</h2></div><p class="small">Crews protect a fixed sleep window even on busy days, because noise, light and schedules disrupt rest in a spacecraft (NASA HRP risk: inadequate sleep and irregular schedules). Try going to bed at the same time this week.</p></section>';
  } else {
    const done = store.get('training', {});
    const items = [['morning', 'Morning check-in'], ['exercise', 'Exercise session (at least 30 min)'], ['evening', 'Evening wellbeing reflection']];
    body = '<div class="row"><section class="card"><h2>Today’s protocol</h2><ul class="list">' + items.map((it) =>
      '<li><input type="checkbox" id="t-' + it[0] + '" data-action="train" data-value="' + it[0] + '"' + (done[it[0]] ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:#3FD0E0"><label for="t-' + it[0] + '">' + it[1] + '</label></li>').join('') +
      '</ul><p class="muted">' + Object.values(done).filter(Boolean).length + ' of 3 done today</p></section>' +
      '<section class="card"><h2>Isolation and mood</h2><p class="small">Analog missions on Earth recreate isolation and confinement, one of NASA’s five hazards. Track your mood through the training.</p>' +
      lineChart(log.map((e) => ({ label: e.label, value: e.mood })), { color: '#9B87F5', unit: '/ 5', ariaLabel: 'Mood during training' }) + '</section></div>';
  }
  return hero({ theme: 'float', eyebrow: 'Welcome to Suha', title: 'Hi, ' + escapeHtml(session.name), lead: 'Learn about space, play, and track your own health. Pick a mode below, or start the Space Academy.', art: artMoonCatch() }) + academyCard() + tabs + body;
}

function viewGeneralCheckin() {
  return hero({ theme: 'cup', eyebrow: 'My health on Earth', title: 'Log today', lead: 'Self-reported. Saved only in this browser.', art: artCup() }) + checkinForm({ saved: {}, showHeartRate: true });
}

// ---------------------------------------------------------------
// 9. Shared pages: NASA hazards and About
// ---------------------------------------------------------------
function viewHazards() {
  const cards = HAZARDS.map((hz, i) => '<section class="card"><div class="card-head"><div class="card-title"><span class="hazard-num">' + (i + 1) + '</span><h2>' + escapeHtml(hz.name) + '</h2></div>' +
    (hz.covered ? chip('ok', 'Addressed in app', ICONS.check) : chip('neutral', 'Future work')) + '</div>' +
    '<p class="small"><strong>NASA:</strong> ' + escapeHtml(hz.nasa) + '</p><p class="small"><strong>In Suha:</strong> ' + escapeHtml(hz.inApp) + '</p></section>').join('');
  return hero({ theme: 'paper', eyebrow: 'Science behind the app', title: 'NASA’s 5 hazards of human spaceflight', lead: 'Our features are built around the hazards and risks described by NASA’s Human Research Program (HRP).', art: artDoodle() }) +
    '<div class="grid">' + cards + '</div>' +
    '<section class="card"><h2>Sources</h2><ul class="list">' +
    '<li>' + ICONS.info + '<a href="' + NASA_RESOURCES.hazards.url + '" target="_blank" rel="noopener">' + NASA_RESOURCES.hazards.title + '</a></li>' +
    '<li>' + ICONS.info + '<a href="' + NASA_RESOURCES.risks.url + '" target="_blank" rel="noopener">' + NASA_RESOURCES.risks.title + '</a> (each alert rule is linked to one of these risks)</li>' +
    '<li>' + ICONS.info + '<a href="' + NASA_RESOURCES.csaRadiation.url + '" target="_blank" rel="noopener">' + NASA_RESOURCES.csaRadiation.title + '</a> (basis for the simulated radiation card)</li></ul></section>';
}

function viewAbout() {
  return hero({ theme: 'paper', eyebrow: 'About', title: 'About Suha', lead: 'A prototype health console for astronauts on long missions, by Team Beanovators for the NASA Space Apps Challenge 2026.', art: artDoodle() }) +
    '<section class="card glow"><div class="hello">' + mascot('happy', 96) + '<div><h2>Why the name Suha?</h2><p class="small" style="margin-top:6px">Suha (السُّها) is a faint star beside a brighter one in the Big Dipper. Arab astronomers used it as an eyesight test: whoever could see Suha had sharp eyes. Health problems in space also begin as faint signs. Suha is built to notice them early, before they grow.</p></div></div></section>' +
    '<div class="row"><section class="card"><h2>What it does</h2><ul class="list">' +
    ['One dashboard for physical health, sleep and fatigue, and mood', 'Daily check-in in under 2 minutes', '7- and 30-day trends with demo ranges', 'Alerts that explain why they appeared and suggest a next step', 'A flight surgeon view that respects astronaut privacy', 'Green / yellow / red status at a glance', 'An SOS button that reaches the medical team first, with location', 'Wasl: daily notes and consultations with the flight surgeon', 'A general user mode to explore the demo or track health on Earth', 'Mars mode: simulates the message delay with Earth', 'Radiation card with a simulated dosimeter', 'A printable weekly health report for the flight surgeon', 'Full Arabic interface: one button switches every page, and the assistant and Wasl understand and answer in Arabic', 'Two doctors: a flight surgeon for the body and a psychologist for the mind', 'A devices page to pair and manage the smartwatch and smart suit']
      .map((t) => '<li>' + ICONS.check + '<span class="small">' + t + '</span></li>').join('') + '</ul></section>' +
    '<section class="card"><h2>What it does not do</h2><ul class="list">' +
    ['It does not diagnose or treat any condition', 'It is not a medical device', 'It does not use real astronaut data: every reading is simulated', 'Demo ranges are not medical thresholds', 'It does not analyse private notes']
      .map((t) => '<li>' + ICONS.warn + '<span class="small">' + t + '</span></li>').join('') + '</ul></section></div>' +
    '<div class="row"><section class="card"><h2>Data and privacy</h2><p class="small">All readings are generated by a simulation script (js/data.js) with fixed seeds. Anything you enter is stored only in this browser (localStorage) and never sent anywhere. Mood is private by default; astronauts choose whether to share it.</p>' +
    '<button type="button" class="btn btn-small btn-ghost" data-action="reset" style="align-self:flex-start">Reset demo data</button></section>' +
    '<section class="card"><h2>How it was built</h2><p class="small">HTML, CSS and JavaScript, with hand-made SVG charts and no external libraries. AI assistance (Claude by Anthropic) was used for planning, design and code generation; the team reviewed and tested the result.</p><p class="small">Suha by Team Beanovators · Al-Balqa Applied University · Amman, Jordan</p></section></div>' +
    '<section class="card glow"><h2>Future plan</h2><p class="small">Ideas we designed but did not build during the hackathon:</p><ul class="list">' +
    ['Real connection to smartwatches and smart-suit sensors (today: simulated)', 'A real link to a medical station on Earth and Mission Control, with encrypted accounts', 'Live video consultations inside Wasl', 'Real dosimeter data feed for the radiation card (today: simulated)', 'An onboard first-aid guide written together with medical experts', 'Validated wellbeing questionnaires chosen with psychologists', 'A real AI language model behind Ask Suha, through a secure server', 'Installable on phones as an app (works when served from a website)']
      .map((t) => '<li>' + ICONS.info + '<span class="small">' + t + '</span></li>').join('') + '</ul></section>';
}

// ---------------------------------------------------------------
// 10. Router: picks the page from the URL hash
// ---------------------------------------------------------------
function render() {
  document.documentElement.lang = lang();
  document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr';
  const app = document.getElementById('app');
  const session = getSession();
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const area = parts[0];
  const page = parts[1];

  if (!session || area === 'login' || area === '') {
    if (session && area === '') { return startSession(session.role, session.name, session.specialty); }
    app.innerHTML = viewLogin();
    return;
  }
  // Each role can only open its own area
  if (area !== session.role) { location.hash = session.role === 'astronaut' ? '#/astronaut/dashboard' : session.role === 'surgeon' ? '#/surgeon/crew' : '#/general/home'; return; }

  let content;
  if (area === 'astronaut') {
    content = ({ dashboard: () => viewAstronautDashboard(session), checkin: viewAstronautCheckin, physical: viewPhysical, sleep: viewSleep,
      mood: viewMood, alerts: () => viewAlerts([MY_ASTRONAUT_ID], true), wasl: viewAstronautWasl, crew: viewCrewPage, tracker: () => viewTracker('astronaut'), devices: viewDevices, report: () => viewReport(MY_ASTRONAUT_ID, 'astronaut'), hazards: viewHazards, about: viewAbout }[page] || (() => viewAstronautDashboard(session)))();
  } else if (area === 'surgeon') {
    if (page === 'member') content = viewMember(parts[2]);
    else if (page === 'report') content = viewReport(parts[2] || CREW[0].id, 'surgeon');
    else content = ({ crew: viewCrew, alerts: () => viewAlerts(CREW.map((m) => m.id), false), wasl: viewSurgeonWasl, tracker: () => viewTracker('surgeon'), hazards: viewHazards, about: viewAbout }[page] || viewCrew)();
  } else {
    content = ({ home: () => viewGeneralHome(session), academy: viewAcademy, level: () => viewLevel(parts[2]), reward: () => viewReward(session), astronaut: viewAstronautChat,
      games: viewGames, game: () => viewGame(parts[2]), checkin: viewGeneralCheckin, hazards: viewHazards, about: viewAbout }[page] || (() => viewGeneralHome(session)))();
  }
  document.documentElement.lang = lang();
  app.innerHTML = shell(session, content);
  academyAfterRender(area, page, parts);
  const alog = document.getElementById('agent-log');
  if (alog) alog.scrollTop = alog.scrollHeight;
  document.querySelectorAll('.thread').forEach((th) => { th.scrollTop = th.scrollHeight; });
  if (!ui.keepScroll) window.scrollTo(0, 0);
  ui.keepScroll = false;
}

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// ---------------------------------------------------------------
// 11. Events: one listener for all clicks, submits and changes
// ---------------------------------------------------------------
function handleClick(e) {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const value = el.dataset.value;

  if (action === 'range') { ui.range = Number(value); render(); }
  else if (action === 'metric') { ui.metric = value; render(); }
  else if (action === 'login-tab') { ui.loginTab = value; ui.loginError = ''; render(); }
  else if (action === 'pick-role') { ui.loginRole = value; ui.loginError = ''; render(); }
  else if (action === 'demo-login') { if (value === 'psych') startSession('surgeon', null, 'mental'); else startSession(value); }
  else if (action === 'agent-toggle') { AGENT.open = !AGENT.open; renderAgent(); if (AGENT.open) { const i = document.getElementById('agent-input'); if (i) i.focus(); } }
  else if (action === 'agent-ask') { agentAsk(value); }
  else if (action === 'logout') { AGENT.log = []; AGENT.open = false; store.set('session', null); ui.loginError = ''; location.hash = '#/login'; }
  else if (action === 'ack') {
    const acked = store.get('acknowledged', {});
    acked[el.dataset.member] = (acked[el.dataset.member] || []).concat(el.dataset.alert);
    store.set('acknowledged', acked); toast('Alert acknowledged'); render();
  } else if (action === 'share-mood') {
    const prefs = store.get('shareMood', {});
    prefs[MY_ASTRONAUT_ID] = !sharesMood(MY_ASTRONAUT_ID);
    store.set('shareMood', prefs); render();
  } else if (action === 'open-member') { location.hash = '#/surgeon/member/' + el.dataset.member; }
  else if (action === 'mode') { store.set('generalMode', value); render(); }
  else if (action === 'sos-open') { ui.modal = 'sos'; ui.keepScroll = true; render(); }
  else if (action === 'sos-cancel') { ui.modal = ''; ui.keepScroll = true; render(); }
  else if (action === 'sos-confirm') {
    const h = getHistory(MY_ASTRONAUT_ID); const t = h[h.length - 1];
    const near = nearestCrewmate(MY_ASTRONAUT_ID);
    store.set('emergency', { type: 'sos', memberId: MY_ASTRONAUT_ID, time: nowUtc(), location: crewPosition(MY_ASTRONAUT_ID).where, heartRate: t.vitals.heartRate, spo2: t.vitals.spo2, status: 'active',
      nearestId: near ? near.member.id : null, nearestDist: near ? near.dist : null });
    addMcc('mcc', 'Mission Control received your SOS automatically. Medical team is on the line. (simulated)');
    if (near) addCrewChat('suha', 'SOS from ' + getMember(MY_ASTRONAUT_ID).name + ' in the ' + crewPosition(MY_ASTRONAUT_ID).where + '. ' + near.member.name + ', you are the nearest crewmate (' + near.dist + ' m).');
    addMessage(MY_ASTRONAUT_ID, 'astronaut', 'SOS sent. Latest readings and location shared automatically.', 'auto', 'physical');
    ui.modal = ''; toast('SOS sent to the medical team'); render();
  } else if (action === 'sos-ack') {
    const em = getEmergency(); em.status = 'acknowledged'; store.set('emergency', em);
    addMessage(em.memberId, 'surgeon', 'I received your SOS and I am with you now. Stay where you are; a crewmate is on the way.', '', 'physical');
    location.hash = '#/surgeon/member/' + em.memberId; render();
  } else if (action === 'sos-safe') {
    const em = getEmergency(); em.status = 'resolved'; store.set('emergency', em);
    addMessage(MY_ASTRONAUT_ID, 'astronaut', 'I am safe now. Thank you.', '', 'physical'); toast('Glad you are safe'); render();
  } else if (action === 'sim-lost') {
    store.set('tracker', { lost: 'lyra' });
    const near = nearestCrewmate('lyra');
    const h = getHistory('lyra'); const t = h[h.length - 1];
    store.set('emergency', { type: 'signal', memberId: 'lyra', time: nowUtc(), location: 'outside, near the Airlock (last known)', heartRate: t.vitals.heartRate, spo2: t.vitals.spo2, status: 'active',
      nearestId: near ? near.member.id : null, nearestDist: near ? near.dist : null });
    addCrewChat('suha', 'Lyra Kade\u2019s beacon signal was lost near the Airlock during a spacewalk. ' + (near ? near.member.name + ' is the nearest crewmate (' + near.dist + ' m). ' : '') + 'Flight surgeon and Mission Control notified.');
    addMcc('mcc', 'Mission Control: automatic alert received, Lyra Kade signal lost near the Airlock. Coordinating with the crew. (simulated)');
    addMessage('lyra', 'astronaut', 'Automatic alert: beacon signal lost near the Airlock. Last readings and location shared.', 'auto', 'physical');
    toast('Signal lost: alerts sent automatically'); ui.keepScroll = true; render();
  } else if (action === 'restore-signal') {
    store.set('tracker', { lost: null });
    const em = getEmergency(); if (em && em.type === 'signal') { em.status = 'resolved'; store.set('emergency', em); }
    addCrewChat('suha', 'Lyra Kade\u2019s signal is back. All crew located.');
    toast('Signal restored'); ui.keepScroll = true; render();
  } else if (action === 'ask-nearest') {
    const near = nearestCrewmate(MY_ASTRONAUT_ID);
    if (near) { addCrewChat(MY_ASTRONAUT_ID, near.member.name + ', could you come to the ' + crewPosition(MY_ASTRONAUT_ID).where + '? I need a hand.'); toast(near.member.name + ' notified (' + near.dist + ' m away)'); }
    ui.keepScroll = true; render();
  } else if (action === 'consult') {
    const ch = el.dataset.ch === 'mental' ? 'mental' : 'physical';
    const ar = lang() === 'ar';
    addMessage(MY_ASTRONAUT_ID, 'astronaut', ch === 'mental' ? (ar ? 'أرغب بجلسة استشارة مع الطبيبة النفسية، من فضلك.' : 'I would like a consultation with the psychologist, please.') : (ar ? 'أرغب باستشارة مع طبيب الطيران، من فضلك.' : 'I would like a consultation with the flight surgeon, please.'), 'consult', ch);
    scheduleDoctorReply(ch, ar ? 'استشارة' : 'consultation');
    toast('Consultation requested'); location.hash = '#/astronaut/wasl'; render();
  }
  else if (action === 'mars-toggle') { store.set('marsMode', !marsMode()); toast(marsMode() ? '🔴 Mars mode on: ' + MARS.delayMin + ' min message delay' : '🌍 Back near Earth'); ui.keepScroll = true; render(); }
  else if (action === 'lang-toggle') { store.set('lang', lang() === 'ar' ? 'en' : 'ar'); AGENT.log = []; ui.keepScroll = true; render(); }
  else if (action === 'print') { window.print(); }
  else if (action.indexOf('quiz-') === 0) { quizAction(action, value); }
  else if (action === 'game-start') { gameStart(); }
  else if (action === 'astro-ask') { astroAsk(value); }
  else if (action.indexOf('dev-') === 0) { deviceAction(action, el.dataset.dev); }
  else if (action === 'reset') {
    if (window.confirm(lang() === 'ar' ? 'هل تريد مسح كل البيانات التجريبية المحفوظة في هذا المتصفح؟' : 'Reset all demo data saved in this browser?')) { store.clearAll(); ui.range = 7; location.hash = '#/login'; render(); }
  }
}

function handleChange(e) {
  if (e.target.dataset.action === 'train') {
    const done = store.get('training', {});
    done[e.target.dataset.value] = e.target.checked;
    store.set('training', done); render();
  }
  if (e.target.name === 'bedtime' || e.target.name === 'wake') {
    const form = e.target.form;
    const hours = hoursBetween(form.bedtime.value, form.wake.value);
    document.getElementById('c-hours').innerHTML = 'Hours slept: <strong>' + (hours || '—') + ' h</strong> (calculated)';
  }
}

function handleSubmit(e) {
  e.preventDefault();
  if (e.target.id === 'login-form') return submitLogin(e.target);
  if (e.target.id === 'agent-form') {
    const q = String(new FormData(e.target).get('q') || '');
    e.target.reset(); agentAsk(q); return;
  }
  if (e.target.id === 'mcc-form') {
    const text = String(new FormData(e.target).get('text') || '').trim();
    if (!text) return;
    addMcc('astronaut', text); ui.keepScroll = true; render();
    setTimeout(() => { addMcc('mcc', isArabic(text) ? 'تم الاستلام يا ' + nameAr(getMember(MY_ASTRONAUT_ID).name) + '. سنتابع معك قريباً. (رد محاكى)' : 'Copy that, ' + getMember(MY_ASTRONAUT_ID).name + '. We\u2019ll follow up shortly. (simulated reply)'); ui.keepScroll = true; render(); }, marsMode() ? MARS.demoDelayMs + 400 : 1200);
    return;
  }
  if (e.target.id === 'astro-form') {
    const text = String(new FormData(e.target).get('text') || '').trim();
    e.target.reset(); astroAsk(text); return;
  }
  if (e.target.id === 'crew-form') {
    const text = String(new FormData(e.target).get('text') || '').trim();
    if (!text) return;
    addCrewChat(MY_ASTRONAUT_ID, text); ui.keepScroll = true; render();
    const input = document.getElementById('cc-text'); if (input) input.focus();
    return;
  }
  if (e.target.classList.contains('wasl-form')) {
    const text = String(new FormData(e.target).get('text') || '').trim();
    if (!text) return;
    const ch = e.target.dataset.ch;
    addMessage(e.target.dataset.member, e.target.dataset.from, text, '', ch);
    if (e.target.dataset.from === 'astronaut') scheduleDoctorReply(ch, text);
    ui.keepScroll = true; render();
    const input = document.getElementById('w-text-' + ch); if (input) input.focus();
    return;
  }
  if (e.target.id === 'checkin-form') {
    const session = getSession();
    const isGeneral = session.role === 'general';
    const result = readCheckinForm(e.target, isGeneral);
    if (result.error) { ui.formError = result.error; render(); return; }
    ui.formError = '';
    if (isGeneral) {
      const log = getPersonalLog();
      const v = result.values;
      log.push({ label: 'You ' + (log.filter((x) => !x.sample).length + 1), hours: v.hours, quality: v.quality, fatigue: v.fatigue, mood: v.mood, stress: v.stress, heartRate: v.heartRate || null });
      store.set('personalLog', log);
      store.set('generalMode', 'earth');
      location.hash = '#/general/home';
    } else {
      const all = store.get('checkins', {});
      all[MY_ASTRONAUT_ID] = result.values;
      store.set('checkins', all);
      location.hash = '#/astronaut/dashboard';
    }
    toast('Check-in saved');
  }
}

document.addEventListener('click', handleClick);
document.addEventListener('change', handleChange);
document.addEventListener('submit', handleSubmit);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('tr.clickable')) e.target.click();
});
window.addEventListener('hashchange', render);
buildSky();
render();
