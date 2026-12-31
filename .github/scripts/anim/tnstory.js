// "Tamil Nadu story" Reel: original code-drawn illustrated scenes (sea, bridge, ship, train) + big Tamil subtitles. No photos, no AI images.
// Runs INSIDE headless Chrome. window.render(seconds) draws one frame (deterministic).
// CFG: { palette, nom, k, scene:'pamban', beats:[{sub, tag?, w}], sources }
const C = window.CFG, K = C.k || 1;
const root = document.getElementById('root');
root.style.background = `linear-gradient(165deg,${C.palette[0]} 0%,${C.palette[1]} 55%,${C.palette[2]} 100%)`;
const GOLD = '#FFD54A', INK = '#14182b';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo3 = (x) => 1 - Math.pow(1 - x, 3);
const eio = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const eoBack = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const mk = (html, css) => { const d = document.createElement('div'); d.className = 'abs'; d.innerHTML = html || ''; Object.assign(d.style, css || {}); root.appendChild(d); return d; };
const tf = (e, x, y, s = 1, o = 1) => { e.style.transform = `translate(${x}px,${y}px) scale(${s})`; e.style.opacity = o; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = C.nom * K, B = C.beats, nB = B.length, SUM = B.reduce((a, b) => a + b.w, 0);
const T0 = 0.4, T1 = T - 0.9;
let acc = 0; const times = B.map((b) => { const s = T0 + (acc / SUM) * (T1 - T0); acc += b.w; return [s, T0 + (acc / SUM) * (T1 - T0)]; });
window.DUR = T;

const brand = mk(`<div style="display:flex;align-items:center;gap:18px;justify-content:center"><div style="width:68px;height:68px;border-radius:18px;background:linear-gradient(135deg,#3752A6,#7C5CFF);display:flex;align-items:center;justify-content:center;font:900 34px 'Inter',sans-serif">P</div><div style="font:800 40px 'Inter',sans-serif">PDF Tools India · தமிழ்நாடு கதை</div></div>`, { left: '0', top: '44px', width: '1080px', textAlign: 'center' });
const prog = mk('', { left: '0', top: '0', width: '1080px', height: '14px', background: GOLD, transformOrigin: '0 50%' });
const panel = mk('<svg id="sv" width="1000" height="1000" viewBox="110 190 780 780" preserveAspectRatio="xMidYMid slice"></svg>', { left: '40px', top: '150px', width: '1000px', height: '1000px', borderRadius: '44px', overflow: 'hidden', boxShadow: '0 16px 0 rgba(0,0,0,.28)' });
const chip = mk('', { left: '70px', top: '176px', background: 'rgba(20,24,43,.82)', color: '#fff', borderRadius: '999px', padding: '12px 30px', font: "800 46px 'Noto Sans Tamil','Inter',sans-serif", whiteSpace: 'nowrap' });
const card = mk('<div id="st" style="font-weight:800"></div>', { left: '50px', top: '1190px', width: '980px', minHeight: '400px', background: '#fff', color: INK, borderRadius: '44px', padding: '34px 40px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', whiteSpace: 'pre-line', fontSize: '66px', lineHeight: '1.3', boxShadow: '0 12px 0 rgba(0,0,0,.25)' });
const src = mk(esc(C.sources || ''), { left: '50px', top: '1640px', width: '980px', textAlign: 'center', font: "600 28px 'Noto Sans Tamil','Inter',sans-serif", opacity: .8 });
const cta = mk(`<div style="font-weight:700;font-size:38px;opacity:.9">தமிழ்நாட்டின் கதைகள் தினமும்</div><div style="font:900 62px 'Inter',sans-serif;background:#FFD54A;color:#14182b;border-radius:999px;padding:24px 50px;margin-top:14px;display:inline-block">pdftoolsindia.com</div>`, { left: '0', top: '1650px', width: '1080px', textAlign: 'center' });
const foot = mk('Follow செய்யுங்கள் · அடுத்த கதை நாளை', { left: '0', top: '1840px', width: '1080px', textAlign: 'center', font: "700 34px 'Noto Sans Tamil','Inter',sans-serif", opacity: .85 });
const st = card.querySelector('#st'), sv = panel.querySelector('#sv');
// Picture mode: C.images = [url...], C.beatImg[i] = which picture beat i shows (Ken Burns zoom + cross-fade). No code-drawn scene is used then.
const PIC = Array.isArray(C.images) && C.images.length ? C.images.map((u, i) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;inset:-8%;background:url("${u}") center/cover no-repeat;opacity:0;will-change:transform`; panel.appendChild(d); return d; }) : null;
if (PIC) sv.style.display = 'none';

// ---------- scene pieces (viewBox 1000 x 1000, sea level 600, deck 520) ----------
const DECK = 520, SEA = 600;
const sky = (dawn) => `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dawn ? '#FFB46B' : '#4FA3E8'}"/><stop offset="1" stop-color="${dawn ? '#FFE9B8' : '#CBEBFF'}"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1CA3C9"/><stop offset="1" stop-color="#0B5F86"/></linearGradient></defs><rect width="1000" height="${SEA + 20}" fill="url(#g1)"/>`;
const sun = (t, dawn) => `<circle cx="${dawn ? 790 : 180}" cy="${dawn ? 300 : 200}" r="${dawn ? 90 : 64}" fill="${dawn ? '#FFF3C4' : '#FFE27A'}" opacity=".95"/>`;
const cloud = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="70" ry="26"/><ellipse cx="-40" cy="10" rx="50" ry="22"/><ellipse cx="45" cy="8" rx="55" ry="22"/></g>`;
const sea = (t) => { let s = `<rect y="${SEA}" width="1000" height="400" fill="url(#g2)"/>`; for (let i = 0; i < 4; i++) { const y = SEA + 40 + i * 80, a = 9 + i * 2, ph = t * (1 + i * .25) + i; let d = `M0 ${y}`; for (let x = 0; x <= 1000; x += 50) d += ` L${x} ${(y + Math.sin(x / 70 + ph) * a).toFixed(1)}`; s += `<path d="${d}" fill="none" stroke="rgba(255,255,255,${.28 - i * .04})" stroke-width="5"/>`; } return s; };
const land = () => `<path d="M0 ${SEA - 10} Q60 ${SEA - 60} 150 ${SEA - 50} L150 ${SEA + 40} L0 ${SEA + 40}Z" fill="#4C9A4F"/><path d="M850 ${SEA - 50} Q920 ${SEA - 90} 1000 ${SEA - 60} L1000 ${SEA + 40} L850 ${SEA + 40}Z" fill="#4C9A4F"/>` +
  [[40, SEA - 55, .9], [105, SEA - 48, 1.1], [905, SEA - 78, 1], [965, SEA - 66, .85]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 Q-4 -60 4 -110" stroke="#7a4a21" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#2f8a3a"><path d="M4 -110 Q-50 -130 -78 -100 Q-40 -112 4 -110Z"/><path d="M4 -110 Q58 -135 84 -98 Q44 -112 4 -110Z"/><path d="M4 -110 Q-20 -160 -52 -156 Q-20 -140 4 -110Z"/><path d="M4 -110 Q30 -160 62 -150 Q32 -138 4 -110Z"/></g></g>`).join('');
const pillars = (p, tint) => { let s = ''; const n = 14; for (let i = 0; i < n; i++) { const x = 150 + i * 53.8; if (x > 455 && x < 545) continue; const k = clamp(p * n * 1.15 - i * .5 * (i < n / 2 ? 1 : 1)); const k2 = clamp((p * (n + 4) - Math.abs(i - (n - 1) / 2) * 1.0) / 3); const h = (SEA + 30 - DECK) * (p >= 1 ? 1 : eo3(k2)); s += `<rect x="${x - 9}" y="${SEA + 30 - h}" width="18" height="${h}" fill="${tint}"/>`; } return s; };
const deckBar = (p, tint, x0 = 150, x1 = 850) => { const w = (x1 - x0) * eo3(p); return `<rect x="${x0}" y="${DECK}" width="${w}" height="22" fill="${tint}"/><rect x="${x0}" y="${DECK - 16}" width="${w}" height="5" fill="${tint}" opacity=".7"/>`; };
const leaf = (px, dir, ang, tint) => `<g transform="translate(${px},${DECK}) rotate(${dir * -ang})"><rect x="${dir > 0 ? 0 : -42}" y="0" width="42" height="22" fill="${tint}"/><rect x="${dir > 0 ? 0 : -42}" y="-16" width="42" height="5" fill="${tint}" opacity=".7"/></g>`;
const oldBridge = (p, open, alpha) => { const tint = '#5b6270'; return `<g opacity="${alpha}">${pillars(p, tint)}${deckBar(p, tint, 150, 458)}${deckBar(p, tint, 542, 850)}${p > .97 ? leaf(458, 1, open * 72, tint) + leaf(542, -1, open * 72, tint) : ''}</g>`; };
const newBridge = (p, lift, alpha) => { const tint = '#c9ced8', dark = '#7d8696', ly = lift * 170; return `<g opacity="${alpha}">${pillars(p, dark)}${deckBar(p, tint, 150, 430)}${deckBar(p, tint, 570, 850)}
  <rect x="414" y="${DECK - 250 * eo3(p)}" width="16" height="${250 * eo3(p) + 90}" fill="${dark}"/><rect x="570" y="${DECK - 250 * eo3(p)}" width="16" height="${250 * eo3(p) + 90}" fill="${dark}"/>
  <rect x="414" y="${DECK - 250 * eo3(p)}" width="172" height="12" fill="${dark}" opacity="${p >= 1 ? 1 : 0}"/>
  ${p >= 1 ? `<g transform="translate(0,${-ly})"><rect x="430" y="${DECK}" width="140" height="22" fill="${tint}"/><rect x="430" y="${DECK - 16}" width="140" height="5" fill="${tint}" opacity=".7"/></g><path d="M440 ${DECK} L440 ${DECK - 250} M560 ${DECK} L560 ${DECK - 250}" stroke="#E4572E" stroke-width="3" stroke-dasharray="7 7" opacity=".55"/>` : ''}</g>`; };
const train = (x, col) => { let s = `<g transform="translate(${x},${DECK - 38})"><rect x="0" y="0" width="64" height="38" rx="8" fill="${col}"/><rect x="40" y="6" width="18" height="14" rx="3" fill="#bfe6ff"/>`; for (let i = 1; i < 5; i++) s += `<rect x="${-i * 70}" y="2" width="64" height="36" rx="6" fill="${col}" opacity="${1 - i * .05}"/><rect x="${-i * 70 + 8}" y="9" width="14" height="12" fill="#bfe6ff"/><rect x="${-i * 70 + 30}" y="9" width="14" height="12" fill="#bfe6ff"/>`; return s + '</g>'; };
const ship = (x, t) => `<g transform="translate(${x},${SEA + 16 + Math.sin(t * 2.2) * 4})"><path d="M-80 -10 L80 -10 L58 28 L-58 28Z" fill="#B23A48"/><rect x="-50" y="-44" width="70" height="34" fill="#f3f3f3"/><rect x="-36" y="-34" width="12" height="12" fill="#4FA3E8"/><rect x="-14" y="-34" width="12" height="12" fill="#4FA3E8"/><rect x="-4" y="-104" width="26" height="62" fill="#E4572E"/><rect x="-4" y="-104" width="26" height="9" fill="#14182b"/><path d="M-6 -10 L-6 -56" stroke="#14182b" stroke-width="3"/></g>`;
const people = (n, t) => { let s = ''; for (let i = 0; i < n; i++) { const x = 120 + (i % 8) * 34, y = 468 - Math.floor(i / 8) * 40 + Math.sin(t * 5 + i) * 3; s += `<g transform="translate(${x},${y})"><circle cx="0" cy="-14" r="8" fill="#F2B98A"/><rect x="-7" y="-6" width="14" height="20" rx="5" fill="${i % 3 ? '#3B82F6' : '#F59E0B'}"/></g>`; } return s; };
const arrowV = (x, y0, y1, label) => `<g stroke="#fff" stroke-width="5" fill="#fff"><path d="M${x} ${y0} L${x} ${y1}"/><path d="M${x - 10} ${y0 + 16} L${x} ${y0} L${x + 10} ${y0 + 16}" fill="none"/><path d="M${x - 10} ${y1 - 16} L${x} ${y1} L${x + 10} ${y1 - 16}" fill="none"/></g><text x="${x + 18}" y="${(y0 + y1) / 2}" font-size="44" font-weight="800" fill="#fff" stroke="#14182b" stroke-width="7" paint-order="stroke" font-family="Noto Sans Tamil,Inter,sans-serif">${label}</text>`;

const SCENE = { // beat index -> mode
  0: 'train', 1: 'train', 2: 'build', 3: 'old', 4: 'swap', 5: 'new', 6: 'new' };
const smooth = (x) => x * x * (3 - 2 * x);
const bump = (lp) => smooth(seg(lp, .12, .38)) * (1 - smooth(seg(lp, .62, .88)));

function renderPics(tr, cur, lp) {
  const want = (C.beatImg && C.beatImg[cur] != null ? C.beatImg[cur] : Math.min(cur, PIC.length - 1));
  PIC.forEach((d, i) => {
    const first = (() => { for (let b = 0; b < nB; b++) if ((C.beatImg ? C.beatImg[b] : Math.min(b, PIC.length - 1)) === i) return b; return -1; })();
    const sT = first >= 0 ? times[first][0] : 1e9, lastB = (() => { let l = -1; for (let b = 0; b < nB; b++) if ((C.beatImg ? C.beatImg[b] : Math.min(b, PIC.length - 1)) === i) l = b; return l; })(), eT = lastB >= 0 ? times[lastB][1] : -1;
    const fadeIn = seg(tr, sT - .05, sT + .5), fadeOut = 1 - seg(tr, eT - .1, eT + .5), o = i === want ? 1 : Math.min(fadeIn, fadeOut);
    const k = clamp((tr - sT) / Math.max(1, eT - sT)), dir = i % 2 ? -1 : 1;
    d.style.opacity = clamp(o); d.style.transform = `translate(${dir * (k - .5) * 50}px,${(k - .5) * -30}px) scale(${1.04 + .12 * k})`;
  });
}
// ---------- Chandrayaan scene (code-drawn: moon, rocket, orbiter, lander, rover, village school, railway) ----------
const STARS = Array.from({ length: 80 }, (_, i) => [110 + ((i * 137.5) % 780), 190 + ((i * 71.3 + i * i * 3.1) % 640), 1 + (i % 3) * .8]);
const mSky = (tr) => `<defs><linearGradient id="ms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070B26"/><stop offset="1" stop-color="#2A2F78"/></linearGradient></defs><rect x="100" y="180" width="800" height="800" fill="url(#ms)"/>` + STARS.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${.35 + .55 * Math.abs(Math.sin(tr * 1.6 + i))}"/>`).join('');
const moonDisc = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r * 1.12}" fill="#FFF3C4" opacity=".12"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#EAE6D8"/>` + [[-.3, -.25, .22], [.28, -.1, .16], [.05, .38, .25], [-.4, .3, .12], [.42, .32, .1]].map(([a, b, c]) => `<circle cx="${cx + a * r}" cy="${cy + b * r}" r="${c * r}" fill="#CFCABB"/>`).join('');
const earthD = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#3B82C4"/><path d="M${cx - r * .5} ${cy - r * .3} q${r * .3} -${r * .3} ${r * .5} 0 q${r * .1} ${r * .4} -${r * .3} ${r * .5}z M${cx + r * .1} ${cy + r * .2} q${r * .4} -${r * .1} ${r * .45} ${r * .3} q-${r * .2} ${r * .3} -${r * .5} 0z" fill="#58B368"/>`;
const ground = (y, col = '#8F8B82') => `<path d="M100 ${y} Q300 ${y - 30} 500 ${y - 6} T900 ${y - 14} L900 980 L100 980Z" fill="${col}"/>` + [[240, y + 50, 46, 14], [660, y + 70, 70, 20], [450, y + 110, 40, 12], [800, y + 40, 34, 10]].map(([x, yy, rx, ry]) => `<ellipse cx="${x}" cy="${yy}" rx="${rx}" ry="${ry}" fill="#6F6B63"/>`).join('');
const rocket = (x, y, s, rot, fl) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M0 -90 Q22 -50 22 30 L-22 30 Q-22 -50 0 -90Z" fill="#F4F4F6"/><path d="M0 -90 Q12 -72 15 -58 L-15 -58 Q-12 -72 0 -90Z" fill="#E4572E"/><circle cx="0" cy="-20" r="9" fill="#5BB6FF"/><path d="M-22 30 L-42 56 L-22 12Z M22 30 L42 56 L22 12Z" fill="#E4572E"/><path d="M-12 30 L0 ${70 + fl * 50} L12 30Z" fill="#FFB020"/><path d="M-6 30 L0 ${52 + fl * 30} L6 30Z" fill="#FFF3C4"/></g>`;
const orbiter = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-16" y="-14" width="32" height="28" rx="4" fill="#E0B84C"/><rect x="-62" y="-6" width="40" height="12" fill="#2C5DA8"/><rect x="22" y="-6" width="40" height="12" fill="#2C5DA8"/><circle cx="0" cy="-20" r="5" fill="#ddd"/></g>`;
const lander = (x, y, s, rot, flame) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M-30 -28 L30 -28 L38 14 L-38 14Z" fill="#E0B84C"/><rect x="-22" y="-44" width="44" height="16" rx="3" fill="#cfd3dc"/><rect x="-58" y="-40" width="32" height="9" fill="#2C5DA8"/><rect x="26" y="-40" width="32" height="9" fill="#2C5DA8"/><path d="M-30 14 L-52 42 M30 14 L52 42" stroke="#9aa0ad" stroke-width="6" fill="none"/><path d="M-60 44 H-44 M44 44 H60" stroke="#9aa0ad" stroke-width="6"/>${flame > 0 ? `<path d="M-14 14 L0 ${14 + 70 * flame} L14 14Z" fill="#FFB020"/><path d="M-7 14 L0 ${14 + 40 * flame} L7 14Z" fill="#FFF3C4"/>` : ''}</g>`;
const roverD = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-26" y="-22" width="52" height="18" rx="3" fill="#cfd3dc"/><rect x="-18" y="-34" width="36" height="12" fill="#2C5DA8"/><circle cx="-18" cy="0" r="9" fill="#333"/><circle cx="0" cy="0" r="9" fill="#333"/><circle cx="18" cy="0" r="9" fill="#333"/></g>`;
const dust = (x, y, p) => { let s = ''; for (let i = 0; i < 14; i++) { const a = Math.PI * (1 + i / 13), d = 30 + 120 * p * (.6 + (i % 3) * .25); s += `<circle cx="${x + Math.cos(a) * d * 1.6}" cy="${y + Math.sin(a) * d * .45}" r="${10 + 14 * p}" fill="#bdb8aa" opacity="${.7 * (1 - p)}"/>`; } return s; };
const kid = (x, y) => `<g transform="translate(${x},${y})"><circle cx="0" cy="-46" r="14" fill="#C68642"/><rect x="-12" y="-32" width="24" height="34" rx="6" fill="#E4572E"/><rect x="-10" y="2" width="8" height="22" fill="#2b2b2b"/><rect x="2" y="2" width="8" height="22" fill="#2b2b2b"/><rect x="6" y="-22" width="26" height="18" rx="2" fill="#fff"/><rect x="18" y="-22" width="2" height="18" fill="#8aa"/></g>`;
const school = (x, y, lit) => `<g transform="translate(${x},${y})"><rect x="-120" y="-110" width="240" height="110" fill="#E8D9B0"/><path d="M-140 -110 L0 -190 L140 -110Z" fill="#B23A48"/><rect x="-24" y="-60" width="48" height="60" fill="#6b4a2b"/>${[-90, 60].map((wx) => `<rect x="${wx}" y="-86" width="34" height="34" fill="${lit ? '#FFE27A' : '#9bb'}"/>`).join('')}<rect x="-2" y="-230" width="4" height="44" fill="#ddd"/><path d="M2 -230 L40 -218 L2 -206Z" fill="#FF9933"/></g>`;
const palm = (x, y) => `<g transform="translate(${x},${y})"><path d="M0 0 Q-8 -90 6 -170" stroke="#7a4a21" stroke-width="12" fill="none"/>${[-70, -35, 0, 35, 70].map((a) => `<path d="M6 -170 Q${6 + a} -${200 - Math.abs(a) * .3} ${6 + a * 1.6} -${150 - Math.abs(a) * .2}" stroke="#2F8F4E" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
const trainM = (x) => `<g transform="translate(${x},760)"><rect x="0" y="-40" width="64" height="40" rx="8" fill="#E4572E"/><rect x="40" y="-34" width="18" height="14" rx="3" fill="#bfe6ff"/>${[1, 2, 3].map((i) => `<rect x="${-i * 72}" y="-40" width="66" height="40" rx="6" fill="#2B8A3E"/><rect x="${-i * 72 + 8}" y="-30" width="14" height="12" fill="#bfe6ff"/><rect x="${-i * 72 + 30}" y="-30" width="14" height="12" fill="#bfe6ff"/>`).join('')}<circle cx="14" cy="2" r="8" fill="#222"/><circle cx="46" cy="2" r="8" fill="#222"/></g>`;
function moonScene(tr, cur, lp) {
  let g = mSky(tr), chip = '';
  const e = eio(lp);
  if (cur === 0) { g += moonDisc(540, 520, 260) + rocket(240 + 230 * e, 880 - 400 * e, .9, 14, .5 + .5 * Math.sin(tr * 25)); chip = '🌕 நிலவுக்குப் போன தமிழர்கள்'; }
  else if (cur === 1) { g += moonDisc(730, 330, 110) + ground(800, '#2d5a3a') + palm(700, 830) + school(330, 800, true) + kid(520 + 20 * Math.sin(tr), 830); chip = '🏫 கோத்தவாடி · கோவை மாவட்டம்'; }
  else if (cur === 2) { const a = lp * Math.PI * 2.4 + 2.2, ox = 500 + 330 * Math.cos(a), oy = 580 + 110 * Math.sin(a), back = Math.sin(a) < 0, orb = orbiter(ox, oy, .8 * (back ? .8 : 1.1)); g += `<ellipse cx="500" cy="580" rx="330" ry="110" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 12" opacity=".5"/>` + (back ? orb : '') + moonDisc(500, 580, 200) + (back ? '' : orb); chip = `🛰 சந்திரயான்-1 · ${Math.round(2004 + 4 * e)}`; }
  else if (cur === 3) { const imp = seg(lp, .55, .6), fall = eio(clamp(lp / .58)); g += earthD(210, 290, 60) + ground(800) + lander(500 + 20 * fall, 260 + 500 * fall, 1.5, 6 + 70 * seg(lp, .15, .58), imp > 0 ? 0 : .5); if (lp > .56) g += dust(520, 800, seg(lp, .56, 1)) + `<circle cx="520" cy="780" r="${160 * (1 - seg(lp, .56, .8))}" fill="#FF6B3D" opacity="${.6 * (1 - seg(lp, .56, .8))}"/>`; chip = '📉 2019 · சந்திரயான்-2'; }
  else if (cur === 4) { const st = lp < .34 ? 0 : lp < .67 ? 1 : 2; g += moonDisc(740, 320, 100) + ground(800, '#33384a') + `<rect x="100" y="770" width="800" height="8" fill="#777"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="${110 + i * 68}" y="778" width="26" height="10" fill="#5a4a3a"/>`).join('') + trainM(-320 + 1400 * e) + school(330, 740, true).replace('#E8D9B0', '#d9c9a0'); g += `<text x="500" y="520" text-anchor="middle" font-size="150">${['🚆', '📘', '🎓'][st]}</text>`; chip = ['🚉 விழுப்புரம் ரயில்வே பள்ளி', '📘 டிப்ளமோ படிப்பு', '🎓 IIT மெட்ராஸ் PhD'][st]; }
  else { const land = lp > .62 || cur === 6, d = cur === 5 ? eio(clamp(lp / .62)) : 1, fl = cur === 5 && lp < .62 ? (1 - .6 * d) : 0, ly = 270 + 440 * d, rx = cur === 5 ? 500 + 190 * eio(seg(lp, .8, 1)) : 690 + 40 * Math.sin(tr * .8); g += earthD(210, 290, 62) + ground(800) + lander(480, ly, 1.5, 0, fl) + (cur === 5 && lp > .6 ? dust(480, 790, seg(lp, .6, .85)) : '') + (land ? roverD(rx, 782, 1.3) : '');
    if (cur === 6) for (let i = 0; i < 8; i++) g += `<text x="${200 + i * 85}" y="${420 + 50 * Math.sin(tr * 2 + i)}" font-size="${30 + (i % 3) * 8}" opacity="${.5 + .5 * Math.sin(tr * 3 + i)}">✨</text>`; chip = cur === 5 ? '🇮🇳 23 ஆகஸ்ட் 2023' : '🌕 கனவு + உழைப்பு'; }
  return [g, chip];
}
window.render = (tr) => {
  tf(brand, 0, 0, 1, 1); prog.style.transform = `scaleX(${clamp(tr / T)})`;
  let cur = 0; for (let i = 0; i < nB; i++) if (tr >= times[i][0]) cur = i;
  const [s0, s1] = times[cur], lp = clamp((tr - s0) / Math.max(.1, s1 - s0)), b = B[cur], mode = SCENE[Math.min(cur, 6)] || 'new';
  const last = cur === nB - 1;
  if (PIC) { renderPics(tr, cur, lp); chip.textContent = ''; tf(chip, 0, 0, 1, 0); }
  let g = '', chipTxt = b.tag || '';
  if (C.scene === 'chandrayaan') { const r = moonScene(tr, cur, lp); g = r[0]; chipTxt = r[1]; } else {
  const dawn = mode === 'swap' || mode === 'new';
  g += sky(dawn) + sun(tr, dawn) + cloud(((tr * 14) % 1300) - 150, 120, 1.1) + cloud(((tr * 9 + 500) % 1300) - 150, 220, .8) + sea(tr) + land();
  if (mode === 'train') { g += oldBridge(1, 0, 1) + train(-300 + 1500 * eio(clamp((tr - 0.3) / 7)), '#E4572E') + ship(300 + 200 * Math.sin(tr), tr); chipTxt = cur === 0 ? 'கடல் மேல ரயில் 🚆' : 'பாம்பன் பாலம்'; }
  if (mode === 'build') { const p = eio(lp); g += oldBridge(p, 0, 1); const yr = Math.round(1911 + 3 * p); chipTxt = `🏗 ${yr}`; }
  if (mode === 'old') { const o = bump(lp); g += oldBridge(1, o, 1) + people(16, tr) + ship(-120 + 1240 * eio(lp), tr); chipTxt = `✂️ 16 பேர் · ⏱ ${Math.round(45 * eio(lp))} / 45 நிமிடம்`; }
  if (mode === 'swap') { const q = eio(lp); g += oldBridge(1, 0, 1 - .7 * q) + newBridge(q, 0, q); chipTxt = '📅 6 ஏப்ரல் 2025'; }
  if (mode === 'new') { const l = bump(lp); g += newBridge(1, cur === 5 ? l : 0, 1) + (cur === 5 ? ship(-120 + 1240 * eio(lp), tr) : train(-300 + 1500 * eio(lp), '#2B8A3E')); if (cur === 5 && l > .85) g += arrowV(612, DECK - 170 + 2, DECK, '17 மீ'); chipTxt = cur === 5 ? '⬆️ 72.5 மீ தூக்கு பகுதி' : 'புதிய பாலம் ✨'; }
  }
  if (!PIC) { sv.innerHTML = g; chip.textContent = chipTxt; tf(chip, 0, 0, 1, chipTxt ? 1 : 0); }
  const bp = eoBack(seg(tr, s0, s0 + .35)); if (st.textContent !== b.sub) st.textContent = b.sub;
  tf(card, 0, (1 - bp) * 36, .97 + .03 * bp, clamp(bp));
  tf(src, 0, 0, 1, last ? 0 : 1);
  const ci = eoBack(seg(tr, s0 + .2, s0 + .9)); tf(cta, 0, (1 - ci) * 50, 1 + (last ? .03 * Math.sin(tr * 6) : 0), last ? clamp(ci) : 0);
  tf(foot, 0, 0, 1, 1);
};
