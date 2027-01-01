// "Tamil Nadu story" Reels (about a minute): a true, sourced story told with original code-drawn scenes (anim/tnstory.js) + Tamil voice. No AI images, no paid service.
// Every claim must be in the story's `facts` list with its source — the owner's rule: only verified information is stated.
// Used by promo-youtube.mjs when TNSTORY=<id> is given (workflow input "tnstory").
import fs from 'node:fs';
import path from 'node:path';
import { PALETTES } from './promo-anim.mjs';

export const TNSTORIES = {
  kallanai: {
    emoji: '🌊',
    title: 'இரண்டாயிரம் வருஷம் தாண்டியும் நிக்கும் கல்லணை',
    scene: 'tnstory', tags: ['Kallanai', 'GrandAnicut', 'Kaveri', 'TamilNadu'],
    // pictures: images/stories/kallanai/1.jpg … ; beatImg[i] = picture shown in beat i (0-based picture index)
    beatImg: [0, 0, 1, 2, 2, 3],
    beats: [
      { say: 'காவிரி ஆறு வெள்ளமா ஓடி வீணாகாம, வயலுக்குத் தண்ணி போகணும்னா என்ன செய்யலாம்?', sub: 'வெள்ளத்தை வயலுக்குத்\nதிருப்புவது எப்படி? 🌊' },
      { say: 'அதுக்காக சோழ மன்னன் கரிகாலன், காவிரியின் குறுக்கே ஒரு அணை கட்டினதா சொல்லப்படுது. அதுதான் கல்லணை.', sub: 'கரிகால சோழன் · கல்லணை\n(Grand Anicut)' },
      { say: 'பெரிய கருங்கற்களை ஆத்துலயே போட்டு அடித்தளம் அமைச்சாங்க. கற்கள் சாந்து இல்லாமலே ஒண்ணோடொண்ணு பிணைஞ்சு நிக்குது.', sub: '🪨 சாந்து இல்லாமல்\nகற்கள் பிணைந்து நிற்கும்' },
      { say: 'கிட்டத்தட்ட இரண்டாயிரம் வருஷம் ஆகியும் இன்னும் பயன்பாட்டுல இருக்கு. இந்தியாவுலயே இன்னும் பயன்பாட்டுல இருக்கிற பழமையான அணை இதுதான்.', sub: 'சுமார் 2000 ஆண்டுகள் ✨\nஇந்தியாவின் பழமையான அணை' },
      { say: 'பத்தொன்பதாம் நூற்றாண்டுல ஆர்தர் காட்டன் கொள்ளிடத்துல கட்டின அணைக்கு, இதையே மாதிரியா எடுத்துக்கிட்டார்.', sub: 'ஆர்தர் காட்டனுக்கே\nமாதிரி இதுதான்' },
      { say: 'இந்த மாதிரி தமிழ்நாட்டோட உண்மைக் கதைகள் வேணுமா? ஃபாலோ பண்ணுங்க!', sub: 'ஃபாலோ செய்யுங்கள்!' },
    ],
    facts: [
      ['Built by Karikala of the Chola dynasty on the Kaveri; traditionally 2nd century CE (dates vary by source, so the Reel says "about 2000 years")', 'Wikipedia "Kallanai Dam"; GKToday'],
      ['Built to divert the river to the delta districts, boost irrigation and avoid loss of crops to floods', 'The Better India'],
      ['Foundation of rough granite boulders and stone blocks that interlock without mortar', 'GKToday "Grand Anicut (Kallanai)"'],
      ['Fourth oldest water-diversion/regulator structure in the world and the oldest in India still in use', 'Wikipedia "Kallanai Dam"'],
      ['Served as the model for Sir Arthur Cotton\'s 19th-century dam across the Kollidam', 'Wikipedia "Kallanai Dam"'],
    ],
    sources: 'ஆதாரம்: Wikipedia, GKToday, The Better India',
    captionEn: 'The true story of Kallanai (Grand Anicut), a stone dam on the Kaveri in Tamil Nadu still in use after about 2000 years.',
  },
  keezhadi: {
    emoji: '🏺',
    title: 'வைகைக் கரையில் புதைந்த பழங்கால நகரம் — கீழடி',
    scene: 'tnstory', tags: ['Keezhadi', 'Keeladi', 'Vaigai', 'TamilNadu'], needsImages: true,
    beatImg: [0, 0, 1, 2, 2, 3],
    beats: [
      { say: 'வைகை ஆற்றங்கரையில, ஒரு கிராமத்துக்கு அடியில, புதைஞ்சு கிடந்த ஒரு பழங்கால குடியிருப்பு! அது எங்க தெரியுமா?', sub: 'மண்ணுக்குள் புதைந்த\nபழங்காலக் குடியிருப்பு? 🤔' },
      { say: 'மதுரைக்குப் பக்கத்துல, சிவகங்கை மாவட்டத்துல இருக்கிற கீழடி தான் அது. ஆயிரத்து பதினாலுல இருந்து அகழாய்வு நடக்குது.', sub: 'கீழடி · சிவகங்கை மாவட்டம்\nஅகழாய்வு: 2014 முதல்' },
      { say: 'மாநில தொல்லியல் துறை அறிக்கைப்படி, செங்கல் கட்டடங்கள், வளைய கிணறுகள், கூரை ஓடுகள், தண்ணீர் குழாய்கள் கிடைச்சிருக்கு. திட்டமிட்டு அமைச்சதா தெரியுது.', sub: '🧱 செங்கல் கட்டடங்கள்\nவளைய கிணறுகள் · கூரை ஓடுகள்' },
      { say: 'பானை ஓடுகள்ல தமிழ்-பிராமி எழுத்துகள் இருக்கு. இரண்டாயிரத்து பத்தொன்பது அறிக்கைப்படி, ஐம்பதுக்கும் மேற்பட்ட ஓடுகள்!', sub: '🏺 தமிழ்-பிராமி எழுத்துள்ள\n50+ பானை ஓடுகள் (2019)' },
      { say: 'இந்தக் குடியிருப்பு, கிட்டத்தட்ட கி.மு. ஆறாம் நூற்றாண்டு வரை பழசுன்னு மாநில தொல்லியல் துறை சொல்லுது. ஆனா இந்தக் காலத்தைப் பத்தி நிபுணர்கள் மத்தியில விவாதமும் இருக்கு.', sub: '~கி.மு. 6-ம் நூற்றாண்டு (துறை)\nகாலம் பற்றி விவாதமும் உண்டு' },
      { say: 'மண்ணுக்குள்ள இருந்து இன்னும் கதைகள் வெளிய வந்துட்டே இருக்கு. இந்த மாதிரி உண்மைக் கதைகளுக்கு, ஃபாலோ பண்ணுங்க!', sub: 'ஃபாலோ செய்யுங்கள்!' },
    ],
    facts: [
      ['Keezhadi (Keeladi) in Sivaganga district, about 12 km south-east of Madurai, on the bank of the Vaigai; excavated by the ASI and the Tamil Nadu State Department of Archaeology', 'Wikipedia "Keezhadi excavation site"; Wikipedia "Chronology of Tamil history"; Roampedia'],
      ['Excavations since 2014', 'International Journal of Tamil Language and Literary Studies (2021), A. Raja (DOAJ)'],
      ['Brick buildings, tiled roofs, ring wells and pipelines — a planned settlement, according to the Tamil Nadu State Department of Archaeology report of 19 Sep 2019', 'Shanmugam IAS notes summarising the 2019 TN report'],
      ['More than 50 pottery pieces with Tamil-Brahmi inscriptions recovered (reported 2019 by T. Udayachandran, state commissioner of archaeology)', 'AncientPages, 25 Sep 2019'],
      ['State department places the settlement around the 6th century BCE (about 580 BCE); the earliest dating is debated by experts', 'Shanmugam IAS notes; Wikipedia "Keezhadi" (cites The Wire "Experts Question Dates…")'],
    ],
    sources: 'ஆதாரம்: Wikipedia, TN தொல்லியல் துறை அறிக்கை (2019) · படங்கள் கற்பனை ஓவியங்கள்',
    captionEn: 'The true story of Keezhadi (Keeladi), the Sangam-age settlement being excavated on the Vaigai near Madurai, Tamil Nadu. Dates are debated by experts.',
  },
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
  chandrayaan: {
    emoji: '🌕',
    clipBeat: 5, // beat 5 shows videos/stories/chandrayaan/landing.mp4 (Blender 3D landing) when that file exists
    title: 'நிலவுக்கு வழி காட்டிய ரெண்டு தமிழ்ப் பள்ளி மாணவர்கள்',
    scene: 'chandrayaan', tags: ['Chandrayaan', 'ISRO', 'Annadurai', 'Veeramuthuvel', 'TamilNadu'],
    beats: [
      { say: 'ரெண்டு தமிழ்ப் பசங்க, ரெண்டு சாதாரணப் பள்ளி, ஒரே நிலா! இவங்க கதை தெரியுமா?', sub: 'நிலவுக்கு வழி காட்டிய\nரெண்டு தமிழர்கள்' },
      { say: 'மயில்சாமி அண்ணாதுரை, கோத்தவாடி கிராமம். அப்பா ஆரம்பப் பள்ளி ஆசிரியர். படிப்பு முழுக்க தமிழ் வழிதான்.', sub: 'அண்ணாதுரை\nதமிழ் வழிக் கல்வி' },
      { say: 'இவர்தான் இந்தியாவோட முதல் நிலவுப் பயணம், சந்திரயான் ஒண்ணோட இயக்குநர்.', sub: 'சந்திரயான்-1\nமுதல் நிலவுப் பயணம்' },
      { say: 'இரண்டாயிரத்து பத்தொன்பதுல, சந்திரயான் இரண்டோட லேண்டர் மென்பொருள் கோளாறால விழுந்து நொறுங்குச்சு. ஆனா இந்தியா விடல.', sub: '2019 · சந்திரயான்-2\nகடைசி நிமிடத்தில் தோல்வி' },
      { say: 'அடுத்த முயற்சிக்குத் தலைவர் வீரமுத்துவேல். விழுப்புரம் ரயில்வே பள்ளி, அப்பா ரயில்வே பணியாளர். டிப்ளமோ படிச்சு, ஐஐடில பிஎச்டி வரை போனார்.', sub: 'வீரமுத்துவேல்\nடிப்ளமோ → IIT PhD' },
      { say: 'இரண்டாயிரத்து இருபத்துமூணு ஆகஸ்ட் இருபத்துமூணு, விக்ரம் லேண்டர் நிலவோட தென் துருவப் பகுதிக்குப் பக்கத்துல இறங்கிச்சு. அங்க இறங்கின முதல் நாடு இந்தியா.', sub: '23 ஆகஸ்ட் 2023\nதென் துருவம் அருகே முதல் நாடு' },
      { say: 'எந்தப் பள்ளின்னு முக்கியமில்ல, விடாம படிச்சா நிலவு வரை போகலாம். இந்த மாதிரி உண்மைக் கதைகள் வேணுமா? ஃபாலோ பண்ணுங்க!', sub: 'ஃபாலோ செய்யுங்கள்!' },
    ],
    facts: [
      ['Annadurai born in Kothavadi (Pollachi area, Coimbatore district); primary school in a panchayat union school there; says all his education was in Tamil medium', 'Wikipedia "Mylswamy Annadurai"; The Quint and The Statesman interviews (his own words)'],
      ['His father was a primary school teacher', 'The Better India'],
      ['Annadurai was project director of Chandrayaan-1 (2004-2008), India\'s first Moon mission', 'Wikipedia "Mylswamy Annadurai"; DNA India'],
      ['Chandrayaan-2 lander crashed in September 2019 because of a software glitch', 'CBS News (software glitch); Gulf News (September 2019)'],
      ['Veeramuthuvel: Villupuram, studied at the Railway school, father a Southern Railway technician, diploma in mechanical engineering, PhD at IIT Madras; became Chandrayaan-3 project director after the Chandrayaan-2 failure', 'Wikipedia "P Veeramuthuvel"; The South First; DNA India; IIT Madras alumni page; Gulf News'],
      ['Chandrayaan-3 landed on 23 August 2023, first spacecraft to land near the Moon\'s south polar region', 'Nature India; Engadget; CBS News; Live Science'],
    ],
    sources: 'ஆதாரம்: Wikipedia, Nature, CBS News, The South First',
    captionEn: 'Two Tamil Nadu school kids, M. Annadurai (Chandrayaan-1) and P. Veeramuthuvel (Chandrayaan-3), and the Moon landing near the south pole on 23 Aug 2023.',
  },
  // ---- Cinematic 3D film (Blender shots rendered once on Kaggle and cached in videos/shots/lightning/, see blender/storm_film.py) ----
  lightning: {
    emoji: '⚡',
    title: 'இடி இடிக்கும்போது இதை மட்டும் செய்யுங்கள்',
    scene: 'film', tags: ['LightningSafety', 'Damini', 'TamilNadu', 'SafetyTips'],
    film: { dir: 'videos/shots/lightning', shots: [1, 2, 3, 4, 5, 6, 7] }, // beat i shows shot i+1; the Reel is not built until every shot file exists
    beats: [
      { say: 'அந்தி நேரம். அப்பா, அம்மா, குட்டிப் பாப்பா — கைகோர்த்து வயல் வரப்புல வீட்டுக்கு நடந்து போறாங்க. ஆனா இந்தியாவுல இயற்கைப் பேரிடர்களால் நடக்கற இறப்புகள்ல, மின்னல்தான் முதலிடம். தமிழ்நாட்லயும் பல வருஷங்கள்ல அறுபதுக்கும் மேல உயிர்கள் போயிருக்கு.', sub: 'கைகோர்த்த குடும்பம்…\nமின்னல் முதல் உயிர்க்கொல்லி ⚡' },
      { say: 'மழை பெய்றதுக்கு முன்னாடியும் மின்னல் தாக்கலாம். இடி சத்தம் கேட்டுடுச்சுன்னா, மழை வரட்டும்னு காத்திருக்காதீங்க.', sub: 'இடி கேட்டால்\nஉடனே பாதுகாப்பு தேடுங்கள்' },
      { say: 'தனியா நிக்கிற உயரமான மரம், திறந்த வயல், தண்ணி இருக்கற இடங்கள்ல மின்னல் அதிகமா தாக்கும். அங்க நிக்காதீங்க.', sub: 'தனி மரம் · திறந்த வெளி · நீர்\nஆபத்து ⚠️' },
      { say: 'மின்னலைப் பார்த்ததும் எண்ண ஆரம்பிங்க. இடி சத்தம் முப்பது வினாடிக்குள்ள கேட்டா, உடனே உள்ள போங்க.', sub: 'மின்னல் → இடி: 30 வினாடிக்குள்\nஉடனே உள்ளே!' },
      { say: 'பாதுகாப்பான இடம் மூடின கட்டடம், இல்லன்னா கண்ணாடி ஏத்தின மூடின வாகனம். ரப்பர் செருப்பும் டயரும் உங்களைக் காப்பாத்தாது.', sub: 'மூடிய கட்டடம் / வாகனம்\nரப்பர் செருப்பு காக்காது' },
      { say: 'கடைசி இடிச் சத்தம் கேட்டு முப்பது நிமிஷம் காத்திருந்துதான் வெளிய வரணும். டாமினி செயலி முன்கூட்டியே எச்சரிக்கை தரும்.', sub: 'கடைசி இடிக்குப் பின் 30 நிமிடம்\nDamini செயலி', note: 'மின்னல் தாக்கியவரைத் தொடுவது பாதுகாப்பானது —\nஉடனே அவசர உதவிக்கு அழையுங்கள் (108 / 112)' },
      { say: 'இது மாதிரி பயனுள்ள தகவல்களுக்கு, பி டி எஃப் டூல்ஸ் இந்தியா டாட் காம்.', sub: 'pdftoolsindia.com' },
    ],
    facts: [
      ['Lightning is the largest cause of natural-disaster deaths in India (about 2,000–3,000 a year since 2002)', 'NCRB-based reporting; MoES / IITM Pune'],
      ['Tamil Nadu recorded more than 60 lightning deaths in most years since 1995', 'NCRB data cited by a VIT professor (news reports)'],
      ['Lightning can strike before the rain arrives, miles from the storm: "When thunder roars, go indoors"', 'NOAA / National Weather Service lightning safety'],
      ['Isolated tall trees, open fields, hilltops and water are the most dangerous places during a thunderstorm', 'NOAA / NWS; NSSL'],
      ['30-30 rule: if the flash-to-bang is 30 s or less go indoors; wait 30 minutes after the last thunder', 'NOAA / NWS; Ready.gov'],
      ['Safe shelter is a fully enclosed building or a hard-top vehicle with windows closed; rubber-soled shoes and tyres do not protect', 'NOAA / NWS'],
      ['Lightning victims carry no charge and are safe to touch; call emergency services (108 ambulance, 112 national emergency number)', 'NOAA / NWS; Government of India ERSS'],
      ['Damini app (IITM Pune) sends GPS-based lightning alerts about 20–40 km ahead; the Reel does not claim it is in Tamil', 'IITM Pune / MoES'],
    ],
    sources: 'ஆதாரம்: NOAA/NWS, NCRB, IITM-Pune (Damini)',
    captionEn: 'Lightning safety in Tamil: India\'s top natural-disaster killer, the 30-30 rule, safe shelter, and the Damini alert app. A short film by PDF Tools India. The pictures are illustrations (AI-generated and 3D-rendered), not real footage or a real event.',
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
  // picture mode: images/stories/<id>/1.jpg, 2.jpg … (made with any AI picture tool, placed in the repo). Without them the code-drawn scene is used.
  const images = []; for (let i = 1; i <= 12; i++) { const f = `images/stories/${id}/${i}.jpg`; if (fs.existsSync(f)) images.push(f); else break; }
  if (s.needsImages && !images.length) throw new Error(`Story "${id}" needs its pictures: add images/stories/${id}/1.jpg … ${Math.max(...s.beatImg) + 1}.jpg to the repo first.`);
  if (s.film) { // cinematic film: every beat is one cached 3D shot (rendered once on Kaggle); the page draws only the transparent overlay
    const dir = process.env.FILM_SHOT_DIR || s.film.dir;
    const files = s.film.shots.map((n) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => new RegExp(`^s${n}_.*\\.mp4$`).test(f)).sort().pop() : null));
    const miss = s.film.shots.filter((n, i) => !files[i]);
    if (miss.length) throw new Error(`Film "${id}" needs its 3D shots first (missing: ${miss.join(', ')}). Run "3D film shots on Kaggle free GPU" and wait until it finishes.`);
    const cfg = { story: 'film', scene: id, transparent: true, palette, k: 1, nom, max: 100, beats: beats.map(({ sub, w }, i) => ({ sub, w, note: s.beats[i].note || '' })), sfx, sources: s.sources, film: { clips: files.map((f) => path.join(dir, f)) } };
    return { cfg, lines: beats.map((b) => b.speak) };
  }
  const clipFile = `videos/stories/${id}/landing.mp4`; const clips = s.clipBeat != null && fs.existsSync(clipFile) ? [{ file: clipFile, beat: s.clipBeat }] : [];
  const cfg = { story: 'tnstory', scene: id, palette, k: 1, nom, max: 100, beats: beats.map(({ sub, w }) => ({ sub, w })), sfx, sources: s.sources, ...(clips.length ? { clips } : {}), ...(images.length ? { images, beatImg: s.beatImg } : {}) };
  return { cfg, lines: beats.map((b) => b.speak) };
}

export function buildTnStoryCaptions(id) {
  const s = TNSTORIES[id]; const site = 'pdftoolsindia.com';
  const body = `${s.title}\n\n${s.beats.map((b) => '• ' + b.sub.replace(/\n/g, ' — ')).join('\n')}\n\n${s.captionEn}\n\nஆதாரங்கள்: ${[...new Set(s.facts.map((f) => f[1]))].join('; ')}`;
  const tags = ['#TamilNadu', '#TamilStory', '#DidYouKnow', ...s.tags.map((t) => '#' + t), '#PDFToolsIndia'];
  const foot = `\n\n👉 இலவச Tamil + English tools: https://${site}\n▶ YouTube @pdftoolsindia · 📸 Instagram pdftoolsindia · 📘 Facebook PDF Tools India\n\n`;
  const text = body + foot + tags.join(' ');
  return { instagram: text, facebook: text, youtube: text + ' #Shorts', title: `${s.emoji || '🌉'} ${s.title} | PDF Tools India #Shorts`.slice(0, 100), youtubeTags: ['tamil nadu', 'tamil story', 'did you know', 'pdf tools india', ...s.tags.map((x) => x.toLowerCase())] };
}
