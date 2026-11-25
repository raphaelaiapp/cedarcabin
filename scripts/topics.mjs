// 词表管线：CSV → round-robin 交错 → topics.csv / generators.json / release-calendar.csv
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { parseCsvLine, slugify, titleCase } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const CSV_PATH = '/Users/nana/Downloads/csv_splits_30/names_10.csv';
const FIRST_BATCH = 88;
const LAUNCH_DATE = '2026-11-25'; // 上线日锚点（UTC 计）
const PER_DAY = 2;
const SCHEDULE_HOUR_UTC = 2;

// 恒定拒绝的违禁 slug（站主 2026-11-25 确认：本 CSV 中疑似违禁词全部保留，不做剔除）
const BANNED_SLUGS = ['fake-zip-code', 'mexican-cartel', '420', 'crime-last-name', 'only-fans', 'moan', 'slave'];

// 1. 读取并剥 BOM / BOM+CRLF
let raw = readFileSync(CSV_PATH, 'utf8');
raw = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

const lines = raw.split('\n');
// 2. 逐行校验
const items = [];
const seenSlugs = new Set();
let header = null;
let emptyLines = 0;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.trim() === '') { if (i < lines.length - 1) emptyLines++; continue; }
  const fields = parseCsvLine(line);
  if (!header) {
    const kw = fields[0].toLowerCase();
    const cat = fields[1] ? fields[1].toLowerCase() : '';
    if ((kw === 'keyword' || kw === '词') && (cat === 'category' || cat === '分类')) { header = fields; continue; }
    // 无表头则视为首行即数据
    header = ['keyword', 'category'];
  }
  if (fields.length < 2 || !fields[0] || !fields[1]) {
    console.error(`L${i + 1}: 非法行 "${line}"（字段不足或为空）`);
    process.exit(1);
  }
  const keyword = fields[0];
  const category = fields[1];
  if (!/^[A-Za-z0-9 ,'&\-\.]+$/.test(keyword)) {
    console.error(`L${i + 1}: 关键词含非法字符 "${keyword}"`);
    process.exit(1);
  }
  const slug = slugify(keyword);
  if (!slug) { console.error(`L${i + 1}: slug 为空`); process.exit(1); }
  if (seenSlugs.has(slug)) { console.error(`重复 slug: ${slug}`); process.exit(1); }
  if (BANNED_SLUGS.includes(slug)) { console.error(`违禁 slug 被拒绝: ${slug}`); process.exit(1); }
  seenSlugs.add(slug);
  items.push({ keyword, category, slug, title: `${titleCase(keyword)}` });
}

// 3. 分类数校验：必须恰好 4
const categories = [...new Set(items.map(it => it.category))];
if (categories.length !== 4) {
  console.error(`分类数 = ${categories.length}（${categories.join(', ')}），站主 CSV 恒为 4 类，停下`);
  process.exit(1);
}

// 4. round-robin 交错重排（保留每类内部原顺序，每轮从每类取 1 条）
const byCat = Object.fromEntries(categories.map(c => [c, items.filter(it => it.category === c)]));
const interleaved = [];
let round = 0;
while (interleaved.length < items.length) {
  let added = false;
  for (const c of categories) {
    if (byCat[c][round]) { interleaved.push(byCat[c][round]); added = true; }
  }
  if (!added) break;
  round++;
}

// 5. 排期：首批 min(FIRST_BATCH, 总数) 已发布；其余 LAUNCH_DATE 次日起每天 PER_DAY 条 UTC 02:00
const publishedAt = '2000-01-01T00:00:00Z';
const baseDate = new Date(`${LAUNCH_DATE}T00:00:00Z`);
const scheduleStart = new Date(baseDate.getTime() + 24 * 3600 * 1000); // LAUNCH_DATE 次日
interleaved.forEach((it, idx) => {
  if (idx < FIRST_BATCH) {
    it.publishAt = publishedAt;
  } else {
    const dayOffset = Math.floor((idx - FIRST_BATCH) / PER_DAY);
    const d = new Date(scheduleStart.getTime() + dayOffset * 24 * 3600 * 1000);
    const hh = String(SCHEDULE_HOUR_UTC).padStart(2, '0');
    it.publishAt = `${d.toISOString().slice(0, 10)}T${hh}:00:00Z`;
  }
});

// 6. 输出
mkdirSync(`${ROOT}content`, { recursive: true });
writeFileSync(`${ROOT}content/topics.csv`,
  'keyword,category,slug\n' + interleaved.map(it => {
    const kw = it.keyword.includes(',') ? `"${it.keyword}"` : it.keyword;
    return `${kw},${it.category},${it.slug}`;
  }).join('\n') + '\n');

writeFileSync(`${ROOT}content/generators.json`, JSON.stringify({
  generatedAt: new Date().toISOString(),
  domain: 'https://www.cedarcabin.cloud',
  brand: 'Cedar Cabin',
  launchDate: LAUNCH_DATE,
  categories,
  items: interleaved.map(({ keyword, category, slug, title, publishAt }) => ({ keyword, category, slug, title, publishAt })),
}, null, 2) + '\n');

// release-calendar.csv 是报表不是输入
const cal = interleaved.filter(it => it.publishAt !== publishedAt);
writeFileSync(`${ROOT}content/release-calendar.csv`,
  'slug,category,publishAt\n' + cal.map(it => `${it.slug},${it.category},${it.publishAt}`).join('\n') + '\n');

console.log(`OK: 总 ${interleaved.length} 条（空行 ${emptyLines}），分类 ${categories.map(c => `${c}:${byCat[c].length}`).join(' / ')}`);
console.log(`首批已发布 ${Math.min(FIRST_BATCH, interleaved.length)} 条；排期 ${cal.length} 条，起点 ${cal[0]?.publishAt ?? '-'}，末条 ${cal[cal.length - 1]?.publishAt ?? '-'}`);
