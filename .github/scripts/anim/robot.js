// "How to build a robot" explainer: diagram-style animation, drawn by code (no photos, nothing copied). 1280x720.
// CFG = { chapters:[{title, dur, subs:[{text,t0,t1}]}], total, code:[...lines], pins:{...} }   window.render(t) draws one frame.
const C = window.CFG, root = document.getElementById('root');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (t, a, b) => clamp((t - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
window.DUR = C.total;
const BG = '#0f1530', INK = '#e8ecff', GOLD = '#FFD54A', TEAL = '#0e8aa0', RED = '#d23b3b', GREEN = '#33c27a';
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 24}" fill="${o.fill || INK}" font-weight="${o.w || 800}" text-anchor="${o.a || 'middle'}" opacity="${o.op ?? 1}" ${o.mono ? "font-family='monospace' style='white-space:pre'" : ''} xml:space="preserve">${esc(s)}</text>`;
const R = (x, y, w, h, f, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 8}" fill="${f}" ${o.st ? `stroke="${o.st}" stroke-width="${o.sw || 2}"` : ''} opacity="${o.op ?? 1}"/>`;
const Ci = (x, y, r, f, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o.st ? `stroke="${o.st}" stroke-width="${o.sw || 2}"` : ''} opacity="${o.op ?? 1}"/>`;
const G = (x, y, inner, sc = 1, op = 1) => `<g transform="translate(${x} ${y}) scale(${sc})" opacity="${op}">${inner}</g>`;
const wire = (d, col, p, w = 5) => `<path d="${d}" pathLength="1" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="${1 - clamp(p)}"/>`;
// ---- parts (local coordinates, top-left origin) ----
const arduino = () => R(0, 0, 250, 170, '#0b7d8c', { st: '#09606b' }) + R(-14, 22, 52, 48, '#9aa3b5') + R(-8, 112, 44, 40, '#222') + R(60, -2, 150, 14, '#222') + R(60, 158, 150, 14, '#222') + R(120, 60, 60, 50, '#1a1a1a', { r: 3 }) + T(125, 40, 'Arduino UNO', { size: 20, fill: '#fff' }) + T(150, 90, 'ATmega328P', { size: 11, fill: '#aaa' });
const driver = () => R(0, 0, 200, 190, '#c63a3a', { st: '#8f2626' }) + R(28, 18, 120, 70, '#222') + [0, 1, 2, 3, 4, 5].map((i) => R(34 + i * 19, 20, 8, 66, '#555', { r: 2 })).join('') + R(10, 120, 50, 40, '#2a9d5c') + R(140, 120, 50, 40, '#2a9d5c') + R(75, 130, 50, 30, '#1a1a1a', { r: 3 }) + T(100, 182, 'L298N', { size: 18, fill: '#fff' });
const sonar = () => R(0, 0, 220, 100, '#1a78c2', { st: '#125a93' }) + Ci(55, 48, 34, '#c9ced8', { st: '#8a90a0', sw: 4 }) + Ci(55, 48, 20, '#30343f') + Ci(165, 48, 34, '#c9ced8', { st: '#8a90a0', sw: 4 }) + Ci(165, 48, 20, '#30343f') + R(88, 6, 44, 26, '#222', { r: 3 }) + T(110, 92, 'HC-SR04', { size: 14, fill: '#fff' });
const motor = () => R(0, 0, 100, 56, '#f2c319', { st: '#b8910f' }) + R(100, 18, 24, 20, '#9aa3b5') + R(10, 6, 30, 44, '#d9a90f');
const wheel = (ang = 0, r = 42) => Ci(0, 0, r, '#1d1d24', { st: '#444', sw: 3 }) + Ci(0, 0, r * .5, '#8d93a3') + [0, 1, 2, 3].map((i) => `<line x1="0" y1="0" x2="${Math.cos(ang + i * Math.PI / 2) * r * .5}" y2="${Math.sin(ang + i * Math.PI / 2) * r * .5}" stroke="#444" stroke-width="3"/>`).join('');
const battery = () => R(0, 0, 200, 70, '#2b2b33', { st: '#555' }) + [0, 1, 2, 3].map((i) => R(12 + i * 46, 12, 38, 46, '#3b82c4', { r: 6 }) + T(31 + i * 46, 42, 'AA', { size: 14, fill: '#fff' })).join('') + T(100, 90, '4 × AA  (6 V)', { size: 15 });
const servo = () => R(0, 0, 80, 56, '#1f6fd0', { st: '#174f95' }) + R(80, 16, 16, 24, '#1f6fd0') + Ci(112, 28, 16, '#f2f2f2') + R(112, 24, 40, 8, '#f2f2f2', { r: 4 }) + T(40, 76, 'SG90', { size: 14 });
const chassis = () => R(0, 0, 300, 160, '#3a4266', { r: 22, st: '#5d6797' }) + Ci(150, 168, 16, '#8d93a3') + T(150, 86, 'chassis', { size: 20, fill: '#aab2d8' });
const powerbank = () => R(0, 0, 150, 70, '#4a4f63', { r: 14, st: '#8d93a3' }) + R(150, 24, 16, 22, '#9aa3b5') + T(75, 42, 'Power bank', { size: 16 });
const jumpers = () => ['#e55', '#4c8', '#58f', '#fc3', '#c6f'].map((c, i) => `<path d="M0 ${i * 16} q40 -30 80 0 t80 0" fill="none" stroke="${c}" stroke-width="6"/>`).join('');
const chip = (x, y) => R(x, y, 70, 70, '#222', { r: 6 }) + [0, 1, 2, 3].map((i) => R(x - 10, y + 8 + i * 16, 10, 6, '#aaa', { r: 1 }) + R(x + 70, y + 8 + i * 16, 10, 6, '#aaa', { r: 1 })).join('') + T(x + 35, y + 40, 'CPU', { size: 16, fill: '#8fd' });
const card = (x, y, w, h, inner, op = 1, k = 1) => `<g opacity="${op}" transform="translate(${x + w / 2} ${y + h / 2}) scale(${k}) translate(${-w / 2} ${-h / 2})">${R(0, 0, w, h, '#1b2350', { r: 18, st: '#3a4690', sw: 3 })}${inner}</g>`;
const pop = (t, a) => eo(S(t, a, a + .5));
const fit = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
// ---- chapters ----
const ch = [];
ch[0] = (t, D) => { // hook
  const icons = [
    (o) => R(0, 0, 40 + 0, 120, '#8d93a3') + R(60 - o * 30, 0, 40, 120, '#b9c0d4') + R(100 + o * 30, 0, 40, 120, '#b9c0d4') + R(140, 0, 40, 120, '#8d93a3'),
    (o) => R(0, 0, 150, 150, '#dfe6f7', { r: 14 }) + Ci(75, 86, 46, '#4a5fa0') + Ci(75, 86, 30 + Math.sin(t * 8) * 2, '#7fb2ff') + R(14, 14, 50, 14, '#9aa3b5', { r: 4 }) + Ci(124, 22, 8, '#d23b3b'),
    () => Ci(75, 75, 72, '#2b2f48', { st: '#8d93a3', sw: 5 }) + Ci(75, 75, 22, '#8d93a3') + Ci(75, 75, 8, '#33c27a'),
  ];
  const names = ['லிஃப்ட் கதவு', 'துணி துவைக்கும் இயந்திரம்', 'தானியங்கி தரை துடைப்பான்'];
  let s = '';
  icons.forEach((f, i) => { const p = pop(t, 1 + i * 1.6); s += card(90 + i * 370, 120, 330, 260, G(90, 40, f(i === 0 ? S(Math.sin(t * 2) , -1, 1) : 0), 1) + T(165, 230, fit(names[i], 20), { size: 23 }), p, .8 + .2 * p); });
  const f = eo(S(t, D * .55, D * .55 + .8));
  ['உணர்', 'சிந்தி', 'செய்'].forEach((w, i) => { const x = 230 + i * 410, on = Math.floor((t * 1.2) % 3) === i; s += card(x - 120, 440, 240, 110, T(120, 66, w, { size: 40, fill: on ? GOLD : INK }), f, 1); if (i < 2) s += `<path d="M${x + 130} 495 h${150}" stroke="${GOLD}" stroke-width="6" marker-end="url(#ah)" opacity="${f}"/>`; });
  return s + T(640, 610, 'ரோபோ = உணர் → சிந்தி → செய்', { size: 34, fill: GOLD, op: f });
};
ch[1] = (t, D) => { // three parts
  const k = [S(t, 1, 3), S(t, D * .25, D * .25 + 1.5), S(t, D * .5, D * .5 + 1.5), S(t, D * .75, D * .75 + 1.5)];
  let s = G(480, 250, chassis(), 1.1) + G(640, 210, chip(0, 0), 1.1, eo(k[1])) + G(440, 290, sonar(), .6, eo(k[0])) + G(690, 340, motor(), 1, eo(k[2])) + `<g transform="translate(730 440)">${wheel(t * 3, 40)}</g>` + G(520, 330, battery(), .6, eo(k[3]));
  const lab = [[90, 130, 'கண் / காது', 'சென்சார் (sensor)', 0, 440, 300], [900, 100, 'மூளை', 'கட்டுப்படுத்தி (Arduino)', 1, 760, 260], [900, 500, 'தசை', 'மோட்டார் (motor)', 2, 780, 400], [90, 500, 'சக்தி', 'மின்கலம் (battery)', 3, 560, 380]];
  lab.forEach(([x, y, a, b, i, px, py]) => { const p = eo(k[i]); s += `<g opacity="${p}"><line x1="${x + (x < 600 ? 290 : 0)}" y1="${y + 6}" x2="${px}" y2="${py}" stroke="${GOLD}" stroke-width="2" stroke-dasharray="6 5"/>${R(x, y - 36, 290, 86, '#1b2350', { r: 14, st: GOLD, sw: 2 })}${T(x + 145, y - 4, a, { size: 28, fill: GOLD })}${T(x + 145, y + 30, b, { size: 19 })}</g>`; });
  return s;
};
ch[2] = (t, D) => { // parts list
  const items = [[arduino, 'Arduino Uno', 'மூளை', .7], [chassis, 'Chassis + 2 motors', 'உடல்', .6], [driver, 'Motor driver', 'மோட்டாரை இயக்கும்', .65], [sonar, 'HC-SR04', 'தூரம் அளக்கும் கண்', .9], [servo, 'Servo SG90 (விருப்பம்)', 'சென்சாரைத் திருப்ப', 1], [battery, 'Battery holder 4×AA', 'மோட்டாருக்கு சக்தி', .8], [jumpers, 'Jumper wires', 'இணைப்பு கம்பிகள்', 1]];
  let s = '';
  items.forEach(([f, n, u, k], i) => { const col = i % 4, row = Math.floor(i / 4), x = 30 + col * 305, y = 70 + row * 270, p = pop(t, .8 + i * Math.max(.6, (D - 3) / 8)); s += card(x, y, 285, 250, G(34, 30, f(), k * .72) + T(142, 205, fit(n, 24), { size: 19 }) + T(142, 232, u, { size: 16, fill: GOLD }), p, .85 + .15 * p); });
  return s + T(1110, 590, 'விலை காட்டவில்லை — மாறும்', { size: 16, fill: '#8f9bd6', a: 'end', op: .9 });
};
ch[3] = (t, D) => { // ultrasonic eyes
  const cyc = 4.2, u = (t % cyc) / cyc, wallX = 780 + Math.sin(t * .5) * 120, sx = 270, d = wallX - sx, out = eo(S(u, .05, .5)), back = eo(S(u, .5, .95));
  let s = R(wallX, 150, 40, 330, '#8d93a3', { r: 6 }) + G(90, 270, sonar(), .9);
  if (u < .5) for (let i = 0; i < 3; i++) s += `<path d="M${sx + out * d - i * 22} ${315 - 60 + i * 0} q30 60 0 120" fill="none" stroke="${GOLD}" stroke-width="5" opacity="${.9 - i * .25}"/>`;
  else for (let i = 0; i < 3; i++) s += `<path d="M${wallX - back * d + i * 22} 255 q-30 60 0 120" fill="none" stroke="${GREEN}" stroke-width="5" opacity="${.9 - i * .25}"/>`;
  const cm = Math.round(d / 2.4);
  s += card(830, 60, 400, 100, T(200, 46, 'தூரம் ≈ ' + cm + ' செ.மீ', { size: 40, fill: GOLD }) + T(200, 80, 'எடுத்துக்காட்டு காட்சி', { size: 15, fill: '#8f9bd6' }), 1);
  const f = eo(S(t, D * .3, D * .3 + 1));
  s += card(60, 500, 560, 110, T(280, 44, 'தூரம் = எதிரொலி நேரம் × 340 மீ/வி ÷ 2', { size: 24 }) + T(280, 80, 'ஒலி போய்த் திரும்புவதால் இரண்டால் வகுக்கிறோம்', { size: 17, fill: '#aab2d8' }), f);
  s += card(650, 500, 580, 110, T(290, 40, 'வரம்பு 2–400 செ.மீ  ·  கோணம் ≈ 15°', { size: 22 }) + T(290, 78, '5 V  ·  ≈ 15 mA  ·  40 kHz ஒலி', { size: 20, fill: GOLD }), eo(S(t, D * .5, D * .5 + 1)));
  return s;
};
ch[4] = (t, D) => { // motor driver, PWM, voltage
  let s = card(30, 70, 390, 290, T(195, 36, 'திசையை மாற்றும் H-bridge', { size: 20 }) + (() => { const fw = Math.floor(t / 2.2) % 2 === 0, c1 = fw ? GREEN : '#555', c2 = fw ? '#555' : GREEN; return Ci(60, 80, 16, c1) + Ci(330, 80, 16, c2) + Ci(60, 240, 16, c2) + Ci(330, 240, 16, c1) + `<line x1="60" y1="80" x2="60" y2="240" stroke="#666" stroke-width="4"/><line x1="330" y1="80" x2="330" y2="240" stroke="#666" stroke-width="4"/>` + R(140, 130, 110, 70, '#f2c319', { r: 14 }) + T(195, 176, 'M', { size: 34, fill: '#222' }) + T(195, 118, fw ? '→  முன்னே' : '←  பின்னே', { size: 22, fill: GOLD }) + `<path d="M${fw ? 80 : 310} 80 H${fw ? 195 : 195} V130" stroke="${GREEN}" stroke-width="5" fill="none" stroke-dasharray="10 8" stroke-dashoffset="${-t * 40}"/>`; })(), eo(S(t, .3, 1.3)));
  const duty = [.25, .5, .75][Math.floor(t / (D / 3)) % 3] || .5; let pw = 'M 20 150'; for (let i = 0; i < 4; i++) { const x0 = 20 + i * 90; pw += ` V150 H${x0} V60 H${x0 + 90 * duty} V150 H${x0 + 90}`; }
  s += card(450, 70, 380, 290, T(190, 36, 'வேகம்: PWM', { size: 20 }) + `<path d="${pw}" transform="translate(0 0)" fill="none" stroke="${GOLD}" stroke-width="4"/>` + T(190, 215, 'ON நேரம் ' + Math.round(duty * 100) + '%', { size: 26, fill: GOLD }) + G(190, 270, wheel(t * (2 + duty * 14), 26)), eo(S(t, D * .25, D * .25 + 1)));
  const f = eo(S(t, D * .55, D * .55 + 1)), bar = (x, v, c, n) => R(x, 220 - v * 36, 90, v * 36, c, { r: 6 }) + T(x + 45, 212 - v * 36, v + ' V', { size: 22 }) + T(x + 45, 250, n, { size: 16 });
  s += card(860, 70, 390, 290, T(195, 34, 'மோட்டாருக்கு வரும் மின்னழுத்தம்', { size: 16 }) + T(195, 56, '(6 V battery, எடுத்துக்காட்டு)', { size: 13, fill: '#8f9bd6' }) + bar(70, 4, RED, 'L298N ≈ −2V') + bar(230, 5.5, GREEN, 'TB6612 ≈ −0.5V'), f);
  return s + T(640, 440, 'Arduino பலவீனமானது — மோட்டாரை நேரடியாக இயக்காது; அதற்குத்தான் driver', { size: 24, fill: GOLD, op: eo(S(t, D * .4, D * .4 + 1)) }) + T(640, 485, 'மோட்டாருக்கு Arduino-வின் 5V pin-ஐ ஒருபோதும் பயன்படுத்தாதீர்கள', { size: 22, fill: '#ff8a8a', op: eo(S(t, D * .7, D * .7 + 1)) });
};
ch[5] = (t, D) => { // wiring
  const P = C.pins; const a = { x: 430, y: 70 }, d = { x: 470, y: 330 }, so = { x: 930, y: 70 };
  let s = G(a.x, a.y, arduino(), 1.0) + G(d.x, d.y, driver(), 1.0) + G(so.x, so.y, sonar(), .9) + G(60, 90, powerbank(), .9) + G(60, 380, battery(), .9);
  s += G(220, 470, motor(), .7) + G(1000, 470, motor(), .7) + `<g transform="translate(300 555)">${wheel(t * 3, 24)}</g><g transform="translate(1040 555)">${wheel(t * 3, 24)}</g>`;
  const steps = [['#ffb13b', `M${a.x + 70} ${a.y + 172} C${a.x + 70} 260 ${d.x + 40} 280 ${d.x + 40} ${d.y}`, `D${P.ENA}→ENA  D${P.IN1}→IN1  D${P.IN2}→IN2`], ['#6ad', `M${a.x + 150} ${a.y + 172} C${a.x + 150} 260 ${d.x + 120} 280 ${d.x + 120} ${d.y}`, `D${P.ENB}→ENB  D${P.IN3}→IN3  D${P.IN4}→IN4`], ['#f55', `M${a.x + 250} ${a.y + 60} C 700 60 800 110 930 110`, `5V→VCC  D${P.TRIG}→Trig  D${P.ECHO}→Echo  GND→GND`], ['#ffb13b', `M${d.x} ${d.y + 140} C 400 560 300 540 270 490`, 'Driver OUT1/OUT2 → இடது மோட்டார்'], ['#6ad', `M${d.x + 200} ${d.y + 140} C 900 560 1000 540 1030 490`, 'Driver OUT3/OUT4 → வலது மோட்டார்'], ['#3c8', `M260 415 C 330 420 380 440 ${d.x} ${d.y + 60}`, 'Battery (+) → driver  12V terminal;  (−) → GND'], ['#ccc', `M210 140 C 300 140 ${a.x} 120 ${a.x - 10} 55`, 'Power bank → Arduino USB'], ['#888', `M${d.x + 100} ${d.y + 190} C ${d.x + 100} 600 600 620 640 600`, 'எல்லா GND-ம் ஒன்றாக இணைய வேண்டும்']];
  const per = (D - 2) / steps.length; let note = '';
  steps.forEach(([c, dd, txt], i) => { const p = S(t, 1 + i * per, 1 + i * per + per * .8); s += wire(dd, c, p); if (p > 0 && p < 1.01 && t < 1 + (i + 1) * per) note = txt; });
  return s + (note ? `<g>${R(310, 588, 660, 44, '#000', { r: 10, op: .6 })}${T(640, 618, note, { size: 22, fill: GOLD })}</g>` : '');
};
ch[6] = (t, D) => { // program
  const lines = C.code, n = Math.floor(lines.join('\n').length * eio(S(t, 1, D * .8))); let shown = 0, body = '';
  lines.forEach((ln, i) => { const take = clamp(n - shown, 0, ln.length + 1); shown += ln.length + 1; body += T(14, 24 + i * 15.3, ln.slice(0, take), { size: 14, a: 'start', w: 500, mono: true, fill: /^\s*\/\//.test(ln) ? '#7fa0e0' : '#dfe6ff' }); });
  let s = card(590, 56, 680, 584, body, 1);
  s = s.replace('translate(-310 -280)', 'translate(-310 -280)'); // card keeps local coords
  const boxes = [['தூரம் அளக்கும்', 0], ['> 20 செ.மீ ?', 1], ['முன்னே செல்', 2], ['நில் → பின் → திரும்பு', 3]], act = Math.floor((t * .8) % 4);
  s += R(40, 80, 0, 0, '#000');
  const fl = (x, y, w, h, txt, on) => R(x, y, w, h, on ? '#27408b' : '#1b2350', { r: 14, st: on ? GOLD : '#3a4690', sw: 3 }) + T(x + w / 2, y + h / 2 + 8, txt, { size: 22, fill: on ? GOLD : INK });
  s += fl(120, 80, 360, 70, boxes[0][0], act === 0) + `<path d="M300 150 v40" stroke="#8f9bd6" stroke-width="4" marker-end="url(#ah)"/>` + fl(120, 195, 360, 70, boxes[1][0], act === 1) + T(90, 300, 'ஆம்', { size: 18, fill: GREEN }) + T(520, 300, 'இல்லை', { size: 18, fill: RED }) + fl(40, 330, 230, 70, boxes[2][0], act === 2) + fl(290, 330, 270, 90, boxes[3][0], act === 3) + `<path d="M300 265 L155 330 M300 265 L450 330" stroke="#8f9bd6" stroke-width="4" fill="none"/>`;
  return s + T(320, 470, 'முதலில் சக்கரங்களைத் தூக்கி வைத்துச் சோதியுங்கள்', { size: 19, fill: GOLD, op: eo(S(t, D * .6, D * .6 + 1)) }) + T(320, 505, 'முழு code: video விளக்கத்தில்', { size: 17, fill: '#aab2d8' });
};
ch[7] = (t, D) => { // troubleshooting
  const items = [['சக்கரம் தலைகீழாகச் சுழல்கிறது', 'அந்த மோட்டாரின் இரண்டு கம்பிகளையும் இடம் மாற்றுங்கள்', '🔄'], ['ரோபோ நிற்கவே இல்லை', 'Echo, Trig pin-களையும் GND இணைப்பையும் சரிபாருங்கள்', '📏'], ['மோட்டார் பலவீனமாகச் சுற்றுகிறது', 'புதிய battery போடுங்கள்; driver இழப்பு உண்டு — TB6612 சிறந்தது', '🔋']];
  let s = ''; items.forEach(([a, b, e], i) => { const p = pop(t, 1 + i * ((D - 2) / 3)); s += card(60 + i * 400, 120, 370, 400, T(185, 120, e, { size: 90 }) + T(185, 205, 'பிரச்சினை', { size: 16, fill: '#ff8a8a' }) + wrap(a, 185, 240, 26, 20, INK) + T(185, 330, 'தீர்வு', { size: 16, fill: GREEN }) + wrap(b, 185, 362, 20, 24, GOLD), p, .85 + .15 * p); });
  return s;
};
const wrap = (txt, x, y, size, max, fill) => { const w = txt.split(' '); const lines = []; let cur = ''; w.forEach((k) => { if ((cur + ' ' + k).trim().length > max) { lines.push(cur); cur = k; } else cur = (cur + ' ' + k).trim(); }); lines.push(cur); return lines.map((l, i) => T(x, y + i * (size + 8), l, { size, fill })).join(''); };
ch[8] = (t, D) => { // home uses
  const cards = [
    ['கோட்டைப் பின்தொடரும் வண்டி', 'தரையில் கோடு + sensor → சிறிய பொருட்களை அறைக்குள் கொண்டு செல்லும்', () => R(40, 150, 220, 14, '#666') + `<path d="M0 160 q80 -60 160 0 t160 0" stroke="${GOLD}" stroke-width="8" fill="none" transform="translate(20 20)"/>` + G(110 + Math.sin(t) * 40, 100, R(0, 0, 90, 46, TEAL, { r: 10 }) + Ci(20, 50, 12, '#222') + Ci(70, 50, 12, '#222'))],
    ['தானியங்கிச் செடி நீர்', 'மண் ஈரம் அளக்கும் sensor + சிறிய pump (நகரும் ரோபோ அல்ல — தானியங்கி இயந்திரம்)', () => R(120, 110, 90, 80, '#8b5a2b', { r: 8 }) + `<path d="M165 110 q-30 -50 -5 -80 q35 30 5 80" fill="${GREEN}"/>` + [0, 1, 2].map((i) => Ci(230 + ((t * 40 + i * 20) % 50) * .3, 60 + ((t * 70 + i * 25) % 70), 6, '#5ab0ff')).join('') + R(230, 40, 50, 24, '#888')],
    ['தரை துடைக்கும் ரோபோ — எப்படி?', 'அதே "உணர்–சிந்தி–செய்" தத்துவம்தான். வீட்டில் செய்யும் ரோபோ வணிக ரோபோவுக்கு நிகராகாது', () => Ci(150, 120, 60, '#2b2f48', { st: '#8d93a3', sw: 5 }) + `<path d="M40 40 H260 V90 H40 V150 H260 V190" fill="none" stroke="#5aa0ff" stroke-width="3" stroke-dasharray="8 8" stroke-dashoffset="${-t * 20}"/>` + Ci(150, 120, 14, GREEN)]];
  let s = ''; cards.forEach(([a, b, f], i) => { const p = pop(t, 1 + i * ((D - 3) / 3)); s += card(40 + i * 410, 90, 390, 470, G(40, 70, f()) + wrap(a, 195, 300, 24, 22, GOLD) + wrap(b, 195, 370, 17, 34, INK), p, .85 + .15 * p); }); return s;
};
ch[9] = (t, D) => { // safety + end
  const end = eo(S(t, D - 5, D - 4)); let s = '';
  const items = ['மின்கலத்தை short செய்யாதீர்கள்; சரியான holder பயன்படுத்துங்கள்', 'குழந்தைகள் பெரியவர் துணையுடன் செய்யுங்கள்', 'Soldering சூடு, சிறிய பாகங்கள் — கவனம்', 'முதலில் சக்கரங்களைத் தூக்கி வைத்துச் சோதியுங்கள்'];
  items.forEach((x, i) => { const p = eo(S(t, .8 + i * 1.1, 1.6 + i * 1.1)); s += `<g opacity="${p * (1 - end)}">${R(120, 110 + i * 105, 1040, 84, '#1b2350', { r: 16, st: '#3a4690' })}${Ci(170, 152 + i * 105, 20, GREEN)}${T(170, 160 + i * 105, '✓', { size: 26, fill: '#fff' })}${T(215, 160 + i * 105, x, { size: 23, a: 'start' })}</g>`; });
  s += T(640, 70, 'பாதுகாப்பு முதல்', { size: 34, fill: GOLD, op: 1 - end });
  return s + `<g opacity="${end}">${R(300, 230, 680, 130, GOLD, { r: 65 })}${T(640, 318, 'pdftoolsindia.com', { size: 64, fill: '#14182b', w: 900 })}${T(640, 430, 'இலவச, பயனுள்ள கருவிகள் — தமிழில்', { size: 30 })}${T(640, 480, 'பார்த்ததற்கு நன்றி · Like · Subscribe', { size: 22, fill: '#aab2d8' })}</g>`;
};
// ---- frame ----
root.innerHTML = '<svg id="v" viewBox="0 0 1280 720" width="1280" height="720" xmlns="http://www.w3.org/2000/svg"></svg>';
const svg = document.getElementById('v');
window.render = (t) => {
  let acc = 0, i = 0; for (; i < C.chapters.length; i++) { if (t < acc + C.chapters[i].dur) break; acc += C.chapters[i].dur; } if (i >= C.chapters.length) { i = C.chapters.length - 1; acc -= C.chapters[i].dur; }
  const c = C.chapters[i], lt = t - acc, fade = Math.min(S(lt, 0, .4), 1 - S(lt, c.dur - .4, c.dur));
  const sub = c.subs.find((x) => lt >= x.t0 && lt < x.t1);
  svg.innerHTML = `<defs><marker id="ah" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="${GOLD}"/></marker></defs>
${R(0, 0, 1280, 720, BG, { r: 0 })}<g opacity="${clamp(fade)}">${ch[i](lt, c.dur)}</g>
${R(0, 0, 1280, 44, '#000', { r: 0, op: .35 })}
<text x="16" y="29" font-size="20" font-weight="800" fill="#fff" opacity=".85">pdftoolsindia.com</text>
<text x="1264" y="30" font-size="22" font-weight="800" fill="${GOLD}" text-anchor="end">${i + 1}/${C.chapters.length} · ${esc(c.title)}</text>
${sub ? `<g>${R(60, 648, 1160, 58, '#000', { r: 14, op: .62 })}<text x="640" y="686" font-size="29" font-weight="800" fill="#fff" text-anchor="middle">${esc(sub.text)}</text></g>` : ''}
${R(0, 714, 1280 * (t / C.total), 6, GOLD, { r: 0 })}`;
};
window.render(0);
