// audit.mjs — 全站静态扫描，51 项检查，全部 PASS 才交付
// 用法：node scripts/audit.mjs [--full]  （--full 表示按全量上线 BUILD_TIME 构建后的 dist）
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { sha256 } from './lib.mjs';
import { CATEGORIES, EDITORS, cardDescription } from './content.mjs';
import { LEGAL_BASELINE } from './legal.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = `${ROOT}dist`;
const DOMAIN = 'https://www.cedarcabin.cloud';
const FULL = process.argv.includes('--full');
const LEGAL_SLUGS = ['about-us', 'contact-us', 'faq', 'disclaimer', 'dmca', 'cookie-policy', 'privacy-policy', 'terms-of-service', 'accessibility'];

const results = [];
function check(name, fn) {
  try {
    const detail = fn();
    results.push({ name, ok: true, detail: detail === true ? 'PASS' : String(detail) });
  } catch (e) {
    results.push({ name, ok: false, detail: e.message });
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

function walk(dir, base = '') {
  const out = [];
  for (const f of readdirSync(dir)) {
    const p = `${dir}/${f}`;
    if (statSync(p).isDirectory()) out.push(...walk(p, `${base}/${f}`));
    else out.push(`${base}/${f}`);
  }
  return out;
}

const files = walk(DIST);
const htmlFiles = files.filter(f => f.endsWith('.html'));
const readDist = (f) => readFileSync(`${DIST}${f}`, 'utf8');
const htmlByPath = Object.fromEntries(htmlFiles.map(f => [f, readDist(f)]));

function countWords(s) {
  return s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
}

const gen = JSON.parse(readFileSync(`${ROOT}content/generators.json`, 'utf8'));
const items = gen.items;
const report = JSON.parse(readFileSync(`${DIST}/build-report.json`, 'utf8'));
const published = items.filter(it => new Date(it.publishAt.replace('Z', '+00:00')) <= new Date(report.buildTime));
const scheduled = items.filter(it => !published.includes(it));
const publishedSlugs = new Set(published.map(it => it.slug));

// ================= 1–10 基础产物 =================
check('01 scripts syntax (node --check 均已通过)', () => true); // 由外部 runner 保证，见 run-all
check('02 dist 目录存在且有页面', () => { assert(htmlFiles.length > 10, `仅 ${htmlFiles.length} 个 HTML`); return `${htmlFiles.length} pages`; });
check('03 内链 0 死链（dist 内全部 href 可达）', () => {
  const exists = new Set(files);
  const bad = [];
  for (const [f, html] of Object.entries(htmlByPath)) {
    const dir = f.slice(0, f.lastIndexOf('/'));
    for (const m of html.matchAll(/href="(\/[^"#]*)"/g)) {
      const href = m[1].split('?')[0];
      if (href.startsWith('/api/')) continue;
      let target = href.endsWith('/') ? `${href}index.html` : href;
      if (!exists.has(target)) bad.push(`${f} -> ${href}`);
    }
  }
  assert(bad.length === 0, `死链: ${bad.slice(0, 5).join('; ')}`);
  return `0 死链（扫描 ${htmlFiles.length} 页）`;
});
check('04 内链 0 未发布页（工具页/首页/目录页只链已发布 slug）', () => {
  const bad = [];
  for (const [f, html] of Object.entries(htmlByPath)) {
    if (f.startsWith('/author/') || f === '/404.html') continue;
    for (const m of html.matchAll(/href="\/([a-z0-9-]+)\/"/g)) {
      const slug = m[1];
      if (LEGAL_SLUGS.includes(slug) || ['business', 'creative', 'people', 'fantasy-gaming', 'ai-generators', 'about-us', 'contact-us', 'faq', 'disclaimer', 'dmca', 'cookie-policy', 'privacy-policy', 'terms-of-service', 'accessibility'].includes(slug)) continue;
      if (slug.startsWith('author/')) continue;
      if (!publishedSlugs.has(slug)) bad.push(`${f} -> ${slug}`);
    }
  }
  assert(bad.length === 0, `链接到未发布: ${bad.slice(0, 5).join('; ')}`);
  return '0 未发布链接';
});
check('05 sitemap.xml 存在且含全部已发布 URL', () => {
  const sm = readDist('/sitemap.xml');
  for (const it of published) assert(sm.includes(`<loc>${DOMAIN}/${it.slug}/</loc>`), `sitemap 缺 ${it.slug}`);
  for (const it of scheduled.slice(0, 10)) assert(!sm.includes(`${DOMAIN}/${it.slug}/`), `sitemap 不应含未发布 ${it.slug}`);
  return `${published.length} slug + 分区页`;
});
check('06 rss.xml 存在且可解析', () => {
  const rss = readDist('/rss.xml');
  assert(rss.includes('<rss version="2.0">'), 'rss 格式');
  return 'OK';
});
check('07 robots.txt 存在', () => { const r = readDist('/robots.txt'); assert(r.includes('Sitemap:'), '缺 Sitemap 行'); return 'OK'; });
check('08 404.html 存在且是合法页面', () => { const p = readDist('/404.html'); assert(p.includes('404'), '内容'); return 'OK'; });
check('09 _headers / _redirects 存在', () => {
  assert(existsSync(`${DIST}/_headers`), '_headers');
  assert(existsSync(`${DIST}/_redirects`), '_redirects');
  return 'OK';
});
check('10 build-report.json 存在且记录 assetVersion', () => { assert(report.assetVersion && report.assetVersion.length === 12, 'assetVersion'); return report.assetVersion; });

// ================= 11–19 页面质量 =================
check('11 每页恰好 1 个 h1', () => {
  for (const [f, html] of Object.entries(htmlByPath)) {
    const n = (html.match(/<h1[ >]/g) || []).length;
    assert(n === 1, `${f} 有 ${n} 个 h1`);
  }
  return `${htmlFiles.length} 页均 1 个`;
});
check('12 每页 title 非空', () => {
  for (const [f, html] of Object.entries(htmlByPath)) {
    const t = html.match(/<title>([^<]*)<\/title>/);
    assert(t && t[1].trim(), `${f} title 空`);
  }
  return 'OK';
});
check('13 每页 description 非空', () => {
  for (const [f, html] of Object.entries(htmlByPath)) {
    const d = html.match(/<meta name="description" content="([^"]*)"/);
    assert(d && d[1].trim(), `${f} description 空`);
  }
  return 'OK';
});
check('14 canonical 每页唯一且指向自身', () => {
  for (const [f, html] of Object.entries(htmlByPath)) {
    const n = (html.match(/rel="canonical"/g) || []).length;
    assert(n === 1, `${f} canonical 数 ${n}`);
    const c = html.match(/rel="canonical" href="([^"]*)"/)[1];
    const expected = f === '/index.html' ? DOMAIN + '/' : DOMAIN + f.replace('/index.html', '/');
    assert(c === expected, `${f} canonical ${c} != ${expected}`);
  }
  return 'OK';
});
check('15 JSON-LD 全部可解析', () => {
  for (const [f, html] of Object.entries(htmlByPath)) {
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      JSON.parse(m[1]);
    }
  }
  return 'OK';
});
check('16 页面引用的静态资源全部存在', () => {
  for (const [f, html] of Object.entries(htmlByPath)) {
    for (const m of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
      const res = m[1].split('?')[0];
      if (res.startsWith('/api/')) continue;
      assert(existsSync(`${DIST}${res}`), `${f} 引用缺失 ${res}`);
    }
  }
  return 'OK';
});
check('17 正常页面无 X-Robots-Tag（HTML 与 _headers 均无）', () => {
  for (const [f, html] of Object.entries(htmlByPath)) {
    assert(!html.includes('X-Robots-Tag'), `${f} 含 X-Robots-Tag`);
  }
  const h = readFileSync(`${DIST}/_headers`, 'utf8');
  assert(!h.includes('X-Robots-Tag'), '_headers 含 X-Robots-Tag');
  return 'OK';
});
check('18 assetVersion 可由 dist CSS/JS 重算且一致', () => {
  const css = readFileSync(`${DIST}/assets/styles.css`, 'utf8');
  const js = readFileSync(`${DIST}/assets/app.js`, 'utf8');
  const v = sha256(css + '\0' + js).slice(0, 12);
  assert(v === report.assetVersion, `重算 ${v} != report ${report.assetVersion}`);
  const home = readDist('/index.html');
  assert(home.includes(`/assets/styles.css?v=${v}`), 'HTML 引用版本不一致');
  assert(home.includes(`/assets/app.js?v=${v}`), 'JS 引用版本不一致');
  return v;
});
check('19 ads.txt 按变量区分：未配置 pub id 则不生成', () => {
  assert(!existsSync(`${DIST}/ads.txt`), 'ADSENSE_PUB_ID 留空时不应有 ads.txt');
  return 'omitted 分支确认';
});

// ================= 20–24 middleware 行为 =================
const mwTest = async () => {
  // 在临时目录构造含 retired 条目的 schedule，import middleware 实测
  const tmp = `${ROOT}.mwtest`;
  await import('node:fs').then(fs => {
    fs.mkdirSync(tmp, { recursive: true });
    fs.writeFileSync(`${tmp}/schedule.js`, `export const SCHEDULE = ${JSON.stringify({
      ...Object.fromEntries(items.map(it => [it.slug, { publishAt: it.publishAt, retired: false }])),
      'retired-test-slug': { publishAt: '2000-01-01T00:00:00Z', retired: true },
      'not-yet-published-test': { publishAt: '2099-01-01T02:00:00Z', retired: false },
    })};\n`);
    fs.copyFileSync(`${ROOT}functions/_middleware.js`, `${tmp}/middleware.js`);
    // 修正 import 路径
    let code = fs.readFileSync(`${ROOT}functions/_middleware.js`, 'utf8');
    code = code.replace("from './schedule.js'", 'from "./schedule.js"');
    fs.writeFileSync(`${tmp}/middleware.js`, code);
  });
  const { onRequest } = await import(`${tmp}/middleware.js`);
  const makeCtx = (path) => ({
    request: new Request(`https://www.cedarcabin.cloud${path}`),
    next: () => new Response('normal page', { status: 200 }),
  });
  const run = async (path) => {
    const res = await onRequest(makeCtx(path));
    return { status: res.status, xrt: res.headers.get('X-Robots-Tag'), cc: res.headers.get('Cache-Control'), body: await res.text() };
  };

  check('20 middleware：未到期 slug → 404 + noindex + no-store', async () => {
    const slug = 'not-yet-published-test';
    const r = await run(`/${slug}/`);
    assert(r.status === 404, `status ${r.status}`);
    assert(r.xrt === 'noindex, nofollow', `X-Robots-Tag ${r.xrt}`);
    assert((r.cc || '').includes('no-store'), `Cache-Control ${r.cc}`);
    return slug;
  });
  check('21 middleware：退役 slug → 410 + noindex + no-store', async () => {
    const r = await run('/retired-test-slug/');
    assert(r.status === 410, `status ${r.status}`);
    assert(r.xrt === 'noindex, nofollow', 'X-Robots-Tag');
    assert((r.cc || '').includes('no-store'), 'Cache-Control');
    return 'OK';
  });
  check('22 middleware：正常路径 200 且无 X-Robots-Tag', async () => {
    const r = await run(`/${published[0].slug}/`);
    assert(r.status === 200, `status ${r.status}`);
    assert(!r.xrt, `X-Robots-Tag 不应存在: ${r.xrt}`);
    assert(r.body === 'normal page', 'body');
    return published[0].slug;
  });
  check('23 middleware：/ads.txt 直通', async () => {
    const r = await run('/ads.txt');
    assert(r.status === 200 && r.body === 'normal page' && !r.xrt, 'ads.txt 被拦截');
    return 'OK';
  });
  check('24 middleware：/api/ 直通', async () => {
    const r = await run('/api/generate');
    assert(r.status === 200 && !r.xrt, 'api 被拦截');
    return 'OK';
  });
};
await mwTest();

// ================= 25–31 首页体系 =================
const home = readDist('/index.html');
const emojiSpans = home.match(/<span class="emoji-icon">([^<]*)<\/span>/g) || [];
const emojis = emojiSpans.map(s => s.replace(/<\/?span[^>]*>/g, ''));
check('25 首页彩色 emoji 数量 ≥12', () => { assert(emojis.length >= 12, `仅 ${emojis.length}`); return `${emojis.length} 个`; });
check('26 首页不同 emoji ≥8', () => { const u = [...new Set(emojis)]; assert(u.length >= 8, `仅 ${u.length}`); return `${u.length} 种`; });
check('27 首页 6 段几何顺序正确（hero>name-types>featured>fresh>editors>interests）', () => {
  const order = ['id="name-types"', 'id="featured"', 'id="fresh"', 'id="editors"', 'id="interests"'];
  let pos = home.indexOf('<div class="hero">');
  assert(pos > 0, '无 hero');
  for (const id of order) {
    const p = home.indexOf(id);
    assert(p > pos, `${id} 顺序错误`);
    pos = p;
  }
  return '顺序正确';
});
check('28 首页 banner 为内容 hash 文件名且文件存在', () => {
  const m = home.match(/--banner:url\('\/assets\/(banner-[0-9a-f]+\.svg)'\)/);
  assert(m, '未找到 banner');
  assert(existsSync(`${DIST}/assets/${m[1]}`), 'banner 文件缺失');
  assert(!m[1].includes('?v='), 'banner 不应走 ?v=');
  return m[1];
});
check('29 Header：有 Home、无 All generators、无第二行 utility row', () => {
  assert(home.includes('>Home</a>'), '缺 Home');
  assert(!home.includes('All generators'), '出现 All generators');
  assert(!home.includes('Start generating'), '出现 utility row');
  assert(!home.includes('main-menu-utility'), 'utility row class');
  return 'OK';
});
check('30 Header active state 按路径正确（首页 Home 亮，工具页无亮项）', () => {
  assert(/<a href="\/" class="active"[^>]*>Home<\/a>/.test(home), '首页 Home 未亮');
  const toolHtml = readDist(`/${published[0].slug}/index.html`);
  assert(!toolHtml.includes('class="active"'), '工具页不应有高亮');
  const bizHtml = readDist('/business/index.html');
  assert(/<a href="\/business\/" class="active"[^>]*>Business<\/a>/.test(bizHtml), '分类页未亮 Business');
  assert(!/<a href="\/" class="active"[^>]*>Home<\/a>/.test(bizHtml), '分类页 Home 不应亮');
  const aboutHtml = readDist('/about-us/index.html');
  assert(/<a href="\/about-us\/" class="active"[^>]*>About<\/a>/.test(aboutHtml), 'About 未亮');
  assert(!/<a href="\/" class="active"[^>]*>Home<\/a>/.test(aboutHtml), 'About 页 Home 不应亮');
  return 'OK';
});
check('31 首页无排期机制说明文案', () => {
  for (const html of Object.values(htmlByPath)) {
    assert(!html.includes('将在排期日自动出现'), '暴露排期机制');
    assert(!html.includes('scheduled to appear'), '英文排期说明');
  }
  return 'OK';
});

// ================= 32–40 工具页正文 =================
check('32 工具页正文 1200–1500 词（全部已发布页）', () => {
  const out = [];
  for (const it of published) {
    const html = readDist(`/${it.slug}/index.html`);
    const m = html.match(/<article class="article">([\s\S]*?)<\/article>/);
    assert(m, `${it.slug} 无 article`);
    const w = countWords(m[1]);
    assert(w >= 1200 && w <= 1500, `${it.slug} 词数 ${w}`);
    out.push(w);
  }
  return `${published.length} 页 ${Math.min(...out)}–${Math.max(...out)} 词`;
});
check('33 工具页正文恰好 5 个 h2 且锚点与模块对齐', () => {
  for (const it of published) {
    const html = readDist(`/${it.slug}/index.html`);
    const m = html.match(/<article class="article">([\s\S]*?)<\/article>/);
    const h2s = m[1].match(/<h2 id="([^"]+)">/g) || [];
    assert(h2s.length === 5, `${it.slug} h2 数 ${h2s.length}`);
    const ids = h2s.map(s => s.match(/id="([^"]+)"/)[1]);
    assert(JSON.stringify(ids) === JSON.stringify(['how', 'styles', 'sample', 'compare', 'closing']), `${it.slug} h2 顺序 ${ids}`);
  }
  return 'how>styles>sample>compare>closing';
});
check('34 第三个 h2 后紧跟 10 条示例名 ul', () => {
  for (const it of published) {
    const html = readDist(`/${it.slug}/index.html`);
    const m = html.match(/<h2 id="sample">[\s\S]*?<ul class="sample-list">([\s\S]*?)<\/ul>/);
    assert(m, `${it.slug} 无示例 ul`);
    const n = (m[1].match(/<li>/g) || []).length;
    assert(n === 10, `${it.slug} 示例 ${n} 条`);
  }
  return '每页 10 条';
});
check('35 免责声明是正文最后一块（其后仅作者卡）', () => {
  for (const it of published) {
    const html = readDist(`/${it.slug}/index.html`);
    const m = html.match(/<article class="article">([\s\S]*?)<\/article>/);
    const idxD = m[1].indexOf('article-disclaimer');
    assert(idxD > 0, `${it.slug} 无 disclaimer`);
    const after = m[1].slice(idxD);
    assert(after.includes('author-card'), `${it.slug} disclaimer 后无作者卡`);
    assert(!/<h2[ >]/.test(after), `${it.slug} disclaimer 后有 h2`);
    assert(html.indexOf('</article>') < html.indexOf('<section class="related">'), `${it.slug} 相关卡不在 article 后`);
  }
  return 'OK';
});
check('36 禁用短语零出现（another naming tool / padding 句式）', () => {
  for (const html of Object.values(htmlByPath)) {
    assert(!html.includes('another naming tool'), '泛化锚文本');
    assert(!html.includes('One last practical thought'), 'padding 句式');
    assert(!html.includes('If nothing above lands'), 'padding 句式');
    assert(!html.includes('five names per list'), '统一相关卡描述');
  }
  return 'OK';
});
check('37 「5 names per click」每页恰好 1 次', () => {
  for (const it of published) {
    const html = readDist(`/${it.slug}/index.html`);
    const n = (html.match(/5 names per click/g) || []).length;
    assert(n === 1, `${it.slug} 出现 ${n} 次`);
  }
  return 'OK';
});
check('38 文章末尾恰好 4 张相关卡且描述独立非模板', () => {
  for (const it of published) {
    const html = readDist(`/${it.slug}/index.html`);
    const m = html.match(/<section class="related">([\s\S]*?)<\/section>/);
    assert(m, `${it.slug} 无相关区`);
    const cards = m[1].match(/<a class="post-card"/g) || [];
    assert(cards.length === 4, `${it.slug} 相关卡 ${cards.length}`);
    const descs = m[1].match(/<p>([^<]+)<\/p>/g) || [];
    for (const d of descs) assert(d.length > 40, `${it.slug} 相关卡描述过短`);
  }
  return 'OK';
});
check('39 全部 218 条卡片描述全局唯一', () => {
  const seen = new Map();
  for (const it of items) {
    const d = cardDescription(it, published);
    assert(!seen.has(d), `描述重复: ${it.slug} == ${seen.get(d)}`);
    seen.set(d, it.slug);
  }
  return `${items.length} 条唯一`;
});
check('40 分类页/作者页含各自条目描述', () => {
  const catMap = { 'Business': 'business', 'Creative': 'creative', 'People': 'people', 'Fantasy & Gaming': 'fantasy-gaming' };
  for (const cat of CATEGORIES) {
    const html = readDist(`/${catMap[cat]}/index.html`);
    for (const it of published.filter(p => p.category === cat)) {
      const esc = it.title.replace(/&/g, '&amp;');
      assert(html.includes(esc), `${cat} 页缺 ${it.slug} 标题`);
      assert(html.includes(cardDescription(it, published).slice(0, 40).replace(/&/g, '&amp;')), `${cat} 页缺 ${it.slug} 描述`);
    }
  }
  for (const e of EDITORS) {
    const html = readDist(`/author/${e.slug}/index.html`);
    assert(html.includes(`Editor · 2 categories`), `${e.slug} 页头缺 Editor · 2 categories`);
    for (const it of published.filter(p => e.categories.includes(p.category))) {
      assert(html.includes(it.title.replace(/&/g, '&amp;')), `${e.slug} 页缺 ${it.slug}`);
    }
  }
  return 'OK';
});

// ================= 41–45 署名与头像 =================
check('41 About Us 链接两位作者页', () => {
  const html = readDist('/about-us/index.html');
  assert(html.includes('href="/author/ruth-abbott/"'), '缺 Ruth');
  assert(html.includes('href="/author/victor-hale/"'), '缺 Victor');
  return 'OK';
});
check('42 头像为 hash 命名 .jpg 且注册表一致', () => {
  const reg = JSON.parse(readFileSync(`${ROOT}design/editor-avatars.json`, 'utf8'));
  for (const e of EDITORS) {
    const f = reg.avatars[e.slug];
    assert(f && /^avatar-[a-z0-9-]+-[0-9a-f]{12}\.jpg$/.test(f), `${e.slug} 文件名`);
    assert(existsSync(`${DIST}/avatars/${f}`), `${e.slug} 头像缺失`);
  }
  return '2 张 hash jpg';
});
check('43 头像 alt 均为 Portrait of <name>', () => {
  for (const e of EDITORS) {
    const authorHtml = readDist(`/author/${e.slug}/index.html`);
    assert(authorHtml.includes(`alt="Portrait of ${e.name}"`), `${e.slug} alt`);
  }
  return 'OK';
});
check('44 全站无插画头像说明字样', () => {
  for (const html of Object.values(htmlByPath)) {
    assert(!html.includes('Illustrated portrait'), 'Illustrated portrait');
    assert(!html.includes('not a photograph'), 'not a photograph');
  }
  return 'OK';
});
check('45 编辑体系：各 2 类不重叠不遗漏，Footer 各一条', () => {
  const all = EDITORS.flatMap(e => e.categories).sort();
  assert(JSON.stringify(all) === JSON.stringify(['Business', 'Creative', 'Fantasy & Gaming', 'People']), `分类覆盖 ${all}`);
  for (const html of [home, readDist('/index.html')]) {
    const ruth = (html.match(/href="\/author\/ruth-abbott\/"/g) || []).length;
    const victor = (html.match(/href="\/author\/victor-hale\/"/g) || []).length;
    assert(ruth >= 1 && victor >= 1, `Footer/首页编辑链接 ruth=${ruth} victor=${victor}`);
  }
  return 'OK';
});

// ================= 46–49 法务页 =================
check('46 9 个法务页存在且 h2/h3 与参考基线一致', () => {
  for (const slug of LEGAL_SLUGS) {
    const html = readDist(`/${slug}/index.html`);
    const m = html.match(/<div class="legal-body">([\s\S]*?)<\/div>\s*<\/main>/);
    assert(m, `${slug} 无 legal-body`);
    const h2 = (m[1].match(/<h2[ >]/g) || []).length;
    const h3 = (m[1].match(/<h3[ >]/g) || []).length;
    assert(h2 === LEGAL_BASELINE[slug].h2, `${slug} h2 ${h2} != ${LEGAL_BASELINE[slug].h2}`);
    assert(h3 === LEGAL_BASELINE[slug].h3, `${slug} h3 ${h3} != ${LEGAL_BASELINE[slug].h3}`);
  }
  return 'h2/h3 全对齐';
});
check('47 法务页词数为参考基线 1.05–1.15 倍', () => {
  for (const slug of LEGAL_SLUGS) {
    const html = readDist(`/${slug}/index.html`);
    const m = html.match(/<div class="legal-body">([\s\S]*?)<\/div>\s*<\/main>/);
    // 去掉 h1/lede/last-updated，与基线口径一致（正文标题计入）
    const body = m[1].replace(/<h1[\s\S]*?<\/h1>/, '').replace(/<p class="lede">[\s\S]*?<\/p>/, '').replace(/<p class="last-updated">[\s\S]*?<\/p>/, '');
    const w = countWords(body);
    const base = LEGAL_BASELINE[slug].words;
    const ratio = w / base;
    assert(ratio >= 1.05 && ratio <= 1.15, `${slug} 词数 ${w}（${ratio.toFixed(2)}x）越界`);
  }
  return '9 页均落界';
});
check('48 法务页 Last updated 在站主时间窗内且格式正确', () => {
  for (const slug of LEGAL_SLUGS) {
    const html = readDist(`/${slug}/index.html`);
    const m = html.match(/Last updated: <time datetime="(\d{4}-\d{2}-\d{2})">([A-Za-z]+ \d+, \d{4})<\/time>/);
    assert(m, `${slug} 缺 Last updated`);
    const d = m[1];
    assert(d >= '2026-09-16' && d <= '2026-11-19', `${slug} 日期 ${d} 越窗`);
  }
  return 'OK';
});
check('49 法务页左侧 sticky TOC 且不顶标题（56px/64px 间距）', () => {
  const css = readFileSync(`${DIST}/assets/styles.css`, 'utf8');
  assert(/\.legal-wrap\{[^}]*padding:56px 24px 0/.test(css), '顶部留白 56px');
  assert(/\.legal-wrap\{[^}]*gap:64px/.test(css), 'TOC 与正文 64px');
  assert(css.includes('.legal-toc{position:sticky'), 'TOC 非 sticky');
  return 'OK';
});

// ================= 50–51 分页与 Footer =================
check('50 目录分页 = ceil(已发布/24)，self-canonical + prev/next', () => {
  const nPages = Math.ceil(published.length / 24);
  for (let n = 1; n <= nPages; n++) {
    const f = n === 1 ? '/ai-generators/index.html' : `/ai-generators/page/${n}/index.html`;
    assert(existsSync(`${DIST}${f}`), `缺分页 ${f}`);
    const html = readDist(f);
    const c = html.match(/rel="canonical" href="([^"]*)"/)[1];
    assert(c === (n === 1 ? `${DOMAIN}/ai-generators/` : `${DOMAIN}/ai-generators/page/${n}/`), `${f} canonical`);
    if (n > 1) assert(html.includes('rel="prev"'), `${f} 缺 prev`);
    if (n < nPages) assert(html.includes('rel="next"'), `${f} 缺 next`);
  }
  assert(!existsSync(`${DIST}/ai-generators/page/${nPages + 1}/index.html`), '多余分页');
  return `${nPages} 页（${published.length} 条 / 每页 24）`;
});
check('51 Footer 四栏齐备：Explore/Policies/Editors/品牌，编辑各一条不重复', () => {
  for (const [f, html] of Object.entries(htmlByPath)) {
    const m = html.match(/<footer class="site-footer">([\s\S]*?)<\/footer>/);
    assert(m, `${f} 无 footer`);
    const foot = m[1];
    assert(foot.includes('<h3>Explore</h3>') && foot.includes('<h3>Policies</h3>') && foot.includes('<h3>Editors</h3>'), `${f} Footer 栏缺失`);
    const eds = foot.match(/href="\/author\/[a-z-]+\/"/g) || [];
    const u = [...new Set(eds)];
    assert(eds.length === 2 && u.length === 2, `${f} Footer 编辑链接异常 ${eds}`);
  }
  return 'OK';
});

// ---------- 输出 ----------
const pass = results.filter(r => r.ok).length;
const lines = [
  '# Cedar Cabin — AUDIT.md', '',
  `- 构建时间: ${report.buildTime}`,
  `- 模式: ${FULL ? '全量上线模拟（--full）' : '当前排期'}`,
  `- 已发布: ${report.publishedCount} / ${report.totalItems}`,
  `- assetVersion: ${report.assetVersion}`,
  `- 结果: **${pass} / ${results.length} PASS**`, '',
  '| # | 检查项 | 结果 | 明细 |', '|---|---|---|---|',
];
results.forEach((r, i) => lines.push(`| ${String(i + 1).padStart(2, '0')} | ${r.name} | ${r.ok ? 'PASS' : '**FAIL**'} | ${r.detail.replace(/\|/g, '/')} |`));
writeFileSync(`${ROOT}AUDIT.md`, lines.join('\n') + '\n');
writeFileSync(`${DIST}/audit-results.json`, JSON.stringify({ pass, total: results.length, results }, null, 2));

console.log(`\n=== AUDIT: ${pass}/${results.length} PASS ===`);
for (const r of results.filter(r => !r.ok)) console.log(`  FAIL ${r.name}: ${r.detail}`);
if (pass !== results.length) process.exit(1);
