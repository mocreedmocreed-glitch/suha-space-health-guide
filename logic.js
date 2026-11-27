// js/logic.js
// LOGIC LAYER: calculations and the alert engine.
// Plain functions, no HTML: they take data in and return results.

function findRule(id) {
  return ALERT_RULES.find((r) => r.id === id);
}

function makeAlert(ruleId, why) {
  const rule = findRule(ruleId);
  return {
    id: ruleId,
    severity: rule.severity,
    title: rule.title,
    why: why,
    suggestion: rule.suggestion,
    nasaRisk: rule.nasaRisk
  };
}

// Returns the active alerts for one person's history (array of daily records, oldest first).
function evaluateAlerts(history) {
  const alerts = [];
  if (!history || history.length === 0) return alerts;

  const today = history[history.length - 1];
  const last3 = history.slice(-3);
  const hr = METRICS.heartRate;

  // Heart rate: above demo range on the last 2 readings
  const last2 = history.slice(-2);
  if (last2.length === 2 && last2.every((d) => d.vitals && d.vitals.heartRate > hr.high)) {
    alerts.push(makeAlert('hr-high',
      'Resting heart rate was ' + last2.map((d) => d.vitals.heartRate + ' bpm (Day ' + d.day + ')').join(' and ') +
      ', above the demo range of ' + hr.low + '–' + hr.high + ' bpm.'));
  }

  // SpO2 below demo range today
  if (today.vitals && today.vitals.spo2 < METRICS.spo2.low) {
    alerts.push(makeAlert('spo2-low', 'SpO2 was ' + today.vitals.spo2 + '% today, below the demo minimum of ' + METRICS.spo2.low + '%.'));
  }

  // Temperature outside demo range today
  const t = METRICS.temperature;
  if (today.vitals && (today.vitals.temperature < t.low || today.vitals.temperature > t.high)) {
    alerts.push(makeAlert('temp-out', 'Temperature was ' + today.vitals.temperature + ' °C, outside the demo range ' + t.low + '–' + t.high + ' °C.'));
  }

  // Sleep: under target on 2 of the last 3 nights
  const shortNights = last3.filter((d) => d.sleep && d.sleep.hours < METRICS.sleepHours.low);
  if (shortNights.length >= 2) {
    alerts.push(makeAlert('sleep-short',
      'Sleep was below the demo target of ' + METRICS.sleepHours.low + ' h on ' +
      shortNights.map((d) => 'Day ' + d.day + ' (' + d.sleep.hours + ' h)').join(' and ') + ' (demo rule).'));
  }

  // Fatigue: 4 or 5 out of 5 today
  if (today.sleep && today.sleep.fatigue >= 4) {
    alerts.push(makeAlert('fatigue-high', 'Fatigue was rated ' + today.sleep.fatigue + ' / 5 today.'));
  }

  // Stress: 4 or more on 3 days in a row
  if (last3.length === 3 && last3.every((d) => d.checkin && d.checkin.stress >= 4)) {
    alerts.push(makeAlert('stress-high',
      'Stress was rated ' + last3.map((d) => d.checkin.stress).join(', ') + ' out of 5 on Days ' +
      last3[0].day + '–' + last3[2].day + '.'));
  }

  // Exercise below target on the last 2 days
  if (last2.length === 2 && last2.every((d) => d.vitals && d.vitals.exerciseMin < METRICS.exerciseMin.low)) {
    alerts.push(makeAlert('exercise-low',
      'Exercise was ' + last2.map((d) => d.vitals.exerciseMin + ' min').join(' and ') +
      ', below the demo target of ' + METRICS.exerciseMin.low + ' min.'));
  }

  // Balance score below demo range today
  if (today.vitals && today.vitals.balance < METRICS.balance.low) {
    alerts.push(makeAlert('balance-low', 'Balance score was ' + today.vitals.balance + '/100 today, below the demo range of ' + METRICS.balance.low + '–100.'));
  }

  // Food energy below target on the last 2 days
  if (last2.length === 2 && last2.every((d) => d.vitals && d.vitals.calories < METRICS.calories.low)) {
    alerts.push(makeAlert('nutrition-low', 'Food energy was ' + last2.map((d) => d.vitals.calories + ' kcal').join(' and ') + ', below the demo target of ' + METRICS.calories.low + ' kcal.'));
  }

  // Disorientation reported in today's check-in
  if (today.checkin && today.checkin.disoriented) {
    alerts.push(makeAlert('disoriented', 'You answered “yes” to feeling dizzy or disoriented in today\u2019s check-in.'));
  }

  // Check-in missing today
  if (!today.checkin) {
    alerts.push(makeAlert('checkin-missing', 'No check-in recorded for Day ' + today.day + ' yet.'));
  }

  // Most serious first
  const order = { contact: 0, attention: 1, info: 2 };
  alerts.sort((a, b) => order[a.severity] - order[b.severity]);
  return alerts;
}

// Status of one value against its demo range: 'in' or 'out'
function rangeStatus(metricKey, value) {
  const m = METRICS[metricKey];
  if (value === null || value === undefined) return 'none';
  return value < m.low || value > m.high ? 'out' : 'in';
}

function average(values) {
  const v = values.filter((x) => typeof x === 'number');
  if (v.length === 0) return null;
  return v.reduce((a, b) => a + b, 0) / v.length;
}

// Hours between bedtime and wake time ("23:30" -> "06:45" = 7.25)
function hoursBetween(bedtime, wakeTime) {
  if (!bedtime || !wakeTime) return null;
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  let minutes = (wh * 60 + wm) - (bh * 60 + bm);
  if (minutes <= 0) minutes += 24 * 60; // slept past midnight
  return Math.round((minutes / 60) * 10) / 10;
}

function worstSeverity(alerts) {
  if (alerts.some((a) => a.severity === 'contact')) return 'contact';
  if (alerts.some((a) => a.severity === 'attention')) return 'attention';
  if (alerts.length) return 'info';
  return 'ok';
}

// Traffic-light status: green = safe, yellow = watch closely, red = needs medical attention
function overallStatus(alerts, emergency) {
  if (emergency || alerts.some((a) => a.severity === 'contact')) return 'red';
  if (alerts.some((a) => a.severity === 'attention')) return 'yellow';
  return 'green';
}
