// js/agent.js
// "Ask Suha": an assistant (agent) that answers from the app's own data and can take actions
// (open the check-in, request a consultation, open SOS). It runs locally in the browser with rules:
// no internet, no API key, and it never diagnoses.
// It understands Arabic and English, and answers in the language of the question
// (or in Arabic whenever the interface is in Arabic).
// Future plan: connect it to a large language model through a secure server.

const AGENT = { open: false, log: [], typing: false };

function agentHas(q, words) { return words.some((w) => q.indexOf(w) !== -1); }

// Pick the English or Arabic version of a reply
let AGENT_AR = false;
function L(en, ar) { return AGENT_AR ? ar : en; }
function tr(text) { return AGENT_AR && typeof translateText === 'function' ? translateText(text) : text; }
function nm(name) { return AGENT_AR ? nameAr(name) : name; }

function agentGreeting(session) {
  AGENT_AR = lang() === 'ar';
  const s = session.role === 'surgeon' && session.specialty === 'mental';
  const intro = {
    astronaut: L('Hi ' + session.name + '! I can explain your status, sleep, vitals and mood, find the nearest crewmate, or open the check-in for you. You can write in Arabic or English.',
      'أهلاً ' + nameAr(session.name) + '! أستطيع أن أشرح لك حالتك ونومك وعلاماتك الحيوية ومزاجك، وأجد أقرب زميل لك، أو أفتح لك التسجيل اليومي. اكتب بالعربية أو الإنجليزية.'),
    surgeon: s ? L('Hello doctor. Ask me whose wellbeing needs attention, for a crew wellbeing summary, or about open consultations.', 'أهلاً دكتورة. اسأليني من يحتاج اهتماماً نفسياً، أو عن ملخص راحة الطاقم، أو عن طلبات الاستشارة المفتوحة.')
      : L('Hello doctor. Ask me who needs attention, for a crew summary, or about open consultations.', 'أهلاً دكتور. اسألني من يحتاج اهتماماً، أو عن ملخص الطاقم، أو عن طلبات الاستشارة المفتوحة.'),
    general: L('Hi! Ask me about the app, NASA’s space hazards, or your own sleep and mood log.', 'أهلاً! اسألني عن التطبيق، أو عن مخاطر الفضاء حسب ناسا، أو عن سجل نومك ومزاجك.')
  };
  return { from: 'agent', text: intro[session.role] };
}

function agentSuggestions(role) {
  const ar = lang() === 'ar';
  if (role === 'surgeon') return ar ? ['من يحتاج اهتماماً؟', 'ملخص الطاقم', 'هل توجد استشارات؟', 'أين الجميع؟', 'التقرير الأسبوعي'] : ['Who needs attention?', 'Crew summary', 'Any consultations?', 'Where is everyone?', 'Weekly report'];
  if (role === 'general') return ar ? ['ما هو تطبيق السُّها؟', 'مخاطر الفضاء', 'كيف كان نومي؟'] : ['What is Suha?', 'Space hazards', 'How did I sleep?'];
  return ar ? ['ليش حالتي بهذا اللون؟', 'كيف كان نومي هذا الأسبوع؟', 'مين أقرب زميل؟', 'شو وضع المريخ؟', 'الإشعاع اليوم', 'أنا متوتر']
    : ['Why is my status this color?', 'How did I sleep this week?', 'Who is the nearest crewmate?', 'What is Mars mode?', 'Radiation today', 'I feel stressed'];
}

function statusWord(st) { return L(STATUS_TEXT[st].toLowerCase(), { green: 'كل شيء تمام (أخضر)', yellow: 'انتبه (أصفر)', red: 'يحتاج عناية طبية (أحمر)' }[st]); }
function listAlerts(id) {
  const a = activeAlerts(id);
  return a.length ? a.map((x) => '• ' + tr(x.title) + ' — ' + tr(x.why)).join('\n') : L('• No active alerts.', '• لا توجد تنبيهات نشطة.');
}

function agentReply(text, session) {
  const q = text.toLowerCase();
  AGENT_AR = isArabic(text) || lang() === 'ar';
  const role = session.role;

  // Safety first: never diagnose or advise treatment
  if (agentHas(q, ['diagnos', 'disease', 'do i have', 'medicine', 'medication', 'pill', 'cancer', 'infection', 'treatment', 'تشخيص', 'شخص', 'دواء', 'ادوية', 'أدوية', 'مرض', 'مريض', 'علاج', 'حبوب'])) {
    return { text: L('I can’t diagnose or recommend treatment. I only read Suha’s demo data and rules. For anything medical, please talk to the flight surgeon.',
      'لا أستطيع التشخيص أو اقتراح علاج. أنا أقرأ فقط بيانات السُّها التجريبية وقواعدها. لأي أمر طبي، تحدّث مع طبيب الطيران من فضلك.'),
      actions: role === 'astronaut' ? [{ label: L('Request consultation', 'اطلب استشارة'), action: 'consult' }] : [] };
  }
  if (role === 'surgeon') return surgeonReply(q, session);
  if (role === 'general') return generalReply(q);

  const id = MY_ASTRONAUT_ID;
  const h = getHistory(id);
  const t = h[h.length - 1];

  if (agentHas(q, ['sos', 'emergency', 'help me', 'hurt', 'injur', 'urgent', 'طوارئ', 'ساعدني', 'الحقوني', 'نجدة', 'مستعجل', 'إصابة', 'اصابة'])) {
    return { text: L('If this is an emergency, press SOS now: it sends your readings and location to the flight surgeon and tells the nearest crewmate.',
      'إذا كانت حالة طارئة، اضغط زر SOS الآن: يرسل قراءاتك وموقعك لطبيب الطيران ويُبلغ أقرب زميل لك.'), actions: [{ label: L('Open SOS', 'افتح الطوارئ SOS'), action: 'sos-open' }] };
  }
  if (agentHas(q, ['status', 'how am i', 'why', 'yellow', 'red', 'green', 'color', 'colour', 'alert', 'حالتي', 'حالة', 'ليش', 'لماذا', 'لون', 'تنبيه', 'كيف وضعي', 'وضعي'])) {
    const st = memberStatus(id);
    return { text: L('Your status is ', 'حالتك: ') + statusWord(st) + '.\n' + listAlerts(id), actions: [{ label: L('Open alerts', 'افتح التنبيهات'), href: '#/astronaut/alerts' }] };
  }
  if (agentHas(q, ['mars', 'delay', 'المريخ', 'مريخ', 'تأخير', 'تاخير'])) {
    return { text: L('On a trip to Mars, a message to Earth takes ' + MARS.rangeText + '. Mars mode simulates a ' + MARS.delayMin + '-minute delay. Your alerts, SOS and nearest crewmate keep working onboard, so you never wait for Earth in an emergency.' + (marsMode() ? ' Mars mode is ON now.' : ''),
      'في رحلة إلى المريخ، تحتاج الرسالة إلى الأرض من 3 إلى 22 دقيقة تقريباً في اتجاه واحد، حسب موقع الكوكبين. وضع المريخ يحاكي تأخيراً قدره ' + MARS.delayMin + ' دقيقة. التنبيهات وزر الطوارئ وأقرب زميل تبقى تعمل على متن المركبة، فلا تنتظر الأرض في حالة الطوارئ.' + (marsMode() ? ' وضع المريخ مفعّل الآن.' : '')),
      actions: [{ label: marsMode() ? L('Turn Mars mode off', 'أوقف وضع المريخ') : L('Turn Mars mode on', 'فعّل وضع المريخ'), action: 'mars-toggle' }, { label: L('Open Wasl', 'افتح وصل'), href: '#/astronaut/wasl' }] };
  }
  if (agentHas(q, ['radiation', 'dosimeter', 'إشعاع', 'اشعاع', 'الإشعاع', 'الاشعاع'])) {
    const r = CREW_RADIATION[id];
    const pct = Math.round(radiationTotal(id) / RADIATION.demoBudgetMSv * 100);
    return { text: L('Today’s simulated dose is ' + r[r.length - 1].mSv.toFixed(2) + ' mSv. Mission total: ' + radiationTotal(id).toFixed(1) + ' mSv (' + pct + '% of the demo budget, which is not a real limit). Day ' + RADIATION.spikeDay + ' had a higher reading from simulated solar activity.',
      'جرعة اليوم (محاكاة) ' + r[r.length - 1].mSv.toFixed(2) + ' ملي سيفرت. مجموع المهمة: ' + radiationTotal(id).toFixed(1) + ' ملي سيفرت (' + pct + '% من الميزانية التجريبية، وهي ليست حداً حقيقياً). في اليوم ' + RADIATION.spikeDay + ' كانت القراءة أعلى بسبب نشاط شمسي محاكى.'),
      actions: [{ label: L('Open physical health', 'افتح الصحة الجسدية'), href: '#/astronaut/physical' }] };
  }
  if (agentHas(q, ['report', 'pdf', 'تقرير'])) {
    return { text: L('Your weekly report sums up 7 days of readings, alerts and wellbeing on one page. You can print it or save it as PDF.', 'تقريرك الأسبوعي يلخّص 7 أيام من القراءات والتنبيهات والراحة النفسية في صفحة واحدة. يمكنك طباعته أو حفظه PDF.'),
      actions: [{ label: L('Open weekly report', 'افتح التقرير الأسبوعي'), href: '#/astronaut/report' }] };
  }
  if (agentHas(q, ['device', 'watch', 'suit', 'battery', 'جهاز', 'أجهزة', 'اجهزة', 'ساعة', 'الساعة', 'بدلة', 'البدلة', 'بطارية'])) {
    const lines = DEVICE_CATALOG.filter((d) => deviceState(d.id).paired).map((d) => { const st = deviceState(d.id);
      return '• ' + tr(d.name) + ': ' + (st.connected ? L('connected', 'متصل') : L('disconnected', 'غير متصل')) + L(', battery ', '، البطارية ') + st.battery + '%'; });
    return { text: L('Your devices:\n', 'أجهزتك:\n') + lines.join('\n'), actions: [{ label: L('Manage devices', 'إدارة الأجهزة'), href: '#/astronaut/devices' }] };
  }
  if (agentHas(q, ['sleep', 'tired', 'fatigue', 'rest', 'نوم', 'نمت', 'نومي', 'تعب', 'تعبان', 'إرهاق', 'ارهاق', 'نعسان'])) {
    const week = h.slice(-7);
    const avg = average(week.map((d) => d.sleep.hours));
    const short = week.filter((d) => d.sleep.hours < METRICS.sleepHours.low).length;
    return { text: L('Over the last 7 days you slept ' + avg.toFixed(1) + ' h per night on average, with ' + short + ' night(s) under the ' + METRICS.sleepHours.low + ' h demo target. Last night: ' + t.sleep.hours + ' h, fatigue ' + t.sleep.fatigue + '/5.\nTip: keep the same sleep window tonight, even if the schedule is busy.',
      'خلال آخر 7 أيام نمت بمعدل ' + avg.toFixed(1) + ' ساعة في الليلة، منها ' + short + ' ليلة أقل من هدف ' + METRICS.sleepHours.low + ' ساعات التجريبي. الليلة الماضية: ' + t.sleep.hours + ' ساعة، والإرهاق ' + t.sleep.fatigue + '/5.\nنصيحة: حافظ على نفس موعد النوم الليلة حتى لو كان الجدول مزدحماً.'),
      actions: [{ label: L('Open sleep page', 'افتح صفحة النوم'), href: '#/astronaut/sleep' }] };
  }
  if (agentHas(q, ['vital', 'heart', 'pulse', 'oxygen', 'spo2', 'temperature', 'pressure', 'balance', 'نبض', 'قلب', 'أكسجين', 'اكسجين', 'حرارة', 'ضغط الدم', 'توازن', 'قراءات'])) {
    const keys = ['heartRate', 'spo2', 'temperature', 'balance', 'exerciseMin', 'calories', 'waterL'];
    const lines = keys.map((k) => '• ' + tr(METRICS[k].label) + ': ' + t.vitals[k] + ' ' + tr(METRICS[k].unit) + (rangeStatus(k, t.vitals[k]) === 'out' ? L(' (outside demo range)', ' (خارج النطاق التجريبي)') : L(' (in range)', ' (ضمن النطاق)')));
    return { text: L('Latest readings from your watch and suit (simulated):\n', 'آخر القراءات من ساعتك وبدلتك (محاكاة):\n') + lines.join('\n'), actions: [{ label: L('Open physical health', 'افتح الصحة الجسدية'), href: '#/astronaut/physical' }] };
  }
  if (agentHas(q, ['mood', 'stress', 'feel', 'sad', 'anxious', 'lonely', 'homesick', 'مزاج', 'مزاجي', 'توتر', 'متوتر', 'حزين', 'زعلان', 'قلق', 'وحيد', 'ضغط', 'مضايق', 'اشتقت'])) {
    const c = t.checkin;
    const tip = WELLBEING_TIPS[Math.floor(Math.random() * WELLBEING_TIPS.length)];
    return { text: L((c ? 'Today you rated mood ' + c.mood + '/5 and stress ' + c.stress + '/5. ' : 'You haven’t checked in today yet. ') + 'Feeling this way on a long mission is common. ' + tip + ' If you’d like to talk to someone, I can request a consultation with the psychologist.',
      (c ? 'اليوم قيّمت مزاجك ' + c.mood + '/5 والتوتر ' + c.stress + '/5. ' : 'لم تسجّل يومك بعد. ') + 'هذا الشعور شائع في المهمات الطويلة. ' + tr(tip) + ' إذا أحببت التحدث مع أحد، أستطيع طلب استشارة مع الطبيبة النفسية.'),
      actions: [{ label: L('Talk to the psychologist', 'تحدث مع الطبيبة النفسية'), action: 'consult', value: 'mental' }, { label: L('Daily check-in', 'التسجيل اليومي'), href: '#/astronaut/checkin' }] };
  }
  if (agentHas(q, ['nearest', 'where', 'crew', 'closest', 'lyra', 'idris', 'signal', 'اقرب', 'أقرب', 'وين', 'أين', 'زميل', 'الطاقم', 'إشارة'])) {
    const near = nearestCrewmate(id);
    const lines = CREW.map((m) => '• ' + nm(m.name) + ': ' + tr(crewPosition(m.id).where) + (m.id === id ? L(' (you)', ' (أنت)') : L(', ', '، ') + distanceM(id, m.id) + L(' m', ' م')));
    return { text: (near ? L('Your nearest crewmate is ' + near.member.name + ', ' + near.dist + ' m away.\n', 'أقرب زميل لك هو ' + nameAr(near.member.name) + '، على بعد ' + near.dist + ' م.\n') : '') + lines.join('\n'),
      actions: [{ label: L('Ask nearest for help', 'اطلب المساعدة من الأقرب'), action: 'ask-nearest' }, { label: L('Open tracker', 'افتح المتتبّع'), href: '#/astronaut/tracker' }] };
  }
  if (agentHas(q, ['check-in', 'checkin', 'check in', 'log', 'تسجيل', 'سجل', 'أسجل', 'اسجل'])) {
    return { text: L('Opening your daily check-in. It takes under 2 minutes.', 'سأفتح لك التسجيل اليومي. يستغرق أقل من دقيقتين.'), actions: [{ label: L('Start check-in', 'ابدأ التسجيل'), href: '#/astronaut/checkin' }] };
  }
  if (agentHas(q, ['doctor', 'surgeon', 'psycholog', 'consult', 'talk', 'طبيب', 'دكتور', 'الطبيب', 'نفسي', 'استشارة', 'أحكي', 'احكي'])) {
    return { text: L('You have two doctors in Wasl: the flight surgeon for your body and the psychologist for your mind. Write to either, or request a consultation now.', 'لديك طبيبان في وصل: طبيب الطيران لصحتك الجسدية، والطبيبة النفسية لراحتك النفسية. اكتب لأي منهما أو اطلب استشارة الآن.'),
      actions: [{ label: L('Flight surgeon', 'طبيب الطيران'), action: 'consult', value: 'physical' }, { label: L('Psychologist', 'الطبيبة النفسية'), action: 'consult', value: 'mental' }, { label: L('Open Wasl', 'افتح وصل'), href: '#/astronaut/wasl' }] };
  }
  if (agentHas(q, ['hazard', 'nasa', 'gravity', 'isolation', 'space', 'مخاطر', 'ناسا', 'جاذبية', 'عزلة', 'الفضاء'])) {
    return { text: L('NASA’s Human Research Program groups spaceflight dangers into 5 hazards: radiation, isolation and confinement, distance from Earth, gravity fields, and hostile/closed environments. Suha now addresses all five with simulated data.',
      'برنامج ناسا لأبحاث الإنسان يجمع مخاطر رحلات الفضاء في 5 مخاطر: الإشعاع، العزلة والحبس، البعد عن الأرض، مجالات الجاذبية، والبيئات المغلقة والقاسية. السُّها تغطي الخمسة كلها ببيانات محاكاة.'),
      actions: [{ label: L('Open NASA hazards', 'افتح مخاطر ناسا'), href: '#/astronaut/hazards' }] };
  }
  if (agentHas(q, ['tip', 'relax', 'break', 'calm', 'breath', 'نصيحة', 'نصائح', 'استرخاء', 'هدوء', 'تنفس'])) {
    return { text: tr(WELLBEING_TIPS[Math.floor(Math.random() * WELLBEING_TIPS.length)]) };
  }
  if (agentHas(q, ['hello', 'hi', 'hey', 'salam', 'مرحبا', 'هلا', 'السلام', 'أهلا', 'اهلا', 'صباح', 'مساء'])) return agentGreeting(session);
  return { text: L('I’m not sure about that yet. I can help with your status, sleep, vitals, mood, devices, the nearest crewmate, the check-in, or contacting your doctors.',
    'لست متأكدة من هذا بعد. أستطيع مساعدتك في حالتك، نومك، علاماتك الحيوية، مزاجك، أجهزتك، أقرب زميل، التسجيل اليومي، أو التواصل مع أطبائك.') };
}

function surgeonReply(q, session) {
  const mental = session.specialty === 'mental';
  if (agentHas(q, ['attention', 'who', 'priority', 'worst', 'red', 'yellow', 'من يحتاج', 'مين', 'من ', 'أولوية', 'اولوية', 'اهتمام'])) {
    const order = { red: 0, yellow: 1, green: 2 };
    const lines = CREW.slice().sort((a, b) => order[memberStatus(a.id)] - order[memberStatus(b.id)])
      .map((m) => '• ' + nm(m.name) + ' — ' + statusWord(memberStatus(m.id)) + (activeAlerts(m.id).length ? ': ' + activeAlerts(m.id).map((a) => tr(a.title)).join('؛ ') : ''));
    return { text: L('Crew by priority:\n', 'الطاقم حسب الأولوية:\n') + lines.join('\n'), actions: [{ label: L('Open alerts', 'افتح التنبيهات'), href: '#/surgeon/alerts' }] };
  }
  if (agentHas(q, ['summary', 'summar', 'crew', 'overview', 'ملخص', 'الطاقم', 'نظرة'])) {
    const lines = CREW.map((m) => { const h = getHistory(m.id); const t = h[h.length - 1];
      const mood = sharesMood(m.id) ? (t.checkin ? L('mood ' + t.checkin.mood + '/5, stress ' + t.checkin.stress + '/5', 'المزاج ' + t.checkin.mood + '/5، التوتر ' + t.checkin.stress + '/5') : L('no check-in', 'لا يوجد تسجيل')) : L('mood not shared', 'المزاج غير مشارك');
      return '• ' + nm(m.name) + ': ' + (mental ? L('sleep ' + t.sleep.hours + ' h, fatigue ' + t.sleep.fatigue + '/5, ', 'النوم ' + t.sleep.hours + ' ساعة، الإرهاق ' + t.sleep.fatigue + '/5، ') : L('HR ' + t.vitals.heartRate + ' bpm, SpO2 ' + t.vitals.spo2 + '%, sleep ' + t.sleep.hours + ' h, ', 'النبض ' + t.vitals.heartRate + '، الأكسجين ' + t.vitals.spo2 + '%، النوم ' + t.sleep.hours + ' ساعة، ')) + mood; });
    return { text: L('Day ' + MISSION.currentDay + ' summary (simulated):\n', 'ملخص اليوم ' + MISSION.currentDay + ' (محاكاة):\n') + lines.join('\n') };
  }
  if (agentHas(q, ['consult', 'message', 'wasl', 'request', 'استشار', 'رسائل', 'وصل', 'طلب'])) {
    const open = openConsults(mental ? 'mental' : 'physical');
    return { text: open.length ? L('Open consultation requests: ', 'طلبات استشارة مفتوحة: ') + open.map((m) => nm(m.name)).join(L(', ', '، ')) + '.' : L('No open consultation requests.', 'لا توجد طلبات استشارة مفتوحة.'), actions: [{ label: L('Open Wasl', 'افتح وصل'), href: '#/surgeon/wasl' }] };
  }
  if (agentHas(q, ['where', 'signal', 'tracker', 'location', 'nearest', 'أين', 'وين', 'الجميع', 'موقع', 'إشارة'])) {
    return { text: CREW.map((m) => '• ' + nm(m.name) + ': ' + tr(crewPosition(m.id).where) + (crewPosition(m.id).lost ? L(' — SIGNAL LOST', ' — فُقدت الإشارة') : L(', signal ', '، الإشارة ') + crewPosition(m.id).signal + '%')).join('\n'), actions: [{ label: L('Open tracker', 'افتح المتتبّع'), href: '#/surgeon/tracker' }] };
  }
  if (agentHas(q, ['report', 'week', 'pdf', 'تقرير', 'أسبوع'])) return { text: L('Weekly reports sum up each astronaut’s 7 days on one printable page.', 'التقارير الأسبوعية تلخّص 7 أيام لكل رائد فضاء في صفحة واحدة قابلة للطباعة.'), actions: CREW.map((m) => ({ label: nm(m.name), href: '#/surgeon/report/' + m.id })) };
  if (agentHas(q, ['hello', 'hi', 'hey', 'مرحبا', 'هلا', 'السلام', 'أهلا', 'اهلا'])) return agentGreeting(session);
  return { text: L('Try: “Who needs attention?”, “Crew summary”, “Any consultations?” or “Where is everyone?”.', 'جرّب: «من يحتاج اهتماماً؟»، «ملخص الطاقم»، «هل توجد استشارات؟» أو «أين الجميع؟».') };
}

function generalReply(q) {
  if (agentHas(q, ['sleep', 'mood', 'log', 'نوم', 'نومي', 'مزاج', 'سجل'])) {
    const log = getPersonalLog();
    return { text: L('Your log has ' + log.length + ' entries. Average sleep ' + average(log.map((e) => e.hours)).toFixed(1) + ' h, average mood ' + average(log.map((e) => e.mood)).toFixed(1) + '/5.',
      'سجلك فيه ' + log.length + ' إدخالات. معدل النوم ' + average(log.map((e) => e.hours)).toFixed(1) + ' ساعة، ومعدل المزاج ' + average(log.map((e) => e.mood)).toFixed(1) + '/5.'), actions: [{ label: L('Log today', 'سجّل يومك'), href: '#/general/checkin' }] };
  }
  if (agentHas(q, ['hazard', 'nasa', 'radiation', 'space', 'مخاطر', 'ناسا', 'الفضاء', 'إشعاع'])) {
    return { text: L('NASA lists 5 hazards of human spaceflight: radiation, isolation and confinement, distance from Earth, gravity fields, and hostile/closed environments.', 'تذكر ناسا 5 مخاطر لرحلات الإنسان إلى الفضاء: الإشعاع، العزلة والحبس، البعد عن الأرض، مجالات الجاذبية، والبيئات المغلقة والقاسية.'),
      actions: [{ label: L('Read the 5 hazards', 'اقرأ المخاطر الخمسة'), href: '#/general/hazards' }] };
  }
  return { text: L('Suha is a prototype health console for astronauts: physical health, sleep, mood, alerts that explain themselves, SOS and a crew tracker. Try the astronaut demo!',
    'السُّها نموذج أولي لمتابعة صحة رواد الفضاء: الصحة الجسدية، النوم، المزاج، تنبيهات تشرح نفسها، زر طوارئ ومتتبّع للطاقم. جرّب حساب رائد الفضاء التجريبي!'), actions: [{ label: L('Open astronaut demo', 'افتح حساب رائد الفضاء'), action: 'demo-login', value: 'astronaut' }] };
}

// ---------- Panel UI ----------
function agentPanel(session) {
  if (!AGENT.log.length) AGENT.log.push(agentGreeting(session));
  const fab = '<button type="button" class="agent-fab" data-action="agent-toggle" aria-expanded="' + AGENT.open + '" aria-label="Ask Suha assistant">' +
    '<span class="agent-fab-face">' + mascot('happy', 44) + '</span><span class="agent-fab-text">Ask Suha</span></button>';
  if (!AGENT.open) return fab;
  const msgs = AGENT.log.map((m) => '<div class="amsg amsg-' + m.from + '" dir="auto" data-notr="1">' + escapeHtml(m.text).replace(/\n/g, '<br>') +
    (m.actions && m.actions.length ? '<div class="amsg-actions">' + m.actions.map((a) => a.href
      ? '<a class="btn btn-small btn-ghost" href="' + a.href + '">' + escapeHtml(a.label) + '</a>'
      : '<button type="button" class="btn btn-small btn-ghost" data-action="' + a.action + '"' + (a.value ? ' data-value="' + a.value + '" data-ch="' + a.value + '"' : '') + '>' + escapeHtml(a.label) + '</button>').join('') + '</div>' : '') + '</div>').join('') +
    (AGENT.typing ? '<div class="amsg amsg-agent typing"><span></span><span></span><span></span></div>' : '');
  return fab + '<section class="agent-panel" role="dialog" aria-label="Ask Suha assistant">' +
    '<header class="agent-head"><div class="agent-title">' + mascot('happy', 40) + '<div><strong>Ask Suha</strong><div class="muted">AI assistant · demo</div></div></div>' +
    '<button type="button" class="agent-close" data-action="agent-toggle" aria-label="Close assistant">×</button></header>' +
    '<div class="agent-log" id="agent-log">' + msgs + '</div>' +
    '<div class="agent-chips">' + agentSuggestions(session.role).map((s) => '<button type="button" class="chip chip-neutral agent-chip" data-action="agent-ask" data-value="' + escapeHtml(s) + '" dir="auto">' + escapeHtml(s) + '</button>').join('') + '</div>' +
    '<form class="send" id="agent-form"><label for="agent-input" class="visually-hidden">Ask Suha</label><input class="input" id="agent-input" name="q" maxlength="200" dir="auto" placeholder="Ask anything about your health data…" autocomplete="off"><button type="submit" class="btn btn-primary">Ask</button></form>' +
    '<p class="agent-note">Runs in your browser with Suha’s rules and data. Not a medical AI; it never diagnoses.</p></section>';
}

function renderAgent() {
  const root = document.getElementById('agent-root');
  const session = getSession();
  if (!root || !session) return;
  root.innerHTML = agentPanel(session);
  const log = document.getElementById('agent-log');
  if (log) log.scrollTop = log.scrollHeight;
}

function agentAsk(text) {
  const session = getSession();
  if (!text.trim() || !session) return;
  AGENT.log.push({ from: 'user', text: text.trim() });
  AGENT.typing = true; renderAgent();
  setTimeout(() => {
    AGENT.typing = false;
    const r = agentReply(text, session);
    AGENT.log.push({ from: 'agent', text: r.text, actions: r.actions });
    renderAgent();
    const input = document.getElementById('agent-input'); if (input) input.focus();
  }, 650);
}
