// Cedar Cabin — CSS 生成（全部由 fingerprint 派生，零外链资源）
import { readFileSync } from 'node:fs';

const ROOT = new URL('..', import.meta.url).pathname;

export function buildCss() {
  const fp = JSON.parse(readFileSync(`${ROOT}design/fingerprint.json`, 'utf8'));
  const d1 = fp.canonicalKeys.D1;
  const d3 = fp.canonicalKeys.D3;
  const d4 = fp.canonicalKeys.D4;
  const d2 = fp.canonicalKeys.D2;

  const base = d1.match(/base:hsl\(([^)]+)\)/)[1]; // "217 16% 16.5%"
  const accent = d1.match(/accent:hsl\(([^)]+)\)/)[1];
  const cardR = d3.match(/card:(\d+)px/)[1];
  const gap = d4.match(/gap:(\d+)px/)[1];
  const maxw = d4.match(/maxw:(\d+)px/)[1];
  const bp = d4.match(/bp:(\d+)px/)[1];
  const wMain = d2.match(/weightContrast:(\d+)\/(\d+)/)[1];
  const wBody = d2.match(/weightContrast:(\d+)\/(\d+)/)[2];
  const stack = d2.match(/stack:([^|]+)/)[1];

  const surface = `hsl(${base.split(' ')[0]} ${base.split(' ')[1]} calc(${base.split(' ')[2]} + 3%))`;
  const tile = `hsl(${base.split(' ')[0]} ${base.split(' ')[1]} calc(${base.split(' ')[2]} + 6%))`;
  const muted = `hsl(${base.split(' ')[0]} 12% 68%)`;
  const border = `hsl(${base.split(' ')[0]} 14% 30%)`;

  return `/* Cedar Cabin — generated from fingerprint (do not hand-edit output) */
:root{
  --base:hsl(${base}); --surface:${surface}; --tile:${tile};
  --ink:#e8edf4; --muted:${muted}; --accent:hsl(${accent}); --border:${border};
  --card-r:${cardR}px; --gap:${gap}px; --maxw:${maxw}px; --bp:${bp}px;
  --w-main:${wMain}; --w-body:${wBody};
  --font:${stack};
}
*{box-sizing:border-box;margin:0;padding:0}
html{font-size:16px}
body{background:var(--base);color:var(--ink);font-family:var(--font);font-weight:${wBody};line-height:1.65;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
h1,h2,h3{font-weight:${wMain};line-height:1.25}
img{max-width:100%}
.emoji-icon{font-style:normal;margin-right:6px}
.wrap{max-width:var(--maxw);margin:0 auto;padding:0 24px}

/* ---------- header：单行 pill menu ---------- */
.site-header{position:sticky;top:0;z-index:50;background:hsla(${base.split(' ')[0]},${base.split(' ')[1]},${base.split(' ')[2]},.88);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);border-bottom:1px solid var(--border);box-shadow:0 6px 24px rgba(0,0,0,.22)}
.site-header .bar{max-width:var(--maxw);margin:0 auto;padding:12px 24px;display:flex;align-items:center;gap:20px}
.brand{display:flex;align-items:center;gap:10px;color:var(--ink);font-weight:${wMain};font-size:17px;letter-spacing:.01em}
.brand svg{display:block;filter:drop-shadow(0 1px 4px rgba(0,0,0,.35))}
.brand-logo{display:block;height:38px;width:auto;filter:drop-shadow(0 2px 6px rgba(0,0,0,.35))}
.brand-word{background:linear-gradient(180deg,var(--ink),hsl(${base.split(' ')[0]} 18% 78%));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.main-menu{display:flex;gap:5px;margin-left:auto;flex-wrap:nowrap;align-items:center}
.main-menu a{padding:7px 15px;border-radius:999px;font-size:14px;font-weight:500;color:var(--muted);border:1px solid transparent;white-space:nowrap;transition:color .15s ease,background-color .15s ease,border-color .15s ease}
.main-menu a:hover{color:var(--ink);background:hsla(${base.split(' ')[0]},${base.split(' ')[1]},calc(${base.split(' ')[2]} + 8%),.7);text-decoration:none}
.main-menu a.active{color:hsl(${accent});border-color:hsl(${accent} / .55);background:hsl(${accent} / .13)}
@media(max-width:1040px){.main-menu{overflow-x:auto}}

/* ---------- 首页 stats band ---------- */
.stats-band{background:var(--surface);border-bottom:1px solid var(--border)}
.stats-inner{max-width:var(--maxw);margin:0 auto;padding:58px 24px 54px;text-align:center}
.stats-underline{width:64px;height:3px;border-radius:2px;background:hsl(${accent} / .75);margin:16px auto 0}
.stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin-top:38px}
.stat-num{display:block;font-size:58px;font-weight:${wMain};line-height:1;letter-spacing:-.02em;color:hsl(${accent})}
.stat-label{display:block;margin-top:12px;font-size:15px;color:var(--muted)}
@media(max-width:800px){.stats-row{grid-template-columns:repeat(2,1fr);gap:30px 16px}.stat-num{font-size:42px}}

/* ---------- 工具页 sidebar 布局 ---------- */
.tool-layout{display:grid;grid-template-columns:minmax(0,1fr) 282px;gap:44px;align-items:start;margin-top:36px}
.tool-layout .article{max-width:none;margin:0}
.tool-aside{position:sticky;top:86px;display:grid;gap:18px}
.aside-block{background:var(--surface);border:1px solid var(--border);border-radius:var(--card-r);padding:18px 20px}
.aside-block h3{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:12px}
.toc{list-style:none}
.toc li{margin:8px 0}
.toc a{color:var(--ink);font-size:14px;line-height:1.4;display:block}
.toc a:hover{color:var(--accent);text-decoration:none}
.facts{list-style:none}
.facts li{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:13.5px;margin:0 0 8px;padding-bottom:7px;border-bottom:1px dashed var(--border)}
.facts li:last-child{border-bottom:0;margin-bottom:0;padding-bottom:0}
.facts span{color:var(--muted)}
.facts b{font-weight:var(--w-main);color:var(--ink);text-align:right}
.aside-links{list-style:none}
.aside-links a{display:block;font-size:13.5px;color:var(--ink);padding:6px 0;line-height:1.45}
.aside-links a:hover{color:var(--accent);text-decoration:none}
@media(max-width:1040px){.tool-layout{grid-template-columns:1fr;gap:30px}.tool-aside{position:static;grid-auto-flow:row}}

/* ---------- hero：split + 底部 40px 圆角 ---------- */
.hero{position:relative;border-radius:0 0 40px 40px;overflow:hidden;border:1px solid var(--border);border-top:none}
.hero-bg{position:absolute;inset:0;background-image:var(--banner);background-size:cover;background-position:center right}
.hero-shade{position:absolute;inset:0;background:linear-gradient(90deg,hsl(${base}) 0%,hsl(${base}) 38%,hsla(${base},.86) 55%,hsla(${base},.35) 100%)}
.hero-inner{position:relative;max-width:var(--maxw);margin:0 auto;padding:84px 24px 76px;display:grid;grid-template-columns:1.2fr 1fr;gap:48px;align-items:center;min-height:480px}
.hero-badge{display:inline-block;padding:5px 14px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);border:1px solid var(--accent);margin-bottom:22px}
.hero h1{font-size:clamp(34px,4.6vw,52px);margin-bottom:18px;max-width:560px}
.hero .lede{font-size:17px;color:var(--muted);max-width:460px;margin-bottom:30px}
.hero-cta{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-block;padding:13px 26px;border-radius:12px;font-weight:600;font-size:15px;border:1px solid var(--border);color:var(--ink)}
.btn.primary{background:var(--accent);color:hsl(${base});border-color:var(--accent)}
.hero-cards{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:390px;width:100%}
.hero-card{background:var(--surface);border:1px solid var(--border);border-radius:${cardR}px;padding:18px 16px;text-align:center;transition:border-color .25s}
.hero-card:hover{border-color:var(--accent);text-decoration:none}
.hero-card .hc-name{display:block;font-weight:${wMain};color:var(--ink);font-size:15px;margin-bottom:4px}
.hero-card .hc-cat{display:block;font-size:12px;color:var(--muted)}
@media(max-width:900px){.hero-inner{grid-template-columns:1fr;padding:56px 24px}.hero-cards{max-width:430px}}

/* ---------- 通用 section ---------- */
.section{max-width:var(--maxw);margin:0 auto;padding:52px 24px 0}
.section-tag{display:inline-block;padding:4px 14px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--accent);border:1px solid var(--border);margin-bottom:12px}
.section h2{font-size:clamp(24px,3vw,34px);margin-bottom:10px}
.section-sub{color:var(--muted);max-width:560px;margin-bottom:30px}

/* ---------- name-types：3 列 ---------- */
.cat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.cat-card{background:var(--surface);border:1px solid var(--border);border-radius:20px;padding:26px 24px;display:block;transition:border-color .25s}
.cat-card:hover{border-color:var(--accent);text-decoration:none}
.cat-card .emoji-icon{font-size:26px;margin-bottom:10px;display:block}
.cat-card h3{font-size:19px;margin-bottom:8px;color:var(--ink)}
.cat-card p{font-size:14px;color:var(--muted)}
.cat-card .cc-count{display:inline-block;margin-top:12px;font-size:12px;color:var(--accent);font-weight:600}
@media(max-width:900px){.cat-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:580px){.cat-grid{grid-template-columns:1fr}}

/* ---------- featured strip：横滚 chip ---------- */
.strip{display:flex;gap:14px;overflow-x:auto;padding-bottom:12px;scrollbar-width:thin}
.chip{flex:0 0 auto;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px 20px;min-width:190px;transition:border-color .2s}
.chip:hover{border-color:var(--accent);text-decoration:none}
.chip .emoji-icon{font-size:20px;display:block;margin-bottom:8px}
.chip .ch-title{display:block;font-weight:600;color:var(--ink);font-size:14px;margin-bottom:4px}
.chip .ch-cat{display:block;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}

/* ---------- fresh posts：3 列卡 ---------- */
.post-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.post-card{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:10px;transition:border-color .25s}
.post-card:hover{border-color:var(--accent);text-decoration:none}
.post-card .pc-cat{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--accent)}
.post-card h3{font-size:17px;color:var(--ink)}
.post-card p{font-size:13.5px;color:var(--muted);flex:1}
@media(max-width:900px){.post-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:580px){.post-grid{grid-template-columns:1fr}}

/* ---------- editors ---------- */
.editor-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}
.editor-card{background:var(--surface);border:1px solid var(--border);border-radius:20px;padding:26px;display:flex;gap:18px;align-items:center;transition:border-color .25s}
.editor-card:hover{border-color:var(--accent);text-decoration:none}
.editor-card img{width:72px;height:72px;border-radius:50%;object-fit:cover;border:2px solid var(--accent)}
.editor-card h3{color:var(--ink);font-size:17px}
.editor-card .role{display:inline-block;font-size:11px;color:var(--accent);font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin:4px 0 6px}
.editor-card p{font-size:13.5px;color:var(--muted)}
@media(max-width:700px){.editor-grid{grid-template-columns:1fr}}

/* ---------- interest tags ---------- */
.tags-box{background:var(--surface);border:1px solid var(--border);border-radius:24px;padding:32px 36px;display:flex;flex-wrap:wrap;gap:10px}
.tag{padding:8px 18px;border-radius:999px;font-size:13px;font-weight:600;border:1.5px solid var(--border);color:var(--muted);background:var(--base);transition:border-color .2s,color .2s}
.tag:hover{border-color:var(--accent);color:var(--accent);text-decoration:none}

/* ---------- 分类页：分组折叠 ---------- */
.group{margin-bottom:16px}
.group summary{cursor:pointer;list-style:none;padding:16px 20px;background:var(--surface);border:1px solid var(--border);border-radius:12px;font-weight:${wMain};font-size:16px;display:flex;justify-content:space-between;align-items:center}
.group summary::-webkit-details-marker{display:none}
.group summary .g-count{font-size:13px;font-weight:400;color:var(--muted)}
.group[open] summary{border-bottom-left-radius:0;border-bottom-right-radius:0;border-color:var(--accent)}
.group-body{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:18px;border:1px solid var(--border);border-top:none;border-radius:0 0 12px 12px;background:var(--base)}
@media(max-width:900px){.group-body{grid-template-columns:repeat(2,1fr)}}
@media(max-width:580px){.group-body{grid-template-columns:1fr}}

/* ---------- 目录页 ---------- */
.dir-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.dir-card{background:var(--surface);border:1px solid var(--border);border-radius:${cardR}px;padding:18px;display:block;transition:border-color .25s}
.dir-card:hover{border-color:var(--accent);text-decoration:none}
.dir-card h3{font-size:15px;color:var(--ink);margin-bottom:6px}
.dir-card p{font-size:12.5px;color:var(--muted)}
.dir-card .emoji-icon{font-size:18px;display:block;margin-bottom:8px}
@media(max-width:1040px){.dir-grid{grid-template-columns:repeat(3,1fr)}}
@media(max-width:700px){.dir-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:480px){.dir-grid{grid-template-columns:1fr}}
.pagination{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:36px}
.pagination a,.pagination span{padding:9px 16px;border-radius:999px;border:1px solid var(--border);font-size:14px}
.pagination .cur{color:var(--accent);border-color:var(--accent)}
.pagination span.dis{color:var(--muted);opacity:.5}

/* ---------- 工具页 ---------- */
.tool-hero{max-width:var(--maxw);margin:0 auto;padding:44px 24px 0}
.tool-hero h1{font-size:clamp(28px,3.6vw,42px);margin-bottom:8px}
.tool-hero .crumbs{font-size:13px;color:var(--muted);margin-bottom:14px}
.tool-shell{max-width:750px;margin:26px auto 0;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:22px}
.f-label{font-size:16px;font-weight:${wMain};margin-bottom:8px;display:block}
.f-hint{color:var(--muted);font-size:14px;font-style:italic;margin-bottom:14px;display:block}
.f-textarea{width:100%;padding:14px;border:1px solid var(--border);border-radius:8px;font-size:15px;font-family:var(--font);min-height:100px;resize:vertical;background:var(--base);color:var(--ink)}
.f-textarea:focus{outline:2px solid var(--accent)}
.style-row{display:flex;gap:14px;margin:18px 0 6px}
.style-chip{flex:1;padding:12px 10px;border:1px solid var(--border);border-radius:8px;background:var(--base);color:var(--ink);cursor:pointer;font-size:14px;font-weight:600;min-width:0;line-height:1.35;transition:border-color .2s,background .2s}
.style-chip .emoji-icon{display:block;font-size:20px;margin-bottom:6px}
.style-chip.selected{border-color:var(--accent);background:rgba(0,0,0,.18);color:var(--accent)}
@media(max-width:640px){.style-row{flex-wrap:wrap}.style-chip{flex:1 1 40%}}
.generate-btn{width:100%;padding:15px;border:none;border-radius:8px;background:var(--accent);color:hsl(${base});font-size:17px;font-weight:${wMain};cursor:pointer;margin:16px 0;font-family:var(--font)}
.generate-btn:disabled{opacity:.55;cursor:not-allowed}
.loading{text-align:center;color:var(--muted);margin:16px 0;display:none}
.results{margin-top:14px;display:grid;gap:12px}
.result-card{display:flex;gap:14px;align-items:baseline;background:var(--base);border:1px solid var(--border);border-radius:8px;padding:15px}
.result-card .num{font-weight:${wMain};color:var(--accent);min-width:26px}
.result-card .line{font-size:15px;white-space:pre-wrap;word-break:break-word}
.form-error{color:#e08a7a;font-size:14px;margin-top:10px;display:none}

/* ---------- 工具页长文 ---------- */
.article{max-width:750px;margin:44px auto 0}
.article h2{font-size:26px;margin:34px 0 14px}
.article p{margin-bottom:14px;color:var(--ink)}
.article ul.sample-list{margin:14px 0 18px 22px;color:var(--muted)}
.article ul.sample-list li{margin-bottom:6px}
.compare-table{width:100%;border-collapse:collapse;margin:18px 0;font-size:14.5px}
.compare-table th{background:var(--surface);border:1px solid var(--border);padding:10px 14px;text-align:left;font-weight:${wMain}}
.compare-table td{border:1px solid var(--border);padding:10px 14px;vertical-align:top}
.faq-lead{margin-top:26px;font-size:18px}
.faq-block{margin-top:14px;display:grid;gap:14px}
.faq-item{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:16px 18px}
.faq-item .faq-q{margin-bottom:8px}
.faq-item .faq-a{color:var(--muted);font-size:15px}
.article-disclaimer{background:var(--surface);border:1px dashed var(--border);border-radius:12px;padding:16px 18px;margin-top:26px}
.article-disclaimer p{font-size:13.5px;color:var(--muted);margin:0}
.author-card{display:flex;gap:16px;align-items:center;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:18px;margin-top:22px}
.author-card img{width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid var(--accent)}
.author-card .ac-name{display:block;font-weight:${wMain};color:var(--ink)}
.author-card .ac-role{display:block;font-size:12px;color:var(--accent);text-transform:uppercase;letter-spacing:.05em;margin:2px 0 4px}
.author-card p{font-size:13px;color:var(--muted);margin:0}
.related{max-width:750px;margin:34px auto 0}
.related h2{font-size:22px;margin-bottom:16px}
.related-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
@media(max-width:640px){.related-grid{grid-template-columns:1fr}}

/* ---------- 作者页 ---------- */
.author-hero{text-align:center;padding:56px 24px 0}
.author-hero img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:2px solid var(--accent);margin-bottom:14px}
.author-hero h1{font-size:34px}
.author-hero .role{display:inline-block;color:var(--accent);font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin:8px 0 12px}
.author-hero .lede{color:var(--muted);max-width:640px;margin:0 auto;text-align:left}
.author-section{max-width:var(--maxw);margin:0 auto;padding:44px 24px 0}
.author-section h2{font-size:24px;margin-bottom:18px}

/* ---------- 法务页：左 sticky TOC + 单栏 ---------- */
.legal-wrap{display:grid;grid-template-columns:230px 1fr;gap:64px;max-width:var(--maxw);margin:0 auto;padding:56px 24px 0}
.legal-toc{position:sticky;top:92px;align-self:start}
.legal-toc .toc-title{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin-bottom:12px}
.legal-toc a{display:block;font-size:13.5px;color:var(--muted);padding:5px 0;border-left:2px solid transparent;padding-left:10px}
.legal-toc a:hover{color:var(--accent);border-left-color:var(--accent)}
.legal-body{max-width:680px}
.legal-body h1{font-size:32px;margin-bottom:8px}
.legal-body .lede{color:var(--muted);margin-bottom:8px}
.legal-body .last-updated{font-size:13px;color:var(--muted);margin-bottom:26px}
.legal-body h2{font-size:22px;margin:30px 0 12px}
.legal-body h3{font-size:17px;margin:20px 0 8px}
.legal-body p{margin-bottom:12px}
.legal-body ul{margin:0 0 14px 22px;color:var(--ink)}
.legal-body li{margin-bottom:6px}
@media(max-width:900px){.legal-wrap{grid-template-columns:1fr;gap:28px;padding-top:36px}.legal-toc{position:static;display:none}}

/* ---------- footer ---------- */
.site-footer{margin-top:80px;border-top:none;background:var(--surface)}
.site-footer::before{content:'';display:block;height:2px;background:linear-gradient(90deg,transparent 4%,hsl(${accent} / .55) 50%,transparent 96%)}
.site-footer .cols{max-width:var(--maxw);margin:0 auto;padding:46px 24px 34px;display:grid;grid-template-columns:repeat(4,1fr);gap:30px}
.site-footer h3{font-size:13px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin-bottom:14px}
.site-footer ul{list-style:none}
.site-footer li{margin-bottom:9px}
.site-footer a{color:var(--ink);font-size:14px}
.site-footer a:hover{color:var(--accent)}
.site-footer .brand-note{font-size:13px;color:var(--muted);line-height:1.7}
.site-footer .brand-note svg{display:block;margin-bottom:10px;opacity:.9}
.foot-bottom{max-width:var(--maxw);margin:0 auto;padding:18px 24px 26px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-top:1px solid var(--border);color:var(--muted);font-size:13px}
.foot-bottom .fb-links a{color:var(--muted);font-size:13px;margin-left:16px}
.foot-bottom .fb-links a:first-child{margin-left:0}
.foot-bottom .fb-links a:hover{color:var(--accent)}
@media(max-width:800px){.site-footer .cols{grid-template-columns:repeat(2,1fr)}}

/* ---------- 404 ---------- */
.nf-wrap{max-width:640px;margin:0 auto;padding:110px 24px;text-align:center}
.nf-wrap h1{font-size:56px;color:var(--accent);margin-bottom:12px}
.nf-wrap p{color:var(--muted);margin-bottom:24px}

/* ---------- banner 渐变覆盖（左半同色系，保证标题可读） ---------- */
.hero-readability{position:absolute;inset:0;pointer-events:none}
`;
}

export function buildJs() {
  return `/* Cedar Cabin — front-end (generated) */
(function(){
  var form = document.getElementById('gen-form');
  if (!form) return;
  var textarea = form.querySelector('.f-textarea');
  var chips = form.querySelectorAll('.style-chip');
  var btn = form.querySelector('.generate-btn');
  var loading = form.querySelector('.loading');
  var results = form.querySelector('.results');
  var errBox = form.querySelector('.form-error');
  var slug = form.getAttribute('data-slug');
  var demo = form.getAttribute('data-demo') === '1';
  var demoPool = JSON.parse(form.getAttribute('data-pool') || '[]');
  var styleNames = {};
  chips.forEach(function(c){ styleNames[c.getAttribute('value')] = c.textContent.trim(); });
  var selected = null;
  chips.forEach(function(c){
    c.addEventListener('click', function(){
      chips.forEach(function(x){ x.classList.remove('selected'); });
      c.classList.add('selected');
      selected = c.getAttribute('value');
      errBox.style.display = 'none';
    });
  });
  function render(lines){
    results.innerHTML = '';
    lines.forEach(function(line, i){
      var card = document.createElement('div');
      card.className = 'result-card';
      var num = document.createElement('span'); num.className = 'num'; num.textContent = (i+1) + '.';
      var txt = document.createElement('span'); txt.className = 'line'; txt.textContent = line;
      card.appendChild(num); card.appendChild(txt);
      results.appendChild(card);
    });
  }
  function demoLines(style){
    var out = [];
    var seed = 0;
    var key = slug + style + (textarea.value || '') + Math.floor(Math.random()*1e6);
    for (var i=0;i<key.length;i++){ seed = (seed*31 + key.charCodeAt(i)) >>> 0; }
    for (var n=0;n<5;n++){
      seed = (seed*1103515245 + 12345) >>> 0;
      out.push(demoPool[(seed + n*7) % demoPool.length] + ' (demo mode)');
    }
    return out;
  }
  btn.addEventListener('click', function(){
    if (!selected){ errBox.textContent = 'Pick a style first.'; errBox.style.display = 'block'; return; }
    if (demo){ render(demoLines(selected)); return; }
    btn.disabled = true; loading.style.display = 'block'; results.innerHTML = ''; errBox.style.display = 'none';
    fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: slug, style: selected, description: (textarea.value || '').slice(0,300) })
    }).then(function(r){
      if (r.status === 503) throw new Error('offline');
      if (!r.ok) throw new Error('bad');
      return r.json();
    }).then(function(data){
      loading.style.display = 'none'; btn.disabled = false;
      render(data.lines || []);
    }).catch(function(e){
      loading.style.display = 'none'; btn.disabled = false;
      if (e.message === 'offline') { render(demoLines(selected)); }
      else { errBox.textContent = 'Generation failed — try again in a moment.'; errBox.style.display = 'block'; }
    });
  });
})();
`;
}
