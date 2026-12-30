// node tests/promo-story.test.mjs — Tamil Nadu story Reels: data rules, plan, captions, scene file
import fs from 'node:fs';
import { TNSTORIES, validateTnStories, buildTnStoryPlan, buildTnStoryCaptions } from '../.github/scripts/promo-story.mjs';
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
ok(validateTnStories().length === 0, 'all stories valid: ' + validateTnStories().join('; '));
for (const [id, s] of Object.entries(TNSTORIES)) {
  if (s.needsImages && !fs.existsSync(`images/stories/${id}/1.jpg`)) { ok(validateTnStories().length === 0, id + ': waiting for pictures (data valid)'); continue; }
  const p = buildTnStoryPlan(id, 5);
  ok(p.cfg.story === 'tnstory' && p.lines.length === s.beats.length && p.cfg.beats.length === s.beats.length, id + ': plan has one voice line per beat');
  ok(p.cfg.nom >= 30 && p.cfg.nom * 1.2 <= p.cfg.max, id + ': nominal length fits the 100 s cap (' + p.cfg.nom + ' s)');
  ok(p.cfg.sfx.length === s.beats.length, id + ': one sound cue per beat');
  ok(s.facts.every((f) => f[0] && /\w/.test(f[1])), id + ': every claim has a named source');
  const c = buildTnStoryCaptions(id);
  ok(c.title.length <= 100 && c.youtube.includes('pdftoolsindia.com') && c.youtube.includes('ஆதாரங்கள்'), id + ': caption has title ≤100, site and sources');
  ok(!/[<>]/.test(c.youtube) && c.youtubeTags.join(',').length < 400, id + ': youtube text/tags are safe');
}
{ const p = buildTnStoryPlan('kallanai', 1); const n = p.cfg.images ? p.cfg.images.length : 0;
  ok(n === 4 && p.cfg.beatImg.length === p.cfg.beats.length && p.cfg.beatImg.every((i) => i >= 0 && i < n), 'kallanai: picture mode, every beat points to an existing picture'); }
{ const need = Object.entries(TNSTORIES).filter(([, s]) => s.needsImages); let good = true;
  for (const [id, s] of need) { const have = fs.existsSync(`images/stories/${id}/1.jpg`); let threw = false; try { buildTnStoryPlan(id, 1); } catch (e) { threw = /needs its pictures/.test(e.message); }
    if (have === threw) good = false; if (have) for (let i = 1; i <= Math.max(...s.beatImg) + 1; i++) if (!fs.existsSync(`images/stories/${id}/${i}.jpg`)) good = false; }
  ok(good, 'picture-only stories: either all pictures exist, or the plan refuses (never falls back to the bridge drawing)'); }
const scene = fs.readFileSync(new URL('../.github/scripts/anim/tnstory.js', import.meta.url), 'utf8');
ok(/window\.render\s*=/.test(scene) && /window\.DUR/.test(scene), 'scene exposes render() and DUR');
const anim = fs.readFileSync(new URL('../.github/scripts/promo-anim.mjs', import.meta.url), 'utf8');
ok(/tnstory: 'tnstory\.js'/.test(anim), 'renderer knows the tnstory scene');
if (fail) { console.log(fail + ' FAILED'); process.exit(1); } console.log('ALL PROMO-STORY TESTS PASS');
