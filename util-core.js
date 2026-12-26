/* util-core.js — pure helpers for: barcode (Code 128 + EAN-13), Roman numerals, CSV/Excel helpers.
 * No network, no storage. Used by category-extra.js and tests/util-core.test.mjs. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.UtilCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- Code 128 (sets B and C; values 0..106, each symbol = bar/space widths summing to 11) ---------- */
  const C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 ' +
    '221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 ' +
    '112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 ' +
    '111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 ' +
    '411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112').split(' ');
  const START_B = 104, START_C = 105, CODE_B = 100, CODE_C = 99, STOP = 106;

  // Returns {ok, values:[...], text} — uses set C for runs of 4+ digits (shorter code), set B otherwise. Printable ASCII 32..126 only.
  function code128Values(text) {
    text = String(text == null ? '' : text);
    if (!text) return { ok: false, code: 'empty' };
    for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); if (c < 32 || c > 126) return { ok: false, code: 'chars', at: i }; }
    const v = []; let i = 0, set = null;
    const digitsAhead = (p) => { let n = 0; while (p + n < text.length && text[p + n] >= '0' && text[p + n] <= '9') n++; return n; };
    while (i < text.length) {
      const d = digitsAhead(i);
      const useC = d >= 4 || (d >= 2 && i === 0 && d === text.length) || (d >= 2 && set === 'C');
      if (useC && d >= 2) {
        if (set !== 'C') { v.push(set === null ? START_C : CODE_C); set = 'C'; }
        const pairs = Math.floor(d / 2); // an odd leftover digit is encoded in set B afterwards
        for (let k = 0; k < pairs; k++) v.push(+text.substr(i + k * 2, 2));
        i += pairs * 2;
      } else {
        if (set !== 'B') { v.push(set === null ? START_B : CODE_B); set = 'B'; }
        v.push(text.charCodeAt(i) - 32); i++;
      }
    }
    let sum = v[0]; for (let k = 1; k < v.length; k++) sum += v[k] * k;
    v.push(sum % 103, STOP);
    return { ok: true, values: v };
  }
  // Module list: array of 0/1 (1 = bar), including the 11-module-wide symbols and 2-module termination bar of STOP.
  function modulesFromPatterns(patterns) {
    const m = []; let bar = true;
    patterns.forEach((p) => { bar = true; for (const ch of p) { for (let k = 0; k < +ch; k++) m.push(bar ? 1 : 0); bar = !bar; } });
    return m;
  }
  function code128Modules(text) {
    const r = code128Values(text); if (!r.ok) return r;
    return { ok: true, values: r.values, modules: modulesFromPatterns(r.values.map((x) => C128[x])) };
  }

  /* ---------- EAN-13 ---------- */
  const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
  const EAN_R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
  const EAN_PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  function eanCheckDigit(d12) { let s = 0; for (let i = 0; i < 12; i++) s += +d12[i] * (i % 2 ? 3 : 1); return (10 - (s % 10)) % 10; }
  // Accepts 12 digits (check digit added) or 13 digits (check digit verified).
  function ean13(digits) {
    const s = String(digits == null ? '' : digits).replace(/[\s-]/g, '');
    if (!/^\d+$/.test(s)) return { ok: false, code: 'digits' };
    if (s.length !== 12 && s.length !== 13) return { ok: false, code: 'length', len: s.length };
    const cd = eanCheckDigit(s);
    if (s.length === 13 && +s[12] !== cd) return { ok: false, code: 'check', expected: cd };
    const full = s.slice(0, 12) + cd, par = EAN_PAR[+full[0]];
    let bits = '101';
    for (let i = 0; i < 6; i++) bits += (par[i] === 'L' ? EAN_L : EAN_G)[+full[i + 1]];
    bits += '01010';
    for (let i = 0; i < 6; i++) bits += EAN_R[+full[i + 7]];
    bits += '101';
    return { ok: true, digits: full, modules: bits.split('').map(Number), indiaNote: /^89[01]/.test(full) };
  }

  /* ---------- Roman numerals (1..3999, standard subtractive form) ---------- */
  const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  function toRoman(n) {
    n = Number(n); if (!Number.isInteger(n) || n < 1 || n > 3999) return { ok: false, code: 'range' };
    let s = ''; for (const [v, r] of ROM) while (n >= v) { s += r; n -= v; }
    return { ok: true, value: s };
  }
  function fromRoman(str) {
    const s = String(str == null ? '' : str).trim().toUpperCase();
    if (!s) return { ok: false, code: 'empty' };
    if (!/^[MDCLXVI]+$/.test(s)) return { ok: false, code: 'chars' };
    let n = 0, i = 0; for (const [v, r] of ROM) while (s.startsWith(r, i)) { n += v; i += r.length; }
    if (i !== s.length || n < 1 || toRoman(n).value !== s) return { ok: false, code: 'form' }; // IIII, VX, IC … are not standard
    return { ok: true, value: n };
  }

  /* ---------- CSV / Excel helpers ---------- */
  function csvField(v, delim) {
    const s = v == null ? '' : String(v);
    return (s.indexOf(delim) >= 0 || /["\r\n]/.test(s)) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  // rows = array of arrays (values already as text). UTF-8 BOM so that Excel shows Tamil correctly.
  function toCsv(rows, delim, bom) {
    delim = delim || ',';
    return (bom === false ? '' : '\ufeff') + rows.map((r) => r.map((v) => csvField(v, delim)).join(delim)).join('\r\n') + '\r\n';
  }
  function detectDelimiter(text) {
    const head = String(text || '').split(/\r?\n/).slice(0, 5).join('\n'); let best = ',', bc = -1;
    [',', ';', '\t', '|'].forEach((d) => { const c = head.split(d).length - 1; if (c > bc) { bc = c; best = d; } });
    return best;
  }
  // Excel sheet names: max 31 chars, none of  \ / ? * [ ] :  — made unique.
  function safeSheetName(name, used) {
    let b = String(name || 'Sheet').replace(/\.[^.]+$/, '').replace(/[\\\/?*\[\]:]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 31) || 'Sheet';
    let n = b, k = 2; const low = new Set((used || []).map((x) => x.toLowerCase()));
    while (low.has(n.toLowerCase())) { const suf = ' (' + k++ + ')'; n = b.slice(0, 31 - suf.length) + suf; }
    return n;
  }
  // Stack the rows of several tables into one. keepHeaders=true: first row of the first table is the header, header rows of the others are dropped.
  function stackRows(tables, keepHeaders) {
    const out = [];
    tables.forEach((rows, ti) => { rows.forEach((r, ri) => { if (ti > 0 && keepHeaders && ri === 0) return; out.push(r); }); });
    return out;
  }
  function sameHeader(tables) {
    if (tables.length < 2) return true; const h = (tables[0][0] || []).map((x) => String(x).trim().toLowerCase()).join('\u0001');
    return tables.every((t) => (t[0] || []).map((x) => String(x).trim().toLowerCase()).join('\u0001') === h);
  }

  // Text that is plainly a number becomes a number (so Excel can add it up). Leading zeros (007), very long ids (> 15 digits),
  // phone-like numbers starting with 0 and everything else stay text. Thousands separators are not guessed.
  function coerceCell(v) {
    if (typeof v !== 'string') return v;
    return /^-?(0|[1-9]\d{0,14})(\.\d{1,10})?$/.test(v) && !/^-?\d+\.\d*0$/.test(v) ? Number(v) : v;
  }
  function coerceRows(rows) { return rows.map((r) => r.map(coerceCell)); }

  /* ---------- AI-agents lab: plain arithmetic + a seeded toy simulation (NOT real AI) ---------- */
  // Chain of n steps, each right with probability p. Optional checker catches a wrong step with probability c, and the step is redone once.
  function agentRel(n, p, c, tokPerStep, verify) {
    n = Math.max(1, Math.floor(n)); p = Math.min(1, Math.max(0, p)); c = Math.min(1, Math.max(0, c));
    const plain = Math.pow(p, n);
    const q = p + (1 - p) * c * p;               // right first time, or wrong -> caught -> redone and right
    const checked = Math.pow(q, n);
    const calls = verify ? n * 2 : n;            // assumption: one extra checker call per step
    return { plain, checked, perStepChecked: q, calls, tokens: calls * Math.max(0, tokPerStep || 0) };
  }
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // One worker agent + optional reviewer agent. Returns shares of: right answer delivered, wrong answer delivered, no answer (round cap / endless loop).
  function agentSim(o) {
    const trials = o.trials || 2000, rand = rng(o.seed || 1), HARD = 40;
    const cap = o.cap > 0 ? o.cap : HARD, pw = o.clearSpec ? o.p : o.p * 0.75;
    let good = 0, bad = 0, none = 0, rounds = 0;
    for (let t = 0; t < trials; t++) {
      let r = 0, done = false;
      while (!done) {
        r++;
        if (r > cap) { none++; r = cap; break; }
        if (!o.clearSpec && rand() < 0.15) r++;   // unclear task: some work is repeated
        const right = rand() < pw;
        if (!o.reviewer) { right ? good++ : bad++; done = true; continue; }
        if (right) { if (rand() < o.falseReject) continue; good++; done = true; }
        else { if (rand() < o.catchRate) continue; bad++; done = true; }
      }
      rounds += r;
    }
    return { good: good / trials, bad: bad / trials, none: none / trials, avgRounds: rounds / trials };
  }

  /* ---------- Memory vault helpers (notes kept only in the visitor's own browser) ---------- */
  const MEM_MAX = 2000;
  function memClean(n) {
    if (!n || typeof n !== 'object') return null;
    const t = String(n.t == null ? '' : n.t).trim().slice(0, 200), x = String(n.x == null ? '' : n.x).slice(0, 5000);
    if (!t && !x.trim()) return null;
    const ok = (d) => (typeof d === 'string' && !isNaN(Date.parse(d)) ? d : null);
    return { id: String(n.id || '').slice(0, 40) || ('n' + Math.random().toString(36).slice(2, 10)), t: t || x.trim().slice(0, 40), x, g: String(n.g || '').trim().slice(0, 30), c: ok(n.c) || new Date().toISOString(), u: ok(n.u) || ok(n.c) || new Date().toISOString() };
  }
  // Import: accepts our own export ({v:1, notes:[...]}) or a bare array; merges by id, keeps the newer copy.
  function memImport(json, existing) {
    let data; try { data = typeof json === 'string' ? JSON.parse(json) : json; } catch (e) { return { ok: false, code: 'json' }; }
    const arr = Array.isArray(data) ? data : data && Array.isArray(data.notes) ? data.notes : null;
    if (!arr) return { ok: false, code: 'shape' };
    const map = new Map((existing || []).map((n) => [n.id, n])); let added = 0, updated = 0, skipped = 0;
    arr.forEach((raw) => {
      const n = memClean(raw); if (!n) { skipped++; return; }
      const old = map.get(n.id);
      if (!old) { if (map.size >= MEM_MAX) { skipped++; return; } map.set(n.id, n); added++; }
      else if (Date.parse(n.u) > Date.parse(old.u)) { map.set(n.id, n); updated++; } else skipped++;
    });
    return { ok: true, notes: Array.from(map.values()), added, updated, skipped };
  }
  function memSearch(notes, q, tag) {
    q = String(q || '').trim().toLowerCase();
    return notes.filter((n) => (!tag || n.g === tag) && (!q || (n.t + ' ' + n.x + ' ' + n.g).toLowerCase().indexOf(q) >= 0)).sort((a, b) => Date.parse(b.u) - Date.parse(a.u));
  }

  return { memClean, memImport, memSearch, agentRel, agentSim, coerceCell, coerceRows, code128Values, code128Modules, ean13, eanCheckDigit, toRoman, fromRoman, toCsv, csvField, detectDelimiter, safeSheetName, stackRows, sameHeader, C128 };
}));
