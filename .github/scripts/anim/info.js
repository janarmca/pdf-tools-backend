// "Did you know?" Reel: one fact, then three steps in the matching tool. Runs INSIDE headless Chrome. window.render(seconds) draws one frame (deterministic).
// CFG: { palette, nom, k, hook, fact, note, toolName, steps:[3], badges:[3], subs:[[from,to,text]] }
const C = window.CFG, K = C.k || 1;
const root = document.getElementById('root');
const GOLD = '#FFD54A', INK = '#14182b';
root.style.background = `linear-gradient(165deg,${C.palette[0]} 0%,${C.palette[1]} 55%,${C.palette[2]} 100%)`;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo3 = (x) => 1 - Math.pow(1 - x, 3);
const mk = (html, css) => { const d = document.createElement('div'); d.className = 'abs'; d.innerHTML = html || ''; Object.assign(d.style, css || {}); root.appendChild(d); return d; };
const tf = (e, x, y, s = 1, o = 1) => { e.style.transform = `translate(${x}px,${y}px) scale(${s})`; e.style.opacity = o; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const rings = [0, 1, 2].map((i) => mk('', { width: 900 + i * 380 + 'px', height: 900 + i * 380 + 'px', left: 540 - (450 + i * 190) + 'px', top: 1500 - (450 + i * 190) + 'px', borderRadius: '50%', border: '2px solid rgba(232,185,74,.10)' }));
const brand = mk(`<div style="display:flex;align-items:center;gap:22px;justify-content:center"><div style="width:84px;height:84px;border-radius:22px;background:linear-gradient(135deg,${GOLD},#C98F1E);color:${INK};font:900 34px/84px Inter,sans-serif;text-align:center">PDF</div><div style="font:800 52px Inter,sans-serif;letter-spacing:1px">PDF Tools <span style="color:${GOLD}">India</span></div></div><div style="height:3px;width:420px;margin:26px auto 0;background:linear-gradient(90deg,transparent,${GOLD},transparent)"></div>`, { left: '0', top: '90px', width: '1080px' });
const prog = mk('', { left: '0', top: '0', width: '1080px', height: '14px', background: GOLD, transformOrigin: '0 50%' });
const kicker = mk(`<div style="display:inline-block;border:2px solid ${GOLD};color:${GOLD};border-radius:999px;padding:10px 36px;font-weight:800;font-size:40px">💡 இது தெரியுமா?</div>`, { left: '0', top: '290px', width: '1080px', textAlign: 'center' });
const hookSize = C.hook.length > 26 ? 78 : C.hook.length > 18 ? 88 : 108;
const hook = mk(esc(C.hook), { left: '60px', top: '400px', width: '960px', textAlign: 'center', fontWeight: 900, fontSize: hookSize + 'px', lineHeight: 1.18, color: GOLD, textShadow: '0 8px 0 rgba(0,0,0,.35)' });
const factSize = C.fact.length > 130 ? 50 : C.fact.length > 105 ? 54 : C.fact.length > 80 ? 60 : 68;
const card = mk(`<div style="width:960px;background:#F8FAFC;color:${INK};border-radius:36px;box-shadow:0 30px 70px rgba(0,0,0,.45);padding:46px 50px;border-left:16px solid ${GOLD}"><div style="font-weight:800;font-size:${factSize}px;line-height:1.38">${esc(C.fact)}</div>${C.note ? `<div style="margin-top:26px;font-weight:600;font-size:34px;color:#475569">ℹ️ ${esc(C.note)}</div>` : ''}</div>`, { left: '60px', top: '780px' });
const cardBottom = 780 + card.offsetHeight;
const icon = mk(`<div style="font-size:${cardBottom > 1360 ? 190 : 250}px;line-height:1;filter:drop-shadow(0 20px 30px rgba(0,0,0,.4))">${C.icon || '🛠'}</div>`, { left: '0', top: Math.min(1500, Math.max(1390, cardBottom + 30)) + 'px', width: '1080px', textAlign: 'center' });
// tool part
const strip = mk(`<div style="display:inline-block;background:rgba(0,0,0,.35);border:3px solid ${GOLD};border-radius:999px;padding:16px 40px;font-weight:800;font-size:44px;max-width:960px">🛠 <span style="color:${GOLD}">${esc(C.toolName)}</span> tool</div>`, { left: '0', top: '300px', width: '1080px', textAlign: 'center' });
const rows = C.steps.map((s, i) => mk(`<div style="display:flex;align-items:center;gap:26px;background:#F8FAFC;color:${INK};border-radius:30px;padding:40px 38px;box-shadow:0 12px 0 rgba(0,0,0,.25)"><div style="min-width:104px;height:104px;border-radius:50%;background:${GOLD};font:900 64px/104px Inter,sans-serif;text-align:center">${i + 1}</div><div style="font-weight:800;font-size:${s.length > 26 ? 52 : 58}px;line-height:1.25">${esc(s)}</div></div>`, { left: '90px', top: '480px', width: '900px' }));
const done = mk(`<div style="display:inline-block;background:#16A34A;color:#fff;border-radius:999px;padding:20px 50px;font-weight:800;font-size:48px;box-shadow:0 12px 30px rgba(0,0,0,.4)">✓ உடனே முடிந்தது!</div>`, { left: '0', top: '1360px', width: '1080px', textAlign: 'center' });
const badges = C.badges.map((b) => mk(`<div style="display:inline-block;border:2px solid ${GOLD};color:${GOLD};border-radius:999px;padding:14px 32px;font-weight:700;font-size:40px;white-space:nowrap">✓ ${esc(b)}</div>`, { left: '0', top: '1280px', width: '1080px', textAlign: 'center' }));
const cta = mk(`<div style="text-align:center"><div style="font-weight:700;font-size:46px;opacity:.9">தினமும் ஒரு புதிய தகவல்</div><div style="margin-top:28px;display:inline-block;background:linear-gradient(135deg,${GOLD},#C98F1E);color:${INK};font:900 72px/1 Inter,sans-serif;border-radius:24px;padding:30px 54px">pdftoolsindia.com</div><div style="margin-top:28px;font-weight:700;font-size:42px;opacity:.9">👉 Save · Share · Follow செய்யுங்கள்</div></div>`, { left: '0', top: '640px', width: '1080px' });
const sub = mk('', { left: '60px', top: '1740px', width: '960px', textAlign: 'center', fontWeight: 700, fontSize: '48px', lineHeight: 1.3, textShadow: '0 2px 10px rgba(0,0,0,.8)' });
window.DUR = C.nom * K;

window.render = (tReal) => {
  const t = tReal / K;
  rings.forEach((r, i) => tf(r, 0, 0, 1 + Math.sin(t * .6 + i) * .03, 1));
  tf(brand, 0, (1 - eo3(seg(t, 0, .6))) * -40, 1, seg(t, 0, .6));
  prog.style.transform = `scaleX(${clamp(t / 16.8)})`;
  const outA = seg(t, 7.2, 7.7);                      // fact part leaves, tool part arrives
  const pop = 1 + .10 * Math.max(0, 1 - t / .35);
  tf(kicker, 0, 0, 1, seg(t, 0, .3) * (1 - outA));
  tf(hook, 0, 0, pop, 1 - outA);
  tf(icon, 0, Math.sin(t * 2) * 14, 1 + .04 * Math.sin(t * 3), seg(t, 2.4, 3.0) * (1 - seg(t, 7.2, 7.6)));
  const c = eo3(seg(t, 1.9, 2.6)); tf(card, 0, (1 - c) * 70 - outA * 40, 1, c * (1 - outA));
  tf(strip, 0, (1 - eo3(seg(t, 7.7, 8.3))) * 30, 1, seg(t, 7.7, 8.3) * (1 - seg(t, 14.0, 14.3)));
  rows.forEach((r, i) => { const a0 = 9.5 + i * 1.6, p = eo3(seg(t, a0, a0 + .45)); tf(r, 0, i * 280 + (1 - p) * 40, 1, p * (1 - seg(t, 14.0, 14.3))); });
  tf(done, 0, (1 - eo3(seg(t, 13.3, 13.8))) * 24, 1, seg(t, 13.3, 13.8) * (1 - seg(t, 14.0, 14.3)));
  badges.forEach((b, i) => { const a0 = 14.3 + i * .35, p = eo3(seg(t, a0, a0 + .35)); tf(b, 0, i * 100 + (1 - p) * 30, 1, p * (t > 14.2 ? 1 : 0)); });
  const cc = eo3(seg(t, 14.3, 14.9)); tf(cta, 0, (1 - cc) * 40, 1, cc);
  const cur = C.subs.find((s) => t >= s[0] && t < s[1]);
  sub.innerHTML = cur ? cur[2] : ''; sub.style.opacity = cur ? Math.min(1, (t - cur[0]) / .25) : 0;
};
