// api/generate.js — OpenRouter 服务端代理
// 密钥只在 Cloudflare 加密环境变量 OPENROUTER_API_KEY；未配置返回 503
import { SCHEDULE } from '../schedule.js';

const ALLOWED_STYLES = ['grounded', 'luminous', 'weathered', 'oblique']; // 与前台 radio value 恒定一致
const MAX_DESC = 300;

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
});

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid json' }, 400);
  }
  const { slug, style, description } = body || {};

  // slug 必须在 catalog 中且已到期
  const entry = SCHEDULE[slug];
  if (!entry || entry.retired) return json({ error: 'unknown slug' }, 404);
  if (new Date(entry.publishAt.replace('Z', '+00:00')).getTime() > Date.now()) {
    return json({ error: 'not published yet' }, 404);
  }

  // style 白名单（只认 id）
  if (!ALLOWED_STYLES.includes(style)) return json({ error: 'invalid style' }, 400);

  // 描述上限 300
  const desc = String(description || '').slice(0, MAX_DESC);

  // 密钥只在加密环境变量
  const apiKey = env.OPENROUTER_API_KEY;
  if (!apiKey) return json({ error: 'generation service unavailable' }, 503);

  // 分类元数据（内联目录，避免引入额外运行时依赖）
  const catBySlug = {};
  for (const [s, e] of Object.entries(SCHEDULE)) catBySlug[s] = e.category;
  const category = catBySlug[slug] || 'Creative';
  const meta = META[category] || META['Creative'];

  const model = env.OPENROUTER_MODEL || 'z-ai/glm-5.3-flash';
  const prompt = meta.promptTemplate
    .replace('{style}', style)
    .replace('{topic}', slugToTopic(slug))
    .replace('{description}', desc || 'A practitioner of the craft');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://www.cedarcabin.cloud',
        'X-Title': 'Cedar Cabin',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: meta.systemPrompt },
          { role: 'user', content: prompt },
        ],
        max_tokens: 900,
        reasoning: { effort: 'low' },
      }),
      signal: controller.signal,
    });
    if (!resp.ok) return json({ error: 'upstream error' }, 502);
    const data = await resp.json();
    const text = data?.choices?.[0]?.message?.content || '';
    const lines = String(text).split('\n').map(l => l.trim())
      .filter(l => l && !l.startsWith('#') && !l.startsWith('*'))
      .map(l => l.replace(/^\d+[.)]\s*/, '').replace(/^[-*]\s*/, ''))
      .filter(Boolean).slice(0, 8);
    return json({ lines: lines.length ? lines : FALLBACK[category] });
  } catch (e) {
    return json({ error: 'generation failed' }, 504);
  } finally {
    clearTimeout(timeout);
  }
}

function slugToTopic(slug) {
  return slug.replace(/-name-generator$/, '').replace(/-/g, ' ');
}

// 服务端最小元数据副本（与 src/content.mjs 同步维护的契约字段）
const META = {
  'Business': {
    systemPrompt: 'You are a pragmatic business naming consultant. Produce names that are brandable, pronounceable, and legally plausible. Output plain text, one name per line, format Name (Specialty). No numbering, no markdown.',
    promptTemplate: 'Generate 5 unique {style} {topic} names. Description: {description}. For each name provide the business specialty in parentheses. Format: Full Name (Specialty). Present each name on a new line.',
  },
  'Creative': {
    systemPrompt: 'You are a naming collaborator for creative projects — bands, shows, games, artworks, channels, fictional works. Favor texture, rhythm, and a hint of story. Output plain text, one name per line, format Name (Specialty). No numbering, no markdown.',
    promptTemplate: 'Generate 5 unique {style} {topic} names. Description: {description}. For each name add what it evokes in parentheses. Format: Full Name (Specialty). Present each name on a new line.',
  },
  'People': {
    systemPrompt: 'You are a careful naming assistant for personal names across cultures and eras. Keep names believable, respectful, and era-appropriate. Output plain text, one name per line, format Name (Specialty). No numbering, no markdown.',
    promptTemplate: 'Generate 5 unique {style} {topic} names. Description: {description}. For each name add a short character note in parentheses. Format: Full Name (Specialty). Present each name on a new line.',
  },
  'Fantasy & Gaming': {
    systemPrompt: 'You are a fantasy and gaming name smith. Produce genre-fluent names for characters, clans, worlds, and handles that stay pronounceable and lore-plausible. Output plain text, one name per line, format Name (Specialty). No numbering, no markdown.',
    promptTemplate: 'Generate 5 unique {style} {topic} names. Description: {description}. For each name add a lore note in parentheses. Format: Full Name (Specialty). Present each name on a new line.',
  },
};

const FALLBACK = {
  'Business': ['Meridian Works (operations consulting)', 'Fairbank Trading (import & export)', 'Cornerstone Supply (building materials)', 'Bellwether Group (market research)', 'Granite Union (contracting)'],
  'Creative': ['Velvet Room (design studio)', 'Driftwood Tapes (podcast)', 'Copperline Press (small publisher)', 'Marigold Circuit (art collective)', 'Quill Fiction (writing project)'],
  'People': ['Amara Okafor (community organizer)', 'Nils Iversen (cartographer)', 'Rosalind Ashworth (botanist)', 'Teodor Marchetti (chef)', 'Imani Okonkwo (teacher)'],
  'Fantasy & Gaming': ['Thalric Stormveil (exiled knight)', 'Vorune Fellhollow (court necromancer)', 'Kessa Brightmantle (runesmith)', 'Morvath Grimsong (bard of ill omen)', 'Elenna Duskwarden (warden of the pass)'],
};
