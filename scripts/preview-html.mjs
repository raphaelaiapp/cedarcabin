// preview-html.mjs — 4 份自包含离线预览（内联 CSS/JS/图片，站内链接可用，工具页 demo 模式）
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { CATEGORIES, EDITORS } from './content.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = `${ROOT}dist/`;
const OUT = `${ROOT}preview/`;
mkdirSync(OUT, { recursive: true });

function dataUri(path, mime) {
  return `data:${mime};base64,${readFileSync(path).toString('base64')}`;
}
function svgDataUri(path) {
  return 'data:image/svg+xml;base64,' + Buffer.from(readFileSync(path)).toString('base64');
}

// 链接映射：站内链接指向对应预览文件
function rewriteLinks(html, selfFile) {
  return html.replace(/href="(\/[^"#]*)"/g, (m, href) => {
    const clean = href.split('?')[0];
    let target = selfFile;
    if (clean === '/') target = 'preview-home.html';
    else if (clean.startsWith('/ai-generators')) target = 'preview-directory.html';
    else if (['/business/', '/creative/', '/people/', '/fantasy-gaming/'].includes(clean)) target = 'preview-directory.html';
    else if (clean.startsWith('/author/')) target = 'preview-home.html#editors';
    else if (LEGAL_PAGES.some(l => clean === `/${l}/`)) target = 'preview-legal.html';
    else if (clean === '/404.html') target = 'preview-home.html';
    else if (/^\/[a-z0-9-]+\/$/.test(clean)) target = 'preview-tool.html'; // 工具页统一指向 demo 工具
    else target = 'preview-home.html';
    return `href="${target}"`;
  }).replace(/href="#([^"]+)"/g, (m, id) => {
    if (selfFile === 'preview-legal.html') return m;
    return m;
  });
}

const LEGAL_PAGES = ['about-us', 'contact-us', 'faq', 'disclaimer', 'dmca', 'cookie-policy', 'privacy-policy', 'terms-of-service', 'accessibility'];

function inlineize(html) {
  // CSS 内联（去 ?v=）
  html = html.replace(/<link rel="stylesheet" href="\/assets\/styles\.css\?v=[^"]*">/, () =>
    `<style>${readFileSync(`${DIST}assets/styles.css`, 'utf8')}</style>`);
  // JS 内联
  html = html.replace(/<script src="\/assets\/app\.js\?v=[^"]*" defer><\/script>/, () =>
    `<script>${readFileSync(`${DIST}assets/app.js`, 'utf8')}</script>`);
  // banner data URI
  html = html.replace(/--banner:url\('\/assets\/([^']+)'\)/, (m, f) => `--banner:url('${svgDataUri(`${DIST}assets/${f}`)}')`);
  // 头像 data URI
  html = html.replace(/src="\/avatars\/([^"]+)"/g, (m, f) => {
    const p = `${DIST}avatars/${f}`;
    if (!existsSync(p)) return m;
    return `src="${dataUri(p, 'image/jpeg')}"`;
  });
  // favicon / apple-touch-icon
  html = html.replace(/href="\/favicon\.svg"/, () => `href="${svgDataUri(`${DIST}favicon.svg`)}"`);
  html = html.replace(/href="\/apple-touch-icon\.png"/, () => '');
  // rss link（离线无用）
  html = html.replace(/<link rel="alternate"[^>]*>/, '');
  return html;
}

function finish(html, selfFile) {
  return rewriteLinks(inlineize(html), selfFile);
}

// ---------- 1. 首页 ----------
writeFileSync(`${OUT}preview-home.html`, finish(readFileSync(`${DIST}index.html`, 'utf8'), 'preview-home.html'));

// ---------- 2. 工具页（demo 模式） ----------
const gen = JSON.parse(readFileSync(`${ROOT}content/generators.json`, 'utf8'));
const published = gen.items.slice(0, 88);
const demoSlug = published[0].slug; // depop-shop-name-generator
let toolHtml = readFileSync(`${DIST}${demoSlug}/index.html`, 'utf8');
toolHtml = toolHtml.replace('data-demo="0"', 'data-demo="1"');
writeFileSync(`${OUT}preview-tool.html`, finish(toolHtml, 'preview-tool.html'));

// ---------- 3. 目录页 ----------
writeFileSync(`${OUT}preview-directory.html`, finish(readFileSync(`${DIST}ai-generators/index.html`, 'utf8'), 'preview-directory.html'));

// ---------- 4. 法务页（about-us） ----------
writeFileSync(`${OUT}preview-legal.html`, finish(readFileSync(`${DIST}about-us/index.html`, 'utf8'), 'preview-legal.html'));

// 校验：无外链资源
const all = ['preview-home.html', 'preview-tool.html', 'preview-directory.html', 'preview-legal.html']
  .map(f => ({ f, html: readFileSync(`${OUT}${f}`, 'utf8') }));
for (const { f, html } of all) {
  const external = html.match(/(src|href)="https?:\/\/[^"]+"/g) || [];
  const real = external.filter(x => !x.includes('schema.org'));
  if (real.length) console.log(`⚠️ ${f} 残留外链:`, real.slice(0, 3));
}
console.log('preview OK:', all.map(x => `${x.f} ${(x.html.length / 1024).toFixed(0)}KB`).join(', '));
