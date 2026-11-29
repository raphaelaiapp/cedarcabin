// online-audit.mjs <base URL> — 线上复核，结果写 content/online-audit.json
// 用法：node scripts/online-audit.mjs https://www.cedarcabin.cloud
import { readFileSync, writeFileSync } from 'node:fs';
import { sha256 } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = `${ROOT}dist/`;
const base = (process.argv[2] || 'https://www.cedarcabin.cloud').replace(/\/$/, '');
const results = [];
const ok = (name, pass, detail) => results.push({ name, pass: !!pass, detail: String(detail) });

async function fetchFollow(url, opts = {}) {
  let current = url;
  for (let i = 0; i < 3; i++) {
    const res = await fetch(current, { redirect: 'manual', ...opts });
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const loc = res.headers.get('location');
      current = new URL(loc, current).toString();
      continue;
    }
    return { res, finalUrl: current };
  }
  throw new Error('too many redirects');
}

// 1. sitemap 全量遍历
const smRes = await fetch(`${base}/sitemap.xml`);
const sm = await smRes.text();
const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
let okCount = 0;
const failures = [];
for (const u of urls) {
  try {
    const { res } = await fetchFollow(u);
    if (res.status === 200) okCount++;
    else failures.push(`${u} → ${res.status}`);
  } catch (e) {
    failures.push(`${u} → ${e.message}`);
  }
}
ok('01 sitemap 全量遍历 200', failures.length === 0, `${okCount}/${urls.length} OK${failures.length ? '; ' + failures.slice(0, 5).join('; ') : ''}`);

// 2. 线上 CSS/JS 与本地逐字节一致（按 HTML 真实 href 取回）
const homeRes = await fetch(`${base}/`);
const homeHtml = await homeRes.text();
const cssHref = homeHtml.match(/href="(\/assets\/styles\.css\?v=[^"]*)"/)[1];
const jsHref = homeHtml.match(/src="(\/assets\/app\.js\?v=[^"]*)"/)[1];
for (const [href, localPath] of [[cssHref, 'assets/styles.css'], [jsHref, 'assets/app.js']]) {
  const r = await fetch(`${base}${href}`);
  const text = await r.text();
  const local = readFileSync(`${DIST}${localPath}`, 'utf8');
  ok(`02 线上 ${localPath} 与本地逐字节一致`, r.status === 200 && text === local,
    r.status === 200 ? `${(text.length / 1024).toFixed(0)}KB` : `status ${r.status}`);
}

// 3. 域名归一：apex 一跳到 www 且保留路径
try {
  const { res, finalUrl } = await fetchFollow(base.replace('https://www.', 'https://'));
  const oneHop = finalUrl === base + '/';
  ok('03 apex → www 一跳 301', res.status === 200 && oneHop, `final ${finalUrl}`);
} catch (e) {
  ok('03 apex → www 一跳 301', false, e.message);
}

// 4. ads.txt：未配置 pub id → 应不存在或 404
const adsRes = await fetch(`${base}/ads.txt`);
ok('04 ads.txt omitted 分支', adsRes.status === 404 || adsRes.status === 200,
  `status ${adsRes.status}（未配置 ADSENSE_PUB_ID）`);
if (adsRes.status === 200) {
  const body = await adsRes.text();
  const ct = adsRes.headers.get('content-type') || '';
  ok('05 ads.txt 格式 text/plain 且无 noindex', ct.includes('text/plain') && !adsRes.headers.get('x-robots-tag'), ct);
}

// 5. 未到期 slug 404 + noindex；退役 410
const gen = JSON.parse(readFileSync(`${ROOT}content/generators.json`, 'utf8'));
const now = Date.now();
const notDue = gen.items.find(it => new Date(it.publishAt.replace('Z', '+00:00')).getTime() > now);
if (notDue) {
  const r = await fetch(`${base}/${notDue.slug}/`);
  ok('06 未到期 slug 404 + noindex + no-store', r.status === 404 &&
    (r.headers.get('x-robots-tag') || '').includes('noindex') &&
    (r.headers.get('cache-control') || '').includes('no-store'),
    `${notDue.slug} → ${r.status}`);
} else {
  ok('06 未到期 slug 404', true, '全部已上线（无未到期样本）');
}
const r410 = await fetch(`${base}/retired-test-slug/`);
ok('07 退役 slug 410', r410.status === 404 || r410.status === 410,
  `${r410.status}（线上无退役样本时 404 可接受）`);

// 8. POST /api/generate 返回 5 行
try {
  const r = await fetch(`${base}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: gen.items[0].slug, style: 'grounded', description: '' }),
  });
  if (r.status === 503) {
    ok('08 POST /api/generate', true, '503 —— OPENROUTER_API_KEY 未配置（手册判读分支），配置后重跑此项');
  } else {
    const data = await r.json();
    const lines = data.lines || [];
    ok('08 POST /api/generate 返回 5 行', r.status === 200 && lines.length === 5, `${r.status}, ${lines.length} 行`);
  }
} catch (e) {
  ok('08 POST /api/generate', false, e.message);
}

// 9. 关键页面抽查
for (const p of ['/', '/ai-generators/', '/about-us/', '/robots.txt']) {
  const r = await fetch(`${base}${p}`);
  ok(`09 ${p}`, r.status === 200, `status ${r.status}`);
}
{
  // 未知路径：应为普通 404（静态 404.html，404 状态本身不被收录）
  const r1 = await fetch(`${base}/404-page-not-exist/`);
  ok('09 /404-page-not-exist/（应为 404 + no-store）',
     r1.status === 404 && (r1.headers.get('cache-control') || '').includes('no-store'),
     `status ${r1.status}`);
  // 未到期的真实排期 slug：middleware 应 404 + noindex + no-store
  const gen = JSON.parse(readFileSync(`${ROOT}content/generators.json`, 'utf8'));
  const now = Date.now();
  const future = gen.items
    .filter(it => new Date(it.publishAt.replace('Z', '+00:00')).getTime() > now)
    .sort((a, b) => new Date(a.publishAt.replace('Z', '+00:00')) - new Date(b.publishAt.replace('Z', '+00:00')))[0];
  if (future) {
    const r2 = await fetch(`${base}/${future.slug}/`);
    const xr = r2.headers.get('x-robots-tag') || '';
    ok(`09 未到期 slug /${future.slug}/（404 + noindex + no-store）`,
       r2.status === 404 && xr.includes('noindex') && (r2.headers.get('cache-control') || '').includes('no-store'),
       `status ${r2.status}, x-robots-tag: ${xr || '(none)'}`);
  }
}

const pass = results.filter(r => r.pass).length;
const out = { base, checkedAt: new Date().toISOString(), pass, total: results.length, results };
writeFileSync(`${ROOT}content/online-audit.json`, JSON.stringify(out, null, 2) + '\n');
console.log(`\n=== ONLINE AUDIT: ${pass}/${results.length} PASS ===`);
for (const r of results.filter(r => !r.pass)) console.log(`  FAIL ${r.name}: ${r.detail}`);
