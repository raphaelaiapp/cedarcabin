# Name Generator pSEO 站 · 交付主 Prompt（最终实测版 v3）— Cedar Cabin 存档

> 本文件是站群主 prompt v3 的本站存档，变量区已按 Cedar Cabin 实际取值填写。下一站复制本文件、只改变量区。早期版本中的「不得用 emoji」「插画头像」「1050–1250 词」「法务页 ±8%」「Header 两行菜单」等口径全部作废，以本版为准。

---

【变量区 · Cedar Cabin 实际取值】

```text
DOMAIN         = https://www.cedarcabin.cloud/
BRAND          = Cedar Cabin
CSV_PATH       = /Users/nana/Downloads/csv_splits_30/names_10.csv
SITE_LANG      = en
FIRST_BATCH    = 88
LAUNCH_DATE    = 2026-11-25

REF_HOME_URL   = https://www.hushkite.com/
REF_TOOL_URL   = https://www.hushkite.com/random-witch-name-generator/

EDITOR_NAMES        = Ruth Abbott | Victor Hale
EDITOR_INTROS       = （agent 生成：仅职责与边界，Ruth 管 Business+People，Victor 管 Creative+Fantasy & Gaming）
EDITOR_CATEGORY_RULE = 每位作者恰好负责 2 个分类；4 类不重叠、不遗漏
EDITOR_AVATARS      = （agent 生成：2 张无水印摄影风格 JPEG，hash 文件名，alt="Portrait of <name>"）
ADSENSE_PUB_ID      = （留空，不生成 ads.txt，审计走 omitted 分支）
```

【固定项 · 跨站共用】

```text
REGISTRY_PATH = /Users/nana/WorkBuddy AI/2026-11-05-14-10-59/valleydock-replica/sites-registry.json
```

---

## 一、输入与词表

1. 读 CSV_PATH：可能是 UTF-8 BOM、CRLF、中文表头「词,分类」或英文表头「keyword,category」。先剥 BOM / BOM+CRLF，逐行校验，每行格式是「关键词,分类」，逗号为英文半角。**引号内半角逗号（如 `"Surnames, Family & Noble"`）必须实测解析正确。**
2. 校验：分类数必须等于 4，不是 4 就停下报错；slug 由关键词生成；重复 slug、空行、非法字符为硬错误；成人向 / 赌博 / 违法 / 伪造类词写入 BANNED_SLUGS 恒定拒绝。本站站主确认：疑似违禁词（retarded / submissive / spanish-gang / mafia-organization / yakuza / communist / soviet）**全部保留**。
3. 源表按分类成块排列。用 round-robin 交错重排（保留每类内部原顺序，每轮从每类取 1 条）。输出 `content/topics.csv` 与 `content/generators.json`。
4. 首批取交错后的前 `min(FIRST_BATCH, 总条数)` 条，`publishAt = 2000-01-01T00:00:00Z`；其余从 LAUNCH_DATE 次日起按每天 2 条、UTC 02:00 排期，末尾一律带 Z。`content/release-calendar.csv` 是报表不是输入。
5. **上线日锚点**：排期起点必须等于真实上线日。跨日后再构建会自然放出当天到期条目；若晚部署，先改锚点再重跑 `npm run topics`。

## 二、架构契约

1. 目录：`content/ scripts/ src/ functions/api/ public/ .github/workflows/ design/`。`package.json` 只有 `build / topics / schedule / preview:html / dev` 脚本，`dependencies` 为空。
2. `scripts/build.mjs`：按 `publishAt` 构建时过滤；支持 `BUILD_TIME` 环境变量覆盖，非法值报错退出 1。未到期条目不生成 HTML、不进 sitemap / RSS / 首页 / 分类页 / 目录 / 作者页。`site.domain` 不带尾斜杠。
3. **静态资源版本化**：`assetVersion = sha256(cssText + '\0' + jsText).slice(0,12)`；HTML 两处引用写 `?v=`；`build-report.json` 记录该值。banner/头像用内容 hash 文件名。
4. 目录页：每页 24 张，第 1 页 `/ai-generators/`，第 N 页 `/ai-generators/page/N/`；self-canonical + rel=prev/next；sitemap 收录所有分页。
5. `functions/api/generate.js`：OpenRouter 服务端代理。密钥只在加密环境变量；前端只传 `slug / style / description`；服务端查 catalog 校验 slug 与 style 白名单；描述上限 300；20 秒超时；`reasoning: { effort: "low" }` 且 `max_tokens >= 800`。未配置 key 返回 503。
6. `functions/_middleware.js`：未到期 slug 404 + `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store`；退役 slug 410 + 同样两个头；正常页面不带 X-Robots-Tag；不拦截 `/ads.txt`。
7. `.github/workflows/scheduled-publish.yml`：UTC 03:17 cron；检查过去 36 小时到期条目，有才 POST `secrets.DEPLOY_HOOK_URL`；`workflow_dispatch` 无条件触发；Secret 缺失 `exit 1`。
8. `wrangler.toml`：`pages_build_output_dir = "dist"`；`[vars].OPENROUTER_MODEL = "z-ai/glm-5.3-flash"`；密钥绝不写进仓库。
9. `scripts/plan-schedule.mjs`：默认排在现有排期最后一天的下一天；`--force` 抬升 `--live`；`--start` 为今天或过去时 warning；每次先写 `content/generators.backup.json`。
10. 所有静态文件唯一来源是 `public/`；产物含 robots.txt、sitemap.xml、rss.xml、404.html、`_headers`、`_redirects`、build-report.json，以及 git 可跟踪的 `src/catalog.mjs` 与 `functions/schedule.js`。
11. 至少 4 份自包含离线预览（首页/工具页/目录页/法务页），内联 CSS、JS、图片，工具页 demo 模式不调 OpenRouter。

## 三、差异化硬机制

1. 先读 REGISTRY_PATH（不存在则创建空数组）。
2. 用 DOMAIN + BRAND 做确定性 FNV-1a，派生 `design/fingerprint.json`，12 维：D1 dark-night（深海军蓝炭灰底 + 暖灯强调，明度/中性比与已建站不同）；D2 all-sans 全系统字体栈；D3 mid-radius-framed-flat（中等圆角+有框+纯平，hero 底部 40px）；D4 dense-4；D5 六段几何 `hero → name types → featured strip → fresh posts → editors → interest tags`（复刻参考站）；D6 分组折叠+卡片网格（每卡标题+描述）；D7 tool-top-longread（相关生成器在文章最底部）；D8 彩色主题 emoji（`<span class="emoji-icon">`，按词根映射族，每族 4 个不同色 emoji，首页 ≥8 种；禁单色 SVG/外链图标库/渐变光晕）；D9 恰好 5 个主题 h2 + 1 对比表 + 5 FAQ + 神话开场 + 7 内链 +「5 names per click」恰好一次 + 正文 1200–1500 词；D10 编号卡纯文本；D11 图形标+字标，favicon 与 apple-touch-icon 同源；D12 固定 2 位具名编辑（各 2 类）+ 摄影风格头像 + 法务页左 sticky TOC。
3. 与 registry 每站比较：≥6 维不同，且 D1/D5/D7 中 ≥2 维不同；不满足换 seed 重算，最多 8 次；仍不满足停下报错。
4. 参考站只取布局几何：hero 形态与圆角、区块叠加、卡片圆角/padding/hover、栅格断点、表单容器宽/label+hint/textarea 高度/选项横排/按钮与 loading。色值、类名、文案、logo 一律不取。
5. 所有 CSS、模板、文案、组件类名由 fingerprint 参数化生成；禁止复制已建站任何资产；清理候选池保持数组长度与索引不变。
6. 输出 `design/diff-report.md`。
7. 收尾把本站追加进 REGISTRY_PATH（锁内重读-派生-追加-写回）；不在项目仓库内则提醒站主去 registry 目录 commit。

## 四、内容契约

1. 每分类 4 个 style 选项、systemPrompt、promptTemplate、placeholder、用途说明、FAQ 引导语。输出纯文本、每行一个、`Name (Specialty)`。四个 style id 固定 `grounded / luminous / weathered / oblique`，API 只认 id；展示名/图标可定制不得改 id。
2. 图标与选项名按 generator 定制；工具页 4 个 style 同主题不同色 emoji；跨页 4 名称组合不重复；4 chip 单行横排、等高、长标签换行。
3. 工具页正文 1200–1500 词，恰好 5 个主题 h2（工作原理→四种形态→示例名清单→对比+使用场景→收尾），每槽 2 个等价说法按 hash 选；第三 h2 后 10 条示例名 `<ul>`；著名作品/神话开场；第二人称。
4. 禁止填充段落：深度来自分类 EXTRA + MORE 主题专属模块；disclaimer 恒为正文最后元素，其后只接作者卡和底部相关卡片。
5. 7 个内链锚文本必须是具体工具名；只链已发布页面；hero 示例名可点。
6. 相关生成器：文章最底部 4 张 related card，同分类优先；卡片描述独立。
7. 卡片描述：`cardDescription(item)` 确定性生成，全部条目全局唯一，禁止通用模板句。
8. 9 个法务页：about-us / contact-us / faq / disclaimer / dmca / cookie-policy / privacy-policy / terms-of-service / accessibility。左 sticky TOC + 单栏长文，顶部留白 56px、TOC 与正文 64px。**h2/h3 数量与参考站基线完全一致；词数 1.05–1.15×。** Last updated 在站主时间窗（2026-09-16 至 2026-11-19）。About 的 Meet Our Team 链接两个 author 页。
9. 主体口径：免责声明页面级通用措辞，不写「我/本人/笔者」，无运营者姓名/头衔/资格/背书/评价；不虚构身份；YMYL 从严。
10. 署名体系：固定 2 位编辑各 2 类；每位 1 个 `/author/<slug>/` 页只列自己 2 类；页头 `Editor · 2 categories`；首页 team 卡、About、Footer 各一条链接。
11. 头像：2 张无水印摄影风格 JPEG，hash 文件名登记 `editor-avatars.json`；alt=`Portrait of <name>`；前台禁「Illustrated portrait」「not a photograph」。
12. Header 单行 pill menu：`Home / Business / Creative / People / Fantasy & Gaming / About`；无第二行 utility row；无 `All generators`；路径感知高亮（工具页/法务页无高亮）。Footer 四栏：Explore / Policies / Editors / 品牌说明。banner 深蓝底抽象卡片、左半同色系渐变、无水印无可读文字。
13. 前台不暴露排期机制。
14. 内页容器居中：`max-width` 配 `margin: 0 auto`；作者页头、法务页标题与 lede 居中。

## 五、验收

1. `node --check` 全部脚本；`npm run build`；`BUILD_TIME=排期末尾+1天 npm run build` 模拟全量上线；非法 BUILD_TIME 报错退出 1。
2. 写 `scripts/audit.mjs` 并实际运行，**51/51 PASS**（死链、未发布链接、sitemap、h1、title/description、canonical、JSON-LD、资源、X-Robots-Tag、assetVersion 重算、ads.txt、middleware 分支、首页 emoji 数量与种类、六段顺序、banner hash、Header 单行与路径感知高亮、正文词数/5 h2/disclaimer 位置/相关卡 4 张/描述唯一、About 链接作者、头像 hash jpg、9 法务页基线与词数、Last updated 窗口、TOC 间距、分页、Footer）。
3. 写 `scripts/online-audit.mjs <base URL>` 并实际跑：sitemap 全量 200；线上 CSS/JS 逐字节比对；域名归一一跳；ads.txt 判读；404/410 状态与头；POST /api/generate 返回 5 行（未配 key 时 503 判读）。线上脚本只写 `content/online-audit.json`。
4. 直接 import middleware 测试：未到期 404、退役 410、正常路径与 /ads.txt 200 无 X-Robots-Tag。
5. 无头浏览器实拍：首页/工具页/About/分类页/作者页/相关卡片区，确认 Header 单行、Home 不常亮、TOC 不顶、4 chip 单行、banner 标题可读、disclaimer 后无填充、头像无插画说明。
6. 产出 `AUDIT.md`（脚本生成，逐项实测数字）。

## 六、交付物

1. 可运行项目 + 一次本地 commit（不替站主 Push）。手册写清：Push 只是触发器；改代码 Commit+Push，改环境变量 Retry deployment；无凭据走 GitHub Desktop。
2. 中文 HTML 手册：`DEPLOY-BRAND.html`（Pages vs Workers 红线、key 配置与 503 判读、域名绑定与归一）、`SCHEDULE-GUIDE.html`（排期、Deploy Hook、Actions Secrets 空列表正常、60 天无活动风险）、`README.md`。
3. `design/fingerprint.json`、`design/diff-report.md`、registry 登记、`AUDIT.md`、全部离线预览、本文件。
4. `DEPLOY-BRAND.html` 写明：先绑 www 再绑 apex；补绑 www 前禁止加 apex→www 301；动手前截图 DNS Records；绑完全量遍历 sitemap。
5. 域名归一：www 唯一主版本；apex 301 到 www 只用 Cloudflare Redirect Rules `(http.host eq "apex")` → `concat("https://www.<domain>", http.request.uri.path)` 且保留查询串、规则置顶；不用 `_redirects`；GSC 网域资源，只提交 www sitemap。

## 七、禁止事项

- 不引入 npm 依赖、不引入多语言路由、不把密钥写进任何文件。
- 不读取/复制已建站代码、CSS、类名、文案、头像、法务成文。
- 不用单色几何 SVG 冒充彩色 emoji；不回退 no-emoji；不引入外链图标库或渐变光晕。
- Header 不做两行；不放 `All generators`；Home 不常亮。
- 不写通用填充段落；disclaimer 后不接正文；相关卡不放表单上方。
- 不用泛化锚文本；不用统一卡片描述；作者页卡片必须带描述。
- 不写插画头像说明；不虚构资质、资历、背书、评价或具名审核人。
- 前台不暴露排期机制；不往 `dist/` 直接写文件；不手改生成物；不把展示名写进 radio value 或 API 白名单。
- Footer 不重复同一作者多条链接；不合并两位编辑；不让任何一位声明覆盖全部分类。
- 不因工具数量不足放宽 YMYL 标准。
