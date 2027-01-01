// Cinematic film OVERLAY (transparent page): the 3D shots are the picture; this draws only the title card, Tamil subtitles, optional note,
// the small top-left "pdftoolsindia.com" watermark (every frame, owner rule) and the end card. Runs INSIDE headless Chrome; window.render(seconds) draws one frame.
// CFG: { nom, k, beats:[{sub, note?, w}], sources, title? }
const C = window.CFG, K = C.k || 1;
const root = document.getElementById('root');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo3 = (x) => 1 - Math.pow(1 - x, 3);
const mk = (html, css) => { const d = document.createElement('div'); d.className = 'abs'; d.innerHTML = html || ''; Object.assign(d.style, css || {}); root.appendChild(d); return d; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = C.nom * K, B = C.beats, SUM = B.reduce((a, b) => a + b.w, 0);
const T0 = 0.4, T1 = T - 0.9;
let acc = 0; const times = B.map((b, i) => { const s = i === 0 ? 0 : T0 + (acc / SUM) * (T1 - T0); acc += b.w; return [s, i === B.length - 1 ? T : T0 + (acc / SUM) * (T1 - T0)]; });
window.DUR = T;
const TXT = "text-shadow:0 0 8px #000,0 3px 0 #000,0 0 28px rgba(0,0,0,.85)";
mk('', { left: '0', top: '0', width: '1080px', height: '1920px', background: 'radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%)' });
const shade = mk('', { left: '0', top: '1180px', width: '1080px', height: '740px', background: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.62))' });
const wm = mk('pdftoolsindia.com', { left: '28px', top: '30px', font: "700 30px 'Inter',sans-serif", color: 'rgba(255,255,255,.82)', letterSpacing: '.5px', textShadow: '0 0 6px #000,0 2px 0 rgba(0,0,0,.7)' });
const title = mk(`<div style="font:800 84px/1.25 'Noto Sans Tamil','Inter',sans-serif;${TXT}">${esc(C.title || 'இடி இடிக்கும்போது\nஇதை மட்டும் செய்யுங்கள் ⚡')}</div>`, { left: '40px', top: '700px', width: '1000px', textAlign: 'center', whiteSpace: 'pre-line' });
const sub = mk('<div id="s"></div>', { left: '40px', top: '1500px', width: '1000px', textAlign: 'center', whiteSpace: 'pre-line', font: "800 68px/1.3 'Noto Sans Tamil','Inter',sans-serif", color: '#fff', textShadow: '0 0 8px #000,0 4px 0 #000,0 0 30px rgba(0,0,0,.9)' });
const note = mk('<div id="n"></div>', { left: '60px', top: '1180px', width: '960px', textAlign: 'center', whiteSpace: 'pre-line', background: 'rgba(255,213,74,.95)', color: '#14182b', borderRadius: '34px', padding: '24px 30px', font: "800 46px/1.35 'Noto Sans Tamil','Inter',sans-serif", boxShadow: '0 10px 0 rgba(0,0,0,.35)' });
const end = mk(`<div style="font:900 74px 'Inter',sans-serif;background:#FFD54A;color:#14182b;border-radius:999px;padding:30px 60px;display:inline-block;box-shadow:0 12px 0 rgba(0,0,0,.35)">pdftoolsindia.com</div><div style="margin-top:34px;font:700 36px 'Noto Sans Tamil','Inter',sans-serif;${TXT}">${esc(C.sources || '')}</div><div style="margin-top:16px;font:700 34px 'Noto Sans Tamil','Inter',sans-serif;${TXT}">Follow செய்யுங்கள் · அடுத்த கதை விரைவில்</div>`, { left: '0', top: '1380px', width: '1080px', textAlign: 'center' });
const set = (e, x, y, o) => { e.style.transform = `translate(${x}px,${y}px)`; e.style.opacity = o; };
const sEl = sub.querySelector('#s'), nEl = note.querySelector('#n');
window.render = (t) => {
  let bi = times.findIndex(([a, b]) => t >= a && t < b); if (bi < 0) bi = t < 0 ? 0 : B.length - 1;
  const [a, b] = times[bi], last = bi === B.length - 1;
  set(wm, 0, 0, seg(t, 0.2, 0.9));
  set(title, 0, (1 - eo3(seg(t, 0.2, 1.1))) * 24, Math.min(seg(t, 0.2, 1.1), 1 - seg(t, 2.4, 3.2)));
  const fi = eo3(seg(t, a + 0.25, a + 0.7)), fo = 1 - seg(t, b - 0.25, b - 0.02);
  const show = t > 3 || bi > 0 ? 1 : 0;
  if (sEl.dataset.i !== String(bi)) { sEl.dataset.i = String(bi); sEl.textContent = B[bi].sub; nEl.textContent = B[bi].note || ''; }
  set(sub, 0, (1 - fi) * 30, last ? 0 : fi * (last ? 1 : Math.max(fo, 0)) * show);
  set(note, 0, (1 - fi) * 20, B[bi].note ? fi * Math.max(fo, 0) : 0);
  set(shade, 0, 0, 1);
  set(end, 0, (1 - eo3(seg(t, a + 0.3, a + 1.0))) * 30, last ? eo3(seg(t, a + 0.3, a + 1.0)) : 0);
};
window.render(0);
