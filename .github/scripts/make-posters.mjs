// Builds one branded 1080x1350 poster per tool -> images/posters/<id>.jpg (used by the daily Facebook / Instagram / Telegram post).
// Run:  node .github/scripts/make-posters.mjs [id id ...]     (needs playwright-core + chromium; fonts come from fonts/)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import vm from 'node:vm';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('playwright-core')); }
const src = fs.readFileSync('cloudflare/src/promo-catalog.js', 'utf8');
const CATALOG = new Function(src.replace('export const CATALOG =', 'return ') )();
const logo = fs.readFileSync('logo.svg', 'utf8').replace(/<svg /, '<svg width="100%" height="100%" ');
const b64 = (f) => fs.readFileSync(f).toString('base64');
const ff = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${b64(f)}) format('woff2')}`;
const FONTS = ff('Noto Sans Tamil', 'fonts/noto-sans-tamil-500.woff2', 500) + ff('Noto Sans Tamil', 'fonts/noto-sans-tamil-800.woff2', 800);
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

function html(t) {
  const photo = fs.existsSync(`images/tools/${t.id}.jpg`) ? `data:image/jpeg;base64,${b64(`images/tools/${t.id}.jpg`)}` : '';
  const c = /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#28407F';
  const title = t.ta || t.name; const big = title.length > 22 ? 70 : title.length > 14 ? 82 : 100;
  const hero = photo
    ? `<div class="hero" style="background-image:url(${photo})"></div><div class="fade"></div><div class="ico small">${t.icon}</div>`
    : `<div class="hero plain"><div class="ico">${t.icon}</div></div>`;
  return `<!doctype html><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Noto Sans Tamil','Liberation Sans','DejaVu Sans','Noto Color Emoji',sans-serif;color:#fff;background:linear-gradient(170deg,${c} 0%,${shade(c, .42)} 100%);position:relative}
.hero{position:absolute;left:0;top:0;width:1080px;height:500px;background-size:cover;background-position:center}
.hero.plain{display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.28),rgba(255,255,255,0) 62%)}
.hero.plain .ico{font-size:250px;filter:drop-shadow(0 18px 30px rgba(0,0,0,.35))}
.fade{position:absolute;left:0;top:200px;width:1080px;height:301px;background:linear-gradient(180deg,rgba(0,0,0,0),${shade(c, .78)} 96%)}
.ico.small{position:absolute;right:46px;top:380px;font-size:110px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}
.brand{position:absolute;left:44px;top:40px;display:flex;align-items:center;gap:16px;background:rgba(10,14,30,.62);border-radius:999px;padding:10px 28px 10px 12px;font-weight:800;font-size:34px}
.brand i{width:56px;height:56px;display:block}
.body{position:absolute;left:56px;right:56px;top:500px;height:500px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}
.free{display:inline-block;background:#FFB347;color:#1b2340;font-weight:800;font-size:34px;border-radius:999px;padding:4px 30px;margin-bottom:16px}
h1{font-weight:800;font-size:${big}px;line-height:1.2;text-shadow:0 6px 0 rgba(0,0,0,.28)}
.en{font-weight:500;font-size:36px;opacity:.9;margin-top:4px;letter-spacing:.5px}
.desc{font-weight:500;font-size:42px;line-height:1.35;margin-top:18px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.chips{position:absolute;left:0;right:0;top:1010px;display:flex;justify-content:center;gap:16px}
.chips span{background:rgba(255,255,255,.17);border:3px solid rgba(255,255,255,.45);border-radius:999px;padding:8px 26px;font-weight:800;font-size:33px}
.cta{position:absolute;left:90px;right:90px;top:1100px;background:#fff;color:${shade(c, .55)};border-radius:28px;padding:20px 10px;text-align:center;font-weight:800;font-size:56px;box-shadow:0 10px 0 rgba(0,0,0,.3)}
.cta small{display:block;font-size:30px;font-weight:500;color:#444;margin-top:2px}
.foot{position:absolute;left:0;right:0;bottom:34px;text-align:center;font-weight:500;font-size:30px;opacity:.85}
</style>${hero}<div class="brand"><i>${logo}</i>PDF Tools India</div>
<div class="body"><div class="free">${t.paid ? 'AI கருவி · சில credits' : 'முழுக்க இலவசம்'}</div><h1>${esc(title)}</h1><div class="en">${esc(t.name)}</div><div class="desc">${esc(t.taDesc || t.desc)}</div></div>
<div class="chips"><span>Login வேண்டாம்</span><span>Phone-லேயே</span><span>பாதுகாப்பு</span></div>
<div class="cta">👉 pdftoolsindia.com<small>இப்போதே இலவசமாகப் பயன்படுத்துங்கள்</small></div>
<div class="foot">Files உங்கள் device-லேயே இருக்கும் · Facebook · Instagram · YouTube</div>`;
}

const only = process.argv.slice(2);
const list = only.length ? CATALOG.filter((t) => only.includes(t.id)) : CATALOG;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
for (const t of list) {
  await p.setContent(html(t), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `images/posters/${t.id}.jpg`, type: 'jpeg', quality: 82 });
}
await b.close(); console.log(`posters: ${list.length}`);
