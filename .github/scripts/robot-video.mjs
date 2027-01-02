// Long explainer video "ஒரு ரோபோவை நாமே உருவாக்குவது எப்படி?" — Tamil voice + code-drawn diagram animation (anim/robot.js), 1280x720, 24 fps.
// Run: node .github/scripts/robot-video.mjs   -> robot.mp4, robot-description.txt      (env RV_TEST=1: only checks that every chapter renders)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { makeVoice } from './promo-youtube.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PINS = { TRIG: 2, ECHO: 3, ENA: 5, IN1: 7, IN2: 8, ENB: 6, IN3: 9, IN4: 10 };
export const CODE = `const int TRIG=${PINS.TRIG}, ECHO=${PINS.ECHO};
const int ENA=${PINS.ENA}, IN1=${PINS.IN1}, IN2=${PINS.IN2};
const int ENB=${PINS.ENB}, IN3=${PINS.IN3}, IN4=${PINS.IN4};

void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(ENA, OUTPUT); pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
}

long distanceCm() {            // ultrasonic "eyes"
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 30000);
  if (us == 0) return 400;     // no echo = nothing close
  return us * 0.034 / 2;       // sound 0.034 cm per microsecond, there and back
}

void drive(int left, int right) {   // -255 .. 255
  digitalWrite(IN1, left > 0);  digitalWrite(IN2, left < 0);
  digitalWrite(IN3, right > 0); digitalWrite(IN4, right < 0);
  analogWrite(ENA, abs(left));  analogWrite(ENB, abs(right));
}

void loop() {
  if (distanceCm() > 20) {
    drive(200, 200);                       // forward
  } else {
    drive(0, 0);      delay(200);          // stop
    drive(-180, -180); delay(400);         // back up
    drive(180, -180);  delay(450);         // turn
  }
  delay(60);
}`.split('\n');

// title = chapter name on screen, say = Tamil narration (the subtitles are the same sentences)
export const CHAPTERS = [
  { title: 'ரோபோ என்றால் என்ன?', say: 'ரோபோ என்றதும் பெரிய இயந்திர மனிதன்தான் நினைவுக்கு வரும். ஆனா உண்மையில், ரோபோ என்பது மூணு வேலை செய்யற ஒரு இயந்திரம். முதல்ல உணரும், அப்புறம் சிந்திக்கும், கடைசியா செயல்படும். லிஃப்ட் கதவு, துணி துவைக்கற இயந்திரம், தானியங்கி தரை துடைப்பான், எல்லாத்துலயும் இதே தத்துவம்தான். இந்த வீடியோவுல, நாமே ஒரு சின்ன ரோபோவை படிப்படியா உருவாக்கப் போறோம்.' },
  { title: 'ரோபோவின் மூன்று பாகங்கள்', say: 'எந்த ரோபோவுக்கும் மூணு முக்கிய பாகங்கள் வேணும். கண், காது மாதிரி உணர்வது சென்சார். மூளை மாதிரி முடிவு எடுக்கறது கட்டுப்படுத்தி. நாம இங்க ஆர்டுயினோ பயன்படுத்தப் போறோம். தசை மாதிரி இயங்கறது மோட்டார். இந்த மூணுக்கும் சக்தி கொடுக்க, மின்கலம் வேணும்.' },
  { title: 'தேவையான பொருட்கள்', say: 'நம்ம ரோபோவுக்கு இவ்வளவுதான் வேணும். ஒரு ஆர்டுயினோ யூனோ. இரண்டு கியர் மோட்டார்களும் சக்கரங்களும் உள்ள ஒரு சேசிஸ். ஒரு மோட்டார் டிரைவர். தூரம் அளக்கற அல்ட்ராசோனிக் சென்சார். விருப்பப்பட்டா, சென்சாரைத் திருப்ப ஒரு சர்வோ மோட்டார். நாலு ஏஏ மின்கலம் வைக்கற ஹோல்டர், கொஞ்சம் ஜம்பர் வயர்கள். விலை அடிக்கடி மாறும்கறதால, இங்க சொல்லல.' },
  { title: 'கண்: தூரத்தை அளப்பது', say: 'இந்த சென்சாரோட பேரு எச் சி எஸ் ஆர் ஜீரோ ஃபோர். இது மனிதருக்குக் கேக்காத, நாற்பது கிலோ ஹெர்ட்ஸ் ஒலியை அனுப்பும். அந்த ஒலி தடையில பட்டுத் திரும்பி வர எடுக்கற நேரத்தை அளக்கும். ஒலியோட வேகம் வினாடிக்கு சுமார் முன்னூற்று நாற்பது மீட்டர். போய்த் திரும்பற நேரம்கறதால, இரண்டால வகுத்தா தூரம் கிடைக்கும். இது இரண்டு செண்டிமீட்டர்ல இருந்து நானூறு செண்டிமீட்டர் வரை அளக்கும். கோணம் சுமார் பதினைந்து டிகிரி.' },
  { title: 'தசை: மோட்டாரை இயக்குவது', say: 'ஆர்டுயினோவோட ஒரு பின் ரொம்பப் பலவீனமானது. அதால மோட்டாரை நேரடியா இயக்க முடியாது. அதுக்குத்தான் மோட்டார் டிரைவர். இது மோட்டார் சுத்தற திசையை மாத்தும். பி டபிள்யூ எம்னு சொல்ற முறையில, மின்சாரத்தை வேகமா ஆன் ஆஃப் பண்ணி, வேகத்தையும் கட்டுப்படுத்தும். எல் இரண்டு ஒன்பது எட்டு என் டிரைவர்ல சுமார் ரெண்டு வோல்ட் இழப்பாகும். டி பி ஆறாயிரத்து அறுநூற்றுப் பன்னிரண்டு எஃப் என் ஜி ல அது சுமார் அரை வோல்ட்தான். அதனால சின்ன மின்கல ரோபோவுக்கு அது நல்லது. மோட்டாருக்கு, ஆர்டுயினோவோட ஐந்து வோல்ட் பின்னை ஒருபோதும் பயன்படுத்தாதீங்க.' },
  { title: 'கம்பி இணைப்பு', say: 'இப்ப இணைப்பு. மின்கலம், மோட்டார் டிரைவருக்கு. டிரைவரோட வெளியீடு, ரெண்டு மோட்டாருக்கு. ஆர்டுயினோவோட பின்கள், டிரைவரோட கட்டுப்பாட்டு பின்களுக்கு. சென்சாரோட ட்ரிக், எக்கோ பின்கள், டிஜிட்டல் ரெண்டு, மூணுக்கு. ஆர்டுயினோவுக்கு, ஒரு பவர் பேங்க் போதும். எல்லா கிரவுண்டையும் ஒண்ணா இணைக்கறது ரொம்ப முக்கியம்.' },
  { title: 'மூளை: நிரல்', say: 'இப்ப ரோபோவுக்குச் சிந்திக்கக் கத்துக் கொடுக்கணும். நிரல் ரொம்ப எளிது. தூரத்தை அளக்கணும். இருபது செண்டிமீட்டருக்கு மேல இருந்தா, முன்னே போகணும். இல்லன்னா நின்னு, கொஞ்சம் பின்னே வந்து, திரும்பணும். இந்த வேலையை திரும்பத் திரும்பச் செய்யும். முதல்ல சக்கரங்களைத் தூக்கி வச்சு சோதிங்க.' },
  { title: 'சோதனை, பிழை நீக்கம்', say: 'முதல் தடவையே எல்லாம் சரியா வேலை செய்யாது, அது இயல்புதான். சக்கரம் தலைகீழா சுத்துனா, அந்த மோட்டாரோட ரெண்டு கம்பிகளையும் இடம் மாத்துங்க. ரோபோ நிக்கவே இல்லன்னா, சென்சார் பின்களையும் கிரவுண்டையும் சரி பாருங்க. மோட்டார் பலவீனமா சுத்துனா, புது மின்கலம் போடுங்க.' },
  { title: 'வீட்டில் எப்படிப் பயன்படும்?', say: 'இந்த அடிப்படை ரோபோ, கருத்தைக் கத்துக்கத்தான். ஆனா சென்சாரையும் வேலையையும் மாத்தினா, வீட்டுக்குப் பயன் தரும். தரையில கோடு போட்டு, அதைப் பின்தொடர்ற வண்டி, சின்னப் பொருட்களை அறைக்குள்ள கொண்டு போகலாம். மண் ஈரத்தை அளக்கற சென்சாரும், சின்ன பம்பும் வச்சா, செடிக்குத் தானா தண்ணி விடலாம். தரை துடைக்கற ரோபோவும் இதே உணர், சிந்தி, செய் முறைதான். ஆனா வீட்டுல செய்யறது, கடையில வாங்கறதுக்கு நிகராகாது.' },
  { title: 'பாதுகாப்பு, முடிவு', say: 'கடைசியா பாதுகாப்பு. மின்கலத்தை ஒருபோதும் ஷார்ட் பண்ணாதீங்க. குழந்தைகள் பெரியவங்க துணையோட செய்யுங்க. சாலிடரிங் சூடும், சின்னப் பாகங்களும் ஆபத்தாகலாம். இந்த முதல் ரோபோவுக்குப் பிறகு, வை ஃபை வசதிக்கு, ஈ எஸ் பி முப்பத்திரண்டு போன்ற பலகைகளைக் கத்துக்கலாம். இது மாதிரி இலவசக் கருவிகளுக்கு, பி டி எஃப் டூல்ஸ் இந்தியா டாட் காம்.' },
];
export const FPS = 24;
const sentences = (s) => s.split(/(?<=[.!?])\s+/).filter(Boolean).flatMap((x) => { // subtitles: pieces of at most ~52 characters
  const n = Math.ceil(x.length / 52); if (n < 2) return [x]; const w = x.split(' '), tgt = x.length / n, out = []; let cur = '';
  for (const k of w) { if (cur && (cur + ' ' + k).length > tgt && out.length < n - 1) { out.push(cur); cur = k; } else cur = cur ? cur + ' ' + k : k; } out.push(cur); return out; });
export function buildConfig(durs) { // durs[i] = seconds of chapter i
  const chapters = CHAPTERS.map((c, i) => {
    const D = durs[i], parts = sentences(c.say), tot = parts.reduce((a, b) => a + b.length, 0); let acc = 0.4;
    const subs = parts.map((text) => { const t0 = acc, len = (D - 1.2) * (text.length / tot); acc += len; return { text, t0, t1: acc }; });
    return { title: c.title, dur: D, subs };
  });
  return { chapters, total: chapters.reduce((a, c) => a + c.dur, 0), code: CODE, pins: PINS };
}
const FONT_FACE = [
  `@font-face{font-family:'Noto Sans Tamil';font-weight:500;src:url('fonts/noto-sans-tamil-500.woff2') format('woff2')}`, `@font-face{font-family:'Noto Sans Tamil';font-weight:800;src:url('fonts/noto-sans-tamil-800.woff2') format('woff2')}`,
  `@font-face{font-family:'Inter';font-weight:600;src:url('node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2') format('woff2')}`, `@font-face{font-family:'Inter';font-weight:900;src:url('node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2') format('woff2')}`].join('\n');
export const pageHtml = (cfg) => `<!doctype html><meta charset="utf-8"><style>${FONT_FACE}
html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#0f1530;font-family:'Noto Sans Tamil','Inter','Noto Color Emoji',sans-serif}#root{position:absolute;inset:0}svg text{font-family:'Noto Sans Tamil','Inter','Noto Color Emoji',sans-serif}</style>
<div id="root"></div><script>window.CFG=${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script><script>${fs.readFileSync(path.join(HERE, 'anim', 'robot.js'), 'utf8')}</script>`;
const chromePath = () => [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && p.startsWith('/') && fs.existsSync(p));
async function playwright() { const req = createRequire(import.meta.url); for (const m of [process.env.PLAYWRIGHT_PATH, 'playwright-core', 'playwright'].filter(Boolean)) { try { return req(m); } catch { /* next */ } try { return await import(m); } catch { /* next */ } } throw new Error('playwright-core is not installed'); }
export async function renderFrames(cfg, dir, times = null) { // times = list of seconds (test), otherwise every frame
  const pw = await playwright(); const chromium = pw.chromium || pw.default?.chromium; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync('robot.html', pageHtml(cfg)); const exe = chromePath();
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-sandbox', '--disable-gpu'] });
  try {
    const pg = await browser.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto('file://' + path.resolve('robot.html')); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
    const n = Math.round(cfg.total * FPS); const list = times ? times.map((t) => Math.round(t * FPS)) : Array.from({ length: n }, (_, i) => i);
    for (const i of list) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: `${dir}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 88 }); if (errs.length) throw new Error('animation page error: ' + errs[0]); }
    return list.length;
  } finally { await browser.close(); }
}
const secs = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim()) || 0;
export const INO = () => `// Obstacle-avoiding robot car — Arduino Uno + L298N (or TB6612FNG) + HC-SR04.  Video: https://pdftoolsindia.com
// Test first with the wheels lifted off the table. Wiring: see the video (pins are the constants below).
${CODE.join('\n')}\n`;
export const DESCRIPTION = () => `ஒரு சின்ன ரோபோவை (தடையைத் தவிர்க்கும் ரோபோ வண்டி) படிப்படியாக உருவாக்குவது எப்படி என்று இந்த வீடியோவில் பார்க்கலாம்: பாகங்கள், கம்பி இணைப்பு, நிரல், சோதனை, வீட்டில் பயன்படும் விதம்.

பாகங்கள்: Arduino Uno, 2 கியர் மோட்டார் + சக்கரங்கள் + chassis, motor driver (L298N அல்லது TB6612FNG), HC-SR04 ultrasonic sensor, (விருப்பம்) SG90 servo, 4×AA battery holder, jumper wires, power bank.
Pins: ${Object.entries(PINS).map(([k, v]) => k + '=D' + v).join(', ')}.
உண்மை ஆதாரம்: HC-SR04 datasheet (2–400 செ.மீ, ≈15°, 5 V, ≈15 mA, 40 kHz); L298N ≈2 V இழப்பு, TB6612FNG ≈0.5 V (அறியப்பட்ட datasheet/ஒப்பீடுகள்).

முழு Arduino code (நகலெடுத்துப் பயன்படுத்தலாம்): https://pdftoolsindia.com/robot/obstacle-avoid.ino

⚠ பாதுகாப்பு: மின்கலத்தை short செய்யாதீர்கள்; குழந்தைகள் பெரியவர் துணையுடன்; சோதனைக்கு முதலில் சக்கரங்களைத் தூக்கி வையுங்கள்.
குரல் செயற்கையாக (AI) உருவாக்கப்பட்டது; படங்கள் அனைத்தும் code மூலம் வரைந்த விளக்கப்படங்கள்.
இலவசக் கருவிகள்: https://pdftoolsindia.com`;
export async function main() {
  fs.mkdirSync('rv', { recursive: true }); const durs = [], voices = [];
  for (let i = 0; i < CHAPTERS.length; i++) {
    const v = await makeVoice(CHAPTERS[i].say, `rv/v${i}.mp3`); voices.push(v);
    durs.push(v ? Math.max(9, secs(v) + 1.4) : Math.max(9, CHAPTERS[i].say.length / 11));
    if (i < CHAPTERS.length - 1) await new Promise((r) => setTimeout(r, 5000)); // stay inside the free Gemini rate limit
  }
  if (voices.some((v) => !v)) console.log('WARNING: some chapters have no voice');
  const cfg = buildConfig(durs); console.log('Chapters', durs.map((d) => d.toFixed(1)).join(' '), 'total', cfg.total.toFixed(0), 's');
  const n = await renderFrames(cfg, 'rv/frames'); console.log('frames', n);
  // audio: each chapter's voice starts 0.4 s into its slot, slot padded with silence to the chapter length
  const list = []; voices.forEach((v, i) => { const out = `rv/a${i}.wav`; execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...(v ? ['-i', v] : ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono']), '-af', `adelay=400,apad=whole_dur=${durs[i].toFixed(3)}`, '-t', durs[i].toFixed(3), '-ar', '44100', '-ac', '1', out]); list.push(`file 'a${i}.wav'`); });
  fs.writeFileSync('rv/list.txt', list.join('\n')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'rv/list.txt', '-c', 'copy', 'rv/audio.wav']);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', 'rv/frames/f%05d.jpg', '-i', 'rv/audio.wav', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', 'robot.mp4'], { stdio: 'inherit' });
  fs.writeFileSync('robot-description.txt', DESCRIPTION());
  fs.mkdirSync('robot', { recursive: true }); fs.writeFileSync('robot/obstacle-avoid.ino', INO()); console.log('robot.mp4', secs('robot.mp4').toFixed(0), 's');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
