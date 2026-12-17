// Every "Did you know?" fact must point at a real tool and fit the Reel layout; the day rotation must cover all facts.
import assert from 'node:assert/strict';
import { CATALOG } from '../cloudflare/src/promo-catalog.js';
import { FACTS, validateFacts, pickFact, buildInfoPlan, buildInfoCaptions } from '../.github/scripts/promo-info.mjs';
import { STORIES } from '../.github/scripts/promo-anim.mjs';
assert.deepEqual(validateFacts(CATALOG), []);
assert.ok(FACTS.length >= 20);
assert.ok(STORIES.includes('info'));
const seen = new Set(); for (let d = 0; d < FACTS.length * 3; d += 3) seen.add(pickFact(20000 + d).id);
assert.equal(seen.size, FACTS.length, 'rotation reaches every fact');
for (const f of FACTS) {
  const t = CATALOG.find((x) => x.id === f.tool);
  const p = buildInfoPlan(f, t, 1); assert.equal(p.lines.length, p.cfg.subs.length);
  const c = buildInfoCaptions(f, t); assert.ok(c.instagram.includes('#PDFToolsIndia') && c.title.length <= 100);
  assert.ok((c.instagram.match(/#\w+/g) || []).length <= 5);
}
console.log('ALL INFO TESTS PASS (' + FACTS.length + ' facts)');
