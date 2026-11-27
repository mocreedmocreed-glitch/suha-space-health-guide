// js/features.js
// EXTRA FEATURES (added on hackathon day 2). Loaded after agent.js and before app.js.
//  1. Mars mode: simulated communication delay between the ship and Earth
//  2. Radiation card: simulated dosimeter readings
//  3. Weekly health report: printable, or "Save as PDF" from the print window
//  4. "Suha noticed": one friendly sentence that sums up today
//  5. Arabic / English labels for navigation, status and main titles
//  6. Install on phone (PWA) when the app is served from a website (not from file://)
// These functions use helpers from app.js (store, ui, render, chip, stat...). They are only
// called after every script has loaded, so the order is safe.

// ---------------------------------------------------------------
// 1. Mars mode
// ---------------------------------------------------------------
function marsMode() { return store.get('marsMode', false); }

// When Mars mode is on, a new message gets an arrival time in the future.
function marsArriveAt() { return marsMode() ? Date.now() + MARS.demoDelayMs : 0; }
function inTransit(x) { return !!x.arriveAt && Date.now() < x.arriveAt; }

// Demo time is compressed: MARS.demoDelayMs of real time stands for MARS.delayMin minutes.
function simMinutesLeft(arriveAt) {
  return Math.max(1, Math.ceil(((arriveAt - Date.now()) / MARS.demoDelayMs) * MARS.delayMin));
}
function transitTag(x) {
  return '<span class="transit" data-arrive="' + x.arriveAt + '">📡 ' + t('in transit') + ' · ~' + simMinutesLeft(x.arriveAt) + ' min</span>';
}
// The sender sees their message "in transit". The receiver sees only that something is coming.
function visibleMsgs(list, me) { return list.filter((x) => !inTransit(x) || x.from === me); }
function incomingNote(list, me) {
  const next = list.filter((x) => inTransit(x) && x.from !== me).sort((a, b) => a.arriveAt - b.arriveAt)[0];
  if (!next) return '';
  return '<div class="msg msg-incoming"><span class="transit" data-arrive="' + next.arriveAt + '">📡 ' + t('A message is on its way') + ' · ~' + simMinutesLeft(next.arriveAt) + ' min</span></div>';
}

function marsBanner() {
  if (!marsMode()) return '';
  return '<div class="mars-banner" role="note"><span class="mars-dot"></span><span><strong>' + t('Mars mode') + ' (simulated):</strong> ' +
    'messages between the ship and Earth take about ' + MARS.delayMin + ' minutes one way (demo: ' + (MARS.demoDelayMs / 1000) + ' seconds). ' +
    'Alerts, SOS and the nearest crewmate work onboard and never wait for Earth.</span></div>';
}
function marsToggle() {
  const on = marsMode();
  return '<button type="button" class="btn btn-small btn-ghost mars-toggle' + (on ? ' on' : '') + '" data-action="mars-toggle" aria-pressed="' + on + '" title="Simulate the communication delay of a Mars mission">' +
    (on ? '🔴 ' + t('Mars mode') : '🌍 ' + t('Near Earth')) + '</button>';
}
function marsNote() {
  return marsMode() ? ' <strong>Mars delay:</strong> Earth receives this in ~' + MARS.delayMin + ' min, so Suha alerted the nearest crewmate first.' : '';
}
function marsCard() {
  const on = marsMode();
  return '<section class="card mars-card' + (on ? ' on' : '') + '"><div class="card-head"><h2 class="card-title"><span class="icon-bubble pink">' + MARS_ICON + '</span>' + t('Mars mode') + '</h2>' +
    (on ? chip('contact', 'On · ' + MARS.delayMin + ' min delay') : chip('neutral', 'Off')) + '</div>' +
    '<p class="small">On a trip to Mars, a message to Earth takes ' + MARS.rangeText + '. The doctor cannot answer right away, so the crew must notice problems and act on their own.</p>' +
    '<p class="small">Turn it on to see how Suha helps: alerts, SOS and the nearest crewmate keep working onboard, and Wasl shows each message travelling.</p>' +
    '<button type="button" class="btn btn-small ' + (on ? 'btn-ghost' : 'btn-gold') + '" data-action="mars-toggle" style="align-self:flex-start">' + (on ? 'Back to near-Earth orbit' : 'Turn on Mars mode') + '</button>' +
    '<div class="card-foot">NASA hazard: Distance from Earth · Delay is simulated</div></section>';
}
const MARS_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF9EC7" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M7 9c2 1 3 0 5 1s2 3 5 2M8 16c1-1 3-1 4 0"/></svg>';

// Every half second: update the countdowns, and redraw the page when a message arrives.
setInterval(() => {
  const els = document.querySelectorAll('[data-arrive]');
  if (!els.length) return;
  let arrived = false;
  els.forEach((el) => {
    const at = Number(el.dataset.arrive);
    if (Date.now() >= at) arrived = true;
    else el.textContent = el.textContent.replace(/~\d+ min/, '~' + simMinutesLeft(at) + ' min');
  });
  if (!arrived) return;
  const active = document.activeElement;
  if (active && active.tagName === 'INPUT' && active.value) return; // don't wipe what the user is typing
  ui.keepScroll = true; render(); toast('📡 ' + t('Message delivered'));
}, 500);

// ---------------------------------------------------------------
// 2. Radiation card (simulated dosimeter)
// ---------------------------------------------------------------
const RAD_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F7C873" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M12 10V3a9 9 0 0 1 7.8 4.5L13.7 11M13.7 13l6.1 3.5A9 9 0 0 1 12 21M10.3 13l-6.1 3.5A9 9 0 0 1 4.2 7.5L10.3 11"/></svg>';

function radiationTotal(id) { return CREW_RADIATION[id].reduce((s, d) => s + d.mSv, 0); }

function radiationCard(id) {
  const r = CREW_RADIATION[id];
  const today = r[r.length - 1];
  const total = radiationTotal(id);
  const pct = Math.min(100, (total / RADIATION.demoBudgetMSv) * 100);
  const spike = r.slice(-ui.range).some((d) => d.day === RADIATION.spikeDay);
  return '<section class="card rad-card"><div class="card-head"><h2 class="card-title"><span class="icon-bubble gold">' + RAD_ICON + '</span>' + t('Radiation') + '</h2>' + chip('sim', 'Simulated dosimeter') + '</div>' +
    '<div class="stats">' + stat('Today', today.mSv.toFixed(2), 'mSv') + stat('Mission total', total.toFixed(1), 'mSv') + stat('Of demo budget', Math.round(pct), '%') + '</div>' +
    '<div class="meter" role="img" aria-label="Mission total is ' + Math.round(pct) + ' percent of the demo budget"><span style="width:' + pct.toFixed(1) + '%"></span></div>' +
    barChart(r.slice(-ui.range).map((d) => ({ label: 'D' + d.day, value: d.mSv })), { color: '#F7C873', unit: 'mSv', ariaLabel: 'Daily radiation dose, last ' + ui.range + ' days, simulated' }) +
    (spike ? '<p class="small">' + ICONS.info + ' Day ' + RADIATION.spikeDay + ': higher reading (simulated solar activity). In a real mission, Mission Control decides on shelter procedures.</p>' : '') +
    '<div class="card-foot">The ' + RADIATION.demoBudgetMSv + ' mSv budget is a configurable demo value, not a real limit · <a href="' + NASA_RESOURCES.csaRadiation.url + '" target="_blank" rel="noopener">CSA: monitoring radiation</a></div></section>';
}

// ---------------------------------------------------------------
// 3. "Suha noticed": a friendly sentence for today
// ---------------------------------------------------------------
const NOTICE_TEXT = {
  'spo2-low': 'your blood oxygen is below the demo range',
  'disoriented': 'you reported feeling disoriented',
  'hr-high': 'your resting heart rate stayed above the demo range for 2 days',
  'sleep-short': 'some of your recent nights were shorter than 6 hours',
  'fatigue-high': 'you reported high fatigue',
  'stress-high': 'your stress has been high 3 days in a row',
  'balance-low': 'your balance score dipped below the demo range',
  'temp-out': 'your temperature is outside the demo range',
  'exercise-low': 'exercise was below the target on 2 days',
  'nutrition-low': 'you ate less than your energy target on 2 days',
  'checkin-missing': 'you have not done today’s check-in yet'
};
function suhaNoticed(id) {
  const alerts = activeAlerts(id);
  const h = getHistory(id);
  const short = h.slice(-7).filter((d) => d.sleep.hours < METRICS.sleepHours.low).length;
  const facts = alerts.map((a) => (a.id === 'sleep-short' ? short + ' of your last 7 nights were under 6 hours' : NOTICE_TEXT[a.id])).filter(Boolean);
  if (!facts.length) return { text: 'a steady day. Your readings are inside the demo ranges. Keep it up!', mood: 'happy' };
  const first = alerts.find((a) => NOTICE_TEXT[a.id]);
  return { text: facts.slice(0, 2).join(', and ') + '. ' + (first && first.suggestion ? first.suggestion : ''), mood: alerts.some((a) => a.severity !== 'info') ? 'concerned' : 'calm' };
}
function noticedCard(id) {
  const n = suhaNoticed(id);
  return '<section class="card noticed"><div class="hello">' + mascot(n.mood, 64) + '<div><div class="eyebrow">' + t('Suha noticed') + '</div>' +
    '<p class="noticed-text">' + escapeHtml(n.text.charAt(0).toUpperCase() + n.text.slice(1)) + '</p></div></div>' +
    '<div class="quick"><button type="button" class="btn btn-small btn-ghost" data-action="agent-toggle">Ask Suha more</button><a class="btn btn-small btn-ghost" href="#/astronaut/report">' + t('Weekly report') + '</a></div></section>';
}

// ---------------------------------------------------------------
// 4. Weekly health report
// ---------------------------------------------------------------
function viewReport(id, role) {
  const m = getMember(id);
  if (!m) return '<p>Crew member not found.</p>';
  const h = getHistory(id);
  const week = h.slice(-7);
  const shared = role === 'astronaut' || sharesMood(id);
  const row = (label, avg, unit, range, out) => '<tr><td>' + escapeHtml(label) + '</td><td><strong>' + avg + '</strong> ' + escapeHtml(unit) + '</td><td>' + range + '</td><td>' +
    (out ? chip('attention', out + ' day(s) outside') : chip('ok', 'All in range')) + '</td></tr>';
  const rows = ['heartRate', 'spo2', 'temperature', 'exerciseMin', 'balance', 'calories', 'waterL'].map((k) => {
    const vals = week.map((d) => d.vitals[k]);
    const mt = METRICS[k];
    return row(mt.label, average(vals).toFixed(mt.decimals), mt.unit, mt.low + '–' + mt.high + ' ' + mt.unit, vals.filter((v) => rangeStatus(k, v) === 'out').length);
  }).join('') + (() => {
    const vals = week.map((d) => d.sleep.hours);
    return row('Sleep', average(vals).toFixed(1), 'h', METRICS.sleepHours.low + '–' + METRICS.sleepHours.high + ' h', vals.filter((v) => v < METRICS.sleepHours.low || v > METRICS.sleepHours.high).length);
  })();
  const rad = CREW_RADIATION[id].slice(-7).reduce((s, d) => s + d.mSv, 0);
  const checks = week.filter((d) => d.checkin);
  const moodLine = shared
    ? (checks.length ? 'Average mood ' + average(checks.map((d) => d.checkin.mood)).toFixed(1) + '/5 · average stress ' + average(checks.map((d) => d.checkin.stress)).toFixed(1) + '/5 · ' + checks.length + ' of 7 check-ins done' : 'No check-ins this week')
    : ICONS.lock + ' Mood not shared by the astronaut · ' + checks.length + ' of 7 check-ins done';
  const alerts = getAlerts(id).filter(inMyDomain);
  const status = memberStatus(id);
  const nice = alerts.filter((a) => a.severity !== 'info').length;
  const summary = 'This week ' + m.name + ' had ' + alerts.length + ' alert(s), ' + nice + ' needing attention. Overall status: ' + STATUS_TEXT[status].toLowerCase() + '.';
  const tabs = role === 'surgeon' ? '<div class="segmented no-print" role="group" aria-label="Crew member">' + CREW.map((c) =>
    '<a class="seg-link" href="#/surgeon/report/' + c.id + '" aria-pressed="' + (c.id === id) + '">' + escapeHtml(c.name) + '</a>').join('') + '</div>' : '';

  return '<div class="page-head no-print"><div><div class="eyebrow">' + t('Weekly report') + '</div><h1>' + t('Weekly health report') + '</h1><p class="lead">A one-page summary for the flight surgeon. Print it, or choose “Save as PDF” in the print window.</p></div>' +
    '<button type="button" class="btn btn-gold" data-action="print">🖨️ Print / Save as PDF</button></div>' + tabs +
    '<article class="card report">' +
    '<header class="report-head"><div class="brand">' + ICONS.logo + '<div><div class="brand-name">Suha</div><div class="brand-sub">Weekly health report</div></div></div>' +
    '<div class="report-meta"><strong>' + escapeHtml(m.name) + '</strong> · ' + escapeHtml(m.role) + '<br>Mission ' + MISSION.code + ' · Days ' + week[0].day + '–' + week[week.length - 1].day + '<br>Generated ' + new Date().toISOString().slice(0, 10) + '</div></header>' +
    '<div class="report-status">' + statusPill(status) + '<span class="small">' + escapeHtml(summary) + '</span></div>' +
    '<h2>Readings · 7-day averages</h2><div class="table-wrap"><table><thead><tr><th>Measure</th><th>Average</th><th>Demo range</th><th>This week</th></tr></thead><tbody>' + rows +
    '<tr><td>Radiation dose</td><td><strong>' + rad.toFixed(2) + '</strong> mSv (week total)</td><td>Demo budget ' + RADIATION.demoBudgetMSv + ' mSv / mission</td><td>' + chip('sim', 'Mission total ' + radiationTotal(id).toFixed(1) + ' mSv') + '</td></tr>' +
    '</tbody></table></div>' +
    '<h2>Wellbeing</h2><p class="small">' + moodLine + '</p>' +
    '<h2>Alerts this week</h2>' + (alerts.length ? '<ul class="list">' + alerts.map((a) => '<li>' + statusChip(a.severity) + '<span class="small"><strong>' + escapeHtml(a.title) + '</strong> · ' + escapeHtml(a.why) +
      '<br><span class="muted">' + (a.nasaRisk ? 'NASA HRP risk: ' + escapeHtml(a.nasaRisk) : 'Routine reminder') + (a.acknowledged ? ' · acknowledged' : '') + '</span></span></li>').join('') + '</ul>' : '<p class="small">No alerts this week.</p>') +
    '<h2>Flight surgeon notes</h2><div class="notes-box"></div>' +
    '<p class="muted">All readings are simulated demo data. Demo ranges are not medical thresholds. Suha does not diagnose; the flight surgeon decides. Notes written by the astronaut are never included.</p>' +
    '</article>';
}

// ---------------------------------------------------------------
// 5. Arabic / English labels
// ---------------------------------------------------------------
const AR = {
  'Dashboard': 'لوحة التحكم', 'Daily check-in': 'التسجيل اليومي', 'Physical health': 'الصحة الجسدية', 'Sleep & fatigue': 'النوم والإرهاق',
  'Mood & wellbeing': 'المزاج والراحة النفسية', 'Alerts': 'التنبيهات', 'Wasl · Medical team': 'وصل · الفريق الطبي', 'Crew & chat': 'الطاقم والمحادثة',
  'Crew tracker': 'متتبّع الطاقم', 'Weekly report': 'التقرير الأسبوعي', 'NASA space hazards': 'مخاطر الفضاء (ناسا)', 'About & data': 'عن التطبيق والبيانات',
  'Crew overview': 'نظرة على الطاقم', 'Crew alerts': 'تنبيهات الطاقم', 'Wasl messages': 'رسائل وصل', 'Home': 'الرئيسية', 'Log today': 'سجّل يومك',
  'All clear': 'كل شيء تمام', 'Watch closely': 'انتبه', 'Needs medical attention': 'يحتاج عناية طبية', 'Overall status': 'الحالة العامة',
  'Safe': 'آمن', 'Watch': 'انتباه', 'Danger': 'خطر', 'Sign out': 'خروج', 'See the faint signs early': 'نرى العلامات الخفيفة مبكراً',
  'Suha noticed': 'لاحظت السُّها', 'Mars mode': 'وضع المريخ', 'Near Earth': 'قرب الأرض', 'Radiation': 'الإشعاع', 'Weekly health report': 'التقرير الصحي الأسبوعي',
  'in transit': 'في الطريق', 'A message is on its way': 'رسالة في الطريق', 'Message delivered': 'وصلت الرسالة',
  'Vital signs': 'العلامات الحيوية', 'Talk to your medical team': 'تواصل مع فريقك الطبي', 'Crew messages': 'رسائل الطاقم', 'About Suha': 'عن السُّها',
  'NASA’s 5 hazards of human spaceflight': 'مخاطر الفضاء الخمسة حسب ناسا', 'Mission overview': 'نظرة على المهمة', 'Science behind the app': 'العلم وراء التطبيق',
  'Physical': 'الجسم', 'Mood': 'المزاج', 'Active alerts': 'التنبيهات النشطة', 'Upcoming checkups': 'الفحوصات القادمة', 'Connected devices': 'الأجهزة المتصلة'
};
function lang() { return store.get('lang', 'en'); }
function t(text) { return text; } // Arabic is applied to the whole page by js/i18n-ar.js
function langToggle() {
  return '<button type="button" class="btn btn-small btn-ghost lang-toggle" data-action="lang-toggle" aria-label="' + (lang() === 'ar' ? 'Switch to English' : 'التبديل إلى العربية') + '">' + (lang() === 'ar' ? 'EN' : 'ع') + '</button>';
}

// ---------------------------------------------------------------
// 6. Install on phone (works when served from a website such as GitHub Pages)
// ---------------------------------------------------------------
if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* app still works without it */ }); });
}

// ---------------------------------------------------------------
// 7. Arabic helpers for chat replies
// ---------------------------------------------------------------
function isArabic(text) { return /[؀-ۿ]/.test(text || ''); }
const NAME_AR = { 'Cmdr. Nova': 'القائدة نوفا', 'Dr. Idris': 'د. إدريس', 'Lyra Kade': 'لايرا كيد', 'Dr. Sami (demo)': 'د. سامي (تجريبي)', 'Dr. Rana (demo)': 'د. رنا (تجريبي)', 'Guest explorer': 'مستكشف زائر', 'Suha (automatic)': 'السُّها (تلقائي)',
  'Laboratory module': 'وحدة المختبر', 'Crew quarters': 'غرف الطاقم', 'Galley': 'المطبخ', 'Airlock': 'غرفة معادلة الضغط', 'Node 1': 'العقدة 1', 'Lyra': 'لايرا' };
function nameAr(name) { return NAME_AR[name] || name; }

// Simulated doctor replies in Wasl. They answer in the language the astronaut wrote in.
// Rule-based: they never diagnose. A real version would be a real doctor on Earth.
function doctorReplyText(ch, text) {
  const q = (text || '').toLowerCase();
  const has = (words) => words.some((w) => q.indexOf(w) !== -1);
  const ar = isArabic(text);
  const L = (en, a) => (ar ? a : en);
  if (ch === 'mental') {
    if (has(['lonely', 'alone', 'homesick', 'family', 'miss', 'وحيد', 'وحدة', 'اشتقت', 'أهلي', 'اهلي', 'عائلتي', 'عيلتي'])) return L('Missing home is very normal on a long mission. Would you like me to arrange an extra video call with your family this week? Writing a few lines to them each evening can also help.', 'الاشتياق للبيت طبيعي جداً في المهمات الطويلة. هل تحب أن أرتّب لك مكالمة فيديو إضافية مع عائلتك هذا الأسبوع؟ كتابة بضعة أسطر لهم كل مساء تساعد أيضاً.');
    if (has(['stress', 'pressure', 'anxious', 'worried', 'توتر', 'ضغط', 'قلق', 'خايف', 'خائف'])) return L('Thank you for telling me. Let’s try one minute of slow breathing together: in for 4, hold for 4, out for 6. Then tell me what is causing the most pressure, and we can plan your day around it.', 'شكراً لأنك أخبرتني. لنجرب دقيقة تنفّس هادئ معاً: شهيق 4 ثوانٍ، احبس 4، زفير 6. بعدها أخبرني ما أكثر شيء يضغط عليك، ونرتّب يومك حوله.');
    if (has(['sad', 'down', 'upset', 'cry', 'حزين', 'زعلان', 'مضايق', 'متضايق', 'بكيت'])) return L('I’m glad you wrote to me. Feeling low sometimes is part of being human, even in space. Would you like to talk today? I can call you at 18:00 UTC.', 'أنا سعيدة أنك كتبت لي. الشعور بالحزن أحياناً جزء من كوننا بشراً، حتى في الفضاء. هل تحب أن نتحدث اليوم؟ يمكنني الاتصال بك الساعة 18:00 بتوقيت UTC.');
    if (has(['sleep', 'tired', 'نوم', 'نايم', 'تعبان', 'تعب', 'أرق'])) return L('Sleep and mood are closely linked. Tonight, try dimming the lights 30 minutes before bed and putting the tablet away. Tell me tomorrow how it went.', 'النوم والمزاج مرتبطان جداً. الليلة جرّب تخفيف الإضاءة قبل النوم بنصف ساعة وأبعد الجهاز اللوحي. أخبرني غداً كيف كان.');
    if (has(['crew', 'fight', 'argue', 'الطاقم', 'زميل', 'خلاف', 'مشكلة'])) return L('Living close together for months is hard, and small tensions are normal. Would you like ideas for talking about it calmly, or should we talk first, just you and me?', 'العيش قريبين من بعض لشهور صعب، والتوترات الصغيرة طبيعية. هل تريد أفكاراً للحديث عنها بهدوء، أم نتحدث أولاً أنا وأنت فقط؟');
    if (has(['consult', 'استشارة', 'جلسة', 'موعد'])) return L('Of course. I have booked a private session for you today at 17:00 UTC (simulated). It stays between us.', 'بالتأكيد. حجزت لك جلسة خاصة اليوم الساعة 17:00 بتوقيت UTC (محاكاة). ما نتحدث فيه يبقى بيننا.');
    return L('Thank you for your message. I’m here for you. How would you describe your mood today, from 1 to 5?', 'شكراً على رسالتك. أنا هنا من أجلك. كيف تصف مزاجك اليوم من 1 إلى 5؟');
  }
  if (has(['pain', 'hurt', 'injur', 'ألم', 'الم', 'وجع', 'يوجعني', 'بوجعني', 'إصابة', 'اصابة'])) return L('Thank you for telling me. Where is the pain, and how strong is it from 1 to 10? I am looking at your latest readings now. If it gets worse or you feel unwell, press SOS.', 'شكراً لأنك أخبرتني. أين الألم، وما شدته من 1 إلى 10؟ أنا أراجع قراءاتك الأخيرة الآن. إذا زاد أو شعرت بتعب، اضغط زر الطوارئ SOS.');
  if (has(['dizzy', 'head', 'disorient', 'دوخة', 'دايخ', 'صداع', 'راسي', 'رأسي', 'توهان'])) return L('Please hold on to a handrail and rest for a few minutes. Do the balance test again in 30 minutes and I will compare it. If it gets worse, press SOS.', 'من فضلك تمسّك بمقبض قريب وارتح بضع دقائق. أعد اختبار التوازن بعد 30 دقيقة وسأقارن النتيجة. إذا ساءت الحالة، اضغط زر الطوارئ SOS.');
  if (has(['sleep', 'tired', 'نوم', 'نايم', 'تعبان', 'تعب', 'إرهاق', 'ارهاق'])) return L('I see your recent short nights. Let’s protect an 8-hour sleep window tonight. I will move your morning task to 10:00 UTC (simulated).', 'لاحظت قصر نومك في الليالي الأخيرة. لنحافظ الليلة على فترة نوم 8 ساعات. سأنقل مهمتك الصباحية إلى الساعة 10:00 بتوقيت UTC (محاكاة).');
  if (has(['food', 'eat', 'water', 'أكل', 'اكل', 'ماء', 'مي', 'شرب', 'جوعان'])) return L('Good that you noticed. Try to reach your energy target today and drink water regularly, about one bag every two hours.', 'جيد أنك انتبهت. حاول الوصول لهدف الطاقة اليوم واشرب الماء بانتظام، تقريباً كيس كل ساعتين.');
  if (has(['consult', 'استشارة', 'موعد'])) return L('Of course. I have booked a video consultation for you today at 14:00 UTC (simulated). Please have your latest check-in ready.', 'بالتأكيد. حجزت لك استشارة فيديو اليوم الساعة 14:00 بتوقيت UTC (محاكاة). من فضلك جهّز تسجيلك اليومي الأخير.');
  return L('Thanks, I received your message and I am checking your latest readings now. I will get back to you shortly.', 'شكراً، وصلتني رسالتك وأنا أراجع قراءاتك الأخيرة الآن. سأعود إليك قريباً.');
}
function scheduleDoctorReply(ch, text) {
  const wait = marsMode() ? MARS.demoDelayMs + 400 : 1600;
  setTimeout(() => { addMessage(MY_ASTRONAUT_ID, 'surgeon', doctorReplyText(ch, text), 'sim', ch); ui.keepScroll = true; render(); }, wait);
}

// ---------------------------------------------------------------
// 8. Psychologist pages (mental health doctor)
// ---------------------------------------------------------------
function viewCrewWellbeing() {
  const rows = CREW.map((m) => {
    const h = getHistory(m.id);
    const t = h[h.length - 1];
    const shared = sharesMood(m.id);
    const lock = '<span class="chip chip-neutral">' + ICONS.lock + 'Not shared</span>';
    const em = getEmergency();
    const sosRow = em && em.memberId === m.id && em.status !== 'resolved' ? ' sos-row' : '';
    const checks = h.slice(-7).filter((d) => d.checkin).length;
    return '<tr class="clickable' + sosRow + '" data-action="open-member" data-member="' + m.id + '" tabindex="0"><td style="display:flex;align-items:center"><span class="mini-avatar">' + m.initials + '</span><span><strong>' + escapeHtml(m.name) + '</strong><div class="muted">' + escapeHtml(m.role) + '</div></span></td>' +
      '<td>' + (shared ? (t.checkin ? t.checkin.mood + '/5' : '—') : lock) + '</td><td>' + (shared ? (t.checkin ? t.checkin.stress + '/5' : '—') : lock) + '</td>' +
      '<td>' + average(h.slice(-3).map((d) => d.sleep.hours)).toFixed(1) + ' h</td><td>' + t.sleep.fatigue + '/5</td><td>' + checks + ' / 7</td>' +
      '<td>' + statusPill(memberStatus(m.id)) + (activeAlerts(m.id).length ? '<div class="muted">' + activeAlerts(m.id).length + ' alert(s)' + (openConsults('mental').some((c) => c.id === m.id) ? ' · consultation requested' : '') + '</div>' : '') + '</td></tr>';
  }).join('');
  const total = CREW.reduce((s, m) => s + activeAlerts(m.id).filter((a) => a.severity !== 'info').length, 0);
  return hero({ theme: 'cup', eyebrow: 'Psychologist · Mission ' + MISSION.code, title: 'Crew wellbeing', lead: total + ' wellbeing item(s) need attention across ' + CREW.length + ' crew members. Select a row for details.', art: artCup(),
    actions: '<a class="btn btn-primary" href="#/surgeon/wasl">Open Wasl</a>' }) +
    '<section class="card"><div class="table-wrap"><table><thead><tr><th>Crew member</th><th>Mood</th><th>Stress</th><th>Sleep (3-night avg)</th><th>Fatigue</th><th>Check-ins this week</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="muted">Today = Day ' + MISSION.currentDay + ' · Simulated data · Mood and stress are shown only when the astronaut shares them. Private notes are never shared.</p></section>' +
    '<section class="card"><h2>Why a psychologist?</h2><p class="small">NASA’s Human Research Program lists isolation and confinement as one of the five hazards of spaceflight. Small crews living in a closed space for months need support for the mind as well as the body.</p></section>';
}

function viewMemberWellbeing(id) {
  const m = getMember(id);
  if (!m) return '<p>Crew member not found. <a href="#/surgeon/crew">Back to crew</a></p>';
  const h = getHistory(id);
  const t = h[h.length - 1];
  const shared = sharesMood(id);
  const withC = sliceRange(h).filter((d) => d.checkin);
  const alerts = activeAlerts(id);
  const moodCharts = shared
    ? '<section class="card"><h2>Mood</h2>' + lineChart(withC.map((d) => ({ label: 'D' + d.day, value: d.checkin.mood })), { color: '#3FD0E0', unit: '/ 5', ariaLabel: 'Shared mood scores' }) + '<p class="muted">1 = very low, 5 = very good · Self-reported · Simulated history</p></section>' +
      '<section class="card"><h2>Stress</h2>' + lineChart(withC.map((d) => ({ label: 'D' + d.day, value: d.checkin.stress })), { color: '#9B87F5', unit: '/ 5', ariaLabel: 'Shared stress scores' }) + '<p class="muted">1 = very low, 5 = very high · Self-reported · Simulated history</p></section>'
    : '<section class="card"><h2>Mood and stress</h2><p class="small">' + ICONS.lock + ' ' + escapeHtml(m.name) + ' has not shared mood data. You can see whether a check-in happened, but not the scores.</p><p class="small">Today: ' + (t.checkin ? 'check-in completed' : 'no check-in yet') + '.</p></section>';
  return '<div class="page-head"><div><a href="#/surgeon/crew" class="small">← Crew wellbeing</a><h1 style="margin-top:6px">' + escapeHtml(m.name) + '</h1><p class="lead">' + escapeHtml(m.role) + ' · Day ' + t.day + ' · Location: ' + escapeHtml(crewPosition(id).where) + '</p></div>' + rangeToggle() + '</div>' +
    statusHero(memberStatus(id)) +
    '<div class="grid-sm"><section class="card">' + stat('Last night', t.sleep.hours, 'h') + '</section><section class="card">' + stat('Sleep quality', t.sleep.quality, '/ 5') + '</section><section class="card">' + stat('Fatigue', t.sleep.fatigue, '/ 5') + '</section>' +
    '<section class="card">' + (shared && t.checkin ? stat('Mood', t.checkin.mood, '/ 5') : stat('Mood', '—', '')) + '</section><section class="card">' + (shared && t.checkin ? stat('Stress', t.checkin.stress, '/ 5') : stat('Stress', '—', '')) + '</section><section class="card">' + stat('Check-ins this week', h.slice(-7).filter((d) => d.checkin).length, '/ 7') + '</section></div>' +
    '<div class="row">' + moodCharts + '</div>' +
    '<div class="row"><section class="card"><h2>Hours slept</h2>' + barChart(sliceRange(h).map((d) => ({ label: 'D' + d.day, value: d.sleep.hours })), { target: METRICS.sleepHours.low, unit: 'h', ariaLabel: 'Sleep hours, simulated' }) + '</section>' +
    '<section class="card"><h2>Wellbeing alerts</h2>' + (alerts.length ? alerts.map((a) => alertCard(a, id, false)).join('') : '<p class="small">No active wellbeing alerts.</p>') +
    '<a class="btn btn-small btn-gold" href="#/surgeon/report/' + id + '" style="align-self:flex-start">Open weekly report</a></section></div>' +
    '<section class="card"><div class="card-head"><h2>Wasl with ' + escapeHtml(m.name) + '</h2>' + chip('info', 'Private wellbeing channel', ICONS.lock) + '</div>' + waslThread(id, 'surgeon', 'mental') + '</section>';
}

// ---------------------------------------------------------------
// 9. Devices page: pair and manage the smartwatch and smart suit
// ---------------------------------------------------------------
const DEVICE_BOOT = Date.now();
function deviceState(id) {
  const d = DEVICE_CATALOG.find((x) => x.id === id);
  const saved = store.get('devices', {})[id];
  return Object.assign({ paired: d.pairedDefault, connected: d.pairedDefault, battery: d.battery, lastSync: DEVICE_BOOT - d.syncAgoMin * 60000 }, saved || {});
}
function setDeviceState(id, patch) {
  const all = store.get('devices', {});
  all[id] = Object.assign(deviceState(id), patch);
  store.set('devices', all);
}
function relTime(ts) {
  const min = Math.round((Date.now() - ts) / 60000);
  return min < 1 ? 'just now' : min + ' min ago';
}
const DEVICE_ART = {
  watch: '<svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true"><rect x="44" y="6" width="32" height="26" rx="8" fill="#3B3380"/><rect x="44" y="88" width="32" height="26" rx="8" fill="#3B3380"/><rect x="28" y="26" width="64" height="68" rx="20" fill="#1C1748" stroke="#B69CFF" stroke-width="3"/><path class="dev-beat" d="M38 62h10l5-12 8 24 6-16 4 4h11" fill="none" stroke="#6FE7F2" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="96" cy="50" r="3.5" fill="#F7C873"/></svg>',
  suit: '<svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true"><circle cx="60" cy="26" r="18" fill="#F4F1FF"/><rect x="48" y="20" width="24" height="13" rx="6" fill="#5B8DEF" opacity=".75"/><path d="M34 52q26-12 52 0l6 40H28z" fill="#F4F1FF"/><rect x="48" y="58" width="24" height="16" rx="4" fill="#5B8DEF"/><circle class="dev-blink" cx="54" cy="66" r="2.6" fill="#53E3A6"/><circle cx="62" cy="66" r="2.6" fill="#F7C873"/><path d="M28 92h28v18H30zM64 92h28l-2 18H64z" fill="#DCD6F7"/><path class="dev-wave" d="M92 30a14 14 0 0 1 0 20M98 24a22 22 0 0 1 0 32" fill="none" stroke="#6FE7F2" stroke-width="3" stroke-linecap="round"/></svg>',
  ring: '<svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true"><ellipse cx="60" cy="64" rx="34" ry="30" fill="none" stroke="#B69CFF" stroke-width="12"/><ellipse cx="60" cy="64" rx="34" ry="30" fill="none" stroke="#F7C873" stroke-width="3" stroke-dasharray="10 8"/><path d="M80 22a12 12 0 1 0 10 18a10 10 0 0 1-10-18z" fill="#F7C873"/></svg>'
};
function deviceCard(d) {
  const st = deviceState(d.id);
  const syncing = ui.devSync === d.id;
  return '<section class="card device-card' + (st.connected ? ' on' : ' off') + '"><div class="device-top"><div class="device-art">' + DEVICE_ART[d.id] + '</div><div class="device-info">' +
    '<div class="card-head"><h2>' + escapeHtml(d.name) + '</h2>' + (st.connected ? chip('ok', 'Connected', ICONS.check) : chip('neutral', 'Disconnected')) + '</div>' +
    '<p class="small">' + escapeHtml(d.short) + '</p>' +
    '<ul class="dev-facts"><li><span class="muted">Worn on</span><strong>' + escapeHtml(d.worn) + '</strong></li><li><span class="muted">Battery</span><strong>' + st.battery + '%</strong></li>' +
    '<li><span class="muted">Last sync</span><strong>' + (syncing ? 'Syncing…' : relTime(st.lastSync)) + '</strong></li><li><span class="muted">Firmware</span><strong>' + d.firmware + '</strong></li></ul>' +
    '<div class="meter"><span style="width:' + st.battery + '%"></span></div></div></div>' +
    '<div class="dev-sensors">' + d.sensors.map((x) => '<span class="chip chip-sim">' + escapeHtml(x) + '</span>').join('') + '</div>' +
    '<div class="quick"><button type="button" class="btn btn-small btn-primary" data-action="dev-sync" data-dev="' + d.id + '"' + (st.connected && !syncing ? '' : ' disabled') + '>' + (syncing ? 'Syncing…' : 'Sync now') + '</button>' +
    '<button type="button" class="btn btn-small btn-ghost" data-action="dev-toggle" data-dev="' + d.id + '">' + (st.connected ? 'Disconnect' : 'Connect') + '</button>' +
    (d.pairedDefault ? '' : '<button type="button" class="btn btn-small btn-ghost" data-action="dev-forget" data-dev="' + d.id + '">Remove device</button>') + '</div>' +
    (st.connected ? '' : '<p class="small dev-warn">' + ICONS.warn + ' While disconnected, Suha shows the last synced readings and the medical team is told the device is offline.</p>') + '</section>';
}
function viewDevices() {
  const paired = DEVICE_CATALOG.filter((d) => deviceState(d.id).paired);
  const unpaired = DEVICE_CATALOG.filter((d) => !deviceState(d.id).paired);
  const h = getHistory(MY_ASTRONAUT_ID);
  const t = h[h.length - 1];
  let pair;
  if (ui.devScan === 'scanning') pair = '<div class="scan"><div class="scan-radar"><span></span><span></span><span></span></div><p class="small">Searching for nearby devices (Bluetooth, simulated)…</p></div>';
  else if (ui.devScan === 'found') pair = unpaired.length ? '<ul class="list">' + unpaired.map((d) => '<li><span class="device-dot"></span><span class="small"><strong>' + escapeHtml(d.name) + '</strong> · ' + escapeHtml(d.short) + '</span>' +
    '<button type="button" class="btn btn-small btn-gold" data-action="dev-pair" data-dev="' + d.id + '"' + (ui.devPairing === d.id ? ' disabled' : '') + '>' + (ui.devPairing === d.id ? 'Pairing…' : 'Pair') + '</button></li>').join('') + '</ul>' : '<p class="small">No new devices found. Everything nearby is already paired.</p>';
  else pair = '<p class="small">Bring the new device close to the tablet and press scan.</p>';
  const rows = [['Resting heart rate', 'watch', t.vitals.heartRate + ' bpm'], ['Blood oxygen (SpO2)', 'watch', t.vitals.spo2 + '%'], ['Sleep hours', 'watch', t.sleep.hours + ' h'], ['Exercise minutes', 'watch', t.vitals.exerciseMin + ' min'],
    ['Body temperature', 'suit', t.vitals.temperature + ' °C'], ['Balance test', 'suit', t.vitals.balance + ' /100'], ['Location beacon', 'suit', crewPosition(MY_ASTRONAUT_ID).where]]
    .map((r) => { const d = DEVICE_CATALOG.find((x) => x.id === r[1]); const on = deviceState(r[1]).connected;
      return '<tr><td>' + escapeHtml(r[0]) + '</td><td>' + escapeHtml(d.name) + '</td><td>' + escapeHtml(r[2]) + '</td><td>' + (on ? chip('ok', 'Live') : chip('neutral', 'Last synced value')) + '</td></tr>'; }).join('');
  return hero({ theme: 'pulse', eyebrow: 'Devices', title: 'Your wearable devices', lead: 'The smartwatch and smart suit you wear send readings to Suha automatically. Pair, sync or disconnect them here.', art: artPulse() }) +
    '<div class="row">' + paired.map(deviceCard).join('') + '</div>' +
    '<div class="row"><section class="card"><div class="card-head"><h2>Pair a new device</h2>' + chip('sim', 'Simulated') + '</div>' + pair +
    '<button type="button" class="btn btn-small btn-ghost" data-action="dev-scan" style="align-self:flex-start"' + (ui.devScan === 'scanning' ? ' disabled' : '') + '>Scan for devices</button></section>' +
    '<section class="card"><h2>How readings travel</h2><div class="flow"><span class="flow-step">⌚ Watch &amp; suit</span><span class="flow-arrow">→</span><span class="flow-step">✨ Suha on the ship</span><span class="flow-arrow">→</span><span class="flow-step">🩺 Flight surgeon &amp; psychologist</span></div>' +
    '<p class="small">Readings arrive by themselves. If something looks wrong, Suha raises the alert without the astronaut having to ask.</p></section></div>' +
    '<section class="card"><h2>Which device sends what</h2><div class="table-wrap"><table><thead><tr><th>Reading</th><th>Device</th><th>Latest value</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="muted">Pairing is simulated. A real version would use Bluetooth Low Energy and the device makers’ health APIs. All values are simulated.</p></section>';
}
function deviceAction(action, id) {
  const d = DEVICE_CATALOG.find((x) => x.id === id);
  ui.keepScroll = true;
  if (action === 'dev-toggle') { const on = !deviceState(id).connected; setDeviceState(id, { connected: on }); toast(d.name + (on ? ' connected' : ' disconnected')); render(); }
  else if (action === 'dev-sync') { ui.devSync = id; render(); setTimeout(() => { setDeviceState(id, { lastSync: Date.now() }); ui.devSync = null; ui.keepScroll = true; render(); toast(d.name + ' synced'); }, 1300); }
  else if (action === 'dev-scan') { ui.devScan = 'scanning'; render(); setTimeout(() => { ui.devScan = 'found'; ui.keepScroll = true; render(); }, 2200); }
  else if (action === 'dev-pair') { ui.devPairing = id; render(); setTimeout(() => { setDeviceState(id, { paired: true, connected: true, lastSync: Date.now() }); ui.devPairing = null; ui.devScan = ''; ui.keepScroll = true; render(); toast(d.name + ' paired'); }, 1500); }
  else if (action === 'dev-forget') { setDeviceState(id, { paired: false, connected: false }); toast(d.name + ' removed'); render(); }
}
