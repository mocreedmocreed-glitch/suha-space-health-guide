// js/data.js
// DATA LAYER: everything the app shows comes from here.
// - Simulated crew, mission and 30 days of SIMULATED readings (not real astronaut data).
// - Demo alert rules (configurable, NOT medical thresholds).
// - NASA / CSA resources the app links to.
// No HTML in this file. The UI (app.js) only reads from it.

// ---------- 1. Small seeded random generator ----------
// Same seed => same numbers every time, so the demo looks the same on every laptop.
function makeRandom(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round(value, decimals) {
  const f = Math.pow(10, decimals);
  return Math.round(value * f) / f;
}

// ---------- 2. Mission and crew (all fictional) ----------
const MISSION = {
  code: 'DEMO-01',
  name: 'Simulated long-duration mission',
  currentDay: 42,
  historyDays: 30
};

const CREW = [
  { id: 'nova', name: 'Cmdr. Nova', initials: 'NV', role: 'Commander', seed: 7, sharesMoodByDefault: true, location: 'Laboratory module' },
  { id: 'idris', name: 'Dr. Idris', initials: 'ID', role: 'Flight engineer', seed: 21, sharesMoodByDefault: false, location: 'Galley' },
  { id: 'lyra', name: 'Lyra Kade', initials: 'LK', role: 'Mission specialist', seed: 42, sharesMoodByDefault: true, location: 'Crew quarters' }
];

// ---------- 3. Simulated daily records ----------
// One record per mission day: vitals + sleep + check-in.
// Scenario tweaks make some alerts appear, so the demo has something to show.
function generateCrewHistory(member) {
  const rand = makeRandom(member.seed);
  const days = [];
  const firstDay = MISSION.currentDay - MISSION.historyDays + 1;

  for (let day = firstDay; day <= MISSION.currentDay; day++) {
    const r = () => rand() - 0.5; // -0.5 .. 0.5
    const rec = {
      day: day,
      simulated: true,
      vitals: {
        heartRate: Math.round(66 + r() * 8),
        spo2: Math.round(97 + r() * 2),
        temperature: round(36.7 + r() * 0.4, 1),
        systolic: Math.round(116 + r() * 10),
        diastolic: Math.round(75 + r() * 8),
        exerciseMin: Math.round(120 + r() * 40),
        balance: Math.round(90 + r() * 8),
        calories: Math.round(2800 + r() * 400),
        waterL: round(2.7 + r() * 0.6, 1)
      },
      sleep: {
        hours: round(6.9 + r() * 1.2, 1),
        quality: Math.max(1, Math.min(5, Math.round(3.8 + r() * 1.6))),
        fatigue: Math.max(1, Math.min(5, Math.round(2.2 + r() * 1.6)))
      },
      checkin: {
        mood: Math.max(1, Math.min(5, Math.round(3.9 + r() * 1.4))),
        stress: Math.max(1, Math.min(5, Math.round(2.2 + r() * 1.4))),
        disoriented: false,
        note: ''
      }
    };
    days.push(rec);
  }

  const last = (n) => days[days.length - n];

  // Scenario: Nova slept short on 2 of the last 3 nights.
  if (member.id === 'nova') {
    last(3).sleep.hours = 5.4;
    last(1).sleep.hours = 5.6;
    last(1).sleep.quality = 3;
    last(1).sleep.fatigue = 3;
    last(1).checkin = null; // today's check-in not done yet
  }
  // Scenario: Idris's resting heart rate above the demo range twice in a row.
  if (member.id === 'idris') {
    last(2).vitals.heartRate = 88;
    last(1).vitals.heartRate = 91;
    last(1).sleep.fatigue = 4;
    last(1).vitals.balance = 66;
  }
  // Scenario: Lyra reports high stress three days in a row, low exercise.
  if (member.id === 'lyra') {
    last(3).checkin.stress = 4;
    last(2).checkin.stress = 4;
    last(1).checkin.stress = 5;
    last(1).checkin.mood = 2;
    last(2).vitals.exerciseMin = 55;
    last(1).vitals.exerciseMin = 50;
    last(2).vitals.calories = 2050;
    last(1).vitals.calories = 1980;
  }
  return days;
}

const CREW_HISTORY = {};
CREW.forEach((m) => { CREW_HISTORY[m.id] = generateCrewHistory(m); });

// ---------- 4. Demo reference ranges (shown as shaded bands) ----------
// IMPORTANT: demonstration values chosen by the team, not medical thresholds.
const METRICS = {
  heartRate:   { label: 'Resting heart rate', unit: 'bpm', low: 55, high: 85, decimals: 0,
                 explain: 'Beats per minute at rest. In microgravity, fluids shift toward the head and the heart adapts.' },
  spo2:        { label: 'Blood oxygen (SpO2)', unit: '%', low: 95, high: 100, decimals: 0,
                 explain: 'How much oxygen the blood carries. Cabin air quality and pressure affect it.' },
  temperature: { label: 'Body temperature', unit: '°C', low: 36.1, high: 37.5, decimals: 1,
                 explain: 'Core temperature. Crew members often run slightly warmer in orbit.' },
  systolic:    { label: 'Blood pressure (systolic)', unit: 'mmHg', low: 90, high: 135, decimals: 0,
                 explain: 'Upper blood pressure number. Shown with the lower number on the cards.' },
  exerciseMin: { label: 'Exercise', unit: 'min', low: 90, high: 180, decimals: 0,
                 explain: 'Daily exercise time. Exercise helps protect muscles and bones in low gravity.' },
  balance:     { label: 'Balance score', unit: '/100', low: 75, high: 100, decimals: 0,
                 explain: 'Score from a short balance test. The inner ear has to adapt every time gravity changes.' },
  calories:    { label: 'Food energy', unit: 'kcal', low: 2400, high: 3400, decimals: 0,
                 explain: 'Energy eaten today. Good nutrition protects muscles, bones and the immune system.' },
  waterL:      { label: 'Water', unit: 'L', low: 2.0, high: 4.0, decimals: 1,
                 explain: 'Water drunk today. Fluids shift toward the head in microgravity, so thirst is less reliable.' },
  sleepHours:  { label: 'Sleep duration', unit: 'h', low: 6, high: 9, decimals: 1,
                 explain: 'Hours slept. Noise, light and shifting schedules make sleep hard in space.' }
};

// ---------- 5. NASA and partner resources used by the app ----------
const NASA_RESOURCES = {
  hazards: { title: '5 Hazards of Human Spaceflight (NASA HRP)', url: 'https://www.nasa.gov/hrp/hazards' },
  risks: { title: 'Risks of Human Spaceflight (NASA HRP)', url: 'https://www.nasa.gov/hrp/risks' },
  csaRadiation: { title: 'Monitoring Radiation for Astronaut Health (CSA)', url: 'https://www.asc-csa.gc.ca/eng/news/articles/2026/2026-02-26-monitoring-radiation-astronaut-health.asp' }
};

// The five hazards from NASA's Human Research Program, and how this app relates to each.
const HAZARDS = [
  { id: 'radiation', name: 'Space radiation', nasa: 'Invisible, and considered one of the most hazardous aspects of spaceflight.',
    inApp: 'Radiation card: daily dosimeter readings and the mission total against a demo budget (simulated), inspired by the CSA radiation monitoring work.', covered: true },
  { id: 'isolation', name: 'Isolation and confinement', nasa: 'Small crews in a confined space for long periods can show behavioral responses.',
    inApp: 'Daily mood and stress check-ins, private by default, with wellbeing suggestions.', covered: true },
  { id: 'distance', name: 'Distance from Earth', nasa: 'Help from Earth gets harder the farther crews travel; self-sufficiency is key.',
    inApp: 'Alerts explain themselves and suggest a next step, so crew can act without waiting for Earth. Mars mode simulates the message delay with Earth.', covered: true },
  { id: 'gravity', name: 'Gravity fields', nasa: 'Muscles, bones, inner ear and organs must adapt to different gravity levels.',
    inApp: 'Exercise minutes and cardiovascular readings tracked over 7 and 30 days.', covered: true },
  { id: 'environment', name: 'Hostile and closed environments', nasa: 'Temperature, pressure, lighting, noise and microbes all affect the crew.',
    inApp: 'Sleep and fatigue tracking, since noise and light disrupt rest in the cabin.', covered: true }
];

// ---------- 6. Demo alert rules ----------
// Each rule: what it checks, how serious, why, what to do, and the NASA HRP risk it relates to.
// Severity: 'info' | 'attention' | 'contact' (contact medical team). Never a diagnosis.
const ALERT_RULES = [
  { id: 'hr-high', severity: 'attention', title: 'Resting heart rate above demo range',
    nasaRisk: 'Cardiovascular adaptations', suggestion: 'Rest, then re-check later. If it continues, contact the medical team.' },
  { id: 'spo2-low', severity: 'contact', title: 'Blood oxygen below demo range',
    nasaRisk: 'Hypoxia', suggestion: 'Re-measure now. If it stays low, contact the medical team.' },
  { id: 'temp-out', severity: 'attention', title: 'Body temperature outside demo range',
    nasaRisk: 'Altered immune system responses', suggestion: 'Re-measure in 30 minutes and note any symptoms.' },
  { id: 'sleep-short', severity: 'attention', title: 'Short sleep on 2 of the last 3 nights',
    nasaRisk: 'Inadequate sleep and irregular schedules', suggestion: 'Plan a longer rest window tonight. If it continues, talk to the medical team.' },
  { id: 'fatigue-high', severity: 'attention', title: 'High fatigue reported',
    nasaRisk: 'Inadequate sleep and irregular schedules', suggestion: 'Consider lighter tasks today and an earlier sleep window.' },
  { id: 'stress-high', severity: 'attention', title: 'High stress 3 days in a row',
    nasaRisk: 'Behavioral changes and psychiatric disorders', suggestion: 'Try a short breathing break, contact family, or talk to the crew psychologist if you wish.' },
  { id: 'exercise-low', severity: 'info', title: 'Exercise below demo target',
    nasaRisk: 'Reduced cardiorespiratory and musculoskeletal fitness', suggestion: 'Schedule a session today to protect muscles and bones.' },
  { id: 'disoriented', severity: 'attention', title: 'Disorientation reported',
    nasaRisk: 'Altered sensorimotor and vestibular function', suggestion: 'Stay with a crewmate, pause hazardous tasks, and request a consultation through Wasl.' },
  { id: 'balance-low', severity: 'attention', title: 'Balance score below demo range',
    nasaRisk: 'Altered sensorimotor and vestibular function', suggestion: 'Avoid tasks that need fine balance and repeat the balance test later.' },
  { id: 'nutrition-low', severity: 'info', title: 'Food energy below demo target',
    nasaRisk: 'Inadequate food and nutrition', suggestion: 'Plan a full meal and a snack today; tell the crew if appetite is low.' },
  { id: 'checkin-missing', severity: 'info', title: 'Daily check-in not completed yet',
    nasaRisk: null, suggestion: 'Takes under 2 minutes: sleep, fatigue, mood and stress.' }
];

const WELLBEING_TIPS = [
  'Take a 2-minute breathing break: breathe in for 4 seconds, out for 6.',
  'Schedule a call or message with family or friends.',
  'Look out of the window or at an Earth photo for a few minutes.',
  'Share a meal or a short chat with a crew member.',
  'Keep a consistent sleep window, even on busy days.'
];

// ---------- 7. Connected devices (simulated wearables) ----------
const DEVICES = [
  { name: 'Smartwatch', detail: 'Heart rate, SpO2, sleep', status: 'Connected', sync: '2 min ago' },
  { name: 'Smart suit sensors', detail: 'Temperature, movement, balance test', status: 'Connected', sync: '5 min ago' }
];

// ---------- 8. Upcoming checkups (simulated schedule) ----------
const CHECKUPS = [
  { day: 43, title: 'Private video call with flight surgeon', type: 'Wasl' },
  { day: 44, title: 'Weekly blood pressure review', type: 'Physical' },
  { day: 45, title: 'Vision check (eye exam)', type: 'Physical' },
  { day: 47, title: 'Wellbeing conversation with crew psychologist', type: 'Mental' }
];

// ---------- 9. First Wasl messages (simulated) ----------
const STARTER_MESSAGES = {
  nova: [{ from: 'surgeon', text: 'Good morning, Commander. Your vitals look steady. I noticed two short nights; try to protect your sleep window tonight.', time: '07:40 UTC' }],
  idris: [{ from: 'surgeon', text: 'Morning, Dr. Idris. Please repeat the balance test after lunch and tell me how you feel.', time: '07:45 UTC' }],
  lyra: [{ from: 'surgeon', text: 'Hi Lyra, I am here if the workload feels heavy. We can talk any time today.', time: '07:50 UTC' }]
};

// ---------- 10. Station layout and wearable beacons (simulated) ----------
// x = position along the station in meters. Each crew member wears a beacon (watch or suit).
const MODULES = [
  { id: 'airlock', name: 'Airlock', x: 0 },
  { id: 'node', name: 'Node 1', x: 9 },
  { id: 'lab', name: 'Laboratory module', x: 18 },
  { id: 'galley', name: 'Galley', x: 28 },
  { id: 'quarters', name: 'Crew quarters', x: 37 }
];
const CREW_POSITIONS = {
  nova: { module: 'lab', offset: 1.5, signal: 96 },
  idris: { module: 'galley', offset: -1, signal: 91 },
  lyra: { module: 'quarters', offset: 0, signal: 88 }
};
const EVA_LAST_KNOWN_X = -8; // meters outside the airlock

// ---------- 11. Crew chat (simulated first messages) ----------
const STARTER_CREW_CHAT = [
  { from: 'idris', text: 'Galley is restocked. Fresh tortillas today!', time: '07:10 UTC' },
  { from: 'lyra', text: 'Anyone free to help me prepare the airlock at 15:00?', time: '08:02 UTC' },
  { from: 'nova', text: 'I can help after my experiment run.', time: '08:05 UTC' }
];

// ---------- 12. Mars mode: communication delay (simulated) ----------
// A message between Mars and Earth takes about 3 to 22 minutes one way.
// The demo uses 14 minutes, compressed to 8 seconds so judges can watch it happen.
const MARS = { delayMin: 14, demoDelayMs: 8000, rangeText: 'about 3 to 22 minutes one way, depending on where Earth and Mars are in their orbits' };

// ---------- 13. Radiation dosimeter (simulated) ----------
// Daily dose for every mission day, with one higher reading (simulated solar activity).
// demoBudgetMSv is a configurable demo value, NOT a real exposure limit.
const RADIATION = { demoBudgetMSv: 50, spikeDay: 41, spikeMSv: 1.4 };
function generateRadiation(member) {
  const rand = makeRandom(member.seed + 100);
  const days = [];
  for (let day = 1; day <= MISSION.currentDay; day++) {
    const v = day === RADIATION.spikeDay ? RADIATION.spikeMSv : round(0.45 + (rand() - 0.5) * 0.12, 2);
    days.push({ day: day, mSv: v });
  }
  return days;
}
const CREW_RADIATION = {};
CREW.forEach((m) => { CREW_RADIATION[m.id] = generateRadiation(m); });

// ---------- 14. Psychologist's first Wasl messages (simulated) ----------
const STARTER_MESSAGES_PSY = {
  nova: [{ from: 'surgeon', text: 'Hello Commander, this is your private space to talk about anything: workload, sleep, family, the crew. I read every message.', time: '07:55 UTC' }],
  idris: [{ from: 'surgeon', text: 'Hi Dr. Idris, how are you feeling about the long shifts this week?', time: '08:00 UTC' }],
  lyra: [{ from: 'surgeon', text: 'Hi Lyra, I saw a few stressful days in a row. Would a short call today help?', time: '08:05 UTC' }]
};

// ---------- 15. Wearable devices (simulated) ----------
// In a real mission these would connect with Bluetooth Low Energy. Here pairing is simulated.
const DEVICE_CATALOG = [
  { id: 'watch', name: 'Smartwatch', short: 'Heart rate, SpO2, sleep, exercise', worn: 'Left wrist', battery: 82, firmware: '2.4.1', pairedDefault: true, syncAgoMin: 2,
    sensors: ['Resting heart rate', 'Blood oxygen (SpO2)', 'Sleep hours', 'Exercise minutes'] },
  { id: 'suit', name: 'Smart suit sensors', short: 'Temperature, movement, balance, location beacon', worn: 'Suit (chest and back)', battery: 67, firmware: '1.9.0', pairedDefault: true, syncAgoMin: 5,
    sensors: ['Body temperature', 'Movement', 'Balance test', 'Location beacon'] },
  { id: 'ring', name: 'Sleep ring', short: 'Sleep stages, skin temperature', worn: 'Finger', battery: 91, firmware: '1.2.0', pairedDefault: false, syncAgoMin: 0,
    sensors: ['Sleep stages', 'Skin temperature'] }
];
