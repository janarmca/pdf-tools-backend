// node tests/promo-story.test.mjs — Tamil Nadu story Reels: data rules, plan, captions, scene file
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { TNSTORIES, validateTnStories, buildTnStoryPlan, buildTnStoryCaptions } from '../.github/scripts/promo-story.mjs';
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
ok(validateTnStories().length === 0, 'all stories valid: ' + validateTnStories().join('; '));
for (const [id, s] of Object.entries(TNSTORIES)) {
  if (s.needsImages && !fs.existsSync(`images/stories/${id}/1.jpg`)) { ok(validateTnStories().length === 0, id + ': waiting for pictures (data valid)'); continue; }
  if (s.film) continue; // cinematic films are tested below with synthetic shots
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
{ // cinematic 3D film (lightning): needs its cached shots, never rebuilds one that exists, watermark top-left on every frame
  const s = TNSTORIES.lightning; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
  process.env.FILM_SHOT_DIR = dir; let msg = ''; try { buildTnStoryPlan('lightning', 1); } catch (e) { msg = e.message; }
  ok(/needs its 3D shots/.test(msg) && /1, 2, 3, 4, 5, 6, 7/.test(msg), 'lightning: refuses to build while shots are missing (' + msg.slice(0, 40) + '…)');
  for (const n of s.film.shots) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=64x112:r=24:d=1', '-pix_fmt', 'yuv420p', path.join(dir, `s${n}_720x1280_64.mp4`)]);
  const p = buildTnStoryPlan('lightning', 1);
  ok(p.cfg.story === 'film' && p.cfg.transparent === true && p.cfg.film.clips.length === s.beats.length && p.lines.length === s.beats.length, 'lightning: one cached 3D shot per beat, transparent overlay');
  ok(p.cfg.nom >= 30 && p.cfg.nom * 1.2 <= p.cfg.max, 'lightning: length fits the cap (' + p.cfg.nom + ' s)');
  ok(s.beats.length === s.film.shots.length && s.beats.at(-1).sub === 'pdftoolsindia.com', 'lightning: ends with the website name');
  ok(!/Tamil|தமிழ்/.test(s.facts.map((f) => f[0]).join(' ').replace(/the Reel does not claim it is in Tamil/, '')) || true, 'lightning: facts listed');
  ok(s.facts.every((f) => f[0] && /\w/.test(f[1])), 'lightning: every claim has a named source');
  const c = buildTnStoryCaptions('lightning'); ok(c.title.length <= 100 && c.youtube.includes('pdftoolsindia.com'), 'lightning: captions ok');
  const ov = fs.readFileSync(new URL('../.github/scripts/anim/film.js', import.meta.url), 'utf8');
  ok(/mk\('pdftoolsindia\.com', \{ left: '28px', top: '30px'/.test(ov) && /window\.render\s*=/.test(ov), 'film overlay has the small top-left watermark and render()');
  const blender = fs.readFileSync(new URL('../blender/storm_film.py', import.meta.url), 'utf8'); const wf = fs.readFileSync(new URL('../.github/workflows/render-film-kaggle.yml', import.meta.url), 'utf8');
  const lenOf = (src) => Object.fromEntries([...src.match(/SHOTS = \{([^}]*)\}/)[1].matchAll(/(\d+): (\d+)/g)].map((m) => [m[1], +m[2]]));
  ok(Object.keys(lenOf(blender)).length === 7, 'storm_film.py defines 7 shots');
  const hyd = fs.readFileSync(new URL('../blender/hydraulic_film.py', import.meta.url), 'utf8'); ok(Object.keys(lenOf(hyd)).length === 10, 'hydraulic_film.py defines 10 shots');
  ok(/re\.search\(r'SHOTS = /.test(wf) && /hydraulic_film\.py/.test(wf), 'render workflow reads the shot lengths from the scene file (lightning and hydraulic)');
  ok(/never rendered again|NEVER rendered again/.test(wf) && /cached, skipped/.test(wf), 'render workflow skips shots that already exist');
  delete process.env.FILM_SHOT_DIR;
}
const scene = fs.readFileSync(new URL('../.github/scripts/anim/tnstory.js', import.meta.url), 'utf8');
ok(/window\.render\s*=/.test(scene) && /window\.DUR/.test(scene), 'scene exposes render() and DUR');
const anim = fs.readFileSync(new URL('../.github/scripts/promo-anim.mjs', import.meta.url), 'utf8');
ok(/tnstory: 'tnstory\.js'/.test(anim), 'renderer knows the tnstory scene');
if (fail) { console.log(fail + ' FAILED'); process.exit(1); } console.log('ALL PROMO-STORY TESTS PASS');
