// "Tamil Nadu story" Reels (about a minute): a true, sourced story told with original code-drawn scenes (anim/tnstory.js) + Tamil voice. No AI images, no paid service.
// Every claim must be in the story's `facts` list with its source — the owner's rule: only verified information is stated.
// Used by promo-youtube.mjs when TNSTORY=<id> is given (workflow input "tnstory").
import { PALETTES } from './promo-anim.mjs';

export const TNSTORIES = {
  pamban: {
    title: 'கடல் மேல ரயில்! பாம்பன் பாலம் கதை',
    scene: 'tnstory', tags: ['Pamban', 'Rameswaram', 'TamilNadu'],
    // say = what the voice reads (numbers in words), sub = big on-screen text, w follows the spoken length
    beats: [
      { say: 'கடலுக்கு நடுவுல ரயில் போகுது. கப்பல் வந்தா, பாலமே திறக்குது! இது எங்க தெரியுமா?', sub: 'கடல் மேல ரயில்! எங்கே? 🤔' },
      { say: 'ராமேஸ்வரம் தீவையும், மண்டபம் நிலப்பகுதியையும் இணைக்கிற, பாம்பன் பாலம் தான் அது.', sub: 'பாம்பன் பாலம்\nராமேஸ்வரம் ⇄ மண்டபம்' },
      { say: 'ஆயிரத்து தொள்ளாயிரத்து பதினொன்னு ஆகஸ்ட்ல கட்ட ஆரம்பிச்சாங்க. ஆயிரத்து தொள்ளாயிரத்து பதினாலு பிப்ரவரி இருபத்து நாலாம் தேதி திறந்தாங்க.', sub: '1911 ஆகஸ்ட் தொடக்கம்\n24 பிப்ரவரி 1914 திறப்பு' },
      { say: 'கப்பல் வந்தா, நடுப்பகுதி கத்தரிக்கோல் மாதிரி விரியும். அதை பதினாறு பேர் கையால இயக்குனாங்க. நாற்பத்தைந்து நிமிஷம் ஆகும்!', sub: '✂️ கையால் இயக்கம்\n16 பேர் · 45 நிமிடம்' },
      { say: 'நூறு வருஷம் கழிச்சு, இரண்டாயிரத்து இருபத்தைந்து ஏப்ரல் ஆறாம் தேதி, பக்கத்துலயே புது பாலத்தைத் திறந்தாங்க.', sub: 'புதிய பாலம்\n6 ஏப்ரல் 2025' },
      { say: 'இதுல நடுப்பகுதி நேரா மேல தூக்கும். எழுபத்திரண்டரை மீட்டர் நீளம், பதினேழு மீட்டர் உயரம். இந்தியாவின் முதல் வெர்டிகல் லிஃப்ட் கடல் பாலம்!', sub: '⬆️ 72.5 மீ பகுதி\n17 மீ உயரம் தூக்கும்' },
      { say: 'இந்த மாதிரி தமிழ்நாட்டோட உண்மைக் கதைகள் வேணுமா? ஃபாலோ பண்ணுங்க!', sub: 'ஃபாலோ செய்யுங்கள்!' },
    ],
    // claim -> source (kept so the next editor can re-check)
    facts: [
      ['Connects Mandapam (mainland) with Rameswaram on Pamban Island; new bridge built parallel to the old one', 'Wikipedia/Wikiwand "New Pamban Bridge"'],
      ['Construction began August 1911; opened 24 February 1914', 'Wikipedia "Pamban Bridge"'],
      ['Old bridge: British engineers, Scherzer rolling lift span; opened like scissors; operated manually by 16 people, took 45 minutes', 'PIB 2025 (Scherzer span, British engineers); Deccan Herald (16 people, 45 minutes)'],
      ['New bridge opened 6 April 2025; first vertical lift sea bridge in India; 72.5 m lift span rises 17 m', 'PIB 2025; Drishti IAS; Tribune; Wikiwand'],
    ],
    sources: 'ஆதாரம்: PIB (2025), Wikipedia, Deccan Herald',
    captionEn: 'The true story of the Pamban Bridge, Tamil Nadu — a sea bridge from 1914 and the new 2025 vertical-lift bridge.',
  },
};

export function validateTnStories() {
  const bad = [];
  for (const [id, s] of Object.entries(TNSTORIES)) {
    if (!s.title || s.title.length > 70) bad.push(id + ': title');
    if (!Array.isArray(s.beats) || s.beats.length < 4 || s.beats.length > 9) bad.push(id + ': beats');
    s.beats.forEach((b, i) => { if (!b.say || !b.sub) bad.push(`${id}: beat ${i} text`); if (b.sub && b.sub.length > 60) bad.push(`${id}: beat ${i} sub too long`); });
    if (!Array.isArray(s.facts) || s.facts.length < 2 || s.facts.some((f) => !f[0] || !f[1])) bad.push(id + ': every claim needs a source');
  }
  return bad;
}

export function buildTnStoryPlan(id, day = 0) {
  const s = TNSTORIES[id]; if (!s) throw new Error('Unknown Tamil Nadu story: ' + id);
  const palette = PALETTES[Math.floor(day / 2) % PALETTES.length];
  const beats = s.beats.map((b) => ({ sub: b.sub, w: Math.max(10, b.say.length), speak: b.say }));
  const nom = Math.max(30, Math.round(beats.reduce((a, b) => a + b.w, 0) / 11)), sum = beats.reduce((a, b) => a + b.w, 0); let acc = 0; const sfx = [];
  beats.forEach((b, i) => { sfx.push([i === 0 ? 'whoosh' : i === beats.length - 1 ? 'chime' : 'ting', 0.4 + (acc / sum) * (nom - 1.3)]); acc += b.w; });
  const cfg = { story: 'tnstory', scene: id, palette, k: 1, nom, max: 100, beats: beats.map(({ sub, w }) => ({ sub, w })), sfx, sources: s.sources };
  return { cfg, lines: beats.map((b) => b.speak) };
}

export function buildTnStoryCaptions(id) {
  const s = TNSTORIES[id]; const site = 'pdftoolsindia.com';
  const body = `${s.title}\n\n${s.beats.map((b) => '• ' + b.sub.replace(/\n/g, ' — ')).join('\n')}\n\n${s.captionEn}\n\nஆதாரங்கள்: ${[...new Set(s.facts.map((f) => f[1]))].join('; ')}`;
  const tags = ['#TamilNadu', '#TamilStory', '#DidYouKnow', ...s.tags.map((t) => '#' + t), '#PDFToolsIndia'];
  const foot = `\n\n👉 இலவச Tamil + English tools: https://${site}\n▶ YouTube @pdftoolsindia · 📸 Instagram pdftoolsindia · 📘 Facebook PDF Tools India\n\n`;
  const text = body + foot + tags.join(' ');
  return { instagram: text, facebook: text, youtube: text + ' #Shorts', title: `🌉 ${s.title} | PDF Tools India #Shorts`.slice(0, 100), youtubeTags: ['tamil nadu', 'tamil story', 'did you know', 'pdf tools india', ...s.tags.map((x) => x.toLowerCase())] };
}
