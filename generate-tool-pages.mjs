// generate-tool-pages.mjs
//
// Generates one static, crawlable, indexable landing page per tool at
// /tools/<slug>.html, plus a regenerated sitemap.xml listing all of them
// alongside the existing homepage + blog pages.
//
// WHY: the site is a single-page app — every route serves the same
// index.html, and every tool is opened via client-side JS (no per-tool
// <a href>, no per-tool <title>/meta). Google Search Console showed
// "Discovered: 9" — exactly the sitemap's URL count (homepage + blog) —
// because there was nothing else for Googlebot to find or meaningfully
// index. This script does NOT touch the app itself (index.source.html
// already has its own small, separate edit adding real hrefs to tool
// cards) — it only adds new, additive static pages that link into the
// existing, unmodified interactive tool via the app's own already-working
// ?tool=<id> deep link.
//
// USAGE: node generate-tool-pages.mjs
// Safe to re-run any time tools are added/removed/renamed — it always
// regenerates every /tools/*.html file and the full sitemap.xml from
// the current TOOLS array, so nothing drifts out of sync.

import fs from 'fs';
import path from 'path';
import { SEO_EXTRA } from './seo-content.mjs';
import { SEO_TA } from './seo-content-ta.mjs';
import { TA_TOOL } from './ta-names.mjs';
import { CAT_THEME, BASE_CSS, HEADER, FOOTER } from './pages-style.mjs';
import { AUDIENCE_HUBS, audienceHtml, hubSections } from './audience-hubs.mjs';

const SITE = 'https://pdftoolsindia.com';
const OUT_DIR = './tools';

const CATEGORY_LABEL = {
  pdf: 'PDF', business: 'Shop & trades', calc: 'Calculators', office: 'Office & tax', docs: 'Documents', farm: 'Farming', utility: 'Everyday tools', image: 'Image',
  video: 'Video', ai: 'AI', education: 'Education',
};
const CATEGORY_BLURB = {
  pdf: 'Runs entirely in your browser — your file is never uploaded to a server.',
  business: 'Orders, bills with UPI QR, credit book, cash book, wages and stock for shops and every trade.',
  calc: 'Instant, free calculators for money, GST and dates.',
  office: 'Income tax, TDS, salary and office paperwork tools.',
  docs: 'Fill-in formats for resumes, biodata, invitations and agreements.',
  farm: 'Free tools for Tamil farmers, including organic inputs.',
  utility: 'Small everyday helpers — QR, library, astrology and text tools.',
  image: 'Runs entirely in your browser — your photo is never uploaded to a server.',
  video: 'Free by default, with an optional paid Fast Server upgrade for large files.',
  ai: 'Powered by AI — reads, writes or generates content a simple script cannot.',
  education: 'Free learning games and quizzes for Grades 1–12.',
};

const SLUG_OVERRIDES = { 'Type Race — Typing Practice Game': 'typing-race-game' };
function slugify(name) {
  if (SLUG_OVERRIDES[name]) return SLUG_OVERRIDES[name];
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

const STANDALONE_IDS = new Set(['bizapp', 'iyarkai', 'tamillibrary', 'uzhavartools', 'photoresize', 'postermaker', 'tnrentagreement', 'tnsaledeed', 'kalvikalanjiyam']); // real root pages — no generated /tools/ duplicate
function readTools(all = false) {
  const src = fs.readFileSync('index.source.html', 'utf8');
  const m = src.match(/const TOOLS = \[([\s\S]*?)\n\];/);
  if (!m) throw new Error('Could not find TOOLS array in index.source.html — aborting rather than generating from stale/guessed data.');
  const body = m[1];
  // Matches this codebase's one consistent object-literal shape:
  // {id:'x', name:'y', desc:'z', icon:'i', color:'#hex', cat:'c'[, cost:N]}
  const re = /\{id:'((?:[^'\\]|\\.)*)',\s*name:'((?:[^'\\]|\\.)*)',\s*desc:'((?:[^'\\]|\\.)*)',\s*icon:'((?:[^'\\]|\\.)*)',\s*color:'(#[0-9A-Fa-f]{6})',\s*cat:'([a-z]+)'(?:,\s*cost:(\d+))?(?:,\s*lazy:'[a-z0-9]+')?\s*\}/g;
  const unescapeJs = s => s.replace(/\\(.)/g, '$1');
  const tools = [];
  let mm;
  while ((mm = re.exec(body))) {
    tools.push({
      id: unescapeJs(mm[1]), name: unescapeJs(mm[2]), desc: unescapeJs(mm[3]),
      icon: mm[4], color: mm[5], cat: mm[6], cost: mm[7] ? parseInt(mm[7], 10) : 0,
    });
  }
  return all ? tools : tools.filter(t => !STANDALONE_IDS.has(t.id));
}

function pageHtml(t, slug, related) {
  const isPaid = t.cost > 0;
  const catLabel = CATEGORY_LABEL[t.cat] || t.cat;
  const title = isPaid
    ? `${t.name} — AI Tool Online | PDF Tools India`
    : `${t.name} — Free Online Tool | PDF Tools India`;
  const metaDesc = isPaid
    ? `${t.desc}. Use ${t.name} online at PDF Tools India — AI-powered, ${t.cost} credit${t.cost>1?'s':''} per use, works on mobile & desktop.`
    : `${t.desc}. Use ${t.name} free online at PDF Tools India — no signup, no install required, works on mobile & desktop.`;
  const X = SEO_EXTRA[t.id];
  const title2 = X ? X.title : title;
  const metaDesc2 = X ? X.desc : metaDesc;
  const costNote = isPaid
    ? `<p class="note">🤖 This is an AI-powered tool — costs ${t.cost} credit${t.cost>1?'s':''} per use. You'll always see this cost and confirm before it's charged.</p>`
    : `<p class="note">🔒 ${CATEGORY_BLURB[t.cat] || 'Free to use.'}</p>`;

  const free = !isPaid;
  const faqs = [
    ...((SEO_TA[t.id] && SEO_TA[t.id].faqs) || []),
    ...((SEO_EXTRA[t.id] && SEO_EXTRA[t.id].faqs) || []),
    [`Is ${t.name} free to use?`, free ? `Yes. ${t.name} is free on PDF Tools India — no signup, no watermark and no daily limit.` : `${t.name} is AI-powered, so it uses ${t.cost} credit${t.cost>1?'s':''} per run. You always see the cost and confirm before anything is charged; the rest of the site's tools stay free.`],
    [`Is my data safe when I use ${t.name}?`, (t.cat === 'pdf' || t.cat === 'image' || t.cat === 'education') ? `Yes. ${t.name} runs inside your own browser, so your files and text never leave your device.` : (t.cat === 'ai' ? `Your file is sent only to the AI service needed to produce the result, over an encrypted connection, and is not kept after processing.` : `Most processing happens in your browser. Heavy video jobs can optionally use a faster server, and files there are deleted after processing.`)],
    [`Does ${t.name} work on mobile?`, `Yes. ${t.name} works on Android phones, iPhones, tablets and desktop browsers. The interface is available in Tamil and English.`],
    [`What does ${t.name} do?`, `${t.desc}.`],
  ];
  const faqHtml = faqs.map(([q, a]) => `<h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p>`).join('\n      ');
  const ld = JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: t.name, description: t.desc, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (web browser)', url: `${SITE}/tools/${slug}`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, inLanguage: ['en', 'ta'] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'PDF Tools India', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: catLabel, item: `${SITE}/${t.cat}-tools` }, { '@type': 'ListItem', position: 3, name: t.name, item: `${SITE}/tools/${slug}` } ] },
  ]).replace(/</g, '\\u003c');
  const relatedLinks = related.map(r => {
    const m = TA_TOOL[r.id] || [];
    return `<a class="tc" href="/tools/${slugify(r.name)}"><span class="ic" style="background:${r.color}">${r.icon}</span><span class="tx"><div class="nm">${escapeHtml(m[0] || r.name)}${m[0] ? `<small>${escapeHtml(r.name)}</small>` : ''}</div></span></a>`;
  }).join('\n        ');
  const theme = CAT_THEME[t.cat] || CAT_THEME.pdf;
  const taName = (TA_TOOL[t.id] || [])[0] || t.name;
  const taDesc = (TA_TOOL[t.id] || [])[1] || t.desc;
  const costNoteText = isPaid
    ? `🤖 This is an AI-powered tool — costs ${t.cost} credit${t.cost>1?'s':''} per use. You'll always see this cost and confirm before it's charged.`
    : `🔒 ${CATEGORY_BLURB[t.cat] || 'Free to use.'}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title2)}</title>
<meta name="description" content="${escapeHtml(metaDesc2)}">
<link rel="canonical" href="${SITE}/tools/${slug}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(title2)}">
<meta property="og:description" content="${escapeHtml(metaDesc2)}">
<meta property="og:url" content="${SITE}/tools/${slug}">
<meta property="og:site_name" content="PDF Tools India">
<meta property="og:image" content="${SITE}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/og-image.png">
<link rel="icon" href="/favicon.ico">
<script type="application/ld+json">${ld}</script>
<style>${BASE_CSS}
  :root{--brand:${t.color};}
</style>
</head>
<body>
  ${HEADER}
  <div class="wrap">
    <div class="crumb"><a href="/?home=1">PDF Tools India</a> › <a href="/${t.cat}-tools">${escapeHtml(theme.ta)}</a> › ${escapeHtml(t.name)}</div>
    <div class="hero" style="background:linear-gradient(135deg,${t.color},#1d2540);">
      <div class="row">
        <div class="big">${t.icon}</div>
        <div><h1>${escapeHtml(t.name.split(' — ')[0])}</h1><div class="en">${escapeHtml(taName)}</div></div>
      </div>
      <p>${escapeHtml(t.desc)}</p>
      <p lang="ta">${escapeHtml(taDesc)}</p>
      <p style="margin-top:6px;opacity:.85;font-size:13.5px;">${escapeHtml(t.desc)}</p>
      <a class="cta" href="/?tool=${encodeURIComponent(t.id)}">இப்போதே திற · Open →</a>
      <div class="pills"><span class="pill">${isPaid ? `⚡ AI கருவி — ${t.cost} credit` : '✓ இலவசம்'}</span><span class="pill">🔒 கோப்பு உங்கள் சாதனத்திலேயே</span><span class="pill">📱 மொபைல் + கணினி</span></div>
    </div>
    <div class="section">
      <h2>About this tool <small lang="ta">இந்தக் கருவி பற்றி</small></h2>
      <p>${X ? escapeHtml(X.intro) + ' ' : ''}${escapeHtml(t.name)} is part of PDF Tools India's ${escapeHtml(catLabel)} toolkit. ${escapeHtml(t.desc)}. ${CATEGORY_BLURB[t.cat] || ''} Available in Tamil and English, on both mobile and desktop, with no account required to try it.</p>
      <p style="margin-top:8px;">${costNoteText}</p>
    </div>
    <div class="section">
      <h2>How it works <small lang="ta">எப்படிப் பயன்படுத்துவது?</small></h2>
      <ol>
        ${X ? X.steps.map(x => `<li>${escapeHtml(x)}</li>`).join('\n        ') : `<li>Click "Open ${escapeHtml(t.name)}" above.</li>
        <li>Follow the simple on-screen steps — add a file, type your input, or record, depending on the tool.</li>
        <li>Download or copy your result — that's it.</li>`}
      </ol>
    </div>
${SEO_TA[t.id] ? `    <div class="section">
      <h2>In Tamil <small lang="ta">தமிழில் சுருக்கமாக</small></h2>
      <p>${escapeHtml(SEO_TA[t.id].intro)}</p>
      <ul>${SEO_TA[t.id].tips.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
    </div>
` : ''}${X && X.uses ? `    <div class="section">
      <h2>Common uses <small lang="ta">எதற்குப் பயன்படும்?</small></h2>
      <ul>${X.uses.map(u => `<li>${escapeHtml(u)}</li>`).join('')}</ul>
    </div>
` : ''}    <div class="section faq">
      <h2>FAQ <small lang="ta">அடிக்கடி கேட்கப்படும் கேள்விகள்</small></h2>
      ${faqHtml}
    </div>
    ${related.length ? `<div class="section">
      <h2>Related tools <small lang="ta">தொடர்புடைய கருவிகள்</small></h2>
      <div class="grid">
        ${relatedLinks}
      </div>
    </div>` : ''}
    ${FOOTER}
  </div>
</body>
</html>
`;
}

const STANDALONE_HREF = { bizapp: '/app', iyarkai: '/uzhavar-tools#organic', tamillibrary: '/tamil-library', uzhavartools: '/uzhavar-tools', photoresize: '/photo-resizer', postermaker: '/poster-maker', tnrentagreement: '/tn-rent-agreement', tnsaledeed: '/tn-sale-deed', kalvikalanjiyam: '/learn/' };
const HUB_META = {
  calc: { file: 'calc-tools.html', title: 'Free Calculators — EMI, Interest, GST, Gold, EB Bill | PDF Tools India',
    desc: 'Free online calculators in Tamil and English — EMI, loan interest, SIP, GST, discount, percentage, gold price, TNEB bill, age and date. No signup.',
    ta: 'EMI, வட்டி, SIP, GST, தள்ளுபடி, தங்க விலை, மின் கட்டணம், வயது, தேதி — உடனடிக் கணிப்பான்கள். பதிவு இல்லை, கட்டணம் இல்லை.',
    en: 'Everyday money and date calculators — loan EMI, interest, SIP, GST, discounts, gold, Tamil Nadu electricity bill, age and dates — instant and free.' },
  office: { file: 'office-tools.html', title: 'Income Tax, TDS, Salary & Office Tools | PDF Tools India',
    desc: 'Free office tools — income tax calculator, HRA, TDS due dates and late fee, salary slip, PF, DA arrears, attendance register and leave letters.',
    ta: 'வருமான வரி, HRA, TDS தேதி & தாமதக் கட்டணம், சம்பளச் சீட்டு, PF, DA நிலுவை, வருகைப் பதிவேடு, விடுப்புக் கடிதம்.',
    en: 'For employees, offices and accountants — income tax and HRA, TDS dates and late fees, payslips, PF, DA arrears, attendance and leave letters.' },
  docs: { file: 'docs-tools.html', title: 'Resume, Marriage Biodata, Invitation & Agreement Formats | PDF Tools India',
    desc: 'Free document makers — resume, marriage biodata, invitations, obituary notice, Tamil Nadu rent agreement and sale deed drafts, prescription format.',
    ta: 'Resume, திருமண பயோடேட்டா, அழைப்பிதழ், இரங்கல் அறிவிப்பு, வாடகை ஒப்பந்தம், கிரயப் பத்திர வரைவு — நிரப்பி அச்சிடுங்கள்.',
    en: 'Ready formats you fill in and print — resume, marriage biodata, invitations, notices, rent agreement and sale deed drafts. Drafts are not legal advice.' },
  farm: { file: 'farm-tools.html', title: 'Free Farmer Tools in Tamil — Land, Fertiliser, Organic Inputs | PDF Tools India',
    desc: 'Free Tamil farmer tools — cent/acre/kuzhi converter, fertiliser bags, spray mix, cost and break-even, organic inputs like Panchagavya and Jeevamrita, traditional rice.',
    ta: 'நில அளவு, உர மூட்டை, தெளிப்புக் கலவை, செலவு, இயற்கை இடுபொருள் (பஞ்சகவ்யம், ஜீவாமிர்தம்), பாரம்பரிய நெல் — உழவர்களுக்கு இலவசம்.',
    en: 'For Tamil farmers — land units, fertiliser and spray amounts, costs, organic inputs with their sources, and traditional rice varieties.' },
  utility: { file: 'utility-tools.html', title: 'Everyday Tools — QR Code, Tamil Library, Astrology, Text Tools | PDF Tools India',
    desc: 'Free everyday tools — QR code maker and scanner, Tamil library of free books, birth star and marriage matching, case converter, text compare, password generator.',
    ta: 'QR உருவாக்கு / படி, தமிழ் நூலகம், நட்சத்திரம் & பொருத்தம், உரைக் கருவிகள், கடவுச்சொல் — தினசரி உதவிக் கருவிகள்.',
    en: 'Small everyday helpers — QR codes, a library of free Tamil books, astrology, text tools and secure passwords.' },
  pdf:       { file: 'pdf-tools.html',       title: 'PDF Tools Online Free | PDF Tools India',
    desc: 'Free PDF tools online — merge, split, compress, convert PDF to Word/Excel/Image, sign and more. No signup, works on mobile & desktop. தமிழிலும் கிடைக்கும்.',
    ta: 'PDF வேலைகள் அனைத்தும் ஒரே இடத்தில் — இணை, பிரி, சுருக்கு, Word/Excel ஆக மாற்று, கையொப்பமிடு, கடவுச்சொல் இடு. எந்த கணக்கும் தேவையில்லை; உங்கள் கோப்பு உங்கள் சாதனத்தை விட்டு வெளியே போகாது.',
    en: 'Everyday PDF work — merging, splitting, compressing, converting and editing PDF files — runs directly in your browser, so your files are never uploaded.' },
  image:     { file: 'image-tools.html',     title: 'Image Tools Online Free | PDF Tools India',
    desc: 'Free image tools online — compress, convert, crop, resize, remove background and edit photos. No signup, works on mobile & desktop.',
    ta: 'படத்தைச் சுருக்கு, வடிவம் மாற்று, வெட்டு, Background நீக்கு, Passport அளவு தயாரி. எல்லாம் உங்கள் போனிலேயே நடக்கும்; படம் எங்கும் பதிவேறாது.',
    en: 'Compress, convert, crop, resize, remove backgrounds and add watermarks — all in your browser, with no premium tier hiding basic edits.' },
  business:  { file: 'business-tools.html',  title: 'Free Shop & Trade Tools — Orders, Bills + UPI, Credit Book | PDF Tools India',
    desc: 'Free business tools for Indian businesses — GST invoice generator, EMI calculator, rent receipt, quotation maker, amount in words and more.',
    ta: 'GST பில், EMI / வட்டிக் கணிப்பான், வாடகை ரசீது, விலைப்புள்ளி, ரூபாய் எழுத்தில் — சிறு வணிகர்களுக்கும் எல்லோருக்கும் தேவையான இந்திய வடிவக் கருவிகள்; இலவசம்.',
    en: 'Built around Indian formats and tax rules — GST invoices with CGST/SGST/IGST, EMI and interest calculators, receipts, quotations and everyday utilities.' },
  video:     { file: 'video-tools.html',     title: 'Video Tools Online Free | PDF Tools India',
    desc: 'Free video tools online — compress, merge, trim, convert and edit videos directly in your browser. No signup required.',
    ta: 'வீடியோவை வெட்டு, இணை, சுருக்கு, GIF ஆக்கு, வசன வரிகள் சேர். பதிவு தேவையில்லை; வீடியோவில் Watermark சேர்க்கப்படாது.',
    en: 'Trim, merge, compress, mute, loop, add subtitles and convert to GIF — with no watermark added to your video.' },
  ai:        { file: 'ai-tools.html',        title: 'AI Tools Online | PDF Tools India',
    desc: 'AI-powered tools — document summarizer, resume reviewer, AI translation, handwriting to text and more. Uses AI credits.',
    ta: 'AI உண்மையாகத் தேவைப்படும் வேலைகளுக்கு மட்டும் — ஆவணச் சுருக்கம், மொழிபெயர்ப்பு, கையெழுத்து → எழுத்து, Resume ஆலோசனை. இவற்றுக்கு மட்டும் சிறு credit செலவாகும்; மற்ற எல்லாக் கருவிகளும் இலவசம்.',
    en: 'These use paid AI models behind the scenes, so they run on a small credit system. Every other tool on PDF Tools India stays free.' },
  education: { file: 'education-tools.html', title: 'இலவசக் கல்விக் கருவிகள் & கற்றல் விளையாட்டுகள் | PDF Tools India',
    desc: 'Free education tools and learning games for Tamil students — Kalvi Kalanjiyam (Class 1–10), Tamil typing, Tamil font converter, math practice sheets, marks calculator and more.',
    ta: '1 முதல் 10 ஆம் வகுப்பு வரை தமிழ் மாணவர்களுக்காக — தினசரி சவால், நட்சத்திரங்கள், நாளைய உலகம் பாடங்கள் கொண்ட கல்வி களஞ்சியம்; தமிழ்த் தட்டச்சு, எழுத்துரு மாற்றி, கணக்குப் பயிற்சித் தாள், மதிப்பெண் கணிப்பான். எல்லாம் இலவசம்.',
    en: 'Learning through play for Tamil students in Classes 1–10, plus Tamil typing and font tools and student calculators. No ads, no account needed.' },
};
function hubHtml(cat, items) {
  const m = HUB_META[cat], th = CAT_THEME[cat];
  const cards = items.map(t => {
    const tm = TA_TOOL[t.id] || [];
    const href = STANDALONE_HREF[t.id] || `/?tool=${encodeURIComponent(t.id)}`; // straight into the tool — the explanation page stays reachable from search / sitemap
    const badge = t.cost > 0 ? `<span class="bd ai">⚡ ${t.cost}</span>` : '<span class="bd">இலவசம்</span>';
    return `<a class="tc" href="${href}"><span class="ic" style="background:${t.color}">${t.icon}</span><span class="tx"><div class="nm">${escapeHtml(tm[0] || t.name)}${tm[0] ? `<small>${escapeHtml(t.name.split(' — ')[0])}</small>` : ''}</div><div class="ds">${escapeHtml(tm[1] || t.desc)}</div></span>${badge}</a>`;
  }).join('\n        ');
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: m.title, description: m.desc, url: `${SITE}/${m.file.replace('.html','')}`, inLanguage: ['ta','en'], numberOfItems: items.length }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(m.title)}</title>
<meta name="description" content="${escapeHtml(m.desc)}">
<link rel="canonical" href="${SITE}/${m.file.replace('.html','')}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(m.title)}">
<meta property="og:description" content="${escapeHtml(m.desc)}">
<meta property="og:url" content="${SITE}/${m.file.replace('.html','')}">
<meta property="og:site_name" content="PDF Tools India">
<meta property="og:image" content="${SITE}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/og-image.png">
<link rel="icon" href="/favicon.ico">
<script type="application/ld+json">${ld}</script>
<style>${BASE_CSS}</style>
</head>
<body>
  ${HEADER}
  <div class="wrap">
    <div class="crumb"><a href="/?home=1">PDF Tools India</a> › ${escapeHtml(th.ta)} · <a href="/all-tools">எல்லாக் கருவிகள்</a></div>
    <div class="hero" style="background:${th.g};">
      <div class="row"><div class="big">${th.icon}</div><div><h1>Free ${escapeHtml(th.en)}</h1><div class="en">${items.length} free tools · ${escapeHtml(th.ta)}</div></div></div>
      <div class="pills"><span class="pill">🧰 ${items.length} கருவிகள்</span><span class="pill">${cat === 'ai' ? '⚡ credit தேவை' : '✓ இலவசம்'}</span><span class="pill">🔒 கோப்பு உங்கள் சாதனத்திலேயே</span></div>
    </div>
    <div class="section">
      <h2>All ${escapeHtml(th.en)} <small lang="ta">எல்லாக் கருவிகளும்</small></h2>
      <div class="grid">
        ${cards}
      </div>
    </div>
    <div class="section">
      <h2>About <small lang="ta">இந்தப் பகுதி பற்றி</small></h2>
      <p>${escapeHtml(m.ta)}</p>
      <p style="margin-top:8px;">${escapeHtml(m.en)}</p>
    </div>
    ${FOOTER}
  </div>
</body>
</html>
`;
}

// Tamil + English versions of the matrimony landing page (hreflang alternates, both directions)
const MATRIMONY_ALTS = [['ta', `${SITE}/matrimony/`], ['en', `${SITE}/matrimony/en/`], ['x-default', `${SITE}/matrimony/`]];


// /all-tools — one crawlable page that links to EVERY /tools/<slug> explanation page, grouped by category.
// Why: the home page is built by JavaScript and the category hubs link straight into the app (/?tool=id), so most explanation pages
// had no link pointing at them at all (only the sitemap). Google ranks pages with internal links much more readily.
function directoryHtml(tools) {
  const order = Object.keys(HUB_META);
  const groups = order.map(cat => ({ cat, items: tools.filter(t => t.cat === cat) })).filter(g => g.items.length);
  const total = groups.reduce((a, g) => a + g.items.length, 0);
  const title = `All Free Tools — ${total} Online Tools in Tamil & English | PDF Tools India`;
  const desc = `Full list of ${total} free online tools: PDF, image, video, GST, calculators, Tamil documents, farming and more. Open any tool in your browser — files never leave your device.`;
  const sections = groups.map(g => {
    const th = CAT_THEME[g.cat];
    const links = g.items.map(t => {
      const tm = TA_TOOL[t.id] || [];
      return `<a class="tc" href="/tools/${slugify(t.name)}"><span class="ic" style="background:${t.color}">${t.icon}</span><span class="tx"><div class="nm">${escapeHtml(t.name.split(' — ')[0])}${tm[0] ? `<small lang="ta">${escapeHtml(tm[0])}</small>` : ''}</div><div class="ds">${escapeHtml(t.desc)}</div></span></a>`;
    }).join('\n        ');
    return `<div class="section">
      <h2>${th.icon} ${escapeHtml(th.en)} <small lang="ta">${escapeHtml(th.ta)} · ${g.items.length}</small></h2>
      <p style="margin-bottom:8px;"><a href="/${HUB_META[g.cat].file.replace('.html', '')}">${escapeHtml(th.ta)} — முழுப் பக்கம் →</a> <span style="color:var(--sub)">· full category page</span></p>
      <div class="grid">
        ${links}
      </div>
    </div>`;
  }).join('\n    ');
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url: `${SITE}/all-tools`, inLanguage: ['ta', 'en'], numberOfItems: total }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(desc)}">
<link rel="canonical" href="${SITE}/all-tools">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(desc)}">
<meta property="og:url" content="${SITE}/all-tools">
<meta property="og:site_name" content="PDF Tools India">
<meta property="og:image" content="${SITE}/og-image.png">
<link rel="icon" href="/favicon.ico">
<script type="application/ld+json">${ld}</script>
<style>${BASE_CSS}</style>
</head>
<body>
  ${HEADER}
  <div class="wrap">
    <div class="crumb"><a href="/?home=1">PDF Tools India</a> › எல்லாக் கருவிகள்</div>
    <div class="section">
      <h1 style="font-size:22px;font-weight:800;">All ${total} Free Online Tools <small lang="ta" style="font-size:13px;font-weight:600;color:var(--sub);">எல்லாக் கருவிகளும்</small></h1>
      <p>PDF, படம், வீடியோ, GST, கணிப்பான்கள், தமிழ் ஆவணங்கள், உழவர் கருவிகள் — ஒவ்வொன்றின் விளக்கப் பக்கத்தையும் இங்கே காணலாம். கோப்புகள் உங்கள் சாதனத்திலேயே இருக்கும்.</p>
    </div>
    ${sections}
    ${FOOTER}
  </div>
</body>
</html>
`;
}

function buildSitemap(toolEntries) {
  const staticUrls = [
    { loc: `${SITE}/`, freq: 'weekly', pri: '1.0' },
    { loc: `${SITE}/blog/`, freq: 'weekly', pri: '0.9' },
    { loc: `${SITE}/pdf-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/image-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/business-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/video-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/ai-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/education-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/calc-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/office-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/docs-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/farm-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/utility-tools`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/all-tools`, freq: 'weekly', pri: '0.9' },
    { loc: `${SITE}/for-government-employees`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/for-students`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/tamil-library`, freq: 'weekly', pri: '0.9' },
    { loc: `${SITE}/app`, freq: 'weekly', pri: '0.9' },
    { loc: `${SITE}/for-small-business`, freq: 'weekly', pri: '0.8' },
    ...Object.values(AUDIENCE_HUBS).flatMap(h => hubSections(h).map(x => ({ loc: `${SITE}/${h.slug}/${x.key}`, freq: 'weekly', pri: '0.7' }))),
    { loc: `${SITE}/learn/`, freq: 'weekly', pri: '0.8' },
    { loc: `${SITE}/matrimony/`, freq: 'weekly', pri: '0.7', alts: MATRIMONY_ALTS },
    { loc: `${SITE}/matrimony/en/`, freq: 'weekly', pri: '0.7', alts: MATRIMONY_ALTS },
    { loc: `${SITE}/poster-maker`, freq: 'monthly', pri: '0.7' },
    ...['photo-resizer', 'photo-20kb', 'photo-50kb', 'photo-100kb', 'photo-200kb', 'signature-resize', 'tnpsc-photo-signature'].map((s) => ({ loc: `${SITE}/${s}`, freq: 'monthly', pri: '0.8' })),
    { loc: `${SITE}/uzhavar-tools`, freq: 'monthly', pri: '0.8' },
    { loc: `${SITE}/tn-rent-agreement`, freq: 'monthly', pri: '0.6' },
    { loc: `${SITE}/tn-sale-deed`, freq: 'monthly', pri: '0.6' },
    { loc: `${SITE}/blog/how-to-merge-pdf-files-free`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/compress-pdf-for-email-whatsapp`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/forgot-pdf-password-recovery-guide`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/gst-invoice-format-guide`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/how-emi-is-calculated`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/old-vs-new-income-tax-regime`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/how-to-write-a-resume-that-passes-ats`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/whats-new-pdf-tools-india-october-2026`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/split-pdf-extract-pages-free`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/delete-reorder-rotate-pdf-pages`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/jpg-to-pdf-free-multiple-images`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/pdf-to-word-free-editable-docx`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/sign-pdf-online-free-draw-type-upload`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/reduce-image-size-to-kb-for-online-forms`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/are-online-pdf-tools-safe`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/remove-photo-location-exif-before-sharing`, freq: 'monthly', pri: '0.7' },
    { loc: `${SITE}/blog/free-kalvi-kalanjiyam-learn-class-1-to-10`, freq: 'monthly', pri: '0.7' },
  ];
  const toolUrls = toolEntries.map(slug => ({ loc: `${SITE}/tools/${slug}`, freq: 'monthly', pri: '0.6' }));
  // Cloudflare Pages 308-redirects /x.html to /x, and every page's canonical is the clean /x — so the sitemap must list the clean URL (a .html URL here shows up in Search Console as "Page with redirect").
  // /health-check is a monitoring page: deliberately NOT in the sitemap (and Disallowed in robots.txt)
  Object.values(AUDIENCE_HUBS).forEach(h => staticUrls.push({ loc: `${SITE}/${h.slug}/about`, freq: 'monthly', pri: '0.6' }));
  const all = [...staticUrls, ...toolUrls].map(u => ({ ...u, loc: u.loc.replace(/\.html$/, '') }));
  const body = all.map(u =>
    `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${new Date().toISOString().slice(0,10)}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.pri}</priority>${(u.alts || []).map(([l, h]) => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join('')}\n  </url>`
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
}

function main() {
  const tools = readTools();
  console.log(`Read ${tools.length} tools from index.source.html`);

  const slugs = tools.map(t => slugify(t.name));
  const dupeCheck = {};
  slugs.forEach((s, i) => { (dupeCheck[s] = dupeCheck[s] || []).push(tools[i].id); });
  const dupes = Object.entries(dupeCheck).filter(([, ids]) => ids.length > 1);
  if (dupes.length) {
    console.error('ABORTING — duplicate slugs would overwrite each other:');
    dupes.forEach(([s, ids]) => console.error(`  ${s}: ${ids.join(', ')}`));
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  let written = 0;
  for (const t of tools) {
    const slug = slugify(t.name);
    const sameCategory = tools.filter(o => o.cat === t.cat && o.id !== t.id);
    // Deterministic (not random) pick so re-runs produce byte-identical
    // output until the TOOLS list itself changes — easier to diff/review.
    const related = sameCategory.slice(0, 6);
    const html = pageHtml(t, slug, related);
    fs.writeFileSync(path.join(OUT_DIR, `${slug}.html`), html);
    written++;
  }
  console.log(`Wrote ${written} pages to ${OUT_DIR}/`);

  const allTools = readTools(true);
  for (const cat of Object.keys(HUB_META)) {
    const items = allTools.filter(t => t.cat === cat);
    fs.writeFileSync(HUB_META[cat].file, hubHtml(cat, items));
  }
  console.log(`Wrote ${Object.keys(HUB_META).length} hub pages`);
  for (const h of Object.values(AUDIENCE_HUBS)) {
    const ids = [...h.quick, ...h.sections.flatMap(x => x.tools.map(y => y[0]))];
    const missing = ids.filter(id => !allTools.some(t => t.id === id));
    if (missing.length) { console.error('ABORTING — audience hub lists unknown tools: ' + missing.join(', ')); process.exit(1); }
    fs.writeFileSync(h.file, audienceHtml(h, allTools, TA_TOOL, SITE, slugify));
    fs.mkdirSync(h.slug, { recursive: true });
    hubSections(h).forEach((x, i) => fs.writeFileSync(`${h.slug}/${x.key}.html`, audienceHtml(h, allTools, TA_TOOL, SITE, slugify, i)));
    fs.writeFileSync(`${h.slug}/about.html`, audienceHtml(h, allTools, TA_TOOL, SITE, slugify, 'about'));
  }
  console.log('Wrote audience hubs + sub-pages');

  fs.writeFileSync('all-tools.html', directoryHtml(tools));
  console.log(`Wrote all-tools.html (${tools.length} links)`);
  const sitemap = buildSitemap(slugs);
  fs.writeFileSync('sitemap.xml', sitemap);
  console.log(`Rewrote sitemap.xml — ${slugs.length + 18 + 12} URLs total.`);
}

main();
