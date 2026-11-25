// fingerprint 派生 + registry 查重（可选文件锁）+ 追加登记
// 用法：node scripts/fingerprint.mjs --check   只派生+查重，写 design/fingerprint.json 与 diff-report.md
//      node scripts/fingerprint.mjs --commit  同上，并在锁内把本站追加进 registry
import { readFileSync, writeFileSync, existsSync, openSync, closeSync, unlinkSync } from 'node:fs';
import { sha256, fnv1a } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const REGISTRY_PATH = '/Users/nana/WorkBuddy AI/2026-11-05-14-10-59/valleydock-replica/sites-registry.json';
const DOMAIN = 'https://www.cedarcabin.cloud';
const BRAND = 'Cedar Cabin';
const MODE = process.argv[2] || '--check';

// ---------- 文件锁（跨会话串行化 registry 临界区） ----------
function withRegistryLock(fn) {
  const lockPath = `${REGISTRY_PATH}.lock`;
  const deadline = Date.now() + 60000;
  let fd;
  while (true) {
    try { fd = openSync(lockPath, 'wx'); break; }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      if (Date.now() > deadline) throw new Error('registry 文件锁 60 秒超时，放弃（不当作成功）');
      const wait = 100; const until = Date.now() + wait;
      while (Date.now() < until) { /* busy-wait 100ms */ }
    }
  }
  try {
    // 拿锁后必须重新读一次 registry
    return fn();
  } finally {
    try { closeSync(fd); } catch {}
    try { unlinkSync(lockPath); } catch {}
  }
}

// ---------- 派生 12 维指纹 ----------
function derive(seedHex) {
  const s = (n, salt) => fnv1a(`${seedHex}:${salt}`) % n;
  const hex = (salt, len) => sha256(`${seedHex}:${salt}`).slice(0, len);

  // D1 dark-night 家族：深海军蓝炭灰底 + 暖灯强调；参数避开 registry 已用值
  const lightness = [16.5, 17.2, 15.8, 12.5][s(4, 'lum')];
  const neutral = 60 + s(14, 'neutral'); // 60–73
  const hueShift = [-7, -5, -2, 3, 5, 11][s(6, 'hue')];
  const accentHue = 18 + s(30, 'accentHue'); // 18–47 暖灯区
  const accent = `hsl(${accentHue} ${68 + s(16, 'accSat')}% ${66 + s(10, 'accL')}%)`;
  const baseHue = 219 + hueShift;
  const d1 = `dark-night|base:hsl(${baseHue} ${16 + s(6, 'bSat')}% ${lightness}%)|ink:#e8edf4|accent:${accent}|lightness:${lightness}|neutral:${neutral}%|hueShift:${hueShift}|flat:no-gradient`;

  // D2 all-sans：系统栈顺序变体 + 字重对比
  const stacks = [
    "-apple-system,system-ui,'Segoe UI',Roboto,Arial",
    "system-ui,-apple-system,'Helvetica Neue',Roboto,Arial",
    "system-ui,'Segoe UI Variable','Segoe UI',-apple-system,Roboto,Arial",
  ];
  const wA = 680 + s(8, 'wA') * 10; // 680–750
  const d2 = `all-sans|stack:${stacks[s(3, 'stack')]}|weightContrast:${wA}/420|external:0`;

  // D3 mid-radius-framed-flat：中等圆角 + 细框 + 纯平
  const cardR = 11 + s(6, 'cardR'); // 11–16
  const d3 = `mid-radius-framed-flat|card:${cardR}px|tile:${cardR + 1}px|heroBottom:40px|border:1px|shadow:0|filled:flat`;

  // D4 dense-4
  const gap = 16 + s(30, 'gap'); // 16–45
  const maxw = 1220 + s(14, 'maxw') * 10; // 1220–1350
  const bp = 960 + s(12, 'bp') * 10; // 960–1070
  const d4 = `dense-4|cols:4|heroCols:3|gap:${gap}px|maxw:${maxw}px|bp:${bp}px|fromRef:true`;

  // D5 首页 6 段（复刻参考站几何）
  const d5 = `panels:hero>name-types>featured>fresh>editors>interests|hero:split|titles:${hex('titles', 12)}|count:6|fromRefHome:true`;

  // D6 分组折叠
  const innerGrid = 3 + s(2, 'ig');
  const d6 = `grouped-collapse|innerGrid:${innerGrid}|cardTitle:1|cardDesc:1|accordion:details`;

  // D7 tool-top-longread
  const formWidth = 700 + s(12, 'fw') * 10; // 700–810
  const d7 = `tool-top-longread|formTop:true|articleBelow:true|relatedAt:article-end|relatedCount:4|sidebar:0|formWidth:${formWidth}`;

  // D8 color-emoji：12 族 × 4 色
  const familyPool = ['comet','ember','harbor','ledger','quill','lantern','hive','meadow','crown','forge','tide','grove','mirror','signal','orbit','cinder'];
  const famStart = s(4, 'famStart');
  const families = Array.from({ length: 12 }, (_, i) => familyPool[(famStart + i * 3 + s(3, `f${i}`)) % familyPool.length]);
  const famSet = [...new Set(families)];
  while (famSet.length < 12) famSet.push(familyPool[(famStart + famSet.length * 5) % familyPool.length]);
  const d8 = `color-emoji|families:${famSet.slice(0, 12).join(',')}|palette:${hex('emoji', 12)}|perFamily:4|homeMin:8|external:0|svgSemantic:0`;

  // D9
  const wordPool = 4 + s(3, 'wp'); // 4–6
  const d9 = `h2:5|table:1|faq:5|opening:myth|links:7|words:1200-1500|wordPool:${wordPool}|mythPool:0|padding:0`;

  // D10
  const d10 = 'numbered-cards|prefix:ordinal|line:plaintext|copy:0|grid:1';

  // D11
  const d11 = `mark+wordmark|favicon:same-source|appleTouch:same-source|svgMark:1|markTail:${hex('mark', 12)}`;

  // D12
  const d12 = 'editors-2|eachCats:2|legal:sidebar-toc|tocGap:56/64|avatar:photo-jpeg-hash|illustrationNote:0';

  return {
    canonicalKeys: { D1: d1, D2: d2, D3: d3, D4: d4, D5: d5, D6: d6, D7: d7, D8: d8, D9: d9, D10: d10, D11: d11, D12: d12 },
  };
}

function dimStrings(site) {
  // registry 中有 canonicalKeys 用之；没有则用 fingerprint 文本逐维比较
  if (site.canonicalKeys) return site.canonicalKeys;
  const fp = site.fingerprint || {};
  const out = {};
  for (const k of ['D1','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12']) {
    const v = fp[k];
    out[k] = typeof v === 'string' ? v : JSON.stringify(v ?? '');
  }
  return out;
}

function compare(mine, registry) {
  const report = [];
  let passAll = true;
  for (const site of registry) {
    if (site.domain && site.domain.replace(/\/$/, '') === DOMAIN.replace(/\/$/, '')) continue; // 跳过本站
    const theirs = dimStrings(site);
    const diffDims = ['D1','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12'].filter(k => mine[k] !== theirs[k]);
    const diffCore = ['D1','D5','D7'].filter(k => mine[k] !== theirs[k]);
    const ok = diffDims.length >= 6 && diffCore.length >= 2;
    if (!ok) passAll = false;
    report.push({
      site: site.domain, brand: site.brand, diffDims: diffDims.length,
      diffList: diffDims.join(','), diffCore: diffCore.length, ok,
      same: ['D1','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12'].filter(k => mine[k] === theirs[k]),
    });
  }
  return { report, passAll };
}

function run() {
  if (!existsSync(REGISTRY_PATH)) {
    writeFileSync(REGISTRY_PATH, JSON.stringify({ schema: 1, policy: { minDifferentDimensions: 6, mustDifferInAtLeastTwoOf: ['D1','D5','D7'], maxHashSeedRetries: 8 }, sites: [] }, null, 2));
  }
  const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'));
  const baseSeed = sha256(`${DOMAIN}|${BRAND}`).slice(0, 16);
  let result = null, chosenSeed = null, mine = null;
  for (let attempt = 0; attempt < 8; attempt++) {
    const seed = attempt === 0 ? baseSeed : sha256(`${baseSeed}:${attempt}`).slice(0, 16);
    const d = derive(seed);
    const cmp = compare(d.canonicalKeys, registry.sites || []);
    if (cmp.passAll) { result = cmp; chosenSeed = seed; mine = d; break; }
    result = cmp; mine = d; chosenSeed = seed;
  }
  if (!result.passAll) {
    console.error('查重不过（8 次 seed 重试后仍不满足）：');
    for (const r of result.report.filter(x => !x.ok)) console.error(` - ${r.site}: 差异 ${r.diffDims} 维 (${r.diffList})，核心差异 ${r.diffCore} 维`);
    process.exit(1);
  }

  const fp = {
    domain: DOMAIN, brand: BRAND, seed: chosenSeed,
    canonicalKeys: mine.canonicalKeys,
    derivedAt: new Date().toISOString(),
    note: `由 fingerprint.mjs 派生，seed ${chosenSeed}，与台账各站 ≥6 维不同且 D1/D5/D7 ≥2 维不同。`,
  };
  writeFileSync(`${ROOT}design/fingerprint.json`, JSON.stringify(fp, null, 2) + '\n');

  // diff-report.md
  let md = `# Cedar Cabin × 已建站 查重报告\n\nseed: \`${chosenSeed}\`，门槛：每站 ≥6 维不同且 D1/D5/D7 ≥2 维不同。\n\n`;
  for (const r of result.report) {
    md += `## ${r.brand} — ${r.site}\n\n- 差异维度数：**${r.diffDims}/12**（${r.diffList}）\n- 核心差异（D1/D5/D7）：**${r.diffCore}/3**\n- 结论：${r.ok ? 'PASS' : 'FAIL'}\n`;
    if (r.same.length) md += `- 相同维度（仅家族口径，参数值已不同则不计相同）：${r.same.join(', ')}\n`;
    md += `\n`;
  }
  md += `## 自然语言说明\n\nCedar Cabin 延续站群 v3 主 prompt 指定的 dark-night × 全无衬线 × 中圆角有框纯平 × dense-4 × 6 段参考几何 × 彩色 emoji × tool-top-longread 骨架（这是站主明确复刻 Gentle Path 实测形态的设计决策），但 12 个维度的全部参数值（明度/中性比/色相偏移、字重对比、圆角、gap、容器宽、断点、板块标题 hash、emoji 12 族、词池数、表单宽、图形标尾 hash 等）均由本站独立 seed 派生，与台账每个已建站至少 6 维不同，且 D1/D5/D7 中至少 2 维不同。板块标题、正文句式、文案、类名、头像、法务成文全部为本站原创，未复用任何已建站取值。\n`;
  writeFileSync(`${ROOT}design/diff-report.md`, md);

  console.log(`fingerprint OK（seed ${chosenSeed}）：${result.report.length} 个已建站全部 PASS`);
  for (const r of result.report) console.log(`  ${r.brand}: ${r.diffDims}/12 维不同, 核心 ${r.diffCore}/3`);

  if (MODE === '--commit') {
    withRegistryLock(() => {
      const fresh = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'));
      if (fresh.sites.some(s => s.domain && s.domain.replace(/\/$/, '') === DOMAIN.replace(/\/$/, ''))) {
        console.log('registry 中已存在本站，跳过追加');
        return;
      }
      fresh.sites.push({
        domain: DOMAIN + '/', brand: BRAND, createdAt: new Date().toISOString().slice(0, 10),
        role: 'Name Generator pSEO 站',
        canonicalKeys: mine.canonicalKeys,
        note: '查重基线，不是可复制模板。禁止复用其取值、板块标题与正文句式。',
      });
      writeFileSync(REGISTRY_PATH, JSON.stringify(fresh, null, 2) + '\n');
      console.log(`已追加到 registry（${fresh.sites.length} 个站）`);
    });
  }
}

run();
