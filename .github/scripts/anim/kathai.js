// "Kathai" (story) Reel: a friendly teacher character explains ONE trick step by step on a chalkboard, like a short story.
// Runs INSIDE headless Chrome. window.render(seconds) draws one frame (deterministic).
// CFG: { palette, nom, k, tool, hook, beats:[{text, line?, w}], vis:'race'|'atoms'|'', icon }
// beats[0] = the question, beats[1..n-2] = the steps (each adds a chalk line), beats[n-1] = the call to action. Beat lengths follow the spoken text (w = characters).
const C = window.CFG, K = C.k || 1;
const root = document.getElementById('root');
root.style.background = `linear-gradient(165deg,${C.palette[0]} 0%,${C.palette[1]} 55%,${C.palette[2]} 100%)`;
const GOLD = '#FFD54A', INK = '#14182b';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo3 = (x) => 1 - Math.pow(1 - x, 3);
const eoBack = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const mk = (html, css) => { const d = document.createElement('div'); d.className = 'abs'; d.innerHTML = html || ''; Object.assign(d.style, css || {}); root.appendChild(d); return d; };
const tf = (e, x, y, s = 1, o = 1) => { e.style.transform = `translate(${x}px,${y}px) scale(${s})`; e.style.opacity = o; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = C.nom * K;                                   // total real seconds
const B = C.beats, nB = B.length, SUM = B.reduce((a, b) => a + b.w, 0);
const T0 = 0.4, T1 = T - 0.9;                          // speech runs inside this window
let acc = 0; const times = B.map((b) => { const s = T0 + (acc / SUM) * (T1 - T0); acc += b.w; return [s, T0 + (acc / SUM) * (T1 - T0)]; });
window.DUR = T;

// ---------- teacher (original drawing) ----------
const teacher = (open, happy) => `<svg width="400" height="560" viewBox="0 0 400 560" overflow="visible">
  <rect x="70" y="330" width="260" height="230" rx="60" fill="#3B6FE0"/><path d="M175 330 L225 330 L238 470 L200 505 L162 470 Z" fill="#fff"/>
  <ellipse cx="200" cy="215" rx="132" ry="146" fill="#F2B98A"/><ellipse cx="68" cy="225" rx="22" ry="32" fill="#F2B98A"/><ellipse cx="332" cy="225" rx="22" ry="32" fill="#F2B98A"/>
  <path d="M66 165 Q80 48 200 44 Q320 48 334 165 Q285 100 200 102 Q115 100 66 165Z" fill="#1c1c24"/>
  <circle cx="148" cy="205" r="40" fill="#fff" stroke="#14182b" stroke-width="9"/><circle cx="252" cy="205" r="40" fill="#fff" stroke="#14182b" stroke-width="9"/><path d="M188 203 H212" stroke="#14182b" stroke-width="9"/>
  ${happy ? '<path d="M126 208 Q148 186 170 208" stroke="#14182b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M230 208 Q252 186 274 208" stroke="#14182b" stroke-width="9" fill="none" stroke-linecap="round"/>' : '<circle cx="152" cy="207" r="12" fill="#14182b"/><circle cx="248" cy="207" r="12" fill="#14182b"/>'}
  <path d="M112 150 L176 146" stroke="#1c1c24" stroke-width="10" stroke-linecap="round"/><path d="M224 146 L288 150" stroke="#1c1c24" stroke-width="10" stroke-linecap="round"/>
  <path d="M200 225 Q188 258 206 260" stroke="#c98a62" stroke-width="8" fill="none" stroke-linecap="round"/>
  ${open ? '<ellipse cx="200" cy="300" rx="34" ry="30" fill="#5a1a1a"/><ellipse cx="200" cy="316" rx="20" ry="11" fill="#e57373"/>' : '<path d="M160 296 Q200 330 240 296" stroke="#5a2d1a" stroke-width="10" fill="none" stroke-linecap="round"/>'}
</svg>`;
const tClosed = teacher(false, false), tOpen = teacher(true, false), tHappy = teacher(false, true);

// ---------- layers ----------
const dots = [0, 1, 2, 3, 4, 5].map((i) => mk('', { width: 120 + i * 40 + 'px', height: 120 + i * 40 + 'px', borderRadius: '50%', background: 'rgba(255,255,255,.05)', left: (i * 170) % 900 + 'px', top: (i * 310) % 1700 + 'px' }));
const brand = mk(`<div style="display:flex;align-items:center;gap:18px;justify-content:center"><div style="width:68px;height:68px;border-radius:18px;background:linear-gradient(135deg,${GOLD},#C98F1E);color:${INK};font:900 28px/68px Inter,sans-serif;text-align:center">PDF</div><div style="font:800 44px Inter,sans-serif">PDF Tools <span style="color:${GOLD}">India</span></div></div>`, { left: '0', top: '60px', width: '1080px' });
const prog = mk('', { left: '0', top: '0', width: '1080px', height: '14px', background: GOLD, transformOrigin: '0 50%' });
const bubble = mk('<div id="bt"></div>', { left: '50px', top: '170px', width: '980px', minHeight: '250px', background: '#fff', color: INK, borderRadius: '44px', padding: '34px 44px', boxShadow: '0 16px 0 rgba(0,0,0,.25)', fontWeight: 800, fontSize: '46px', lineHeight: 1.32, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' });
const tail = mk(`<svg width="120" height="80"><path d="M10 0 L110 0 L40 80 Z" fill="#fff"/></svg>`, { left: '120px', top: '412px' });
const BOARD_TOP = 470, BOARD_H = 700;
const board = mk('', { left: '40px', top: BOARD_TOP + 'px', width: '1000px', height: BOARD_H + 'px', background: 'linear-gradient(160deg,#1f4a33,#15331f)', border: '14px solid #8b5a2b', borderRadius: '30px', boxShadow: '0 20px 40px rgba(0,0,0,.45)' });
const lineEls = B.map((b, i) => (b.line ? mk(`<div style="display:inline-block">${esc(b.line)}</div>`, { left: '60px', width: '960px', textAlign: 'center', color: '#fff', fontFamily: "Inter,'Noto Sans Tamil',sans-serif", fontWeight: 900, fontSize: (b.line.length > 16 ? 54 : 78) + 'px', lineHeight: 1.2, textShadow: '0 4px 0 rgba(0,0,0,.35)' }) : null));
const shown = B.map((b, i) => (b.line ? i : -1)).filter((i) => i >= 0);
// visuals (optional)
const vis = mk('', { left: '70px', top: BOARD_TOP + 440 + 'px', width: '940px', height: '210px' });
if (C.vis === 'race') vis.innerHTML = `<div style="font:700 36px 'Noto Sans Tamil',sans-serif;color:#cfe">⚡ ஒளி</div><div style="height:26px;background:rgba(255,255,255,.15);border-radius:13px;margin:6px 0 22px;position:relative"><div id="rl" style="position:absolute;left:0;top:-8px;width:42px;height:42px;border-radius:50%;background:${GOLD};box-shadow:0 0 30px ${GOLD}"></div></div><div style="font:700 36px 'Noto Sans Tamil',sans-serif;color:#cfe">🔊 ஒலி</div><div style="height:26px;background:rgba(255,255,255,.15);border-radius:13px;margin:6px 0;position:relative"><div id="rs" style="position:absolute;left:0;top:-8px;width:42px;height:42px;border-radius:50%;background:#7dd3fc"></div></div>`;
if (C.vis === 'atoms') vis.innerHTML = `<svg width="940" height="260" viewBox="0 0 940 260"><g id="atoms"><circle cx="470" cy="150" r="78" fill="#ef4444"/><text x="470" y="175" font-size="70" font-weight="900" fill="#fff" text-anchor="middle">O</text><circle id="h1" cx="360" cy="80" r="46" fill="#60a5fa"/><text x="360" y="98" font-size="50" font-weight="900" fill="#fff" text-anchor="middle">H</text><circle id="h2" cx="580" cy="80" r="46" fill="#60a5fa"/><text x="580" y="98" font-size="50" font-weight="900" fill="#fff" text-anchor="middle">H</text></g></svg>`;
const cta = mk(`<div style="font-weight:700;font-size:36px;opacity:.9">இதைப் பயிற்சி செய்ய</div><div style="font-weight:900;font-size:56px;color:${GOLD};line-height:1.2;margin:6px 0">${C.icon || '🛠'} ${esc(C.tool)}</div><div style="display:inline-block;background:${GOLD};color:${INK};border-radius:16px;padding:10px 26px;font:900 44px Inter,sans-serif">pdftoolsindia.com</div>`, { left: '420px', top: '1290px', width: '620px', textAlign: 'center', background: 'rgba(0,0,0,.38)', border: `3px solid ${GOLD}`, borderRadius: '30px', padding: '24px 18px' });
const who = mk(tClosed, { left: '10px', top: '1240px', width: '400px' });
const foot = mk('தினமும் ஒரு கதை · Follow செய்யுங்கள்', { left: '0', top: '1830px', width: '1080px', textAlign: 'center', fontWeight: 700, fontSize: '36px', opacity: '.85' });
const btxt = bubble.querySelector('#bt');
let lastWho = '';

window.render = (tr) => {
  dots.forEach((d, i) => tf(d, Math.sin(tr * .3 + i) * 20, Math.cos(tr * .25 + i) * 20, 1, 1));
  tf(brand, 0, 0, 1, 1); prog.style.transform = `scaleX(${clamp(tr / T)})`;
  let cur = 0; for (let i = 0; i < nB; i++) if (tr >= times[i][0]) cur = i;
  const b = B[cur], [s0, s1] = times[cur];
  const talking = tr >= T0 && tr < s1 - 0.12 && tr >= s0;
  const state = (cur === nB - 1 && tr > s0 + 0.6 && !talking) ? 'happy' : (talking && Math.floor(tr * 7) % 2 === 0 ? 'open' : 'closed');
  if (state !== lastWho) { who.innerHTML = state === 'open' ? tOpen : state === 'happy' ? tHappy : tClosed; lastWho = state; }
  tf(who, 0, Math.sin(tr * 3) * (talking ? 7 : 3), 1, 1);
  const bp = eoBack(seg(tr, s0, s0 + 0.35)); const bt = b.text;
  if (btxt.textContent !== bt) btxt.textContent = bt;
  tf(bubble, 0, (1 - bp) * -30, 0.96 + 0.04 * bp, clamp(bp));
  tf(tail, 0, 0, 1, 1);
  // chalk lines: stacked from the top of the board, the newest one bright
  const lastShown = shown.filter((i) => tr >= times[i][0]); const hasVis = !!C.vis; const slot = hasVis ? 98 : 150;
  lineEls.forEach((el, i) => {
    if (!el) return; const idx = shown.indexOf(i); const on = tr >= times[i][0];
    const p = eoBack(seg(tr, times[i][0], times[i][0] + 0.4)); const isNow = lastShown.length && lastShown[lastShown.length - 1] === i;
    const final = i === shown[shown.length - 1];
    el.style.top = BOARD_TOP + 40 + idx * slot + 'px'; el.style.color = final && on ? GOLD : '#fff';
    tf(el, 0, (1 - p) * 40, 0.9 + 0.1 * p, on ? (isNow ? 1 : 0.62) : 0);
  });
  if (C.vis === 'race') { const f = clamp(seg(tr, times[Math.min(2, nB - 2)][0], T - 2.2)); const l = $id('rl'), sEl = $id('rs'); if (l) l.style.left = (f > 0 ? 940 - 42 : 0) * Math.min(1, f * 14) + 'px'; if (sEl) sEl.style.left = (940 - 42) * f * 0.12 + 'px'; }
  if (C.vis === 'atoms') { const f = eo3(seg(tr, times[Math.min(2, nB - 2)][0], times[Math.min(2, nB - 2)][0] + 0.8)); const h1 = $id('h1'), h2 = $id('h2'); if (h1) { h1.setAttribute('cx', 360 + 70 * (1 - f)); h1.setAttribute('cy', 80 + 60 * (1 - f)); } if (h2) { h2.setAttribute('cx', 580 - 70 * (1 - f)); h2.setAttribute('cy', 80 + 60 * (1 - f)); } }
  tf(vis, 0, 0, 1, hasVis ? seg(tr, times[Math.min(1, nB - 2)][0], times[Math.min(1, nB - 2)][0] + 0.4) : 0);
  const ctaIn = eoBack(seg(tr, times[nB - 2][0] + 0.2, times[nB - 2][0] + 0.8));
  tf(cta, 0, (1 - ctaIn) * 50, 1 + (cur === nB - 1 ? 0.04 * Math.sin(tr * 6) : 0), clamp(ctaIn));
  tf(foot, 0, 0, 1, 1);
};
function $id(id) { return document.getElementById(id); }
