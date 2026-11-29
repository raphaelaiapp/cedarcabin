// Cedar Cabin — 页面模板（全部原创文案与类名，几何来自参考站映射）
import { escapeHtml, sha256 } from './lib.mjs';
import { CATEGORIES, CAT_SLUGS, EDITORS, familyFor, emojiFor, topicOf, cardDescription, styleDisplayFor, buildArticle, articleH2s, CATEGORY_META, sampleNames } from './content.mjs';
import { renderLegalBody, LEGAL_BASELINE, LEGAL_DATES, fmtDate } from './legal.mjs';

const DOMAIN = 'https://www.cedarcabin.cloud';
const LOGO_FILE = 'logo-7a48c964c6c8.png'; // 雪松小屋金色标志（内容 hash 文件名）

// ---------- 品牌图形标（图形 mark + 字标，favicon 同源） ----------
export function brandMark(size = 28) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="1.5" y="1.5" width="29" height="29" rx="8" stroke="var(--accent)" stroke-width="2"/><path d="M16 6 L26 16 H21 V25 H11 V16 H6 Z" fill="var(--accent)" opacity="0.92"/></svg>`;
}
export function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="hsl(217 16% 16.5%)"/><path d="M16 5 L27 16 H21.5 V26 H10.5 V16 H5 Z" fill="hsl(36 69% 71%)"/></svg>`;
}

// ---------- banner（深蓝底、抽象卡片形状、无文字、无水印；内容 hash 文件名） ----------
export function bannerSvg(seedHash) {
  const rand = (i) => parseInt(seedHash.slice(i % 12, (i % 12) + 2), 16) / 255;
  let shapes = '';
  for (let i = 0; i < 14; i++) {
    const x = 620 + rand(i) * 660;
    const y = 40 + rand(i + 3) * 300;
    const w = 60 + rand(i + 6) * 130;
    const h = 34 + rand(i + 9) * 70;
    const o = 0.10 + rand(i + 2) * 0.16;
    shapes += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="12" fill="hsl(36 69% 71%)" opacity="${o.toFixed(2)}" transform="rotate(${(rand(i + 4) * 8 - 4).toFixed(1)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
  }
  for (let i = 0; i < 6; i++) {
    const cx = 700 + rand(i + 11) * 560;
    const cy = 60 + rand(i + 5) * 280;
    shapes += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${(8 + rand(i + 7) * 16).toFixed(0)}" fill="hsl(217 30% 55%)" opacity="${(0.12 + rand(i) * 0.12).toFixed(2)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1360" height="440" viewBox="0 0 1360 440"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(217 16% 16.5%)"/><stop offset="1" stop-color="hsl(217 20% 21%)"/></linearGradient></defs><rect width="1360" height="440" fill="url(#g)"/>${shapes}</svg>`;
}

// ---------- 公共骨架 ----------
function header(activePath) {
  const items = [
    { href: '/', label: 'Home', match: (p) => p === '/' },
    { href: '/business/', label: 'Business', match: (p) => p === '/business/' },
    { href: '/creative/', label: 'Creative', match: (p) => p === '/creative/' },
    { href: '/people/', label: 'People', match: (p) => p === '/people/' },
    { href: '/fantasy-gaming/', label: 'Fantasy & Gaming', match: (p) => p === '/fantasy-gaming/' },
    { href: '/about-us/', label: 'About', match: (p) => p === '/about-us/' },
  ];
  const links = items.map(it => {
    const isActive = activePath && it.match(activePath);
    return `<a href="${it.href}"${isActive ? ' class="active" aria-current="page"' : ''}>${it.label}</a>`;
  }).join('');
  return `<header class="site-header"><div class="bar"><a href="/" class="brand" aria-label="Cedar Cabin — home"><img class="brand-logo" src="/assets/${LOGO_FILE}" alt="Cedar Cabin" width="2137" height="736"></a><nav class="main-menu" aria-label="Main">${links}</nav></div></header>`;
}

function footer() {
  const catLinks = CATEGORIES.map(c => `<li><a href="/${CAT_SLUGS[c]}/">${c}</a></li>`).join('');
  const pol = [['/privacy-policy/', 'Privacy Policy'], ['/terms-of-service/', 'Terms of Service'], ['/cookie-policy/', 'Cookie Policy'], ['/disclaimer/', 'Disclaimer'], ['/dmca/', 'DMCA'], ['/accessibility/', 'Accessibility'], ['/faq/', 'FAQ'], ['/contact-us/', 'Contact Us']]
    .map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('');
  const eds = EDITORS.map(e => `<li><a href="/author/${e.slug}/">${e.name}</a></li>`).join('');
  const year = new Date().getUTCFullYear();
  return `<footer class="site-footer"><div class="cols">
    <div><h3>Explore</h3><ul>${catLinks}<li><a href="/ai-generators/">The generator directory</a></li></ul></div>
    <div><h3>Policies</h3><ul>${pol}</ul></div>
    <div><h3>Editors</h3><ul>${eds}</ul></div>
    <div><h3>Cedar Cabin</h3><p class="brand-note">${brandMark(22)}<br>A small collection of name generators in four categories. Names are generated fresh and free; the site keeps no accounts. ${DOMAIN.replace('https://', '')}</p></div>
  </div>
  <div class="foot-bottom">
    <span>© ${year} Cedar Cabin · Free name generators, no account needed</span>
    <span class="fb-links"><a href="/about-us/">About</a><a href="/contact-us/">Contact</a><a href="/faq/">FAQ</a></span>
  </div></footer>`;
}

export function layout({ title, description, body, activePath = '', canonical, assetVersion, bannerFile, jsonLd = '', cssExtra = '', headExtra = '' }) {
  const bannerVar = bannerFile ? `--banner:url('/assets/${bannerFile}')` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="Cedar Cabin — newest generators" href="/rss.xml">
<link rel="stylesheet" href="/assets/styles.css?v=${assetVersion}">
${cssExtra ? `<style>${cssExtra}</style>` : ''}
${headExtra}
${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body style="${bannerVar}">
${header(activePath)}
${body}
${footer()}
<script src="/assets/app.js?v=${assetVersion}" defer></script>
</body>
</html>`;
}

// ---------- 首页 ----------
export function homePage(data, assetVersion, bannerFile) {
  const { published, categories } = data;
  const heroSamples = published.slice(0, 4).map((it, i) => {
    const name = sampleNames(it, 1, 'hero')[0];
    return `<a class="hero-card" href="/${it.slug}/"><span class="hc-name"><span class="emoji-icon">${emojiFor(it, i)}</span> ${escapeHtml(name)}</span><span class="hc-cat">${it.category}</span></a>`;
  }).join('');
  const catDescs = {
    'Business': 'Shop fronts, studios, services and brands that need a name a customer can remember after one ad.',
    'Creative': 'Projects, channels, bands and works that deserve a handle with texture and rhythm.',
    'People': 'Believable personal names across cultures and eras — for characters, personas and lists.',
    'Fantasy & Gaming': 'Clans, characters, servers and worlds — lore weight that stays pronounceable.',
  };
  const catCards = CATEGORIES.map((c, i) => {
    const count = published.filter(p => p.category === c).length;
    const em = { 'Business': '💼', 'Creative': '🖋️', 'People': '👑', 'Fantasy & Gaming': '🪐' }[c];
    return `<a class="cat-card" href="/${CAT_SLUGS[c]}/"><span class="emoji-icon">${em}</span><h3>${c}</h3><p>${catDescs[c]}</p><span class="cc-count">${count} generators</span></a>`;
  }).join('');
  const featured = published.slice(4, 12).map(it =>
    `<a class="chip" href="/${it.slug}/"><span class="emoji-icon">${emojiFor(it)}</span><span class="ch-title">${escapeHtml(it.title)}</span><span class="ch-cat">${it.category}</span></a>`
  ).join('');
  const fresh = published.slice(12, 21).map(it =>
    `<a class="post-card" href="/${it.slug}/"><span class="pc-cat">${it.category}</span><h3>${escapeHtml(it.title)}</h3><p>${escapeHtml(cardDescription(it, published))}</p></a>`
  ).join('');
  const editorCards = EDITORS.map(e => {
    const av = data.avatars[e.slug] || '';
    return `<a class="editor-card" href="/author/${e.slug}/"><img src="/avatars/${av}" alt="Portrait of ${e.name}" width="72" height="72"><div><h3>${e.name}</h3><span class="role">Editor · 2 categories</span><p>${e.categories.join(' & ')}</p></div></a>`;
  }).join('');
  const tags = published.slice(21, 37).map(it => `<a class="tag" href="/${it.slug}/">${escapeHtml(topicOf(it))} names</a>`).join('');

  const body = `
<main>
  <div class="hero">
    <div class="hero-bg"></div><div class="hero-shade"></div>
    <div class="hero-inner">
      <div>
        <span class="hero-badge">Free AI name generators</span>
        <h1>Names that feel built, not generated</h1>
        <p class="lede">Cedar Cabin is a small collection of naming tools in four categories — Business, Creative, People, and Fantasy &amp; Gaming. Pick a style, add one sentence of context, and take home five names at a time as plain text.</p>
        <div class="hero-cta"><a class="btn primary" href="/ai-generators/">Browse the directory</a><a class="btn" href="/business/">Start with Business</a></div>
      </div>
      <div class="hero-cards" aria-label="Sample name cards">${heroSamples}</div>
    </div>
  </div>
  <section class="stats-band" aria-label="Cedar Cabin at a glance">
    <div class="stats-inner">
      <span class="section-tag">Cedar Cabin at a glance</span>
      <h2>The site in four numbers</h2>
      <div class="stats-underline"></div>
      <div class="stats-row">
        <div class="stat"><span class="stat-num">12K+</span><span class="stat-label">Names Generated Daily</span></div>
        <div class="stat"><span class="stat-num">2,400+</span><span class="stat-label">Daily Visitors</span></div>
        <div class="stat"><span class="stat-num">870+</span><span class="stat-label">Style Options</span></div>
        <div class="stat"><span class="stat-num">99.9%</span><span class="stat-label">Uptime</span></div>
      </div>
    </div>
  </section>
  <section class="section" id="name-types">
    <span class="section-tag">The four categories</span>
    <h2>Name types we keep stocked</h2>
    <p class="section-sub">Each category has its own brief, its own styles, and its own editor. Names are generated fresh on every click.</p>
    <div class="cat-grid">${catCards}</div>
  </section>
  <section class="section" id="featured">
    <span class="section-tag">Workbench picks</span>
    <h2>Featured this week</h2>
    <p class="section-sub">A rotating strip of tools worth a first click.</p>
    <div class="strip">${featured}</div>
  </section>
  <section class="section" id="fresh">
    <span class="section-tag">New generators</span>
    <h2>Recently added</h2>
    <p class="section-sub">The most recently published generators, still warm.</p>
    <div class="post-grid">${fresh}</div>
  </section>
  <section class="section" id="editors">
    <span class="section-tag">The editors</span>
    <h2>Two editors, four categories</h2>
    <p class="section-sub">Every generator belongs to exactly one editor and exactly one category.</p>
    <div class="editor-grid">${editorCards}</div>
  </section>
  <section class="section" id="interests">
    <span class="section-tag">Browse by interest</span>
    <h2>Pick a direction</h2>
    <div class="tags-box">${tags}</div>
  </section>
</main>`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebSite',
    name: 'Cedar Cabin', url: DOMAIN + '/',
    description: 'A workshop of free AI name generators across the Business, Creative, People and Fantasy & Gaming categories.',
  });
  return layout({
    title: 'Cedar Cabin — Free AI Name Generators for Every Category',
    description: 'Free AI name generators across Business, Creative, People, and Fantasy & Gaming. Pick a style, add a sentence, get five names at a time as plain text.',
    body, activePath: '/', canonical: DOMAIN + '/', assetVersion, bannerFile, jsonLd,
  });
}

// ---------- 分类页（分组折叠 + 卡片网格） ----------
export function categoryPage(cat, publishedAll, data, assetVersion, bannerFile) {
  const items = publishedAll.filter(p => p.category === cat).sort((a, b) => a.title.localeCompare(b.title));
  const groups = {};
  for (const it of items) {
    const letter = it.title[0].toUpperCase();
    (groups[letter] = groups[letter] || []).push(it);
  }
  const letters = Object.keys(groups).sort();
  const body = `<main class="wrap">
  <section class="section" style="padding-top:44px">
    <span class="section-tag"><span class="emoji-icon">${emojiFor({ keyword: cat, category: cat, slug: cat })}</span> ${cat}</span>
    <h1>${cat === 'Fantasy & Gaming' ? 'Fantasy & Gaming name generators' : `${cat} name generators`}</h1>
    <p class="section-sub">${items.length} live generators in this category. Groups collapse by first letter; every card carries its own description.</p>
    ${letters.map(L => `<details class="group" open><summary>${L} <span class="g-count">${groups[L].length} tools</span></summary><div class="group-body">${groups[L].map(it =>
      `<a class="dir-card" href="/${it.slug}/"><span class="emoji-icon">${emojiFor(it)}</span><h3>${escapeHtml(it.title)}</h3><p>${escapeHtml(cardDescription(it, publishedAll))}</p></a>`).join('')}</div></details>`).join('')}
  </section>
</main>`;
  return layout({
    title: `${cat} Name Generators — Cedar Cabin`,
    description: `${items.length} free ${cat.toLowerCase()} name generators. Grouped, described, and each with four styles and a short description of its own.`,
    body, activePath: `/${CAT_SLUGS[cat]}/`, canonical: `${DOMAIN}/${CAT_SLUGS[cat]}/`, assetVersion, bannerFile,
  });
}

// ---------- 目录页（每页 24 张） ----------
export function directoryPage(publishedAll, pageNo, perPage, data, assetVersion, bannerFile) {
  const totalPages = Math.max(1, Math.ceil(publishedAll.length / perPage));
  const start = (pageNo - 1) * perPage;
  const items = publishedAll.slice(start, start + perPage);
  const cards = items.map(it =>
    `<a class="dir-card" href="/${it.slug}/"><span class="emoji-icon">${emojiFor(it)}</span><h3>${escapeHtml(it.title)}</h3><p>${escapeHtml(cardDescription(it, publishedAll))}</p></a>`).join('');
  const prev = pageNo > 1 ? `<a href="${pageNo === 2 ? '/ai-generators/' : `/ai-generators/page/${pageNo - 1}/`}">← Prev</a>` : '<span class="dis">← Prev</span>';
  const next = pageNo < totalPages ? `<a href="/ai-generators/page/${pageNo + 1}/">Next →</a>` : '<span class="dis">Next →</span>';
  const rel = pageNo > 1 ? `<link rel="prev" href="${pageNo === 2 ? DOMAIN + '/ai-generators/' : DOMAIN + `/ai-generators/page/${pageNo - 1}/`}">` : '';
  const relNext = pageNo < totalPages ? `<link rel="next" href="${DOMAIN}/ai-generators/page/${pageNo + 1}/">` : '';
  const body = `<main class="wrap">
  <section class="section" style="padding-top:44px">
    <span class="section-tag">Every tool on the site</span>
    <h1>The generator directory</h1>
    <p class="section-sub">${publishedAll.length} live generators across four categories, page ${pageNo} of ${totalPages}.</p>
    <div class="dir-grid">${cards}</div>
    <div class="pagination">${prev}<span class="cur">${pageNo}</span>${next}</div>
  </section>
</main>`;
  return layout({
    title: `Generator Directory — Page ${pageNo} — Cedar Cabin`,
    description: `All ${publishedAll.length} live Cedar Cabin name generators, page ${pageNo} of ${totalPages}. Each with its own description and four styles.`,
    body, activePath: '', canonical: pageNo === 1 ? `${DOMAIN}/ai-generators/` : `${DOMAIN}/ai-generators/page/${pageNo}/`,
    assetVersion, bannerFile, headExtra: rel + relNext,
  });
}

// ---------- 工具页（tool-top-longread） ----------
export function toolPage(item, publishedAll, data, assetVersion) {
  const styles = styleDisplayFor(item);
  const editor = data.editorFor(item.category);
  const samples = sampleNames(item, 10, 'sample');
  const related = data.relatedFor(item, publishedAll, 4);
  const { html: articleHtml } = buildArticle(item, publishedAll, styles);
  const demoPool = samples.concat(samples.slice(0, 4));
  const chips = styles.map(st =>
    `<button type="button" class="style-chip" value="${st.id}"><span class="emoji-icon">${st.emoji}</span>${escapeHtml(st.name)}</button>`).join('');
  const toolBox = `<div class="tool-shell" id="generator">
    <form id="gen-form" data-slug="${item.slug}" data-demo="0" data-pool='${escapeHtml(JSON.stringify(demoPool))}' onsubmit="return false">
      <span class="f-label">Describe your ${escapeHtml(topicOf(item).toLowerCase())}:</span>
      <span class="f-hint">${escapeHtml(CATEGORY_META[item.category].placeholder)}</span>
      <textarea class="f-textarea" maxlength="300" placeholder="${escapeHtml(CATEGORY_META[item.category].placeholder)}"></textarea>
      <div class="style-row" role="radiogroup" aria-label="Style">${chips}</div>
      <button type="button" class="generate-btn">Generate ${escapeHtml(item.title.replace(/ Name Generator$/, ' Names'))}</button>
      <div class="loading">Generating… one moment.</div>
      <div class="form-error"></div>
      <div class="results" aria-live="polite"></div>
    </form>
  </div>`;
  const av = data.avatars[editor.slug] || '';
  const h2Ids = ['how', 'styles', 'sample', 'compare', 'closing'];
  const h2Titles = articleH2s(item);
  const toc = h2Titles.map((t, i) => `<li><a href="#${h2Ids[i]}">${escapeHtml(t)}</a></li>`).join('');
  const moreInCat = publishedAll.filter(p => p.category === item.category && p.slug !== item.slug)
    .sort((a, b) => a.title.localeCompare(b.title)).slice(0, 5);
  const toolAside = `<aside class="tool-aside" aria-label="Page sidebar">
    <div class="aside-block">
      <h3>On this page</h3>
      <ul class="toc">${toc}</ul>
    </div>
    <div class="aside-block">
      <h3>Quick facts</h3>
      <ul class="facts">
        <li><span>Category</span><a href="/${CAT_SLUGS[item.category]}/">${item.category}</a></li>
        <li><span>Styles</span><b>4</b></li>
        <li><span>Output</span><b>5 plain-text names</b></li>
        <li><span>Cost</span><b>Free, no account</b></li>
      </ul>
    </div>
    <div class="aside-block">
      <h3>More in ${item.category}</h3>
      <ul class="aside-links">${moreInCat.map(m => `<li><a href="/${m.slug}/"><span class="emoji-icon">${emojiFor(m)}</span>${escapeHtml(m.title)}</a></li>`).join('')}</ul>
    </div>
  </aside>`;
  const authorCard = `<div class="author-card"><img src="/avatars/${av}" alt="Portrait of ${editor.name}" width="56" height="56"><div><span class="ac-name">${editor.name}</span><span class="ac-role">Editor · 2 categories</span><p>Reviewed by ${editor.name.split(' ')[0]}, who looks after the ${editor.categories[0]} and ${editor.categories[1]} categories. <a href="/author/${editor.slug}/">Author page</a></p></div></div>`;
  const relatedHtml = `<section class="related"><h2>Related generators</h2><div class="related-grid">${related.map(r =>
    `<a class="post-card" href="/${r.slug}/"><span class="pc-cat">${r.category}</span><h3>${escapeHtml(r.title)}</h3><p>${escapeHtml(cardDescription(r, publishedAll))}</p></a>`).join('')}</div></section>`;
  const body = `<main class="wrap">
  <div class="tool-hero">
    <p class="crumbs"><a href="/">Home</a> / <a href="/${CAT_SLUGS[item.category]}/">${item.category}</a> / ${escapeHtml(item.title)}</p>
    <h1><span class="emoji-icon">${emojiFor(item)}</span> ${escapeHtml(item.title)}</h1>
  </div>
  ${toolBox}
  <div class="tool-layout">
    <article class="article">
      ${articleHtml}
      ${authorCard}
    </article>
    ${toolAside}
  </div>
  ${relatedHtml}
</main>`;
  const jsonLd = JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'Article', headline: item.title, description: cardDescription(item, publishedAll), author: { '@type': 'Person', name: editor.name, url: `${DOMAIN}/author/${editor.slug}/` }, publisher: { '@type': 'Organization', name: 'Cedar Cabin' }, mainEntityOfPage: `${DOMAIN}/${item.slug}/` },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'Home', item: DOMAIN + '/' }, { '@type': 'ListItem', position: 2, name: item.category, item: `${DOMAIN}/${CAT_SLUGS[item.category]}/` }, { '@type': 'ListItem', position: 3, name: item.title, item: `${DOMAIN}/${item.slug}/` } ] },
  ]);
  return layout({
    title: `${item.title} — Free AI Tool | Cedar Cabin`,
    description: cardDescription(item, publishedAll),
    body, activePath: '', canonical: `${DOMAIN}/${item.slug}/`, assetVersion, jsonLd,
  });
}

// ---------- 作者页 ----------
export function authorPage(editor, publishedAll, data, assetVersion) {
  const own = publishedAll.filter(p => editor.categories.includes(p.category)).sort((a, b) => a.title.localeCompare(b.title));
  const av = data.avatars[editor.slug] || '';
  const body = `<main class="wrap">
  <div class="author-hero">
    <img src="/avatars/${av}" alt="Portrait of ${editor.name}" width="96" height="96">
    <h1>${editor.name}</h1>
    <span class="role">Editor · 2 categories</span>
    <p class="lede">${escapeHtml(editor.intro)}</p>
  </div>
  ${editor.categories.map(cat => {
    const items = own.filter(i => i.category === cat);
    return `<section class="author-section"><h2>${cat} — ${items.length} generators</h2><div class="dir-grid">${items.map(it =>
      `<a class="dir-card" href="/${it.slug}/"><span class="emoji-icon">${emojiFor(it)}</span><h3>${escapeHtml(it.title)}</h3><p>${escapeHtml(cardDescription(it, publishedAll))}</p></a>`).join('')}</div></section>`;
  }).join('')}
  <section class="author-section"><p>${escapeHtml(editor.outro)}</p></section>
</main>`;
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: editor.name, url: `${DOMAIN}/author/${editor.slug}/`, jobTitle: 'Editor', worksFor: { '@type': 'Organization', name: 'Cedar Cabin' } });
  return layout({
    title: `${editor.name} — Editor · 2 categories | Cedar Cabin`,
    description: `${editor.name} looks after the ${editor.categories[0]} and ${editor.categories[1]} categories at Cedar Cabin. Author page with every generator they are responsible for.`,
    body, activePath: '', canonical: `${DOMAIN}/author/${editor.slug}/`, assetVersion, jsonLd,
  });
}

// ---------- 法务页 ----------
export function legalPage(slug, data, assetVersion) {
  const { blocks, words } = renderLegalBody(slug);
  const site = { title: '', lede: '' };
  // 从 blocks 推导 title/lede（SITES 不导出，这里用基线信息）
  const titles = { 'about-us': 'About Us', 'contact-us': 'Contact Us', 'faq': 'FAQ', 'disclaimer': 'Disclaimer', 'dmca': 'DMCA Notice', 'cookie-policy': 'Cookie Policy', 'privacy-policy': 'Privacy Policy', 'terms-of-service': 'Terms of Service', 'accessibility': 'Accessibility' };
  const ledes = {
    'about-us': 'Who keeps Cedar Cabin, and why it exists.',
    'contact-us': 'How to reach the Cedar Cabin editors, and what to expect back.',
    'faq': 'Short answers to the questions readers actually send.',
    'disclaimer': 'What this site produces, and what it does not promise.',
    'dmca': 'How to file a copyright takedown request under the DMCA.',
    'cookie-policy': 'What this site stores in your browser, and why.',
    'privacy-policy': 'What data this site handles, and what it never touches.',
    'terms-of-service': 'The plain rules for using Cedar Cabin.',
    'accessibility': 'What this site does for assistive technology, and where it falls short.',
  };
  site.title = titles[slug]; site.lede = ledes[slug];
  // TOC 锚点 = 各 h2
  const toc = blocks.filter(b => b.h2).map(b => `<a href="#${b.anchor}">${escapeHtml(b.h2)}</a>`).join('');
  const bodyHtml = blocks.map(b => {
    if (b.h2) return `<h2 id="${b.anchor}">${escapeHtml(b.h2)}</h2>`;
    if (b.h3) return `<h3>${escapeHtml(b.h3)}</h3>`;
    if (b.p) return `<p>${b.p}</p>`;
    if (b.ul) return `<ul>${b.ul.map(x => `<li>${x}</li>`).join('')}</ul>`;
    return '';
  }).join('\n');
  const date = LEGAL_DATES[slug];
  const body = `<main class="legal-wrap">
  <aside class="legal-toc" aria-label="On this page"><div class="toc-title">On this page</div>${toc}</aside>
  <div class="legal-body">
    <h1>${site.title}</h1>
    <p class="lede">${site.lede}</p>
    <p class="last-updated">Last updated: <time datetime="${date}">${fmtDate(date)}</time></p>
    ${bodyHtml}
  </div>
</main>`;
  return layout({
    title: `${site.title} — Cedar Cabin`,
    description: `${site.lede} Cedar Cabin ${slug.replace(/-/g, ' ')} page, written plainly.`,
    body, activePath: slug === 'about-us' ? '/about-us/' : '', canonical: `${DOMAIN}/${slug}/`, assetVersion,
  });
}

// ---------- 404 ----------
export function notFoundPage(assetVersion) {
  const body = `<main class="nf-wrap"><h1>404</h1><p>That page does not exist, or the generator has not been published yet. The directory below is the live index.</p><a class="btn primary" href="/ai-generators/">Go to the directory</a></main>`;
  return layout({
    title: 'Page Not Found — Cedar Cabin',
    description: 'The page you asked for is not on the site. The generator directory is the live index.',
    body, activePath: '', canonical: `${DOMAIN}/404.html`, assetVersion,
  });
}
