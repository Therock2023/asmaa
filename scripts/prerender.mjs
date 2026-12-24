// توليد صفحات ثابتة مستقلة لكل اسم بعد بناء Vite.
// يقرأ data/names.json ويكتب داخل dist/:
//   name/<slug>/index.html لكل اسم، وnames/ وboys/ وgirls/، وsitemap.xml
// بلا أي تبعيات خارجية؛ يعمل بـ Node وحده.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');
const SITE = 'https://asmaa-rust.vercel.app';
const LASTMOD = '2026-12-24';

if (!existsSync(distDir)) {
  throw new Error('مجلد dist غير موجود؛ شغّل vite build أولًا.');
}

const names = JSON.parse(
  readFileSync(path.join(rootDir, 'data', 'names.json'), 'utf-8'),
);
if (!Array.isArray(names) || names.length === 0) {
  throw new Error('data/names.json لا يحتوي على أسماء.');
}

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

// توحيد صور الألف عند التجميع حسب الحرف الأول وعند اختيار الأسماء المشابهة
const firstLetter = (name) => name.trim()[0].replace(/[إأآٱ]/g, 'ا');

const englishName = (slug) => slug.charAt(0).toUpperCase() + slug.slice(1);

const truncate = (text, max = 155) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};

const CSS = `
  * { box-sizing: border-box; }
  body { margin: 0; background: #fdf6e3; color: #073642;
         font-family: 'Tajawal', sans-serif; line-height: 1.9; }
  a { color: #b58900; text-decoration: none; }
  a:hover { text-decoration: underline; }
  .container { max-width: 860px; margin: 0 auto; padding: 24px 16px 48px; }
  header.site { display: flex; flex-wrap: wrap; gap: 8px 20px; align-items: center;
                justify-content: space-between; padding: 16px 0; }
  header.site .brand { font-size: 1.4rem; font-weight: 800; color: #073642; }
  header.site nav a { margin-inline-start: 16px; font-weight: 600; color: #657b83; }
  .breadcrumb { color: #657b83; font-size: .95rem; margin: 8px 0 20px; }
  .card { background: rgba(255,255,255,.55); border: 1px solid #d3cbb7;
          border-radius: 16px; padding: 32px 24px; text-align: center;
          box-shadow: 0 10px 25px rgba(7,54,66,.08); margin-bottom: 32px; }
  h1 { color: #586e75; font-size: 2.4rem; margin: 0 0 8px; }
  .card .big-name { color: #b58900; font-size: 4.5rem; font-weight: 800;
                    line-height: 1.3; margin: 0; }
  .meaning { font-size: 1.2rem; max-width: 640px; margin: 16px auto 0; }
  .tags { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;
          margin-top: 24px; padding-top: 20px; border-top: 1px solid #eee8d5; }
  .tag { text-align: center; }
  .tag .label { display: block; font-size: .85rem; color: #657b83; }
  .tag .value { display: inline-block; padding: 2px 18px; border-radius: 999px;
                font-weight: 700; background: #eee8d5; color: #586e75; }
  .tag .boy { background: #dbeafe; color: #1e40af; }
  .tag .girl { background: #fce7f3; color: #9d174d; }
  .tag .origin { background: #dcfce7; color: #166534; }
  section { margin-bottom: 28px; }
  h2 { color: #586e75; font-size: 1.6rem; margin: 0 0 8px; }
  p { margin: 0 0 12px; font-size: 1.08rem; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; }
  .chips a { background: #eee8d5; color: #657b83; font-weight: 600;
             padding: 8px 20px; border-radius: 10px; font-size: 1.05rem; }
  .chips a:hover { background: #d3cbb7; text-decoration: none; }
  .more-links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 8px; }
  .more-links a { background: #eee8d5; color: #657b83; font-weight: 700;
                  padding: 8px 24px; border-radius: 999px; }
  .more-links a:hover { background: #d3cbb7; text-decoration: none; }
  footer.site { text-align: center; color: #657b83; padding: 24px 0 8px;
                border-top: 1px solid #eee8d5; margin-top: 40px; }
`;

const pageShell = ({ title, description, canonicalPath, body, structuredData = [] }) => `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${SITE}${canonicalPath}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="ar_AR" />
<meta property="og:site_name" content="معاني الأسماء العربية" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${SITE}${canonicalPath}" />
<meta name="twitter:card" content="summary" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />
<style>${CSS}</style>
${structuredData.map(jsonLd).join('\n')}
</head>
<body>
<div class="container">
<header class="site">
  <a class="brand" href="/">معاني الأسماء</a>
  <nav>
    <a href="/">الرئيسية</a>
    <a href="/names/">كل الأسماء</a>
    <a href="/boys/">أسماء أولاد</a>
    <a href="/girls/">أسماء بنات</a>
  </nav>
</header>
${body}
<footer class="site">©2026 معاني الأسماء. جميع الحقوق محفوظة.</footer>
</div>
</body>
</html>
`;

const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: `${SITE}${item.path}`,
  })),
});

const writePage = (relativePath, html) => {
  const filePath = path.join(distDir, relativePath);
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, html, 'utf-8');
};

// ---------- صفحات الأسماء ----------
const genderAnswer = (n) =>
  n.unisex
    ? `اسم ${n.name} من الأسماء المشتركة التي تُطلق على الذكور والإناث معًا.`
    : n.gender === 'ذكر'
      ? `اسم ${n.name} اسم مذكر يُطلق على الأولاد.`
      : `اسم ${n.name} اسم مؤنث يُطلق على البنات.`;

const originAnswer = (n) => {
  const base =
    n.origin === 'عربي'
      ? `اسم ${n.name} اسم عربي الأصل.`
      : `يعود أصل اسم ${n.name} إلى الأصل ${n.origin}، وقد شاع استعماله في البلدان العربية.`;
  return n.root ? `${base} وجذره اللغوي هو (${n.root}).` : base;
};

for (const n of names) {
  const pagePath = `/name/${n.slug}/`;
  const title = `معنى اسم ${n.name} | معاني الأسماء العربية`;
  const description = truncate(`معنى اسم ${n.name}: ${n.meaning}`);
  const english = englishName(n.slug);
  const letterCount = [...n.name.replace(/\s/g, '')].length;
  const similar = names
    .filter((other) => other.slug !== n.slug && firstLetter(other.name) === firstLetter(n.name))
    .slice(0, 8);

  const faqs = [
    { q: `ما معنى اسم ${n.name}؟`, a: n.meaning },
    { q: `أصل اسم ${n.name}؟`, a: originAnswer(n) },
    { q: `هل اسم ${n.name} للذكور أم للإناث؟`, a: genderAnswer(n) },
    {
      q: `كتابة اسم ${n.name} بالإنجليزية؟`,
      a: `يُكتب اسم ${n.name} بالإنجليزية هكذا: ${english}. وعدد حروف الاسم ${letterCount}، ويبدأ بحرف «${n.name.trim()[0]}».`,
    },
  ];

  const genderTag = n.unisex
    ? 'مشترك بين الذكور والإناث'
    : n.gender;
  const genderClass = n.unisex ? '' : n.gender === 'ذكر' ? 'boy' : 'girl';
  const categoryLinks = n.unisex
    ? `<a href="/boys/">أسماء أولاد ومعانيها</a><a href="/girls/">أسماء بنات ومعانيها</a>`
    : n.gender === 'ذكر'
      ? `<a href="/boys/">أسماء أولاد ومعانيها</a>`
      : `<a href="/girls/">أسماء بنات ومعانيها</a>`;

  const body = `
<nav class="breadcrumb" aria-label="مسار التنقل">
  <a href="/">الرئيسية</a> ← <a href="/names/">كل الأسماء</a> ← معنى اسم ${esc(n.name)}
</nav>
<main>
  <div class="card">
    <h1>معنى اسم ${esc(n.name)}</h1>
    <p class="big-name">${esc(n.name)}</p>
    <p class="meaning">${esc(n.meaning)}</p>
    <div class="tags">
      <div class="tag"><span class="label">الجنس</span><span class="value ${genderClass}">${esc(genderTag)}</span></div>
      <div class="tag"><span class="label">الأصل</span><span class="value origin">${esc(n.origin)}</span></div>
      ${n.root ? `<div class="tag"><span class="label">الجذر</span><span class="value">${esc(n.root)}</span></div>` : ''}
    </div>
  </div>
  ${faqs
    .map(
      (f) => `<section>
    <h2>${esc(f.q)}</h2>
    <p>${esc(f.a)}</p>
  </section>`,
    )
    .join('\n  ')}
  ${
    similar.length
      ? `<section>
    <h2>أسماء مشابهة لاسم ${esc(n.name)}</h2>
    <div class="chips">
      ${similar.map((s) => `<a href="/name/${s.slug}/">معنى اسم ${esc(s.name)}</a>`).join('\n      ')}
    </div>
  </section>`
      : ''
  }
  <section>
    <h2>تصفح المزيد من الأسماء</h2>
    <div class="more-links">
      <a href="/names/">كل معاني الأسماء العربية</a>
      ${categoryLinks}
    </div>
  </section>
</main>`;

  writePage(
    path.join('name', n.slug, 'index.html'),
    pageShell({
      title,
      description,
      canonicalPath: pagePath,
      body,
      structuredData: [
        breadcrumbLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'كل الأسماء', path: '/names/' },
          { name: `معنى اسم ${n.name}`, path: pagePath },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    }),
  );
}

// ---------- صفحات التصنيف ----------
const chips = (list) =>
  `<div class="chips">${list
    .map((n) => `<a href="/name/${n.slug}/">${esc(n.name)}</a>`)
    .join('')}</div>`;

const byArabicName = (a, b) => a.name.localeCompare(b.name, 'ar');

// كل الأسماء مجمّعة حسب الحرف الأول
const ARABIC_LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const groups = new Map();
for (const n of names) {
  const letter = firstLetter(n.name);
  if (!groups.has(letter)) groups.set(letter, []);
  groups.get(letter).push(n);
}
const sortedLetters = [...groups.keys()].sort(
  (a, b) => ARABIC_LETTERS.indexOf(a) - ARABIC_LETTERS.indexOf(b),
);

writePage(
  path.join('names', 'index.html'),
  pageShell({
    title: 'كل معاني الأسماء العربية | معاني الأسماء العربية',
    description: `تصفح معاني وأصول ${names.length} اسمًا عربيًا للذكور والإناث، مجمّعة حسب الحرف الأول، مع صفحة مستقلة لمعنى كل اسم وأصله.`,
    canonicalPath: '/names/',
    structuredData: [
      breadcrumbLd([
        { name: 'الرئيسية', path: '/' },
        { name: 'كل الأسماء', path: '/names/' },
      ]),
    ],
    body: `
<nav class="breadcrumb" aria-label="مسار التنقل">
  <a href="/">الرئيسية</a> ← كل الأسماء
</nav>
<main>
  <h1>كل معاني الأسماء العربية</h1>
  <p>في هذه الصفحة تجد أسماءنا كلها، وعددها ${names.length} اسمًا للذكور والإناث، مرتّبة حسب الحرف الأول. اضغط على أي اسم لقراءة معناه وأصله في صفحته المستقلة، أو تصفح <a href="/boys/">أسماء الأولاد</a> و<a href="/girls/">أسماء البنات</a> على حدة.</p>
  ${sortedLetters
    .map((letter) => {
      const list = [...groups.get(letter)].sort(byArabicName);
      return `<section>
    <h2>أسماء تبدأ بحرف ${esc(letter)} (${list.length})</h2>
    ${chips(list)}
  </section>`;
    })
    .join('\n  ')}
</main>`,
  }),
);

const categoryPage = ({ dir, title, heading, description, intro, list }) =>
  writePage(
    path.join(dir, 'index.html'),
    pageShell({
      title,
      description,
      canonicalPath: `/${dir}/`,
      structuredData: [
        breadcrumbLd([
          { name: 'الرئيسية', path: '/' },
          { name: heading, path: `/${dir}/` },
        ]),
      ],
      body: `
<nav class="breadcrumb" aria-label="مسار التنقل">
  <a href="/">الرئيسية</a> ← ${esc(heading)}
</nav>
<main>
  <h1>${esc(heading)}</h1>
  ${intro}
  <p>عدد الأسماء في هذه القائمة ${list.length} اسمًا. اضغط على أي اسم لقراءة معناه وأصله وطريقة كتابته بالإنجليزية.</p>
  <section>
    ${chips([...list].sort(byArabicName))}
  </section>
  <section>
    <h2>تصفح المزيد من الأسماء</h2>
    <div class="more-links">
      <a href="/names/">كل معاني الأسماء العربية</a>
      <a href="${dir === 'boys' ? '/girls/' : '/boys/'}">${dir === 'boys' ? 'أسماء بنات ومعانيها' : 'أسماء أولاد ومعانيها'}</a>
    </div>
  </section>
</main>`,
    }),
  );

const boys = names.filter((n) => n.gender === 'ذكر');
const girls = names.filter((n) => n.gender === 'أنثى');

categoryPage({
  dir: 'boys',
  title: 'أسماء أولاد ومعانيها | معاني الأسماء العربية',
  heading: 'أسماء أولاد ومعانيها',
  description: `قائمة أسماء أولاد عربية ومعانيها وأصولها، تضم ${boys.length} اسمًا من الأسماء الإسلامية والكلاسيكية والحديثة المنتشرة في السعودية والخليج والوطن العربي.`,
  intro: `<p>اختيار اسم المولود من أجمل لحظات الاستعداد لقدومه، وكثير من الآباء يبحثون عن اسم يحمل معنى قويًا وأصلًا عريقًا في الوقت نفسه. في هذه القائمة جمعنا أسماء أولاد عربية وإسلامية وحديثة، من الأسماء الخليجية المألوفة إلى أسماء الأنبياء والصحابة.</p>`,
  list: boys,
});

categoryPage({
  dir: 'girls',
  title: 'أسماء بنات ومعانيها | معاني الأسماء العربية',
  heading: 'أسماء بنات ومعانيها',
  description: `قائمة أسماء بنات عربية ومعانيها وأصولها، تضم ${girls.length} اسمًا من الأسماء الإسلامية والكلاسيكية والحديثة المنتشرة في السعودية والخليج والوطن العربي.`,
  intro: `<p>تبحث كثير من الأسر عن اسم بنت رقيق اللفظ جميل المعنى، يجمع بين الأصالة وسهولة النطق. في هذه القائمة جمعنا أسماء بنات عربية وإسلامية وحديثة، من الأسماء الخليجية التقليدية إلى أسماء الطبيعة والورود والأحجار الكريمة.</p>`,
  list: girls,
});

// ---------- خريطة الموقع ----------
const urls = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/names/', priority: '0.8', changefreq: 'weekly' },
  { loc: '/boys/', priority: '0.8', changefreq: 'weekly' },
  { loc: '/girls/', priority: '0.8', changefreq: 'weekly' },
  ...names.map((n) => ({
    loc: `/name/${n.slug}/`,
    priority: '0.7',
    changefreq: 'monthly',
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE}${u.loc}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf-8');

console.log(
  `تم توليد ${names.length} صفحة اسم + 3 صفحات تصنيف (names, boys, girls) + خريطة موقع فيها ${urls.length} رابطًا.`,
);
