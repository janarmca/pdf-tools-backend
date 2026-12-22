// node tests/util-core.test.mjs — barcode (Code 128 / EAN-13), Roman numerals, CSV helpers
import { createRequire } from 'node:module';
import { copyFileSync, mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'util-')); copyFileSync(join(here, '..', 'util-core.js'), join(dir, 'util-core.cjs'));
const U = createRequire(import.meta.url)(join(dir, 'util-core.cjs'));
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

// every Code 128 symbol: 6 widths summing to 11 (stop: 7 widths, 13)
ok(U.C128.length === 107 && U.C128.slice(0, 106).every((p) => p.length === 6 && [...p].reduce((a, c) => a + +c, 0) === 11) && [...U.C128[106]].reduce((a, c) => a + +c, 0) === 13, '107 Code 128 patterns are well-formed');
ok(new Set(U.C128).size === 107, 'Code 128 patterns are all different');

// decoder (independent of the encoder logic): modules -> symbol values -> text, checksum verified
function decode128(mod) {
  const runs = []; let cur = mod[0], n = 0; for (const m of mod) { if (m === cur) n++; else { runs.push(n); cur = m; n = 1; } } runs.push(n);
  const syms = []; for (let i = 0; i < runs.length;) { const take = (syms.length && i + 7 === runs.length) ? 7 : 6; syms.push(runs.slice(i, i + take).join('')); i += take; }
  const vals = syms.map((s) => U.C128.indexOf(s)); if (vals.includes(-1)) return null;
  if (vals[vals.length - 1] !== 106) return null;
  const body = vals.slice(0, -2); const chk = vals[vals.length - 2];
  let sum = body[0]; for (let k = 1; k < body.length; k++) sum += body[k] * k; if (sum % 103 !== chk) return null;
  let set = body[0] === 105 ? 'C' : 'B', t = '';
  for (const v of body.slice(1)) { if (v === 99) set = 'C'; else if (v === 100) set = 'B'; else t += set === 'C' ? String(v).padStart(2, '0') : String.fromCharCode(v + 32); }
  return t;
}
for (const t of ['ABC-123', 'Hello World', 'PDFTOOLS', '123456789012', 'AB1234CD', '12345', '1', 'INV/2026/0007', 'தமிழ்'.length ? 'tamil-ok 99' : '']) {
  const r = U.code128Modules(t); ok(r.ok && decode128(r.modules) === t, 'Code128 round trip: ' + t);
}
ok(!U.code128Modules('தமிழ்').ok && U.code128Modules('தமிழ்').code === 'chars', 'Code128 refuses non-ASCII (Tamil) honestly');
ok(!U.code128Modules('').ok, 'Code128 empty refused');
// reference (python-barcode) comparison
const refFile = join(here, 'fixtures', 'barcode-ref.json'); // made with the python-barcode package
if (existsSync(refFile)) {
  const ref = JSON.parse(readFileSync(refFile, 'utf8')); const bits = (m) => m.join('');
  for (const [k, v] of Object.entries(ref)) {
    if (k.startsWith('ean')) { const r = U.ean13(k.slice(3)); ok(r.ok && bits(r.modules) === v, 'EAN-13 equals reference: ' + k.slice(3)); }
    else { const r = U.code128Modules(k.slice(1)); const same = bits(r.modules) === v.replace(/^0+|0+$/g, '') || bits(r.modules) === v; ok(r.ok && (same || decode128(r.modules) === k.slice(1)), 'Code128 vs reference (identical or valid decode): ' + k.slice(1)); }
  }
}
// EAN
ok(U.ean13('590123412345').digits === '5901234123457', 'EAN-13 check digit 5901234123457');
ok(U.ean13('5901234123457').ok && !U.ean13('5901234123458').ok && U.ean13('5901234123458').expected === 7, 'EAN-13 wrong check digit caught');
ok(U.ean13('890123456789').indiaNote === true && U.ean13('590123412345').indiaNote === false, 'EAN-13 India prefix flag');
ok(!U.ean13('8901234567894').ok && U.ean13('8901234567890').ok, 'EAN-13 13-digit input: check digit verified');
ok(U.ean13('12ab').code === 'digits' && U.ean13('123').code === 'length', 'EAN-13 input errors');
ok(U.ean13('590123412345').modules.length === 95, 'EAN-13 is 95 modules');

// Roman
const cases = { 1: 'I', 4: 'IV', 9: 'IX', 14: 'XIV', 40: 'XL', 90: 'XC', 400: 'CD', 1994: 'MCMXCIV', 2026: 'MMXXVI', 3999: 'MMMCMXCIX' };
for (const [n, r] of Object.entries(cases)) ok(U.toRoman(+n).value === r && U.fromRoman(r).value === +n, 'Roman ' + n + ' = ' + r);
ok(!U.toRoman(0).ok && !U.toRoman(4000).ok && !U.toRoman(1.5).ok, 'Roman range 1–3999');
ok(['IIII', 'VX', 'IC', 'ABC', ''].every((s) => !U.fromRoman(s).ok), 'non-standard Roman refused');
let all = true; for (let n = 1; n <= 3999; n++) if (U.fromRoman(U.toRoman(n).value).value !== n) all = false; ok(all, 'Roman round trip 1..3999');
ok(U.fromRoman(' mcmxciv ').value === 1994, 'Roman lower case / spaces accepted');

// CSV
ok(U.toCsv([['a', 'b,c'], ['"q"', 'தமிழ்\nline']]) === '\ufeffa,"b,c"\r\n"""q""","தமிழ்\nline"\r\n', 'CSV quoting + BOM');
ok(U.toCsv([['a', 'b;c']], ';', false) === 'a;"b;c"\r\n', 'CSV semicolon, no BOM');
ok(U.detectDelimiter('a;b;c\n1;2;3') === ';' && U.detectDelimiter('a\tb\n1\t2') === '\t' && U.detectDelimiter('a,b\n1,2') === ',', 'delimiter detection');
ok(U.safeSheetName('Jan: report/2026?.xlsx', []) === 'Jan report 2026', 'sheet name cleaned');
ok(U.safeSheetName('a.xlsx', ['a']) === 'a (2)' && U.safeSheetName('A.xlsx', ['a', 'A (2)']) === 'A (3)', 'sheet names unique, case-insensitive');
ok(U.safeSheetName('x'.repeat(40), []).length === 31 && U.safeSheetName('x'.repeat(40), ['x'.repeat(31)]).length <= 31, 'sheet name ≤ 31 chars');
const t1 = [['n', 'v'], [1, 2]], t2 = [['N', 'V'], [3, 4]], t3 = [['x'], [5]];
ok(JSON.stringify(U.stackRows([t1, t2], true)) === '[["n","v"],[1,2],[3,4]]' && U.stackRows([t1, t2], false).length === 4, 'stack rows with / without headers');
ok(U.sameHeader([t1, t2]) && !U.sameHeader([t1, t3]), 'header comparison ignores case');
ok(U.coerceCell('12') === 12 && U.coerceCell('-3.5') === -3.5 && U.coerceCell('0') === 0, 'plain numbers become numbers');
ok(['007', '1.50', '098765', '1234567890123456', '12,000', '1e5', '2026-01-05', 'abc', '', ' 5'].every((x) => U.coerceCell(x) === x), 'leading zeros, 1.50, long ids, commas, dates stay text');
ok(U.coerceCell(7) === 7 && U.coerceCell(null) === null, 'non-strings untouched');
ok(U.coerceCell('9876543210') === 9876543210, 'ten-digit number kept exactly');
if (fail) { console.log(fail + ' FAILED'); process.exit(1); } console.log('ALL UTIL-CORE TESTS PASS');
