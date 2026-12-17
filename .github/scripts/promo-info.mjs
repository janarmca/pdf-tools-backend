// "Did you know?" Reel: ONE true, useful fact + how to do it with a pdftoolsindia tool. Made by plain code (no AI, no paid service).
// RULE: every fact here must be verifiable and stable (formats, formulas, standards). No prices, deadlines or rules that change by year.
import { NOM, PALETTES, istDay } from './promo-anim.mjs';
import { MAX, FOLLOW } from './promo-tags.mjs';

const SITE = 'pdftoolsindia.com';
// tool = id in promo-catalog; hook = short headline (<= 34 chars); fact = text on the card (<= 150 chars); say = what the voice reads (optional);
// steps = exactly 3 short lines; note = optional small line under the fact.
export const FACTS = [
  { id: 'pan-format', tool: 'pantan', hook: 'PAN எண்ணில் ரகசியம்!', fact: 'PAN = 10 எழுத்து: 5 எழுத்து + 4 இலக்கம் + 1 எழுத்து. 4-வது எழுத்து P என்றால் தனிநபர், C என்றால் நிறுவனம்.', steps: ['PAN எண்ணை உள்ளிடுங்கள்', 'சரிபார் பொத்தானைத் தட்டுங்கள்', 'சரியா, தவறா — உடனே பாருங்கள்'] },
  { id: 'gstin-pan', tool: 'pantan', hook: 'GSTIN-க்குள் PAN இருக்கு!', fact: 'GSTIN 15 எழுத்து. முதல் 2 இலக்கம் மாநிலக் குறியீடு (தமிழ்நாடு = 33). அடுத்த 10 எழுத்து அதே நபரின் PAN.', steps: ['PAN எண்ணை உள்ளிடுங்கள்', 'சரிபார் பொத்தானைத் தட்டுங்கள்', 'வடிவம் சரியா என்று பாருங்கள்'] },
  { id: 'cheque-words', tool: 'rupeewords', hook: 'காசோலையில் எண் ≠ எழுத்து?', fact: 'காசோலையில் தொகை எண்ணிலும் எழுத்திலும் வேறுபட்டால், பொதுவாக எழுத்தில் உள்ள தொகையே செல்லும் (NI சட்டம் பிரிவு 18).', steps: ['தொகையை உள்ளிடுங்கள்', 'எழுத்தில் மாற்றுங்கள்', 'அப்படியே காசோலையில் எழுதுங்கள்'] },
  { id: 'cheque-3m', tool: 'rupeewords', hook: 'காசோலை எத்தனை மாதம் செல்லும்?', fact: 'காசோலை தேதியிலிருந்து 3 மாதங்கள் வரை மட்டுமே செல்லும். அதற்குப் பிறகு வங்கி ஏற்காது.', steps: ['தொகையை உள்ளிடுங்கள்', 'எழுத்தில் மாற்றுங்கள்', 'தவறில்லாமல் எழுதுங்கள்'] },
  { id: 'land-cent', tool: 'unitconv', hook: '1 ஏக்கர் = எத்தனை சென்ட்?', fact: '1 ஏக்கர் = 100 சென்ட். 1 சென்ட் = 435.6 சதுர அடி. 1 ஏக்கர் = 43,560 சதுர அடி.', steps: ['அளவை உள்ளிடுங்கள்', 'மாற்ற வேண்டிய அலகைத் தேர்ந்தெடுங்கள்', 'உடனே முடிவு பாருங்கள்'] },
  { id: 'hectare', tool: 'unitconv', hook: '1 ஹெக்டேர் எத்தனை ஏக்கர்?', fact: '1 ஹெக்டேர் = 2.47 ஏக்கர் (தோராயமாக). 1 ஏக்கர் = 0.4047 ஹெக்டேர்.', steps: ['அளவை உள்ளிடுங்கள்', 'மாற்ற வேண்டிய அலகைத் தேர்ந்தெடுங்கள்', 'உடனே முடிவு பாருங்கள்'] },
  { id: 'bmi', tool: 'bmicalc', hook: 'BMI எப்படிக் கணக்கிடுவது?', fact: 'BMI = எடை (கிலோ) ÷ உயரம் (மீட்டர்) ². WHO அளவுப்படி 18.5 முதல் 24.9 வரை சாதாரண எடை.', note: 'இது தோராய அளவு; மருத்துவ ஆலோசனைக்கு மாற்று அல்ல.', steps: ['எடை, உயரம் உள்ளிடுங்கள்', 'கணக்கிடு பொத்தானைத் தட்டுங்கள்', 'உங்கள் BMI-ஐப் பாருங்கள்'] },
  { id: 'leap', tool: 'datecalc', hook: 'Leap year விதி தெரியுமா?', fact: '4-ஆல் வகுபடும் ஆண்டு leap year. ஆனால் நூற்றாண்டு என்றால் 400-ஆல் வகுபட வேண்டும். 2000 leap year, 1900 இல்லை.', steps: ['இரண்டு தேதிகளைத் தேர்ந்தெடுங்கள்', 'கணக்கிடுங்கள்', 'நாட்கள் வித்தியாசம் பாருங்கள்'] },
  { id: 'qr-level', tool: 'qrgen', hook: 'QR கிழிந்தாலும் வேலை செய்யும்!', fact: 'QR code-ல் பிழை திருத்த அளவு L, M, Q, H. H என்றால் சுமார் 30% சேதமடைந்தாலும் படிக்க முடியும்.', steps: ['உரை அல்லது link உள்ளிடுங்கள்', 'QR உருவாக்குங்கள்', 'படமாக Download செய்யுங்கள்'] },
  { id: 'rule72', tool: 'sipcalc', hook: 'பணம் இரட்டிப்பாக எத்தனை வருடம்?', fact: '72 ÷ ஆண்டு வட்டி% = பணம் இரட்டிப்பாகும் தோராய ஆண்டுகள். 8% வட்டி என்றால் சுமார் 9 ஆண்டுகள்.', note: 'தோராயக் கணக்கு மட்டுமே.', steps: ['தொகை, வட்டி, ஆண்டு உள்ளிடுங்கள்', 'கணக்கிடுங்கள்', 'வளர்ச்சியைப் பாருங்கள்'] },
  { id: 'emi-interest', tool: 'emicalc', hook: 'EMI-ல் வட்டி எவ்வளவு?', fact: 'EMI-ல் ஆரம்ப மாதங்களில் பெரும்பகுதி வட்டிக்கே போகும். அசல் குறைய குறைய வட்டிப் பங்கு குறையும்.', steps: ['கடன் தொகை, வட்டி, காலம் உள்ளிடுங்கள்', 'கணக்கிடுங்கள்', 'மாத EMI-ஐப் பாருங்கள்'] },
  { id: 'jpg-png', tool: 'imgcompress', hook: 'JPG vs PNG — எது சிறந்தது?', fact: 'புகைப்படத்துக்கு JPG, சிறிய கோப்பு. எழுத்து, screenshot, transparent படத்துக்கு PNG, கூர்மை குறையாது.', steps: ['படத்தைத் தேர்ந்தெடுங்கள்', 'தரத்தை அமையுங்கள்', 'சிறிய படத்தை Download செய்யுங்கள்'] },
  { id: 'wa-quality', tool: 'img2pdf', hook: 'WhatsApp-ல் படம் மங்குதா?', fact: 'WhatsApp-ல் Photo ஆக அனுப்பினால் தரம் குறையும். Document ஆக அனுப்பினால் அசல் தரம் இருக்கும்.', steps: ['படங்களைத் தேர்ந்தெடுங்கள்', 'PDF ஆக்குங்கள்', 'Document ஆக அனுப்புங்கள்'] },
  { id: 'scan-ocr', tool: 'pdfocrsearchable', hook: 'Scan PDF-ல் Copy வரலையா?', fact: 'Scan செய்த PDF உண்மையில் ஒரு படம். அதில் எழுத்தைத் தேடவோ copy செய்யவோ முடியாது. OCR செய்தால் முடியும்.', steps: ['Scan PDF-ஐத் தேர்ந்தெடுங்கள்', 'OCR தொடங்குங்கள்', 'தேடக்கூடிய PDF Download செய்யுங்கள்'] },
  { id: 'strong-pass', tool: 'passgen', hook: 'வலுவான Password எது?', fact: '12 எழுத்துக்கு மேல், எழுத்து, எண், குறி கலந்தது வலுவானது. ஒரே password-ஐ பல இடங்களில் பயன்படுத்தாதீர்கள்.', steps: ['நீளத்தைத் தேர்ந்தெடுங்கள்', 'உருவாக்குங்கள்', 'நகலெடுத்துப் பாதுகாப்பாக வையுங்கள்'] },
  { id: 'reel-size', tool: 'socialresize', hook: 'Reel, Shorts அளவு தெரியுமா?', fact: 'Reels, Shorts, Status = 9:16 (1080×1920). Instagram feed படம் 4:5 (1080×1350) வரை. அளவு தவறினால் படம் வெட்டப்படும்.', steps: ['படத்தைத் தேர்ந்தெடுங்கள்', 'தளத்தின் அளவைத் தேர்ந்தெடுங்கள்', 'Download செய்யுங்கள்'] },
  { id: 'res-4k', tool: 'videoresize', hook: '4K = 1080p போல 4 மடங்கு!', fact: '1080p = 1920×1080. 4K = 3840×2160. 4K-ல் pixel எண்ணிக்கை 1080p-ஐ விட சரியாக 4 மடங்கு.', steps: ['Video-வைத் தேர்ந்தெடுங்கள்', 'தேவையான அளவைத் தேர்ந்தெடுங்கள்', 'Download செய்யுங்கள்'] },
  { id: 'mb-kb', tool: 'imgcompresskb', hook: '1 MB = எத்தனை KB?', fact: 'கணினி கணக்கில் 1 MB = 1024 KB. 2 MB வரம்பு என்றால் 2048 KB. 100 KB என்று கேட்டால் இன்னும் சிறியதாக்குங்கள்.', steps: ['படத்தைத் தேர்ந்தெடுங்கள்', 'தேவையான KB உள்ளிடுங்கள்', 'அந்த அளவிலேயே Download செய்யுங்கள்'] },
  { id: 'a4', tool: 'pdfresize', hook: 'A4 அளவு எவ்வளவு?', fact: 'A4 = 210 × 297 மிமீ. Letter = 8.5 × 11 அங்குலம். இந்தியாவில் பெரும்பாலும் A4; அமெரிக்கா, கனடாவில் Letter.', steps: ['PDF-ஐத் தேர்ந்தெடுங்கள்', 'A4 அளவைத் தேர்ந்தெடுங்கள்', 'Download செய்யுங்கள்'] },
  { id: 'dpi', tool: 'photoresize', hook: 'Print-க்கு எத்தனை pixel?', fact: '300 DPI-ல் 4×6 அங்குல அச்சுக்கு 1200×1800 pixel வேண்டும். Pixel குறைவாக இருந்தால் அச்சில் மங்கும்.', steps: ['படத்தைத் தேர்ந்தெடுங்கள்', 'pixel அளவு உள்ளிடுங்கள்', 'Download செய்யுங்கள்'] },
  { id: 'tamil-unicode', tool: 'tamilfont', hook: 'தமிழ் எழுத்து உடைகிறதா?', fact: 'Bamini போன்ற பழைய font-ல் எழுதிய தமிழ் Unicode இல்லை. Unicode ஆக மாற்றினால்தான் WhatsApp, Google-ல் சரியாகத் தெரியும்.', steps: ['பழைய font உரையை ஒட்டுங்கள்', 'Unicode ஆக மாற்றுங்கள்', 'நகலெடுத்துப் பயன்படுத்துங்கள்'] },
  { id: 'gst-reverse', tool: 'gstcalc', hook: 'GST-லிருந்து அசல் விலை?', fact: 'அசல் விலை = தொகை × 100 ÷ (100 + GST%). உதாரணம்: 18% GST-உடன் ₹1180 என்றால் அசல் விலை ₹1000.', steps: ['தொகையை உள்ளிடுங்கள்', 'GST விகிதத்தைத் தேர்ந்தெடுங்கள்', 'அசல் விலை, GST பாருங்கள்'] },
  { id: 'percent-trap', tool: 'percentcalc', hook: '20% குறைந்து 20% ஏறினால்?', fact: 'விலை 20% குறைந்து பிறகு 20% ஏறினால் அசல் விலைக்கு வராது. 100 ரூபாய் 96 ரூபாய் ஆகும்.', steps: ['எண்ணை உள்ளிடுங்கள்', 'சதவீதத்தை உள்ளிடுங்கள்', 'முடிவைப் பாருங்கள்'] },
  { id: 'sign-vs-dsc', tool: 'sign', hook: 'Image sign = DSC ஆகுமா?', fact: 'PDF-ல் கையொப்பப் படம் சேர்ப்பது சாதாரண கையொப்பம் மட்டுமே. DSC என்பது சான்றிதழ் அடிப்படையிலான digital signature; வேறு விஷயம்.', steps: ['PDF-ஐத் தேர்ந்தெடுங்கள்', 'கையொப்பத்தை வரைந்து வையுங்கள்', 'Download செய்யுங்கள்'] },
  { id: 'heic', tool: 'heic2jpg', hook: 'iPhone படம் Upload ஆகலையா?', fact: 'iPhone படம் HEIC வடிவில் இருக்கும். பல இணையதளங்கள் அதை ஏற்காது. JPG ஆக மாற்றினால் எங்கும் வேலை செய்யும்.', steps: ['HEIC படத்தைத் தேர்ந்தெடுங்கள்', 'JPG தேர்ந்தெடுங்கள்', 'Download செய்யுங்கள்'] },
];

// the fact for a given IST day (cycles through all of them); FACT=<id> forces one.
export function pickFact(day = istDay(), force = '') {
  return FACTS.find((f) => f.id === force) || FACTS[Math.floor(day / 3) % FACTS.length];
}
export function validateFacts(catalog) {
  const bad = []; const ids = new Set();
  for (const f of FACTS) {
    if (ids.has(f.id)) bad.push('duplicate ' + f.id); ids.add(f.id);
    if (!catalog.some((t) => t.id === f.tool)) bad.push(f.id + ': unknown tool ' + f.tool);
    if (!f.hook || f.hook.length > 34) bad.push(f.id + ': hook length');
    if (!f.fact || f.fact.length > 170) bad.push(f.id + ': fact length');
    if (!Array.isArray(f.steps) || f.steps.length !== 3) bad.push(f.id + ': needs 3 steps');
  }
  return bad;
}

export function buildInfoCaptions(f, t) {
  const lines = (...x) => x.filter(Boolean).join('\n\n');
  const tags = (k) => ['#PDFToolsIndia', '#TamilNadu', '#DidYouKnow', '#Tanglish', '#FreeTools'].slice(0, MAX[k]);
  const body = `💡 ${f.hook}\n${f.fact}${f.note ? '\n' + f.note : ''}`;
  const how = `இதை உடனே ${t.ta || t.name} tool-ல் செய்யுங்கள்:\n` + f.steps.map((s, i) => `${i + 1}️⃣ ${s}`).join('\n');
  const ig = lines(body, how, '👉 Link in bio — ' + SITE, '📌 Save பண்ணுங்க · 📲 தேவைப்படும் friend-க்கு Send பண்ணுங்க', FOLLOW, tags('instagram').join(' '));
  const fb = lines(body, how, '🔁 Share பண்ணுங்க — உங்க நண்பர்களுக்கும் உதவும்! (' + SITE + ')', FOLLOW, tags('facebook').join(' '));
  const yt = lines(body, how, '👉 ' + (t.url || 'https://' + SITE), FOLLOW, [...tags('youtube'), '#Shorts'].join(' '));
  return { instagram: ig, facebook: fb, youtube: yt, youtubeTags: ['pdftoolsindia', 'did you know', 'tamil', 'tanglish', t.name.toLowerCase()], title: `💡 ${f.hook} | PDF Tools India #Shorts` };
}

// Scene timeline (nominal seconds, same length as the other Shorts; the voice stretches it):
//  0.3-7.4 hook + fact card | 7.6-9.5 "do it with <tool>" | 9.6-14.0 three steps | 14.3+ site + follow
export function buildInfoPlan(f, t, day = istDay()) {
  const palette = PALETTES[Math.floor(day / 2) % PALETTES.length];
  const ta = String(t.ta || t.name); const tname = ta.length <= 26 ? ta : t.name;
  const paid = !!t.paid;
  const subs = [[0.3, 7.4, f.hook], [7.6, 9.5, `இதை ${tname}-ல் செய்யுங்கள்`], [9.6, 11.1, f.steps[0]], [11.2, 12.7, f.steps[1]], [12.8, 14.1, f.steps[2]], [14.4, NOM - 0.2, paid ? 'AI tool — சிறு கட்டணம்' : 'இலவசம் · Login வேண்டாம்']];
  const spoken = [`${f.hook} ${f.fact}`, `இதை உடனே ${tname} டூலில் செய்யலாம்.`, f.steps[0], f.steps[1], f.steps[2], 'பி டி எஃப் டூல்ஸ் இந்தியா டாட் காம். தினமும் ஒரு புது தகவல், ஃபாலோ பண்ணுங்க!'];
  const cfg = { story: 'info', palette, k: 1, nom: NOM, name: t.name, ta, icon: t.icon || '🛠', toolName: tname, hook: f.hook, fact: f.fact, note: f.note || '', steps: f.steps, badges: paid ? ['AI உதவி', 'சிறு கட்டணம்', 'Phone-லேயே'] : ['இலவசம்', 'Login இல்லை', 'Phone-லேயே'], subs };
  return { cfg, lines: spoken };
}
