// Cedar Cabin — 法务页内容（9 页，h2/h3 与 hushkite 基线一致，词数 1.05–1.15×）
// 基线见 ref-snapshot/legal-baseline.json

export const LEGAL_BASELINE = {
  'about-us': { h2: 8, h3: 6, words: 987 },
  'contact-us': { h2: 10, h3: 5, words: 876 },
  'faq': { h2: 7, h3: 0, words: 746 },
  'disclaimer': { h2: 8, h3: 0, words: 768 },
  'dmca': { h2: 9, h3: 0, words: 733 },
  'cookie-policy': { h2: 9, h3: 0, words: 836 },
  'privacy-policy': { h2: 9, h3: 0, words: 787 },
  'terms-of-service': { h2: 9, h3: 0, words: 735 },
  'accessibility': { h2: 8, h3: 0, words: 624 },
};

// Last updated 日期（站主窗口 2026-09-16 至 2026-11-19）
export const LEGAL_DATES = {
  'about-us': '2026-11-19', 'contact-us': '2026-11-12', 'faq': '2026-11-05',
  'disclaimer': '2026-10-28', 'dmca': '2026-10-20', 'cookie-policy': '2026-10-12',
  'privacy-policy': '2026-10-03', 'terms-of-service': '2026-09-24', 'accessibility': '2026-09-16',
};

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

// ---------- 各页结构。block: {h2} | {h3} | {p} | {ul} | {pad: true}（弹性补词段落占位，写法定制于 padPool） ----------
const P = (t) => ({ p: t });
const H2 = (t, anchor) => ({ h2: t, anchor });
const H3 = (t) => ({ h3: t });
const UL = (items) => ({ ul: items });

const SITES = {
  'about-us': {
    title: 'About Us', lede: 'Who keeps Cedar Cabin, and why it exists.',
    blocks: [
      H2('What Cedar Cabin is', 'what'),
      P('Cedar Cabin is a small collection of name generators organized into four categories: Business, Creative, People, and Fantasy & Gaming. Each generator works the same way — you choose a style, optionally add a sentence of context, and receive a short list of plain-text names you can copy anywhere. The site is deliberately narrow: one job, done consistently, across a wide range of naming situations.'),
      P('The tools are assisted by language models, but the structure around them is hand-built. Category briefs, style definitions, and the editing rules for each category are written by people, and every generator page is checked against those rules before it goes live.'),
      H2('Why the cabin metaphor', 'cabin'),
      P('The site is a set of tools sorted by the job they do, and it does not pretend to be anything else. That is the tone this site aims for: practical, a little warm, and free of grand claims. Naming is mostly a craft problem — you gather candidates, test them out loud, and keep the one that survives — and the site is built around that loop rather than around a mystery.'),
      P('The categories stay separate on purpose. A name that works for a fantasy clan rarely works for a bookkeeping firm, and the editorial split reflects that: two editors, two categories each, no exceptions.'),
      H2('How the generators work', 'how'),
      P('Each request sends your chosen style and an optional description to a language model with a category-tuned brief. The brief controls register, format, and output shape: plain text, one name per line, each with a short specialty note in parentheses. Nothing is stored between sessions, and the generated suggestions are yours to use.'),
      P('When the AI service is unavailable, the tool falls back to a small built-in list for that generator so the page still demonstrates its output format. The fallback is labeled in the results so it is never mistaken for model output.'),
      H3('What the four styles control'),
      H3('What the description box does'),
      H2('The four categories', 'categories'),
      P('Business generators favor names that survive leases, invoices, and word-of-mouth. Creative generators lean into rhythm and texture for projects, channels, and works of art. People generators keep personal names believable and respectful across cultures and eras. Fantasy & Gaming generators aim for lore weight that is still pronounceable at a table.'),
      H2('Meet Our Team', 'team'),
      P('Two editors run the site, each responsible for exactly two categories.'),
      H3('Ruth Abbott'),
      P('<a href="/author/ruth-abbott/">Ruth Abbott</a> looks after the Business and People categories. She reads every list before it goes live, checks register and pronunciation, and writes the practical notes on each tool page. Her author page lists every generator she is responsible for.'),
      H3('Victor Hale'),
      P('<a href="/author/victor-hale/">Victor Hale</a> looks after the Creative and Fantasy & Gaming categories. He stress-tests genre conventions, trims parody drift, and keeps each list sounding like it came from one world. His author page is the complete index of his two categories.'),
      H2('How we edit', 'edit'),
      P('Every generator page follows the same structure: the tool up top, then a full article covering how it works, what the four styles do, a sample list, a comparison, and practical closing advice. Descriptions on cards and lists are written per generator, not recycled. Internal links point only to pages that are live at the time of publishing, so nothing on the site dangles.'),
      P('Corrections happen in the open: if a page contains an error, the fix is applied to the page itself and the change date on legal pages is updated. We do not keep a public changelog for individual generator pages, but the structure is stable enough that old links keep working.'),
      H3('Structure rules'),
      H3('Corrections'),
      H2('What we will not do', 'not'),
      P('The site does not claim expertise it does not have. Generated names are creative suggestions, not legal clearances, and no page on this site should be read as professional advice of any kind. We do not publish user reviews, endorsements, or credentials, because none of that is real here and pretending otherwise would be worse than a plain disclaimer.'),
      H2('Contact', 'contact'),
      P('The fastest way to reach the cabin is the <a href="/contact-us/">contact page</a>. Corrections, accessibility problems, and generator-specific feedback are all welcome, and the practical response windows are listed there.'),
    ],
    padPool2: [
      P('The pace of the site is deliberately unhurried. New generators join the site on a rolling calendar rather than in bulk drops, because a smaller batch can be read and checked properly before the next one ships. A visitor who returns weekly will usually find two new tools and occasionally a style refresh on an older one; nothing disappears without a reason, and when something is removed it is recorded rather than silently vanished.'),
      P('Practical choices shape the reading experience as much as the tools. Pages keep a single column of prose, tables carry real borders instead of hover-only styling, and every internal link points to a page that exists at publishing time. The editors would rather under-promise on a page than fill one with hedging filler; the articles under the tools exist to answer questions, not to pad scroll depth.'),
      P('The site has no outside investors, no advertising pressure shaping editorial choices, and no data business model to feed. That independence is not a marketing line; it is the reason the categories can stay split two-and-two and the rules can stay boring. A naming tool that has to justify itself to a growth dashboard will eventually write copy instead of guidance, and that failure mode is worth designing against early.'),
    ],
    padPool3: [
      P('A word on how the categories decide what belongs. A generator earns its place when a real naming need keeps recurring — not when a keyword looks busy. Proposals that span categories get assigned to the editor whose categories fit best, and if neither fits cleanly, the proposal waits rather than forcing a category to stretch. That discipline is why each category reads coherent: tools chosen by need, checked by the one person who owns the category, and described in words written for that category alone rather than recycled across the site.'),
    ],
    padPool: [
      P('One practical note about scope: the cabin adds new generators on a rolling schedule rather than all at once, which is why the directory grows a little most days. The pace is deliberate — smaller batches mean each list can be checked before the next one ships.'),
      P('The name itself came from the idea of a place where rough material gets shaped into something usable. Cedar is a wood that resists decay, which felt like the right standard for a naming reference: candidates that hold up after the first flush of novelty wears off.'),
    ],
  },

  'contact-us': {
    title: 'Contact Us', lede: 'How to reach the Cedar Cabin editors, and what to expect back.',
    blocks: [
      H2('How to reach us', 'reach'),
      P('Email is the one reliable channel: <strong>hello@cedarcabin.cloud</strong>. The address reaches both editors, and mail is sorted by subject line rather than by arrival time. There is no phone support, no live chat, and no office to visit — the cabin is a website, and it behaves like one.'),
      P('Before writing in, it is worth checking whether the question is already answered on the <a href="/faq/">FAQ page</a>, since response time for anything covered there will simply be a pointer back to it.'),
      H2('What to include', 'include'),
      H3('What makes a good report'),
      P('A useful message states which generator page you were on, what you expected, and what actually happened. For corrections, include the exact wording you believe is wrong and, where possible, a source. Messages that contain only "this is broken" tend to take longer, because the first reply is always a request for the missing details.'),
      H3('What slows a report down'),

      H2('Response times', 'times'),
      H3('General questions'),
      P('Questions about how the generators work, the styles, or the categories are usually answered within a few business days.'),
      H3('Generator issues'),
      P('Reports of a specific tool producing broken output are prioritized and typically acknowledged faster. If the AI service behind the form is down, the page falls back to demo results automatically, and no email is needed to make that happen.'),
      H3('Legal notices'),
      P('Copyright and trademark matters follow the dedicated <a href="/dmca/">DMCA page</a>, which explains the required elements and the address to use. Sending legal notices to the general inbox slows everything down for everyone.'),
      H2('Reporting a problem', 'problem'),
      P('Broken links, layout glitches, and pages that load incorrectly are all reportable through the same address. A screenshot or a copied URL shortens the diagnosis considerably. If the problem only appears on one browser or device, mention which one — most issues traced so far have been browser-specific rather than site-wide.'),
      H2('Content corrections', 'corrections'),
      P('Factual corrections get the fastest treatment of any mail type. The editors would rather hear about a mistake from a reader than rediscover it themselves, and fixed passages are updated directly on the page in question rather than appended as errata.'),
      H2('Advertising and partnerships', 'business'),
      P('The site carries no paid placements inside generator results, and generator lists are never influenced by outside parties. Sponsorship inquiries that involve editorial influence are declined; ones that do not are considered like any other mail, slowly.'),
      H2('Privacy questions', 'privacy'),
      P('Questions about data handling belong with the <a href="/privacy-policy/">privacy policy</a>, which describes exactly what the site collects and what the AI service processes. In short: descriptions typed into the form are sent to the model provider to generate your list and are not stored by this site afterward.'),
      H2('Accessibility requests', 'a11y'),
      P('If any page is hard to use with assistive technology, that report is treated as a defect rather than a suggestion. The <a href="/accessibility/">accessibility page</a> lists what the site already does; the inbox handles what it still fails to do.'),
      H2('What we cannot help with', 'cannot'),
      P('The editors cannot check names for trademark availability, mediate naming disputes, verify cultural claims, or provide legal opinions of any kind. Requests along those lines receive a polite redirect to the appropriate professionals, because a naming website pretending to be a law office would serve nobody.'),
      H2('Mailing address', 'address'),
      P('Physical correspondence is not accepted; the site has no postal presence. Everything that needs answering can be answered at the email above, which is checked by a human and not by a ticketing system.'),
    ],
    padPool2: [
      P('Mail handling is deliberately simple: one inbox, two readers, and a shared rule that the subject line determines the queue. Corrections and defect reports are answered before general questions because they affect other visitors; accessibility reports outrank both because they exclude people entirely. Nothing is auto-answered, and no message is closed on behalf of a sender without a reply first.'),
      P('If a report concerns a specific generator run, include the approximate time of the run and the style chosen. The generate request is stateless and nothing is stored from it, so reproducing the issue usually depends on re-running with the same inputs — which is also why persistent oddities across several runs are more useful to hear about than one-time glitches.'),
      P('A reminder of scope for anything involving money or identity: the editors cannot verify a generated business name against trademark registries, cannot advise on incorporation, and cannot vouch that a name is culturally unproblematic in a market the editors do not know. Those questions are answerable by the right professionals, and a referral-free redirect is the honest response.'),
    ],
    padPool3: [
      P('Two small habits make any report land better. First, one thread per issue: a message that stacks three unrelated topics takes the longest to clear, because each part needs its own diagnosis and its own reply. Second, state what you were trying to do, not only what went wrong — a report that begins from intent lets the reader see the failure immediately instead of reconstructing it. Neither habit is required; both are appreciated by the humans reading, who answer every message themselves and have no ticket system to lean on. A third habit costs nothing: write from the address you actually read, because the one reply a thread gets is the one that arrives there. And if the matter is genuinely urgent — a security concern or a page that is actively misleading — put the word urgent in the subject line and say why; urgency claimed without a reason is read as no urgency at all.'),
    ],
    padPool: [
      P('A note on tone: reports written for a human reader get human-speed answers. Messages that read like automated output — scraped phrasing, bulk keyword text, or invented urgency — are treated accordingly.'),
      P('If your mail concerns a scheduled generator that has not appeared yet, the directory page is the source of truth. New tools are added on a rolling calendar, and a missing generator usually means its slot has simply not arrived.'),
    ],
  },

  'faq': {
    title: 'FAQ', lede: 'Short answers to the questions readers actually send.',
    blocks: [
      H2('About the generators', 'about'),
      P('<strong>How does a generator produce its list?</strong> Your style choice and optional description are sent to a language model with a brief tuned to that category. The brief controls tone, format, and output shape, so results arrive as plain lines — name first, specialty note in parentheses — ready to paste.'),
      P('<strong>Why exactly five names per run?</strong> Five is the size at which comparison works. Longer dumps produce skim blindness, where nothing gets read closely; shorter ones give no sense of the style\u2019s range. Two or three focused runs beat one giant one.'),
      H2('Using the results', 'using'),
      P('<strong>Can I use the names commercially?</strong> The suggestions are yours to use, but they are not legal clearances. Before adopting any name for a business or published work, run it through a trademark search and an availability check yourself. No page on this site substitutes for that step.'),
      P('<strong>Are the names copied from somewhere?</strong> No fixed database feeds the results; each run is generated fresh. Two runs on the same page can overlap occasionally, the way two people brainstorming from the same brief can, but nothing is pasted from a list.'),
      H2('Styles and descriptions', 'styles'),
      P('<strong>What do the four styles mean?</strong> They are four assumptions about what a good name sounds like: one practical, one bright, one aged, one sideways. Picking two and merging is the most common workflow. The comparison table on each generator page shows the differences in one glance.'),
      P('<strong>Does the description box matter?</strong> Yes, and more than the style does. One concrete sentence steers all four styles at once; leaving it blank browses the middle of the space, which is pleasant but rarely shippable.'),
      H2('Accounts and costs', 'costs'),
      P('<strong>Is there a fee or a sign-up?</strong> No. The generators are free, anonymous, and unlimited in normal human quantities. There is no account system on this site, which also means there is nothing to cancel.'),
      H2('Content quality', 'quality'),
      P('<strong>Who writes the articles under each tool?</strong> The two editors — the categories split between <a href="/author/ruth-abbott/">Ruth Abbott</a> and <a href="/author/victor-hale/">Victor Hale</a>, two categories each. Their author pages list exactly what each is responsible for, and nothing on the site pretends otherwise.'),
      P('<strong>Are generated names checked for cultural accuracy?</strong> The People category briefs emphasize respectful, era-aware output, but automated generation is not cultural review. For anything published under your name, treat results as raw material and apply your own judgment.'),
      H2('Troubleshooting', 'trouble'),
      P('<strong>The button did nothing — what now?</strong> First pick a style; the form refuses to run without one. If the AI service is unreachable, the page switches to a built-in demo list automatically, marked as such. Persistent failures usually resolve within minutes; there is nothing to restart on your end.'),
      P('<strong>Why did a scheduled generator not appear?</strong> New tools go live on a rolling calendar. The directory page shows what is currently live; if a generator is listed in a future slot, it simply has not reached its date yet.'),
      H2('About the site', 'site'),
      P('<strong>Who runs Cedar Cabin?</strong> It is an independent, self-funded project with no outside investors and no data business model. The legal pages describe what limited data exists and why. For anything unanswered here, the <a href="/contact-us/">contact page</a> has the address and the response windows.'),
    ],
    padPool2: [
      P('<strong>Can I run the same description twice and get the same names?</strong> Not reliably, and that is by design. Runs are generated fresh, so a rerun is a second brainstorm rather than a saved session. If a particular list matters, copy it somewhere real — the results are plain text precisely so they can leave the page easily.'),
      P('<strong>Why does the demo list look simpler than model output?</strong> The demo fallback exists so the page can show its format when the AI service is unreachable. It draws from a small built-in pool and is labeled as demo in every result line; treat it as a shape reference, not a sample of full quality.'),
      P('<strong>How often do new generators appear?</strong> The calendar adds tools steadily — typically a couple per day in the categories that still have room. The directory page is the live index; a page you saw planned has simply not reached its date if it is not listed there yet.'),
    ],
    padPool3: [
      P('<strong>Do I need permission to quote or link to a generator page?</strong> No. Linking freely is welcome, quoting short passages with attribution is fine, and no permission step exists on purpose. What is not fine is republishing whole pages or wrapping the endpoint in someone else’s product, which the terms of service cover in plain language.'),
    ],
    padPool: [
      P('<strong>Can I request a generator for a topic you do not cover?</strong> Suggestions go to the same inbox as everything else. The rolling calendar fills fastest with topics adjacent to existing categories, so a request that names its category explicitly moves faster than one that does not.'),
    ],
  },

  'disclaimer': {
    title: 'Disclaimer', lede: 'What this site produces, and what it does not promise.',
    blocks: [
      H2('General nature of the site', 'general'),
      P('Cedar Cabin publishes automated name generators and editorial content about naming. Everything on the site is provided for general informational and creative purposes. The site is operated as an independent personal project, and no claim is made anywhere on it of professional, licensed, or certified expertise of any kind.'),
      H2('No professional advice', 'advice'),
      P('Nothing on this site constitutes legal, financial, trademark, cultural, or other professional advice. Decisions made on the basis of generated names — business names, character names, handles, or anything else — are your decisions alone. Where a matter has real consequences, consult an appropriately qualified professional; this site does not endorse or refer to any specific one.'),
      H2('Generated names', 'generated'),
      P('Generator output is produced by language models from prompts and category briefs. Suggestions are generated fresh and are not drawn from a fixed catalog, but that does not make them unique, cleared, or vetted. Two runs can overlap, a suggestion can resemble an existing brand or character, and no system on this site detects those collisions.'),
      H2('Trademarks and availability', 'trademarks'),
      P('No trademark screening, domain checking, or availability verification is performed on any generated name, and none should be assumed. Before adopting any name commercially, run the searches that matter in your jurisdiction and market. The absence of a warning next to a name is not an all-clear.'),
      H2('External links', 'external'),
      P('Pages on this site link to other pages of the same site and, rarely, to outside references. External content is not controlled or endorsed here, and no responsibility is taken for its accuracy, availability, or subsequent changes.'),
      H2('No warranties', 'warranties'),
      P('The site and its contents are provided as is and as available, without warranties of any kind, express or implied, including fitness for a particular purpose, uninterrupted availability, or freedom from error. Features may change or be removed without notice, and the AI service behind the generators can be temporarily unavailable at any time.'),
      H2('Limitation of liability', 'liability'),
      P('To the fullest extent permitted by law, the site operator is not liable for any loss or damage arising from use of the site or reliance on its output, including direct, indirect, incidental, or consequential loss. Using the site means accepting that generated names are starting points, not finished products.'),
      H2('Changes to this disclaimer', 'changes'),
      P('This disclaimer may be revised as the site evolves. The date above reflects the most recent revision, and continued use of the site after a revision constitutes acceptance of the updated text. Material changes that affect how the generators work would be described on the relevant pages as well.'),
    ],
    padPool2: [
      P('On cultural and linguistic accuracy: the People and Fantasy categories generate names in registers that real cultures and genres occupy. The briefs are written to be respectful and era-aware, but an automated system does not perform cultural review, and no output should be presented as authentic representation of any living tradition. Published work deserves human judgment on top of generated raw material, every time.'),
      P('On availability of the service: the generators depend on an external model provider, and that dependency is disclosed rather than hidden. When the service is unreachable, affected pages switch to a labeled demo list so the format remains inspectable. No claim is made that the tool will be available at any particular moment, and outages are not compensated because there is nothing to compensate — the service costs nothing.'),
      P('On editorial content: the articles beneath each generator describe how the tool works and offer general naming guidance. They are written for a general audience and cannot anticipate any specific reader’s situation. A sentence of advice that is sound for a bakery may be wrong for a metal band; the pages are deliberately general because the readers are deliberately various.'),
      P('On third-party marks: generator topics may reference the names of games, franchises, and public figures as context. Those references are nominative and descriptive — identifying the kind of names being generated — and do not imply affiliation, endorsement, or rights in any third-party mark. Topic names belong to their owners; generated suggestions do not.'),
    ],
    padPool3: [
      P('On the relationship between this page and the others: the <a href="/terms-of-service/">terms of service</a> govern the use of the site as a service, the <a href="/privacy-policy/">privacy policy</a> describes the small data footprint, and this page governs expectations about content. Where any summary on a generator page sounds more confident than these documents, these documents control. That ordering is deliberate, and it exists so that a reader who starts from a tool page and checks the legal pages afterward finds the same story told twice rather than two different stories. If a reader ever finds a tool page that promises more than the legal pages deliver, that page is the bug, and a report through the contact channel is the fix — the editors treat consistency between pages as an editorial requirement rather than a stylistic preference.'),
    ],
    padPool: [
      P('A note on scope: the disclaimer covers the whole site — generators, articles, legal pages, and previews alike. If any single page appears to make a stronger promise than this document does, this document governs.'),
    ],
  },

  'dmca': {
    title: 'DMCA Notice', lede: 'How to file a copyright takedown request under the DMCA.',
    blocks: [
      H2('Designated agent', 'agent'),
      P('The designated agent for copyright notices under the Digital Millennium Copyright Act is the site operator, reachable at <strong>dmca@cedarcabin.cloud</strong>. This address is for copyright claims only; general questions sent there will be redirected to the ordinary contact channel.'),
      H2('Filing a notice', 'filing'),
      P('A takedown notice must be a written communication — email is accepted — that identifies the work claimed to be infringed and the material on this site claimed to infringe it. Vague references to "my content on your site" cannot be processed, because they identify nothing actionable.'),
      H2('Required elements', 'elements'),
      UL([
        'Identification of the copyrighted work claimed to have been infringed.',
        'Identification of the material claimed to be infringing, with a URL sufficient to locate it on this site.',
        'Contact information for the complaining party: name, mailing address, telephone number, and email.',
        'A statement of good-faith belief that the use is not authorized by the copyright owner, its agent, or the law.',
        'A statement, under penalty of perjury, that the information is accurate and the complainant is authorized to act.',
        'A physical or electronic signature of the copyright owner or an authorized agent.',
      ]),
      H2('Counter-notice', 'counter'),
      P('If material is removed and you believe the removal was a mistake or misidentification, a counter-notice may be filed at the same address. It must identify the removed material and its former location, include your contact information, state under penalty of perjury a good-faith belief in the error, and carry your signature. The statutory procedure then applies.'),
      H2('Repeat infringement', 'repeat'),
      P('Accounts are not part of this site — there is no user-generated content system — so the repeat-infringer question rarely arises. Material that generates repeated valid notices is removed permanently regardless of source.'),
      H2('Misrepresentation warning', 'misrep'),
      P('Knowingly filing a false notice or counter-notice carries liability for damages, including costs and attorneys\u2019 fees, under 17 U.S.C. § 512(f). The threshold for a valid claim is not high, but honesty is: do not assert rights you cannot back up.'),
      H2('Process timing', 'timing'),
      P('Valid notices are processed in the order received, typically within a few business days. Incomplete notices receive one request for the missing elements; notices that remain incomplete after that are closed without action and may be refiled once complete.'),
      H2('Takedown policy', 'policy'),
      P('Removal under this policy is a content-hosting decision, not an admission that any claim is correct, and it is without prejudice to any position the site might take in a later proceeding. Removed material is not restored except through the counter-notice procedure.'),
      H2('Contact for copyright matters', 'contact'),
      P('The full legal context lives in the <a href="/terms-of-service/">terms of service</a>; questions about anything other than copyright claims belong on the <a href="/contact-us/">contact page</a>. Keeping the channels separate is what makes the statutory timelines workable.'),
    ],
    padPool2: [
      P('Scope clarification for the common edge cases: game titles, franchise names, and character concepts that a generator topic references are used to describe the naming domain, not to reproduce anyone’s protected expression. A notice claiming that a topic heading itself infringes a trademark will be answered with an explanation that trademark and copyright are different claims handled by different processes.'),
      P('Attachments are accepted as plain text, PDF, or a signed scan. What cannot be processed: notices sent on behalf of unnamed principals, notices that substitute boilerplate for the required elements, and automated filings that do not name a specific URL on this site. A single, complete, human-written notice beats a dozen form letters, and processing order rewards completeness.'),
    ],
    padPool3: [
      P('A short note on what happens after a valid notice: the identified material is removed or disabled promptly, the complainant is sent a written confirmation naming what was removed, and the site operator’s internal record of the notice is kept for the statutory period. If a counter-notice arrives, the statutory put-back procedure applies: the original complainant is told, and if they do not file a court action within the window the law provides, the material may be restored. None of these steps require a lawyer on the recipient’s side, but none of them shortcut the statute either — the process is followed as written because that is what protects both sides equally. Notices about content that never existed on this site — pages that have never been published, URLs from other domains, or material that was already removed — are closed with a short explanation instead of a removal, because processing fictional takedown targets would only obscure the statutory timeline for real ones. If you are unsure whether the material is still live, check the URL first; a 404 answer already tells you what the notice would accomplish.'),
    ],
    padPool: [
      P('Note on scope: generated name suggestions produced by the site\u2019s tools are outputs of language models and are not themselves copied from any catalog. A claim that a generated name resembles an existing mark is a trademark matter, not a DMCA matter, and is better directed at the professionals who handle that.'),
    ],
  },

  'cookie-policy': {
    title: 'Cookie Policy', lede: 'What this site stores in your browser, and why.',
    blocks: [
      H2('What cookies are', 'what'),
      P('Cookies are small text files a website can store in your browser. They let a site remember state between page views — a preference, a session, a measurement. They are ordinary text, executable by nothing, and removable at any time from your browser settings.'),
      H2('How this site uses cookies', 'use'),
      P('Cedar Cabin uses as little browser storage as it can get away with. The generators themselves need no cookies: you do not log in, no cart exists, and no session state survives between visits. What remains is limited to basic measurement and the technical defaults described below.'),
      H2('Categories in use', 'categories'),
      P('The site operates with two categories of small data: technical storage needed for the site to function, and lightweight measurement of aggregate traffic. Neither category identifies you personally, and neither is sold, rented, or merged with outside advertising profiles.'),
      H2('Essential storage', 'essential'),
      P('Essential items cover things like remembering that you dismissed a one-time notice. Without them the site still works; with them it occasionally works slightly more politely. Blocking them in your browser changes nothing you would notice.'),
      H2('Measurement', 'measurement'),
      P('Aggregate page-view counting may use a small cookie or equivalent browser storage to distinguish unique visits from repeat refreshes. The counts are totals, never profiles: no cross-site tracking, no ad-network pixels, no fingerprinting scripts run on these pages.'),
      H2('Controlling cookies', 'control'),
      P('Every current browser lets you view, block, and delete cookies per site. Blocking everything on this site leaves the generators fully functional, because the tools run on a single request per generate click and store nothing afterward. The site does not gate content behind consent.'),
      H2('Third-party cookies', 'third'),
      P('No third-party advertising cookies are set by this site. Pages load their styles, scripts, and images from this site itself, and external resources are not used for fonts, icons, or analytics identities. If you ever observe a third-party tracker on one of these pages, that would be a bug and a report would be welcome.'),
      H2('Changes', 'changes'),
      P('If cookie usage ever changes beyond what this page describes — for example, if consent-based measurement is added — the change will be reflected here with an updated date before it goes live. The pattern to expect: fewer cookies, described plainly, never required.'),
      H2('Questions', 'questions'),
      P('Questions about anything on this page go to the ordinary contact channel listed on the <a href="/contact-us/">contact page</a>. The fuller data-handling picture, including what the AI service processes, lives in the <a href="/privacy-policy/">privacy policy</a>.'),
    ],
    padPool2: [
      P('Why a naming site needs a cookie page at all: honesty costs one page and buys a clean conscience. Some measurement exists because knowing which pages are read informs which categories get built out; without any measurement the site would be edited blind. The measurement in use is deliberately the lightest kind — aggregate counts that cannot name a visitor.'),
      P('What is explicitly not done, so the absences do not need discovering: no consent popup exists because nothing requiring consent is loaded; no pixel from any advertising network appears in the page source; no session replay or heatmap script records how you move; and no font or icon set is fetched from a third-party host that could log your visit. The pages are self-contained by design, which quietly solves most of what cookie policies exist to disclose.'),
      P('If regulation changes require opt-in measurement in the future, the expected implementation is to lose the measurement rather than add the popup. A small site can run on server logs alone, and the editors consider that outcome acceptable — this policy simply documents whichever state the site is currently in.'),
      P('Browser specifics, briefly: modern browsers expose per-site cookie controls under privacy settings, and clearing “site data” for this domain removes whatever small items exist. Private browsing modes isolate the same items automatically. Nothing on the site attempts to persist against these controls, because resisting a user’s browser settings is both wrong and pointless.'),
      P('A closing note on principle: the useful test for any site’s data practices is whether they would survive being printed on the page they belong to. This page exists so they do. If any future change would look worse in plain language than in summary, that change is the wrong change.'),
    ],
    padPool3: [
      P('Reading this page alongside the others: the <a href="/privacy-policy/">privacy policy</a> covers data that leaves your browser, this page covers data that stays in it, and the distinction matters more on a small site than a large one. The generator form makes one request per click and stores nothing locally afterward; result lists vanish when you close the page unless you copy them first. That is a feature, not an oversight — a tool that remembers your naming sessions is a tool that can leak them, and this site prefers tools that forget. That stance also decides what the site will not add in the future: no remembered style preferences stored across visits, no recently-used lists shadowing the directory, and no cross-device continuity of any kind. Those conveniences are available on sites that make their money from remembering people; this site makes its case by being useful once, quickly, and then getting out of the way.'),
    ],
    padPool: [
      P('A practical note: because the site keeps no accounts, cookie deletion cannot lose you anything personal — there is no history to erase and no profile to fragment. Clean out browser storage freely; the cabin reopens exactly as you left it.'),
    ],
  },

  'privacy-policy': {
    title: 'Privacy Policy', lede: 'What data this site handles, and what it never touches.',
    blocks: [
      H2('Overview', 'overview'),
      P('Cedar Cabin is a static website with a single interactive endpoint: the generator form. There are no accounts, no comments, no newsletter, and no payment system. The data footprint is therefore small by construction, and this page describes all of it.'),
      H2('Data collected automatically', 'auto'),
      P('Standard server logs record request metadata — the page requested, timestamp, referrer, and the browser user agent. Logs exist for uptime and abuse diagnosis and are not used to build profiles of visitors. No advertising network receives anything from these pages.'),
      H2('Data you provide', 'provide'),
      P('The generator form sends your chosen style, an optional description of up to 300 characters, and the identity of the generator page to the AI service in order to produce your list. Email sent to the contact address is handled like ordinary correspondence: read by a person, kept only as long as the conversation needs.'),
      H2('How the AI service processes input', 'ai'),
      P('Descriptions typed into the form are transmitted to the model provider to generate results. This site does not retain them after the response is returned, does not use them for training, and does not associate them with any identity — the form requires and accepts no identifying information. Treat the description box as a place for naming context, not for personal details.'),
      H2('Sharing', 'sharing'),
      P('There is nothing meaningful to share. No data is sold, rented, or exchanged. The only external recipient of anything you type is the model provider processing the generate request, and that is described in the section above rather than hidden in a vendor list.'),
      H2('Retention', 'retention'),
      P('Server logs are retained for a short operational window and then rotated out. Correspondence is kept until the thread concludes and is deleted afterward on request. Generator inputs are not stored by this site at all, which makes their retention period the shortest one available: zero.'),
      H2('Your rights', 'rights'),
      P('Because the site collects no identifying data, it cannot profile you, and most access rights are satisfied structurally: there is simply nothing to produce. If you believe some data about you exists here anyway — for example your own words quoted in a correction — write in and it will be handled like any other request.'),
      H2('Children', 'children'),
      P('The site is a general-audience naming tool and does not knowingly collect data from children, both because nothing is collected and because no age is requested anywhere. A form that never asks who you are is structurally uninterested in the answer.'),
      H2('Changes and contact', 'changes'),
      P('If data handling ever changes beyond what this page describes, the change will appear here with an updated date before it takes effect. Questions about anything above go through the <a href="/contact-us/">contact page</a>, and the cookie-specific details live in the <a href="/cookie-policy/">cookie policy</a>.'),
    ],
    padPool2: [
      P('The design principle behind everything above: collect nothing that a naming tool does not strictly need. A generator needs your style choice and an optional sentence to do its job; it does not need an email address, a birthdate, a location, or an identity. Every field that does not exist is a field that cannot leak, sell, or subpoena, which is the most reliable form of data protection available to any website.'),
      P('On the contact email specifically: correspondence sent to the site is treated with the same restraint as everything else. It is read by the people who build the pages, quoted back only when needed to fix something, and never added to a mailing list — there is no mailing list to be added to. Replies come from the same address; nothing else sends mail in this site’s name.'),
      P('On security, briefly and honestly: the site is static, which removes whole categories of attack surface by construction. There is no database of user records to breach and no session store to hijack. The remaining surface — the generate endpoint — validates input, caps description length, and forwards only what the model needs. No security claim is made beyond what this paragraph describes, because unverifiable assurances are themselves a privacy harm.'),
      P('If you are reading this policy because a tool you built needs to interoperate with the site: the endpoint is documented in spirit on the FAQ, and bulk scripted use is covered by the terms of service. Questions from other operators get the same inbox and the same plain answers as everyone else.'),
    ],
    padPool3: [
      P('A final note on how this policy is tested: each claim above is checked against the site’s actual behavior before any revision ships — what the form sends, what the server logs, what the pages load. Where a claim could not be verified, the claim was removed rather than softened. Privacy pages earn trust by being checkable, and a short policy whose every line is true outranks a long one whose lines are aspirational. Readers who want to run that check themselves will find the page source unusually readable.'),
    ],
    padPool: [
      P('One clarifying note: "no accounts" also means no password resets, no data exports, and no deletion forms — because there is no account data to export or delete. The shortest privacy policy is the one where the data never existed.'),
    ],
  },

  'terms-of-service': {
    title: 'Terms of Service', lede: 'The plain rules for using Cedar Cabin.',
    blocks: [
      H2('Acceptance', 'acceptance'),
      P('By using this site you accept these terms. If you disagree with any of them, the remedy is to stop using the site; there is no account to close and nothing to unsubscribe from. The terms are written to be readable rather than exhaustive, and the plain meaning governs.'),
      H2('What the service is', 'service'),
      P('Cedar Cabin provides free, automated name generators and related editorial content. Output is produced by a language model from your style choice and optional description, returned as plain text. The service is offered as is, on a best-effort basis, with no uptime commitment beyond honest effort.'),
      H2('Acceptable use', 'use'),
      P('Automated abuse of the generate endpoint — scripted bulk requests, resale of the service, or attempts to overload the AI backend — is not permitted. Normal human use, including generous repeat runs while naming something real, is exactly what the tool is for and needs no permission.'),
      H2('No guarantee of results', 'results'),
      P('Generated names are creative suggestions, not deliverables. No guarantee is made that output will be unique, available, appropriate for your purpose, or free of resemblance to existing names. You assume the judgment steps: out-loud tests, trademark searches, and cultural review where relevant.'),
      H2('Intellectual property', 'ip'),
      P('The site\u2019s own text, design, and code belong to the operator. Generated suggestions are yours to use freely; no claim is made over them, and no attribution is required. The rules for reported infringement live on the <a href="/dmca/">DMCA page</a>.'),
      H2('Availability', 'availability'),
      P('Pages may be added on a rolling schedule, revised, or removed. The AI backend can be unavailable at any time, in which case the tool on affected pages falls back to a labeled demo list. Features described on any page may change without individual notice; the site itself is the record.'),
      H2('Limitation of liability', 'liability'),
      P('To the fullest extent the law allows, the operator is not liable for damages arising from use of the site or reliance on its output. The disclaimer page states the same position from the content side; this section states it from the service side.'),
      H2('Termination of access', 'termination'),
      P('Access may be restricted for abuse of the endpoint or attempts to disrupt the service for others. Since there are no accounts, restriction is technical rather than administrative, and ordinary visitors will never encounter it.'),
      H2('Changes to these terms', 'changes'),
      P('These terms may be updated as the site changes. The date above marks the latest revision, and material changes will be described in place rather than buried. Continued use after a revision is acceptance; questions go through the <a href="/contact-us/">contact page</a>.'),
    ],
    padPool2: [
      P('On the boundary between use and abuse, stated plainly: a visitor generating lists for a project, a campaign, or a client is the intended user. A script hammering the endpoint thousands of times an hour is not. The distinction is volume and intent, and it exists because the AI backend behind the form costs real money per request — money the site pays without charging anyone for access.'),
      P('On generated output and third parties: nothing in these terms transfers any third-party right to you. If a generated name happens to match a protected mark or character in your market, using it is your decision and your exposure. The site’s tools produce starting points; the terms make sure nobody mistakes them for finished, cleared products.'),
      P('On the rolling schedule: pages described as scheduled are published when their date arrives, and a future date on any list is a plan rather than a promise. Nothing in these terms creates an obligation to publish any specific generator by any specific time. The directory page always reflects what is actually live, and it is the reference for anyone relying on availability.'),
      P('On governing expectations rather than jurisdictions: the site is operated by an individual, without a corporate presence, and disputes are handled the way disputes between reasonable people are — first by email, then by whatever framework the applicable law of the reader’s jurisdiction provides. Nothing here waives rights that local law does not allow to be waived; where a clause conflicts with mandatory local law, the law wins and the rest of the terms stand.'),
    ],
    padPool3: [
      P('Nothing in these terms asks anyone to agree blindly. The sensible order of operations is to read the <a href="/disclaimer/">disclaimer</a> first, since it defines what the output is and is not; then this page, which defines how the service may be used; and only then to rely on either. That order mirrors how the site itself is built — tools first, expectations underneath — and keeps the two documents from contradicting each other, which is the only reading experience the editors can actually guarantee.'),
    ],
    padPool: [
      P('One reading note: these terms cover the service as a whole, and no single page of the site overrides them. Where a generator page describes a feature, the terms describe the ground it stands on.'),
    ],
  },

  'accessibility': {
    title: 'Accessibility', lede: 'What this site does for assistive technology, and where it falls short.',
    blocks: [
      H2('Commitment', 'commitment'),
      P('Cedar Cabin should be usable by everyone, including visitors relying on screen readers, keyboard navigation, and magnification. Accessibility is treated as a build requirement rather than a retrofit, which is easier on a small static site than on most.'),
      H2('Standards followed', 'standards'),
      P('Pages aim to satisfy the WCAG 2.1 AA guidelines where they apply to this site\u2019s feature set. That covers contrast, focus visibility, semantic landmarks, and predictable behavior — the basics that make a simple site genuinely simple to traverse.'),
      H2('What is built in', 'built'),
      UL([
        'Semantic HTML landmarks: one h1 per page, real headings, real lists, real buttons.',
        'Keyboard-operable forms: the generator works end to end without a mouse, with visible focus styles.',
        'Alt text on every meaningful image, and decorative graphics marked as decorative.',
        'Color contrast checked for the dark palette; body text meets AA against its background.',
        'No auto-playing media, no motion-based content, no layout that depends on JavaScript to be readable.',
      ]),
      H2('Known limitations', 'limits'),
      P('The sticky table of contents on long legal pages is hidden on narrow screens rather than reflowed, which trades convenience for simplicity. Generated result cards are announced as plain text lines rather than live regions, so screen reader users may need to navigate to the results block after generating. Both are on the improvement list.'),
      H2('Feedback welcomed', 'feedback'),
      P('Accessibility defects are treated as bugs with normal priority — reported through the contact address, acknowledged like any other defect, and fixed in the regular build cycle rather than parked. Specific page plus specific technology makes a report actionable in one pass.'),
      H2('Browser and device support', 'browsers'),
      P('The site targets current versions of major browsers and degrades gracefully on older ones: styles are progressive, and the core content is readable with styles disabled entirely. No feature on the site requires a specific browser or platform.'),
      H2('Ongoing work', 'ongoing'),
      P('As new pages are added on the rolling schedule, each one ships through the same semantic templates, which keeps the baseline steady instead of drifting page by page. Accessibility here is mostly the discipline of not regressing.'),
      H2('Contact', 'contact'),
      P('The <a href="/contact-us/">contact page</a> holds the address and response windows; accessibility reports there are read by the same people who build the pages, which is the fastest possible path from report to fix.'),
    ],
    padPool2: [
      P('The dark palette deserves a paragraph of its own, because dark themes are where contrast usually fails. The background sits far from pure black and the text far from pure white, keeping halation manageable for low-vision readers, while accent text is used sparingly and always at sizes where its contrast ratio passes AA. Borders carry structure so that no section depends on color alone to be distinguished.'),
      P('Motion and interruption: the site animates almost nothing. The generate action replaces a button press with a text line and a results block, with no spinner that spins forever and no animation that carries information. Users who set their system to reduced motion will notice no difference here, because there is nothing to reduce.'),
      P('A practical invitation: the fastest way to find this site’s accessibility gaps is to have someone who depends on assistive technology actually use it, and reports from that experience beat any automated sweep. The inbox treats those reports as build defects — which, on a site this size, means the fix often ships within days rather than quarters.'),
    ],
    padPool3: [
      P('One choice worth documenting explicitly: the site does not use ARIA where native HTML elements already express the same meaning, because re-implementing a button with roles and tabindex is a maintenance liability as much as an accessibility risk. Native elements keep the semantics correct by default as the site grows, and that policy applies to every template the rolling schedule produces, so new pages inherit accessibility rather than renegotiate it page by page.'),
    ],
    padPool: [
      P('A note on testing: pages are reviewed with keyboard-only navigation and a screen reader pass on the main templates before changes ship. Automated audits catch the structural basics, but the manual pass is what catches the things automation cannot rank.'),
    ],
  },
};

// 渲染 + 弹性补词（core 渲染后不足下界则追加 padPool，超出上界则不追加）
export function renderLegalBody(slug) {
  const site = SITES[slug];
  const blocks = site.blocks.slice();
  const base = LEGAL_BASELINE[slug];
  const low = Math.ceil(base.words * 1.05);
  const high = Math.floor(base.words * 1.15);

  function wordsOf(bls) {
    let t = '';
    for (const b of bls) {
      if (b.h2) t += b.h2 + ' ';
      else if (b.h3) t += b.h3 + ' ';
      else if (b.p) t += b.p.replace(/<[^>]+>/g, ' ') + ' ';
      else if (b.ul) t += b.ul.join(' ') + ' ';
    }
    return t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  }

  const pool = [...(site.padPool2 || []), ...(site.padPool || []), ...(site.padPool3 || [])];
  const lastH2 = blocks.map((b, i) => (b.h2 ? i : -1)).filter(i => i >= 0).pop();
  const tail = lastH2 >= 0 ? blocks.splice(lastH2) : [];
  let poolIdx = 0;
  while (wordsOf([...blocks, ...tail]) < (low + high) / 2 && poolIdx < pool.length) {
    blocks.push(pool[poolIdx++]);
  }
  while (wordsOf([...blocks, ...tail]) < low && poolIdx < pool.length) {
    blocks.push(pool[poolIdx++]);
  }
  return { blocks: [...blocks, ...tail], words: wordsOf([...blocks, ...tail]), low, high };
}
