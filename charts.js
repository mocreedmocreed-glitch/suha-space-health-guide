// js/charts.js
// CHART COMPONENTS: build SVG charts as text. No libraries needed.
// lineChart and barChart take data and return an SVG string the page inserts.

let chartId = 0;
const CHART_W = 640;
const CHART_H = 240;
const PAD = { left: 48, right: 20, top: 20, bottom: 36 };

function niceBounds(values, band) {
  let lo = Math.min.apply(null, values.concat(band ? [band[0]] : []));
  let hi = Math.max.apply(null, values.concat(band ? [band[1]] : []));
  const pad = (hi - lo) * 0.12 || 1;
  return [lo - pad, hi + pad];
}

function makeScales(n, yLo, yHi) {
  const plotW = CHART_W - PAD.left - PAD.right;
  const plotH = CHART_H - PAD.top - PAD.bottom;
  return {
    x: (i) => PAD.left + (n === 1 ? plotW / 2 : (i * plotW) / (n - 1)),
    y: (v) => PAD.top + plotH - ((v - yLo) / (yHi - yLo)) * plotH,
    plotW: plotW
  };
}

function fmt(v, decimals) {
  return Number(v).toFixed(decimals);
}

// points: [{ label: 'D36', value: 68 }]
// options: { band: [low, high], color, unit, decimals, ariaLabel }
function lineChart(points, options) {
  const o = options || {};
  const values = points.map((p) => p.value);
  const [yLo, yHi] = niceBounds(values, o.band);
  const s = makeScales(points.length, yLo, yHi);
  const color = o.color || '#6FE7F2';
  const decimals = o.decimals || 0;
  const every = points.length > 10 ? Math.ceil(points.length / 8) : 1;

  let svg = '<svg viewBox="0 0 ' + CHART_W + ' ' + CHART_H + '" role="img" aria-label="' + escapeHtml(o.ariaLabel || 'Chart') + '" class="chart">';
  if (o.band) {
    const top = s.y(o.band[1]);
    const bottom = s.y(o.band[0]);
    svg += '<rect x="' + PAD.left + '" y="' + top + '" width="' + s.plotW + '" height="' + (bottom - top) + '" rx="10" fill="#B69CFF" fill-opacity="0.08"></rect>';
    svg += '<line x1="' + PAD.left + '" x2="' + (CHART_W - PAD.right) + '" y1="' + top + '" y2="' + top + '" stroke="#B69CFF" stroke-opacity="0.45" stroke-dasharray="4 5"></line>';
    svg += '<line x1="' + PAD.left + '" x2="' + (CHART_W - PAD.right) + '" y1="' + bottom + '" y2="' + bottom + '" stroke="#B69CFF" stroke-opacity="0.45" stroke-dasharray="4 5"></line>';
    svg += '<text x="' + (PAD.left - 8) + '" y="' + (top + 4) + '" text-anchor="end" class="chart-tick">' + o.band[1] + '</text>';
    svg += '<text x="' + (PAD.left - 8) + '" y="' + (bottom + 4) + '" text-anchor="end" class="chart-tick">' + o.band[0] + '</text>';
  }
  const path = points.map((p, i) => s.x(i).toFixed(1) + ',' + s.y(p.value).toFixed(1)).join(' ');
  const gid = 'g' + (chartId++);
  const baseY = CHART_H - PAD.bottom;
  svg += '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity="0.35"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>';
  if (points.length > 1) {
    svg += '<polygon class="chart-area" points="' + s.x(0) + ',' + baseY + ' ' + path + ' ' + s.x(points.length - 1) + ',' + baseY + '" fill="url(#' + gid + ')"></polygon>';
  }
  svg += '<polyline class="chart-line" pathLength="1" points="' + path + '" fill="none" stroke="' + color + '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"></polyline>';
  points.forEach((p, i) => {
    const out = o.band && (p.value < o.band[0] || p.value > o.band[1]);
    const last = i === points.length - 1;
    const r = last ? 6.5 : 4;
    const fill = out ? '#F7C873' : (last ? '#0E0B2E' : color);
    const stroke = out ? '#F7C873' : (last ? '#F7C873' : color);
    const delay = (0.25 + (i / Math.max(1, points.length - 1)) * 1.1).toFixed(2);
    if (last) svg += '<circle class="chart-now" cx="' + s.x(i) + '" cy="' + s.y(p.value) + '" r="12" fill="#F7C873" opacity="0.3"></circle>';
    svg += '<circle class="chart-dot" style="animation-delay:' + delay + 's" cx="' + s.x(i) + '" cy="' + s.y(p.value) + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (last ? 3 : 1) + '">' +
      '<title>' + escapeHtml(p.label) + ': ' + fmt(p.value, decimals) + ' ' + escapeHtml(o.unit || '') + '</title></circle>';
    if (i % every === 0 || last) {
      svg += '<text x="' + s.x(i) + '" y="' + (CHART_H - 12) + '" text-anchor="middle" class="chart-tick' + (last ? ' chart-tick-strong' : '') + '">' + escapeHtml(p.label) + '</text>';
    }
  });
  svg += '</svg>';
  return svg;
}

// Bars, with an optional dashed target line (e.g. 6 h of sleep)
function barChart(points, options) {
  const o = options || {};
  const values = points.map((p) => p.value);
  const yHi = Math.max.apply(null, values.concat(o.target ? [o.target] : [])) * 1.15;
  const s = makeScales(points.length, 0, yHi);
  const slot = s.plotW / points.length;
  const barW = Math.max(4, slot * 0.6);
  const color = o.color || '#B69CFF';
  const every = points.length > 10 ? Math.ceil(points.length / 8) : 1;

  let svg = '<svg viewBox="0 0 ' + CHART_W + ' ' + CHART_H + '" role="img" aria-label="' + escapeHtml(o.ariaLabel || 'Chart') + '" class="chart">';
  points.forEach((p, i) => {
    const x = PAD.left + i * slot + (slot - barW) / 2;
    const y = s.y(p.value);
    const under = o.target && p.value < o.target;
    svg += '<rect class="chart-bar" style="animation-delay:' + (0.1 + i * 0.04).toFixed(2) + 's" x="' + x + '" y="' + y + '" width="' + barW + '" height="' + (s.y(0) - y) + '" rx="' + Math.min(8, barW / 2) + '" fill="' + (under ? '#F7C873' : color) + '">' +
      '<title>' + escapeHtml(p.label) + ': ' + p.value + ' ' + escapeHtml(o.unit || '') + '</title></rect>';
    if (i % every === 0 || i === points.length - 1) {
      svg += '<text x="' + (x + barW / 2) + '" y="' + (CHART_H - 12) + '" text-anchor="middle" class="chart-tick">' + escapeHtml(p.label) + '</text>';
    }
  });
  if (o.target) {
    const ty = s.y(o.target);
    svg += '<line x1="' + PAD.left + '" x2="' + (CHART_W - PAD.right) + '" y1="' + ty + '" y2="' + ty + '" stroke="#6FE7F2" stroke-dasharray="5 5"></line>';
    svg += '<text x="' + (PAD.left - 8) + '" y="' + (ty + 4) + '" text-anchor="end" class="chart-tick">' + o.target + '</text>';
  }
  svg += '<line x1="' + PAD.left + '" x2="' + (CHART_W - PAD.right) + '" y1="' + s.y(0) + '" y2="' + s.y(0) + '" stroke="rgba(255,255,255,0.15)"></line>';
  svg += '</svg>';
  return svg;
}

// Safe text: user input never becomes HTML
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
