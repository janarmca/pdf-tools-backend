// Every "Did you know?" fact must point at a real tool and fit the Reel layout; the day rotation must cover all facts.
import assert from 'node:assert/strict';
import { CATALOG } from '../cloudflare/src/promo-catalog.js';
import { FACTS, KATHAI, validateFacts, pickFact, buildInfoPlan, buildInfoCaptions } from '../.github/scripts/promo-info.mjs';
import { STORIES } from '../.github/scripts/promo-anim.mjs';
assert.deepEqual(validateFacts(CATALOG), []);
assert.ok(FACTS.length >= 20);
assert.ok(STORIES.includes('info'));
const seen = new Set(); for (let d = 0; d < 60; d++) seen.add(pickFact(20000 + d).id);
assert.equal(seen.size, Object.keys(KATHAI).length, 'rotation reaches every story');
assert.notEqual(pickFact(20001).id, pickFact(20002).id, 'never the same fact two days in a row');
for (const f of FACTS) {
  const t = CATALOG.find((x) => x.id === f.tool);
  const p = buildInfoPlan(f, t, 1); assert.equal(p.lines.length, (p.cfg.subs || p.cfg.beats).length); if (KATHAI[f.id]) assert.equal(p.cfg.story, 'kathai');
  const c = buildInfoCaptions(f, t); assert.ok(c.instagram.includes('#PDFToolsIndia') && c.title.length <= 100);
  assert.ok((c.instagram.match(/#\w+/g) || []).length <= 5);
}
for (const id of Object.keys(KATHAI)) { assert.ok(FACTS.some((x) => x.id === id), 'story for unknown fact ' + id); const k = KATHAI[id]; assert.ok(k.steps.length >= 2 && k.steps.length <= 4); for (const x of k.steps) assert.ok(x.say && x.line); }
console.log('ALL INFO TESTS PASS (' + FACTS.length + ' facts)');
