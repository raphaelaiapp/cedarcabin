// Cedar Cabin — 共享工具库（零依赖）
import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

export function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// 确定性 0..1 伪随机
export function rand01(seedStr) {
  return fnv1a(String(seedStr)) / 0xffffffff;
}

export function pick(arr, seedStr) {
  return arr[fnv1a(String(seedStr)) % arr.length];
}

export function pickN(arr, n, seedStr) {
  const out = [];
  let s = String(seedStr);
  let pool = arr.slice();
  while (out.length < n && pool.length) {
    const idx = fnv1a(s) % pool.length;
    out.push(pool[idx]);
    pool.splice(idx, 1);
    s = s + '|' + idx;
  }
  return out;
}

// 带引号字段的 CSV 行解析（引号内半角逗号合法）
export function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = false;
      } else cur += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { fields.push(cur); cur = ''; }
      else cur += ch;
    }
  }
  fields.push(cur);
  return fields.map(f => f.trim());
}

// 关键词 → slug（kebab-case）
export function slugify(keyword) {
  return keyword.toLowerCase().replace(/&/g, ' and ')
    .replace(/'s\b/g, 's')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function stripTags(s) {
  return String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function countWords(s) {
  return stripTags(s).split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
}

// 大小写修正：标题里的介词/冠词小写
const LOWER = ['a','an','the','and','or','for','of','in','on','at','to','by','with','from'];
export function titleCase(keyword) {
  return keyword.split(/\s+/).map((w, i) => {
    const lw = w.toLowerCase();
    if (i > 0 && LOWER.includes(lw)) return lw;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
}

export function mkdirp(p) {
  mkdirSync(p, { recursive: true });
}
