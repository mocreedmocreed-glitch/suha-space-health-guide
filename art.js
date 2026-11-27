// js/art.js
// ILLUSTRATIONS: original animated SVG art for each page (drawn in code, no image files).
// Each function returns an SVG string. Animations are in css/styles.css (classes starting with "a-").

// 4-point sparkle star
function sparkle(x, y, r, delay, color) {
  const d = 'M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) +
    ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z';
  return '<path class="a-twinkle" style="animation-delay:' + delay + 's" d="' + d + '" fill="' + (color || '#F7D58A') + '"/>';
}

// Round 5-point "cute" star
function cuteStar(x, y, s, delay) {
  return '<g class="a-bob" style="animation-delay:' + delay + 's;transform-origin:' + x + 'px ' + y + 'px"><path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 -10 L2.9 -3.6 L9.5 -3.1 L4.5 1.3 L5.9 8.1 L0 4.6 L-5.9 8.1 L-4.5 1.3 L-9.5 -3.1 L-2.9 -3.6Z" fill="#FFCB57" stroke="#E9A93A" stroke-width="1.2" stroke-linejoin="round"/></g>';
}

// Planet with gradient, optional stripes and ring
function planet(id, cx, cy, r, c1, c2, opts) {
  const o = opts || {};
  let s = '<defs><radialGradient id="' + id + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>' +
    '<clipPath id="' + id + 'c"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath></defs>';
  const rx = r * 1.9, ry = r * 0.5, sw = Math.max(2, r * 0.12), rot = 'rotate(' + (o.tilt || -18) + ' ' + cx + ' ' + cy + ')';
  if (o.ring) s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="' + o.ring + '" stroke-width="' + sw + '" transform="' + rot + '" opacity=".75"/>';
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + id + ')"/>';
  if (o.stripes) {
    s += '<g clip-path="url(#' + id + 'c)" opacity=".35">';
    for (let i = -2; i <= 2; i++) s += '<path d="M' + (cx - r) + ' ' + (cy + i * r * 0.35) + ' q' + r + ' ' + (r * 0.18) + ' ' + (r * 2) + ' 0" stroke="' + o.stripes + '" stroke-width="' + (r * 0.12) + '" fill="none"/>';
    s += '</g>';
  }
  if (o.ring) s += '<path d="M' + (cx - rx) + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + cy + '" fill="none" stroke="' + o.ring + '" stroke-width="' + sw + '" transform="' + rot + '"/>';
  s += '<circle cx="' + (cx - r * 0.35) + '" cy="' + (cy - r * 0.4) + '" r="' + (r * 0.22) + '" fill="#fff" opacity=".25"/>';
  return s;
}

function cloud(x, y, s) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 30 Q-4 12 14 10 Q18 -6 36 0 Q48 -10 60 4 Q78 2 76 20 Q90 26 80 38 L4 38 Q-8 36 0 30Z" fill="#F3F1FF"/><path d="M6 34 L78 34" stroke="#D8D2F5" stroke-width="5" stroke-linecap="round"/></g>';
}

// ---------- Dashboard: swirling galaxy with a ringed planet ----------
function artSwirl() {
  return '<svg viewBox="0 0 360 260" class="art" aria-hidden="true">' +
    '<g class="a-spin-slow" style="transform-origin:180px 130px">' +
    '<ellipse cx="180" cy="130" rx="170" ry="80" fill="none" stroke="#8F7BFF" stroke-opacity=".25" stroke-width="18"/>' +
    '<ellipse cx="180" cy="130" rx="130" ry="58" fill="none" stroke="#5EC8E0" stroke-opacity=".18" stroke-width="10"/>' +
    '<ellipse cx="180" cy="130" rx="90" ry="38" fill="none" stroke="#F7D58A" stroke-opacity=".18" stroke-width="6" stroke-dasharray="2 10"/></g>' +
    '<path class="a-shoot" d="M40 30 L110 70" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
    '<g class="a-float">' + planet('pSat', 190, 135, 46, '#F4E9D2', '#B79D78', { ring: '#EADBC0', stripes: '#9C7F57', tilt: -24 }) + '</g>' +
    '<g class="a-float" style="animation-delay:-2s">' + planet('pPink', 300, 60, 18, '#E7C0D6', '#7D5A86') + '</g>' +
    '<g class="a-float" style="animation-delay:-4s">' + planet('pRust', 70, 190, 14, '#F0A866', '#8C4A28', { ring: '#B7A7FF', tilt: 20 }) + '</g>' +
    '<g class="a-float" style="animation-delay:-1s">' + planet('pBlue', 300, 205, 12, '#9EB4FF', '#3A3F8F') + '</g>' +
    sparkle(40, 120, 7, 0) + sparkle(120, 40, 5, 1.2) + sparkle(260, 120, 6, .6) + sparkle(330, 140, 4, 2) + sparkle(110, 220, 5, 1.6) + sparkle(240, 30, 8, .3) +
    '</svg>';
}

// ---------- Sleep: hanging planet mobile above soft clouds ----------
function artMobile() {
  const hang = (x, len, r, id, c1, c2, o, delay) => '<g class="a-drop" style="animation-delay:' + delay + 's"><g class="a-swing" style="transform-origin:' + x + 'px 0px;animation-delay:' + (delay * 1.7) + 's">' +
    '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + (len - r) + '" stroke="#E9C98A" stroke-width="1.2"/>' + planet(id, x, len, r, c1, c2, o) + '</g></g>';
  return '<svg viewBox="0 0 360 260" class="art" aria-hidden="true">' +
    hang(60, 70, 16, 'm1', '#F5A862', '#9B4B22', {}, .1) +
    hang(115, 120, 22, 'm2', '#9FE0C8', '#2E6F7A', { stripes: '#E8D7A8' }, .25) +
    hang(175, 60, 28, 'm3', '#FFB36B', '#B4541F', {}, .4) +
    hang(240, 110, 18, 'm4', '#F3E1BE', '#A58456', { stripes: '#8F6B3F' }, .55) +
    hang(295, 75, 14, 'm5', '#A8C9FF', '#3C4F9E', {}, .7) +
    '<g class="a-float"><path d="M300 190 a34 34 0 1 1 -10 -52 a26 26 0 1 0 10 52z" fill="#5E7BE8"/><circle cx="268" cy="168" r="4" fill="#4A63C9"/><circle cx="282" cy="186" r="3" fill="#4A63C9"/></g>' +
    '<g class="a-drift">' + cloud(10, 215, 1) + cloud(130, 228, .8) + cloud(250, 218, 1.1) + '</g>' +
    sparkle(30, 30, 5, 0) + sparkle(210, 20, 6, 1) + sparkle(340, 40, 4, .5) + sparkle(150, 190, 4, 1.4) +
    '</svg>';
}

// ---------- Mood: a cup of cosmos (planets rising from a warm cup) ----------
function artCup() {
  let glitter = '';
  const rand = makeRandom(11);
  for (let i = 0; i < 40; i++) {
    const t = rand();
    const x = 180 + Math.sin(t * 9) * 40 * t + (rand() - .5) * 30;
    const y = 160 - t * 150;
    glitter += '<circle class="a-glitter" style="animation-delay:' + (rand() * 3).toFixed(2) + 's" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (rand() * 1.8 + .6).toFixed(1) + '" fill="' + (rand() < .5 ? '#FFD27A' : '#8FE3FF') + '"/>';
  }
  return '<svg viewBox="0 0 360 260" class="art" aria-hidden="true">' +
    '<circle cx="60" cy="60" r="18" fill="#FFB86B" opacity=".25" class="a-bokeh"/><circle cx="310" cy="90" r="24" fill="#8FE3FF" opacity=".18" class="a-bokeh" style="animation-delay:-2s"/><circle cx="300" cy="200" r="14" fill="#FFB86B" opacity=".2" class="a-bokeh" style="animation-delay:-1s"/>' +
    '<path class="a-steam" d="M170 150 C150 120 210 110 185 80 C165 55 205 45 190 20" fill="none" stroke="#9BD8FF" stroke-opacity=".35" stroke-width="16" stroke-linecap="round"/>' +
    glitter +
    '<g class="a-rise" style="animation-delay:0s">' + planet('c1', 150, 130, 15, '#FFC07A', '#B5552A', { stripes: '#7A3418' }) + '</g>' +
    '<g class="a-rise" style="animation-delay:-1.5s">' + planet('c2', 205, 90, 19, '#8EC5FF', '#2C4D9C', { stripes: '#D9EBFF' }) + '</g>' +
    '<g class="a-rise" style="animation-delay:-3s">' + planet('c3', 165, 45, 10, '#E8D4B8', '#7B6247', { ring: '#F7D58A', tilt: -15 }) + '</g>' +
    '<g class="a-rise" style="animation-delay:-4.5s">' + planet('c4', 225, 30, 7, '#D7E7FF', '#5A6FB0') + '</g>' +
    '<ellipse cx="180" cy="232" rx="78" ry="12" fill="#2E5D8F"/><ellipse cx="180" cy="228" rx="70" ry="9" fill="#4B86C2"/>' +
    '<path d="M122 160 L238 160 L228 212 Q180 236 132 212Z" fill="#3E7BC0"/>' +
    '<path d="M238 172 q28 0 26 20 q-2 18 -30 16" fill="none" stroke="#3E7BC0" stroke-width="9" stroke-linecap="round"/>' +
    '<ellipse cx="180" cy="160" rx="58" ry="10" fill="#2A4C7A"/><ellipse cx="180" cy="160" rx="52" ry="7" fill="#6B4A32"/>' +
    '<circle cx="150" cy="190" r="2" fill="#FFE3A8"/><circle cx="200" cy="200" r="2.4" fill="#FFE3A8"/><circle cx="172" cy="178" r="1.6" fill="#fff"/><circle cx="214" cy="182" r="1.6" fill="#fff"/>' +
    '</svg>';
}

// ---------- Login: little astronaut on a crescent moon catching stars ----------
function artMoonCatch() {
  return '<svg viewBox="0 0 360 300" class="art art-tall" aria-hidden="true">' +
    '<g class="a-bob" style="transform-origin:250px 40px"><line x1="236" y1="110" x2="220" y2="60" stroke="#E6E2FF" stroke-width="1.4"/><line x1="236" y1="110" x2="252" y2="52" stroke="#E6E2FF" stroke-width="1.4"/><line x1="236" y1="110" x2="285" y2="66" stroke="#E6E2FF" stroke-width="1.4"/>' +
    planet('b1', 220, 52, 16, '#C58F67', '#6E4128') + planet('b2', 285, 58, 16, '#8FB2FF', '#2D4BA0', { stripes: '#DCE7FF' }) +
    '<path d="M262 22 a24 24 0 1 0 0 44 a18 18 0 1 1 0 -44z" fill="#FFCB57" stroke="#E9A93A" stroke-width="1.5"/></g>' +
    '<g class="a-float" style="animation-delay:-1s"><path d="M60 290 a120 120 0 0 1 120 -150 a95 95 0 0 0 -70 150z" fill="#4C64D8"/><circle cx="92" cy="240" r="7" fill="#3D53BD"/><circle cx="118" cy="200" r="5" fill="#3D53BD"/><circle cx="80" cy="270" r="4" fill="#3D53BD"/>' +
    '<g transform="translate(70 135) scale(.62)">' + mascot('happy', 160).replace('<svg class="mascot"', '<svg x="0" y="0" class="mascot"') + '</g>' +
    '<g class="a-net"><line x1="122" y1="210" x2="40" y2="140" stroke="#8A6A4A" stroke-width="3" stroke-linecap="round"/><ellipse cx="34" cy="132" rx="22" ry="16" fill="rgba(255,255,255,.12)" stroke="#F3F1FF" stroke-width="1.5" stroke-dasharray="3 3"/>' + cuteStar(28, 132, .7, 0) + cuteStar(42, 128, .55, .4) + '</g></g>' +
    cuteStar(170, 60, .8, 0) + cuteStar(320, 150, .7, .6) + cuteStar(200, 170, .6, 1.1) + cuteStar(30, 40, .6, .3) +
    '<g class="a-dotted"><path d="M210 210 L240 196 L262 214 L290 200 L312 222" fill="none" stroke="#FFCB57" stroke-width="1.5" stroke-dasharray="3 4"/>' + cuteStar(210, 210, .45, .2) + cuteStar(240, 196, .45, .5) + cuteStar(262, 214, .45, .8) + cuteStar(290, 200, .45, 1.1) + cuteStar(312, 222, .45, 1.4) + '</g>' +
    '<circle cx="320" cy="110" r="9" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.5)" class="a-bubble"/><circle cx="160" cy="120" r="6" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.5)" class="a-bubble" style="animation-delay:-2s"/>' +
    '<g class="a-drift">' + cloud(220, 262, .9) + cloud(-10, 270, .7) + '</g>' +
    '</svg>';
}

// ---------- Hazards / About: hand-drawn doodles that draw themselves ----------
function artDoodle() {
  const st = 'fill="none" stroke="#F3E3C3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="a-draw"';
  return '<svg viewBox="0 0 360 240" class="art" aria-hidden="true">' +
    '<circle cx="70" cy="70" r="22" ' + st + '/><ellipse cx="70" cy="70" rx="40" ry="10" ' + st + ' style="animation-delay:.2s"/>' +
    '<path d="M68 52 l-4 36 M80 56 l-6 30 M58 58 l2 26" ' + st + ' style="animation-delay:.4s"/>' +
    '<path d="M150 40 l18 28 l-24 8 z M168 68 l26 -10" ' + st + ' style="animation-delay:.5s"/>' +
    '<circle cx="150" cy="40" r="3" fill="#F7D58A"/><circle cx="168" cy="68" r="3" fill="#F7D58A"/><circle cx="144" cy="76" r="3" fill="#F7D58A"/><circle cx="194" cy="58" r="3" fill="#F7D58A"/>' +
    '<path d="M250 40 c18 6 30 22 30 42 l-14 6 l-30 -30 z M256 48 l-14 -10 M236 58 l-12 -2 M262 82 l-6 12" ' + st + ' style="animation-delay:.7s"/>' +
    '<circle cx="262" cy="62" r="5" ' + st + ' style="animation-delay:.8s"/>' +
    '<path d="M40 170 l26 -10 l-8 -6 l30 -6 l-16 16 l6 4 z" ' + st + ' style="animation-delay:.9s"/>' +
    '<path d="M150 190 a34 34 0 1 0 0.1 0 M130 170 c10 6 6 16 18 18 c8 2 10 -8 20 -4 M128 204 c12 -4 18 4 28 0" ' + st + ' style="animation-delay:1s"/>' +
    '<path d="M260 160 a24 24 0 1 0 22 32 a18 18 0 1 1 -22 -32z" ' + st + ' style="animation-delay:1.2s"/>' +
    '<path d="M310 120 l3 8 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1z" ' + st + ' style="animation-delay:1.3s"/>' +
    '<path d="M110 120 l3 8 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1z" ' + st + ' style="animation-delay:1.4s"/>' +
    sparkle(210, 120, 6, 0, '#F3E3C3') + sparkle(30, 120, 4, 1, '#F3E3C3') + sparkle(330, 60, 5, .5, '#F3E3C3') + sparkle(220, 210, 4, 1.5, '#F3E3C3') +
    '</svg>';
}

// ---------- Crew: two astronauts connected by a tether ----------
function artTether() {
  return '<svg viewBox="0 0 360 240" class="art" aria-hidden="true">' +
    '<path class="a-tether" d="M110 130 C170 60 200 200 260 120" fill="none" stroke="#F7D58A" stroke-width="3" stroke-dasharray="6 6"/>' +
    '<g class="a-float"><g transform="translate(40 60) scale(.75)">' + mascot('happy', 140).replace('<svg class="mascot"', '<svg x="0" y="0" class="mascot"') + '</g></g>' +
    '<g class="a-float" style="animation-delay:-2.5s"><g transform="translate(220 50) scale(.75)">' + mascot('calm', 140).replace('<svg class="mascot"', '<svg x="0" y="0" class="mascot"') + '</g></g>' +
    planet('t1', 190, 40, 14, '#FFC07A', '#B5552A', { ring: '#B69CFF', tilt: 15 }) +
    cuteStar(320, 40, .7, .2) + cuteStar(30, 40, .6, .8) + cuteStar(180, 210, .6, 1.2) + sparkle(330, 200, 5, .4) + sparkle(20, 210, 4, 1) +
    '</svg>';
}

// ---------- Check-in: floating astronaut with bubbles and a tiny UFO ----------
function artFloat() {
  return '<svg viewBox="0 0 360 240" class="art" aria-hidden="true">' +
    '<g class="a-float"><g transform="translate(110 30) scale(.85)">' + mascot('happy', 160).replace('<svg class="mascot"', '<svg x="0" y="0" class="mascot"') + '</g></g>' +
    '<g class="a-ufo"><ellipse cx="60" cy="70" rx="26" ry="9" fill="#E6E2FF"/><path d="M46 68 a14 12 0 0 1 28 0z" fill="#9C8BFF"/><ellipse cx="60" cy="72" rx="26" ry="4" fill="#FF6F86"/><circle cx="50" cy="73" r="2" fill="#FFCB57"/><circle cx="60" cy="74" r="2" fill="#FFCB57"/><circle cx="70" cy="73" r="2" fill="#FFCB57"/></g>' +
    '<circle cx="300" cy="80" r="11" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.55)" class="a-bubble"/><circle cx="270" cy="170" r="7" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.55)" class="a-bubble" style="animation-delay:-1.5s"/><circle cx="80" cy="180" r="8" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.55)" class="a-bubble" style="animation-delay:-3s"/>' +
    planet('f1', 310, 190, 16, '#E7C0D6', '#7D5A86', { ring: '#FFCB57', tilt: -10 }) +
    cuteStar(250, 40, .7, 0) + cuteStar(40, 140, .6, .7) + sparkle(200, 220, 5, .3) + sparkle(330, 30, 4, 1.1) +
    '</svg>';
}

// Hero banner used at the top of each page
function hero(o) {
  return '<section class="hero hero-' + o.theme + '"><div class="hero-text">' +
    (o.lead_art ? o.lead_art : '') +
    '<div class="eyebrow">' + t(o.eyebrow) + '</div><h1 class="title-grad" dir="auto">' + t(o.title) + '</h1>' +
    (o.lead ? '<p class="lead">' + o.lead + '</p>' : '') + (o.extra || '') +
    (o.actions ? '<div class="hero-actions">' + o.actions + '</div>' : '') +
    '</div><div class="hero-art">' + o.art + '</div></section>';
}

// ---------- Physical: glowing heartbeat line across a ringed planet ----------
function artPulse() {
  return '<svg viewBox="0 0 360 240" class="art" aria-hidden="true">' +
    '<g class="a-float">' + planet('pp1', 250, 110, 52, '#9FE7F0', '#2B5C8F', { ring: '#B69CFF', stripes: '#DFF8FF', tilt: -20 }) + '</g>' +
    '<g class="a-float" style="animation-delay:-3s">' + planet('pp2', 70, 60, 16, '#FFC07A', '#B5552A') + '</g>' +
    '<path class="a-ecg" pathLength="1" d="M0 150 L80 150 L95 150 L105 120 L118 185 L130 95 L142 165 L152 150 L230 150 L242 150 L250 128 L262 172 L272 150 L360 150" fill="none" stroke="#FF8FB8" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<path class="a-heart" d="M60 200c-8-6-12-10-12-14.5 0-3.6 2.8-6 6-6 2.4 0 4.6 1.4 6 3.4 1.4-2 3.6-3.4 6-3.4 3.2 0 6 2.4 6 6 0 4.5-4 8.5-12 14.5z" fill="#FF6F9E"/>' +
    sparkle(160, 40, 6, 0) + sparkle(330, 210, 5, 1) + sparkle(20, 110, 4, .5) + sparkle(190, 220, 4, 1.4) +
    '</svg>';
}

// ---------- Alerts: a little satellite sending signal waves ----------
function artBeacon() {
  return '<svg viewBox="0 0 360 240" class="art" aria-hidden="true">' +
    '<g class="a-float"><g transform="translate(180 120) rotate(-20)">' +
    '<rect x="-70" y="-14" width="44" height="28" rx="3" fill="#3E5BC9" stroke="#9FB6FF"/><rect x="26" y="-14" width="44" height="28" rx="3" fill="#3E5BC9" stroke="#9FB6FF"/>' +
    '<path d="M-56 -14v28M-41 -14v28M40 -14v28M55 -14v28" stroke="#9FB6FF" stroke-width="1"/>' +
    '<rect x="-26" y="-4" width="52" height="8" fill="#C9C4E8"/><rect x="-18" y="-22" width="36" height="44" rx="10" fill="#F3F1FF"/>' +
    '<circle cx="0" cy="0" r="8" fill="#FFCB57"/><path d="M0 -22 l0 -14" stroke="#F3F1FF" stroke-width="3"/><circle cx="0" cy="-38" r="4" fill="#FF6F86"/></g></g>' +
    '<g transform="translate(166 82)"><circle class="a-wave" r="20" fill="none" stroke="#FFCB57" stroke-width="2.5"/><circle class="a-wave" style="animation-delay:.8s" r="20" fill="none" stroke="#FFCB57" stroke-width="2.5"/><circle class="a-wave" style="animation-delay:1.6s" r="20" fill="none" stroke="#FFCB57" stroke-width="2.5"/></g>' +
    planet('bb1', 300, 190, 22, '#9FE0C8', '#2E6F7A', { stripes: '#E8D7A8' }) +
    sparkle(40, 40, 6, 0) + sparkle(320, 40, 5, .7) + sparkle(60, 200, 5, 1.2) + cuteStar(250, 50, .6, .4) +
    '</svg>';
}

// ---------- Wasl: Earth linked to the station by a travelling signal ----------
function artLink() {
  return '<svg viewBox="0 0 360 240" class="art" aria-hidden="true">' +
    '<defs><radialGradient id="earth" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#7FD3FF"/><stop offset="1" stop-color="#1D4F9C"/></radialGradient></defs>' +
    '<g class="a-float"><circle cx="70" cy="180" r="52" fill="url(#earth)"/><path d="M40 160 c10 -12 26 -6 30 4 c4 10 18 6 22 16 c3 8 -8 18 -18 14 c-10 -4 -14 6 -24 2 c-10 -4 -16 -24 -10 -36z" fill="#66C79B" opacity=".85"/><path d="M84 140 c8 -2 16 4 14 10 c-2 5 -10 4 -14 0z" fill="#66C79B" opacity=".85"/></g>' +
    '<path class="a-signal" d="M110 150 C170 60 240 50 280 70" fill="none" stroke="#F7D58A" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>' +
    '<g class="a-float" style="animation-delay:-2s"><g transform="translate(290 66) rotate(15)"><rect x="-34" y="-8" width="22" height="16" rx="2" fill="#3E5BC9"/><rect x="12" y="-8" width="22" height="16" rx="2" fill="#3E5BC9"/><rect x="-12" y="-11" width="24" height="22" rx="6" fill="#F3F1FF"/><circle cx="0" cy="0" r="4" fill="#B69CFF"/></g></g>' +
    '<g transform="translate(190 92)"><path class="a-heart" d="M0 12c-8-6-12-10-12-14.5 0-3.6 2.8-6 6-6 2.4 0 4.6 1.4 6 3.4 1.4-2 3.6-3.4 6-3.4 3.2 0 6 2.4 6 6 0 4.5-4 8.5-12 14.5z" fill="#FF8FB8"/></g>' +
    sparkle(200, 30, 6, 0) + sparkle(330, 180, 5, .8) + sparkle(160, 210, 4, 1.3) + cuteStar(40, 50, .6, .4) +
    '</svg>';
}
