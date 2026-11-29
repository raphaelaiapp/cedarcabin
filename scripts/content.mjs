// Cedar Cabin — 内容引擎：emoji 族、style 体系、卡片描述、文章生成、法务内容
import { fnv1a, pick, pickN, rand01, countWords } from './lib.mjs';

export const CATEGORIES = ['Business', 'Creative', 'People', 'Fantasy & Gaming'];
export const CAT_SLUGS = { 'Business': 'business', 'Creative': 'creative', 'People': 'people', 'Fantasy & Gaming': 'fantasy-gaming' };
export const STYLE_IDS = ['grounded', 'luminous', 'weathered', 'oblique'];

// ---------- 编辑（2 位，各 2 类，不与 registry 任何已建站作者重名） ----------
export const EDITORS = [
  {
    slug: 'ruth-abbott', name: 'Ruth Abbott',
    categories: ['Business', 'People'],
    intro: 'Ruth looks after the Business and People categories at Cedar Cabin. She reads every generator list before it goes live, checks that each style produces names you could actually put on a storefront or a birth certificate, and writes the practical notes under each tool. She does not handle the fantasy categories — that is Victor\u2019s side of the site, and the split keeps both of them honest.',
    outro: 'If a Business or People generator feels off, that is the category Ruth is responsible for.',
  },
  {
    slug: 'victor-hale', name: 'Victor Hale',
    categories: ['Creative', 'Fantasy & Gaming'],
    intro: 'Victor looks after the Creative and Fantasy & Gaming categories. He stress-tests every style against genre conventions — a mech name should sound like a mech, a vampire clan name should not sound like a bakery — and trims any list that drifts into parody. He does not handle business or real-world personal names; those belong to Ruth, and the boundary keeps each category sharp.',
    outro: 'If a Creative or Fantasy & Gaming list misses the mark, that is the category Victor is responsible for.',
  },
];
export const editorFor = (cat) => EDITORS.find(e => e.categories.includes(cat));

// ---------- emoji 族（12 族 × 4 个，来自 fingerprint D8） ----------
export const FAMILIES = {
  quill:   ['🖋️', '📜', '✒️', '📚'],
  hive:    ['🐝', '🍯', '🌻', '🧺'],
  crown:   ['👑', '🏰', '🛡️', '⚜️'],
  signal:  ['📡', '🔔', '📻', '🔊'],
  orbit:   ['🪐', '🌙', '⭐', '🚀'],
  ledger:  ['💼', '📈', '🧾', '🗂️'],
  lantern: ['🏮', '💡', '🔮', '🪔'],
  meadow:  ['🌿', '🌾', '🌱', '🌳'],
  tide:    ['🌊', '🐚', '🪸', '💧'],
  cinder:  ['🔥', '🕯️', '🌫️', '🪵'],
  ember:   ['☄️', '✨', '💥', '🌠'],
  forge:   ['⚒️', '⚙️', '🔩', '🛠️'],
};

// 词根 → 语义族映射（Planet 必须是星球，龙必须是龙）
const ROOT_MAP = [
  [/star|moon|planet|space|cosmic|galaxy|astral|celestial/, 'orbit'],
  [/dragon|wyrm|drake|targ|draconic/, 'cinder'],
  [/witch|wizard|magic|mystic|pagan|wiccan|druid|coven/, 'lantern'],
  [/pirate|ship|sail|harbor|port|marine|nautic/, 'tide'],
  [/sword|blade|knight|warrior|samurai|viking|barbarian/, 'crown'],
  [/forge|metal|steel|iron|engine|mech|robot|machine/, 'forge'],
  [/garden|plant|flower|forest|tree|leaf|nature|farm/, 'meadow'],
  [/signal|radio|broadcast|network|tech|cyber|digital|pixel/, 'signal'],
  [/beast|animal|cat|dog|wolf|bear|bug|hive|insect/, 'hive'],
  [/empire|royal|king|queen|noble|dynasty|court/, 'crown'],
  [/fire|flame|burn|ember|phoenix/, 'ember'],
  [/book|story|writer|author|poem|lyric|script|play/, 'quill'],
];
export function familyFor(item) {
  const kw = (item.keyword + ' ' + item.slug).toLowerCase();
  for (const [re, fam] of ROOT_MAP) if (re.test(kw)) return fam;
  // 分类默认族
  const byCat = { 'Business': ['ledger', 'hive', 'signal', 'forge'], 'Creative': ['quill', 'lantern', 'mirror2', 'ember'], 'People': ['crown', 'meadow', 'tide', 'hive'], 'Fantasy & Gaming': ['cinder', 'crown', 'orbit', 'ember'] };
  const fams = byCat[item.category].filter(f => FAMILIES[f]);
  return fams[fnv1a(item.slug) % fams.length];
}
export function emojiFor(item, idx = 0) {
  const fam = FAMILIES[familyFor(item)];
  return fam[idx % fam.length];
}

// ---------- style 展示体系（id 恒定，展示名按分类与 generator 变化，组合全局唯一） ----------
const STYLE_NAME_POOLS = {
  'Business': ['Ledgerline', 'Storefront', 'Trademark', 'Cold Pitch', 'Market Stall', 'Boardroom', 'Signpainter', 'Invoice', 'Handshake', 'Quarterly'],
  'Creative': ['Inkwell', 'Daydream', 'Marginalia', 'Open Mic', 'Second Draft', 'Collage', 'Freestyle', 'Backstage', 'Muse', 'Sketchpad'],
  'People': ['Family Table', 'Old Country', 'Neighborly', 'Heirloom', 'Front Porch', 'Storyteller', 'Hometown', 'Kinship', 'Milestone', 'Signature'],
  'Fantasy & Gaming': ['Spellbook', 'Questboard', 'Tavern', 'Enchanter', 'Legend', 'Runestone', 'Guildhall', 'Chronicle', 'Hexmark', 'Lorekeeper'],
};
const STYLE_HINTS = {
  grounded: 'Plain, believable names that hold up in the real world.',
  luminous: 'Brighter, more idealised names with a polished ring.',
  weathered: 'Older, lived-in names that sound like they have history.',
  oblique: 'Sideways, unexpected names that take a second look.',
};

const usedCombos = new Set();
export function styleDisplayFor(item) {
  const pool = STYLE_NAME_POOLS[item.category];
  let start = fnv1a(item.slug + ':styles');
  for (let t = 0; t < 400; t++) {
    // 从 pool 中取 4 个的确定性组合
    const idxs = [];
    let s = (start + t * 7919).toString();
    let p = pool.slice();
    while (idxs.length < 4 && p.length) {
      const i = fnv1a(s) % p.length;
      idxs.push(pool.indexOf(p[i]));
      p.splice(i, 1); s += '|' + i;
    }
    const combo = idxs.join(',');
    if (!usedCombos.has(combo)) {
      usedCombos.add(combo);
      return STYLE_IDS.map((id, i) => ({
        id, name: pool[idxs[i]], hint: STYLE_HINTS[id],
        emoji: emojiFor(item, i),
      }));
    }
  }
  // 兜底（理论上不会到达：每类 C(10,4)=210 ≥ 该类条数上限 60）
  return STYLE_IDS.map((id, i) => ({ id, name: pool[i], hint: STYLE_HINTS[id], emoji: emojiFor(item, i) }));
}

// ---------- topic 工具 ----------
export function topicOf(item) {
  return item.keyword.replace(/\s*Name Generator\s*$/i, '').replace(/\s*Generator\s*$/i, '').trim() || 'name';
}
export function topicLower(item) { return topicOf(item).toLowerCase(); }

// ---------- 卡片描述（全局唯一：含自身标题，按 slug 从分类框架确定性选取） ----------
const DESC_FRAMES = {
  'Business': [
    '{t} gives you five names that would survive a lease negotiation — grounded, pronounceable, and free of obvious clichés.',
    'Run {t} when the whiteboard session has stalled; every list leans toward names a customer can remember after one ad.',
    '{t} is tuned for practicality: short roots, clean syllables, and names that look right on an invoice or a shop sign.',
    'Use {t} to test naming directions fast — each of the four styles pulls the topic toward a different commercial register.',
    '{t} avoids the tired suffix pile-ups and offers names that could pass a trademark squint on the first read.',
    'When you need a name that works on a business card and a delivery van alike, start with {t}.',
    '{t} favours names with room to grow — useful when the venture might outlive its original niche.',
    'The four styles in {t} range from conservative to quietly bold, so you can calibrate how adventurous the brand sounds.',
  ],
  'Creative': [
    '{t} is for when the blank page is winning — five names per click, each with a little texture and none of the obvious AI gloss.',
    'Run {t} whenever a project needs a handle that sounds chosen rather than generated; the styles push toward different moods.',
    '{t} leans into rhythm and sound: names picked to be read aloud, not just skimmed.',
    'The four styles in {t} behave like different pens on the same desk — same topic, very different ink.',
    '{t} treats naming as a first draft, not a verdict, so treat every list as raw material worth editing.',
    'Use {t} to break a rut: the oblique style in particular deliberately walks around the obvious answer.',
    '{t} keeps its suggestions short and struck-through-resistant — names that survive being said twice.',
    'Every {t} list mixes approachable options with a couple of left turns worth keeping.',
  ],
  'People': [
    '{t} draws on real naming traditions and keeps the results believable enough for a character sheet or a baby-list.',
    'Run {t} when you want names that sound like people, not placeholders — each style shifts the cultural register slightly.',
    '{t} balances familiarity and distinction, so the names fit a story world without tripping a reader.',
    'The four styles in {t} move from everyday to heirloom, useful when you know the vibe but not the name.',
    '{t} is careful with tone: respectful, era-aware, and free of costume-y collisions.',
    'Use {t} to fill a cast list quickly — the ten-name sample below is a good sense-check before you commit.',
    '{t} favours names that carry well across dialogue, labels, and chapter headings alike.',
    'Every {t} list is built to be mixed and matched: given names, surnames, and the space between them.',
  ],
  'Fantasy & Gaming': [
    '{t} speaks fluent genre — names that would not look out of place on a loading screen or a guild roster.',
    'Run {t} when your campaign, story, or handle needs lore weight without parody; each style bends the trope differently.',
    '{t} keeps its names pronounceable at the gaming table, which is harder than it sounds.',
    'The four styles in {t} span bright heroic to grave and ancient, so pick the one your world can carry.',
    '{t} deliberately avoids the vowel-swapped fantasy clichés and builds names from sturdier roots.',
    'Use {t} for characters, clans, servers, or one-shot NPCs — the lists are formatted to paste straight into notes.',
    '{t} gives each result a specialty tag, so you can grab the name and the backstory hint in one go.',
    'Every {t} list holds together as a set — useful when your world needs names that sound like they came from one place.',
  ],
};
export function cardDescription(item, all) {
  const frames = DESC_FRAMES[item.category];
  const frame = frames[fnv1a(item.slug + ':desc') % frames.length];
  return frame.replace(/\{t\}/g, item.title);
}

// ---------- 示例名池（按分类），用于 hero、文章第 3 模块、demo 模式 ----------
const FIRST_POOL = {
  'Business': ['Meridian', 'Halstead', 'Braxton', 'Cornerstone', 'Lumen', 'Fairbank', 'Redwood', 'Atlas', 'Bellwether', 'Granite'],
  'Creative': ['Velvet', 'Driftwood', 'Copperline', 'Hollow', 'Marigold', 'Static', 'Wander', 'Emberly', 'Quill', 'Tinsel'],
  'People': ['Amara', 'Nils', 'Rosalind', 'Teodor', 'Imani', 'Greta', 'Cassius', 'Yuki', 'Bram', 'Leila'],
  'Fantasy & Gaming': ['Thalric', 'Vorune', 'Kessa', 'Morvath', 'Elenna', 'Drusk', 'Ozren', 'Ythill', 'Branoc', 'Sylvane'],
};
const LAST_POOL = {
  'Business': ['& Co.', 'Works', 'Collective', 'Trading', 'Group', 'Supply', 'Union', 'House'],
  'Creative': ['Atelier', 'Signal', 'Room', 'Society', 'Tapes', 'Press', 'Circuit', 'Fiction'],
  'People': ['Okafor', 'Vance', 'Ashworth', 'Delacroix', 'Iversen', 'Marchetti', 'Okonkwo', 'Halloran'],
  'Fantasy & Gaming': ['Stormveil', 'Ashgrove', 'Ironquill', 'Duskwarden', 'Fellhollow', 'Brightmantle', 'Grimsong', 'Vaelmoor'],
};

export function sampleNames(item, n = 10, seedSalt = 'sample') {
  const out = [];
  for (let i = 0; i < n; i++) {
    const f = pick(FIRST_POOL[item.category], `${item.slug}:${seedSalt}:${i}`);
    const l = pick(LAST_POOL[item.category], `${item.slug}:${seedSalt}:${i}:l`);
    out.push(`${f} ${l}`);
  }
  return out;
}

// ---------- 分类内容配置（EXTRA / MORE 主题深度模块、FAQ 引导、myth 开场、systemPrompt） ----------
export const CATEGORY_META = {
  'Business': {
    systemPrompt: 'You are a pragmatic business naming consultant. Produce names that are brandable, pronounceable, and legally plausible. Output plain text, one name per line, format Name (Specialty). No numbering, no markdown.',
    promptTemplate: 'Generate 5 unique {style} {topic} names. Description: {description}. For each name provide the business specialty in parentheses. Format: Full Name (Specialty). Present each name on a new line.',
    placeholder: 'Example: A family-run bakery expanding into wholesale, known for sourdough and seasonal tarts',
    useNote: 'Names lean commercial: short roots, clean syllables, names that survive a logo.',
    faqLead: 'A few questions people ask before naming a venture',
    openings: [
      'When Ben Cohen and Jerry Greenfield named their ice cream company after two ordinary first names, they proved a point that still holds: a name that sounds like a person outperforms a name that sounds like a press release. The same instinct applies whether you are naming a {topic} or a whole portfolio of them.',
      'The Dutch flour merchants of the 1600s put their family name on the warehouse and let four generations of consistent quality do the branding. That old instinct — pick something steady, then earn it — is exactly what {topic} naming still rewards today.',
      'There is a piece of retail folklore that a name should fit on a awning, a business card, and a word-of-mouth sentence without explanation. Whatever you are building with this {topic}, that test is where we start.',
    ],
    extra: [
      'Names in this space live or die on how they sound secondhand. A customer recommending you to a friend is the real register your name will be read in, so say each candidate out loud before you commit to it. If it needs spelling twice, it will cost you referrals.',
      'It helps to separate the name from the tagline early. A {topic} name has one job: to be remembered and looked up. Everything else — positioning, voice, promise — belongs in the sentence after it, not inside it.',
      'Watch the suffix trap. Adding -ly, -ify, or -hub to a generic word felt fresh in 2014 and now reads as template. The styles below deliberately mix one or two constructed roots with plainer material, so the list does not collapse into that one register.',
    ],
    more: [
      'A quiet advantage of generated lists is volume with variety. Where a brainstorm gives you five names that all sound like the same afternoon, a structured run across four styles gives you names from four different assumptions about what a {topic} can sound like.',
      'Check the shortlist against the boring infrastructure before falling in love: the matching domain or handle, how it abbreviates, what it looks like in lowercase in an email address. None of these should veto a great name, but two of them together should make you pause.',
      'If you plan to expand beyond the original offer, leave yourself room in the name. A name bolted to one product becomes a cage; a name built on the underlying idea becomes a platform.',
    ],
  },
  'Creative': {
    systemPrompt: 'You are a naming collaborator for creative projects — bands, shows, games, artworks, channels, fictional works. Favor texture, rhythm, and a hint of story. Output plain text, one name per line, format Name (Specialty). No numbering, no markdown.',
    promptTemplate: 'Generate 5 unique {style} {topic} names. Description: {description}. For each name add what it evokes in parentheses. Format: Full Name (Specialty). Present each name on a new line.',
    placeholder: 'Example: A lo-fi podcast about forgotten roadside attractions, hosted by two friends',
    useNote: 'Names lean evocative: rhythm, texture, a hook of story in two or three words.',
    faqLead: 'Questions that come up when naming something creative',
    openings: [
      'In Norse myth, Odin wins the mead of poetry and scatters it across nine worlds — which is a mythologist\u2019s way of saying good names are never found in one place. Naming a {topic} works the same way: you gather from sound, story, and accident, then trust the blend.',
      'The punks who named their magazine after a random French phrase understood something useful: a creative name is allowed to be a small puzzle. The reader gets a flicker of reward for getting it, and that flicker is memorable. That is the register this {topic} generator works in.',
      'Every creative field has its lore of accidental names — bands named after a dream, a bus ticket, a misheard lyric. The lesson is not that randomness wins, but that a name with a small private story attached gets defended by its owner. That is what we want for your {topic}.',
    ],
    extra: [
      'Creative names carry a tension between striking and usable. A name can be so odd it becomes a chore to say, or so smooth it disappears. The strongest candidates usually have one strange element inside an otherwise ordinary frame — a familiar shape with one jagged edge.',
      'Sound matters before meaning here. Try the name at conversational volume, then try it shouted across a room, then whispered as a recommendation. A name that survives all three volumes has real texture.',
      'Avoid the thesaurus trap. A name built from a synonym lookup tends to feel secondhand, because it is. The lists below are built from structural moves — inversion, compound, truncation — rather than word swaps, which keeps them feeling intentional.',
    ],
    more: [
      'Give a candidate name twenty-four hours before you commit. Creative names age fast in your own ears; the one that still sounds right the next morning usually is.',
      'If the name will live alongside others — episodes, issues, tracks — check how it looks in a list. Names are mostly read in crowded vertical contexts now, and a good one stays legible at thumbnail size.',
      'It is fine to keep two names: one public, one private shorthand. Plenty of long-lived projects have an official title and a household nickname that diverged within a week.',
    ],
  },
  'People': {
    systemPrompt: 'You are a careful naming assistant for personal names across cultures and eras. Keep names believable, respectful, and era-appropriate. Output plain text, one name per line, format Name (Specialty). No numbering, no markdown.',
    promptTemplate: 'Generate 5 unique {style} {topic} names. Description: {description}. For each name add a short character note in parentheses. Format: Full Name (Specialty). Present each name on a new line.',
    placeholder: 'Example: A retired cartographer in her seventies who still writes letters by hand',
    useNote: 'Names stay believable and respectful, with era and culture handled carefully.',
    faqLead: 'Common questions about generating personal names',
    openings: [
      'Homer gave his characters epithets the way we give surnames — swift-footed, grey-eyed — because a name in a story has to do more than identify a person; it has to hold a whole impression. Whether you are naming a character, a persona, or a {topic}, that is the standard worth aiming at.',
      'Naming traditions everywhere treat a personal name as a small biography: Icelandic patronymics, Yoruba day-names, the Chinese generational poem that encodes a family timeline. This {topic} generator borrows that seriousness — names that could belong to someone.',
      'There is a reason casting directors read name lists aloud before shortlisting: a character name is heard before it is seen. Whatever your {topic} is for, the ear test comes first, and it is built into every style below.',
    ],
    extra: [
      'Believability is mostly about restraint. Real names rarely max out on exoticism; they carry one or two signals of culture and era and then get out of the way. The generator holds that line, especially when a description asks for a specific background.',
      'Era handling matters more than people expect. A name can be culturally perfect and thirty years off-pitch, which is fine for a historical figure and jarring for a contemporary one. Say the era in your description and the results will calibrate.',
      'If the names are for real people — babies, pen names, usernames — run the collision check: search the candidate plus your surname or platform, and see who already owns the sound. Uniqueness is not required, but unpleasant collisions are worth avoiding.',
    ],
    more: [
      'Surnames do quiet work in personal naming: they set region, class, and rhythm without a word of description. If a list feels generic, the fastest fix is usually the surname, not the given name.',
      'For ensemble casts, vary the silhouette of the names — length, stressed syllable, ending sound. Twelve names that all end in -a read as a set of clones; the generator naturally varies shape when you ask for a group.',
      'Nicknames are part of the name. If your {topic} will be used in dialogue, test which diminutives the name invites; the ones that arise naturally are often better than the ones you invent.',
    ],
  },
  'Fantasy & Gaming': {
    systemPrompt: 'You are a fantasy and gaming name smith. Produce genre-fluent names for characters, clans, worlds, and handles that stay pronounceable and lore-plausible. Output plain text, one name per line, format Name (Specialty). No numbering, no markdown.',
    promptTemplate: 'Generate 5 unique {style} {topic} names. Description: {description}. For each name add a lore note in parentheses. Format: Full Name (Specialty). Present each name on a new line.',
    placeholder: 'Example: A wandering swordswoman exiled from a mountain fortress, morally flexible',
    useNote: 'Names lean genre-fluent: lore weight, table-pronounceable, no vowel-salad clichés.',
    faqLead: 'Questions players and worldbuilders ask',
    openings: [
      'Tolkien built Middle-earth\u2019s names backward — language first, character second — which is why fifty years later a name like Gondor still carries weather. You do not need a constructed language for your {topic}, but you do want names that imply one.',
      'Every long-running tabletop group develops a private dialect of names that sound like they came from one place. That coherence is the hidden craft of naming a {topic}: not brilliance per name, but a family resemblance across the whole set.',
      'The best game names pass a specific test: sayable at the table, three syllables or fewer on the stressed beat, and no spelling argument in voice chat. Those constraints shape every list this {topic} generator produces.',
    ],
    extra: [
      'The classic fantasy failure mode is vowel decoration — swapping i to y, doubling consonants, hoping that strangeness will read as depth. The generator builds from sturdier roots instead: old verbs, trade words, landscape nouns. Depth comes from implication, not spelling.',
      'Genre fluency is also about what a name promises. A clan name implies an institutional history; a character name implies a parent made a choice. Keep those registers distinct and your world starts sounding designed rather than assembled.',
      'For handles and server names, brevity beats lore. The weathered style shortens its output accordingly, because a name nobody can type from memory does not function, no matter how well it would look on a map.',
    ],
    more: [
      'When naming a set — party, pantheon, rival houses — generate one extra run and deliberately pick across both. Sets built from two passes have better internal variety than any single pass can give.',
      'Lore notes are not decoration; they are hooks. A name with a parenthetical like (oath-breaker, exiled) hands the next writer a scene. Use the specialty tags as prompts rather than labels.',
      'If your world has language families, pick a style per family and stick to it. The contrast between two consistent systems reads as depth; three inconsistent ones read as noise.',
    ],
  },
};

// ---------- 文章生成 ----------
const H2_SETS = [
  { a: t => `How the ${t} name engine works`, b: t => `Behind the scenes of a ${t} name list` },
  { a: t => `Four shapes a ${t} name can take`, b: t => `The four styles, and what each one does` },
  { a: t => `A sample list worth scrolling through`, b: t => `Ten ${t} names to start from` },
  { a: t => `How the styles compare, and where each fits`, b: t => `Choosing a style for your ${t}` },
  { a: t => `Turning a result into a real name`, b: t => `From five lines to one name you keep` },
];

export function articleH2s(item) {
  const t = topicLower(item);
  return H2_SETS.map((set, i) => pick([set.a(t), set.b(t)], `${item.slug}:h2:${i}`));
}

function para(text) { return `<p>${text}</p>`; }

// 7 条内链：只链已发布页面；同分类优先；锚文本 = 具体工具名
function internalLinks(item, published, linksNum = 7) {
  const sameCat = published.filter(p => p.category === item.category && p.slug !== item.slug);
  const otherCat = published.filter(p => p.category !== item.category && p.slug !== item.slug);
  const chosen = [...pickN(sameCat, 4, item.slug + ':il'), ...pickN(otherCat, 3, item.slug + ':il2')];
  return chosen.slice(0, linksNum);
}

function linkTag(target) {
  return `<a href="/${target.slug}/">${target.title}</a>`;
}

export function buildArticle(item, published, styles) {
  const meta = CATEGORY_META[item.category];
  const t = topicLower(item);
  const T = topicOf(item);
  const h2s = articleH2s(item);
  const opening = pick(meta.openings, item.slug + ':open').replace(/\{topic\}/g, t);
  const links = internalLinks(item, published, 7);
  const li = (n) => links[n] || links[links.length - 1];
  const samples = sampleNames(item, 10);
  const parts = [];

  // 开场（著名作品/神话）+ 2 链接
  parts.push(para(`${opening} The tool below follows that instinct: four deliberate styles, one short description from you, and ${'<span class="npc-phrase">5 names per click</span>'} that arrive as plain text you can paste anywhere. Two categories worth browsing while you think: ${linkTag(li(0))} and ${linkTag(li(1))}.`));

  // H2-1 工作原理
  parts.push(`<h2 id="how">${h2s[0]}</h2>`);
  parts.push(para(`You pick one of four styles, optionally add a sentence describing what the ${t} is for, and press generate. The request goes to a language model with a category-tuned brief: ${item.category === 'Business' ? 'brandable, pronounceable, legally plausible' : item.category === 'Creative' ? 'texture, rhythm, and a hint of story' : item.category === 'People' ? 'believable, respectful, era-appropriate' : 'genre-fluent and pronounceable at the table'}. What comes back is five lines, each formatted as Name (Specialty), so you get the name and a hint of what it implies in one read.`));
  parts.push(para(`The description box matters more than it looks. One concrete sentence — ${meta.placeholder.toLowerCase().replace(/^example: /, 'say, ')} — steers every style at once. Skip it and the generator falls back to the broad middle of the ${t} space, which is fine for browsing and rarely what you ship. While the list loads, it is worth opening a second category for contrast: ${linkTag(li(2))} takes a very different angle on naming.`));

  // H2-2 四种形态
  parts.push(`<h2 id="styles">${h2s[1]}</h2>`);
  const styleDescs = {
    grounded: `keeps both feet on the ground: plain roots, believable weight, the kind of name that needs no explanation in a sentence`,
    luminous: `pushes brighter and more idealised — polished sounds, aspirational ring, the register of launch pages and dedications`,
    weathered: `ages everything a few decades or a few centuries, giving you names that sound like they already have a history`,
    oblique: `walks around the obvious answer on purpose, which is where the good ones hide when every direct attempt sounds stale`,
  };
  parts.push(para(`Each style is a different assumption about what a ${t} can sound like. <strong>${styles[0].name} ${styles[0].emoji}</strong> ${styleDescs.grounded}. <strong>${styles[1].name} ${styles[1].emoji}</strong> ${styleDescs.luminous}. <strong>${styles[2].name} ${styles[2].emoji}</strong> ${styleDescs.weathered}. And <strong>${styles[3].name} ${styles[3].emoji}</strong> ${styleDescs.oblique}. None of the four is the "correct" one; the right question is which assumption your project can carry.`));

  // H2-3 示例名清单
  parts.push(`<h2 id="sample">${h2s[2]}</h2>`);
  parts.push(para(`Here are ten examples in the style this page ships with, so you can judge the register before spending a click: these are the shapes and lengths the generator tends toward for a ${t}.`));
  parts.push(`<ul class="sample-list">${samples.map(s => `<li>${s}</li>`).join('')}</ul>`);
  parts.push(para(`Notice what the list does and does not do: consistent length bands, no template suffixes, and enough variety that picking one does not feel like picking its siblings. If you want the same breadth in an adjacent space, ${linkTag(li(3))} and ${linkTag(li(4))} are the closest categories.`));

  // H2-4 对比表
  parts.push(`<h2 id="compare">${h2s[3]}</h2>`);
  const rows = styles.map(st => {
    const best = { grounded: 'everyday, practical use', luminous: 'launches, brands, first impressions', weathered: 'lore, history, heritage tone', oblique: 'art projects, handles, standing out' }[st.id];
    return `<tr><td><span class="emoji-icon">${st.emoji}</span> ${st.name}</td><td>${st.hint}</td><td>${best}</td></tr>`;
  }).join('');
  parts.push(`<table class="compare-table"><thead><tr><th>Style</th><th>Vibe</th><th>Best for</th></tr></thead><tbody>${rows}</tbody></table>`);
  parts.push(para(`In practice, most people run two styles and merge. The grounded-versus-oblique pairing is the workhorse combination: one gives you names you can defend, the other gives you names you remember. If the result still feels generic, the fastest fix is a sharper description rather than a different style — specificity steers harder than style does. ${T} naming rewards that kind of second pass, and so does ${linkTag(li(5))}, which is built around the same four-style frame.`));

  // H2-5 收尾
  parts.push(`<h2 id="closing">${h2s[4]}</h2>`);
  parts.push(para(`Treat every list as a shortlist, not a verdict. Read the five lines aloud, delete the two that are merely fine, and let the remaining three sit for a day — the one that survives the morning read is usually the one. Say it in a sentence: "we went with ___ because…". If that sentence comes out natural, you have your ${t} name.`));
  parts.push(para(`When a run comes back flat, change one variable at a time: sharpen the description first, then switch style, then regenerate. Three flat runs in a row usually means the description is still doing the generator's job for it. For a change of scenery without losing the method, ${linkTag(li(6))} is a good next stop.`));

  // EXTRA + MORE（分类深度模块，确定性选取，补足到 1200–1500 词；无通用填充）
  const extrasPool = [...meta.extra, ...meta.more];
  const extraOrder = pickN(extrasPool, extrasPool.length, item.slug + ':x');
  let extrasUsed = [];
  {
    let wc = countWords(parts.join('\n'));
    for (const e of extraOrder) {
      if (wc >= 1240) break;
      parts.push(para(e.replace(/\{topic\}/g, t)));
      extrasUsed.push(e);
      wc = countWords(parts.join('\n'));
    }
  }
  // 仍不足（理论上少见）时，追加一段主题深度收束段（EXTRA 性质，非通用 padding）
  {
    let wc = countWords(parts.join('\n'));
    if (wc < 1200) {
      const more1 = meta.more[0];
      if (!extrasUsed.includes(more1)) { parts.push(para(more1.replace(/\{topic\}/g, t))); wc = countWords(parts.join('\n')); }
      if (wc < 1200) {
        parts.push(para(`One more angle worth knowing before you commit: a ${t} name earns its keep in the first five seconds of someone else reading it. If the name needs a follow-up sentence to explain itself, treat that as data, not failure — either sharpen the name or keep the sentence and move on.`));
      }
    }
  }

  // FAQ（5 组，引导语不用 h2，保证正文恰好 5 个主题 h2）
  parts.push(`<p class="faq-lead"><strong>${meta.faqLead}</strong></p>`);
  const faqs = buildFaqs(item, t, T, styles);
  parts.push(`<div class="faq-block">${faqs.map(f => `<div class="faq-item"><p class="faq-q"><strong>${f.q}</strong></p><p class="faq-a">${f.a}</p></div>`).join('')}</div>`);

  // disclaimer 恒为正文最后一块
  parts.push(`<div class="article-disclaimer"><p><strong>Disclaimer:</strong> This generator produces fictional, algorithm-assisted suggestions for creative and planning use. Generated names are not verified for trademark availability, cultural claims, or fitness for any specific purpose, and no expert review is implied. Check trademarks, domains, and local rules yourself before adopting any name commercially.</p></div>`);

  const html = parts.join('\n');
  return { html, links };
}

function buildFaqs(item, t, T, styles) {
  const s0 = styles[0].name, s3 = styles[3].name;
  return [
    { q: `How does the ${t} generator come up with names?`,
      a: `It sends your style choice and optional description to a language model with a brief tuned to this category, then formats the reply as plain lines. The model handles novelty; the brief keeps register and format consistent.` },
    { q: `Are the generated names free to use?`,
      a: `The suggestions themselves are yours to use — they are generated fresh and not copied from a fixed list. What we cannot check for you is trademark or availability, so run the shortlist through a proper search before commercial use.` },
    { q: `Why do I get exactly five names per run?`,
      a: `Five is enough to compare register and length without drowning you in near-duplicates. If none of the five lands, change the description or style and rerun — two or three short runs beat one long dump.` },
    { q: `What is the difference between ${s0} and ${s3}?`,
      a: `${s0} stays practical and believable; ${s3} deliberately takes the sideways route. Running both and merging is the most common workflow on this site.` },
    { q: `Can I use the names for a published work or business?`,
      a: `Yes, with the usual caveats: check that the specific name does not collide with an existing trademark or well-known property in your market. The generator gives you raw material, not cleared assets.` },
  ];
}

export function articleWordCount(item, published, styles) {
  return null; // 占位：实际计数在 build 内做
}
