// plan-schedule.mjs — 排期维护：默认接在现有排期之后；--start 指定起点；--force 抬升 --live
// 用法：
//   npm run schedule                       # 排在现有排期最后一天的下一天
//   npm run schedule -- --start 2027-03-01 # 指定起点
//   npm run schedule -- --force --live 100 # 把前 100 条抬到已发布
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';

const ROOT = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
function argOf(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
}
const has = (name) => args.includes(name);
const startArg = argOf('--start');
const liveArg = has('--force') ? Number(argOf('--live') || '0') : null;
const PER_DAY = 2;
const HOUR_UTC = 2;

// 备份
const genPath = `${ROOT}content/generators.json`;
if (existsSync(genPath)) copyFileSync(genPath, `${ROOT}content/generators.backup.json`);

const gen = JSON.parse(readFileSync(genPath, 'utf8'));
const items = gen.items;
const PUBLISHED_AT = '2000-01-01T00:00:00Z';

// 现有排期最后一天
const scheduled = items.filter(it => it.publishAt !== PUBLISHED_AT)
  .map(it => it.publishAt.slice(0, 10)).sort();
let startDay;
if (startArg) {
  startDay = startArg;
  const today = new Date().toISOString().slice(0, 10);
  if (startDay <= today) {
    console.warn(`⚠️ --start (${startDay}) 是今天或过去：这些条目将立即变为已发布状态。`);
  }
} else {
  if (scheduled.length) {
    const last = scheduled[scheduled.length - 1];
    const d = new Date(`${last}T00:00:00Z`);
    startDay = new Date(d.getTime() + 24 * 3600 * 1000).toISOString().slice(0, 10);
  } else {
    startDay = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
  }
}

let idx = 0;
for (const it of items) {
  if (it.publishAt !== PUBLISHED_AT) {
    if (liveArg !== null && idx < liveArg) {
      it.publishAt = PUBLISHED_AT; // --force 抬升
    } else {
      const dayOffset = Math.floor(idx / PER_DAY);
      const d = new Date(`${startDay}T00:00:00Z`);
      it.publishAt = `${new Date(d.getTime() + dayOffset * 24 * 3600 * 1000).toISOString().slice(0, 10)}T${String(HOUR_UTC).padStart(2, '0')}:00:00Z`;
    }
    idx++;
  }
}

writeFileSync(genPath, JSON.stringify(gen, null, 2) + '\n');
// 同步 release-calendar.csv
const cal = items.filter(it => it.publishAt !== PUBLISHED_AT);
writeFileSync(`${ROOT}content/release-calendar.csv`,
  'slug,category,publishAt\n' + cal.map(it => `${it.slug},${it.category},${it.publishAt}`).join('\n') + '\n');

console.log(`schedule OK: 起点 ${startDay}，排期 ${idx} 条，每天 ${PER_DAY} 条 UTC ${String(HOUR_UTC).padStart(2, '0')}:00`);
console.log('已写备份 content/generators.backup.json');
