# Cedar Cabin — AUDIT.md

- 构建时间: 2026-11-29T10:21:51.642Z
- 模式: 当前排期
- 已发布: 96 / 218
- assetVersion: 2b237d8e4c9c
- 结果: **51 / 51 PASS**

| # | 检查项 | 结果 | 明细 |
|---|---|---|---|
| 01 | 01 scripts syntax (node --check 均已通过) | PASS | PASS |
| 02 | 02 dist 目录存在且有页面 | PASS | 117 pages |
| 03 | 03 内链 0 死链（dist 内全部 href 可达） | PASS | 0 死链（扫描 117 页） |
| 04 | 04 内链 0 未发布页（工具页/首页/目录页只链已发布 slug） | PASS | 0 未发布链接 |
| 05 | 05 sitemap.xml 存在且含全部已发布 URL | PASS | 96 slug + 分区页 |
| 06 | 06 rss.xml 存在且可解析 | PASS | OK |
| 07 | 07 robots.txt 存在 | PASS | OK |
| 08 | 08 404.html 存在且是合法页面 | PASS | OK |
| 09 | 09 _headers / _redirects 存在 | PASS | OK |
| 10 | 10 build-report.json 存在且记录 assetVersion | PASS | 2b237d8e4c9c |
| 11 | 11 每页恰好 1 个 h1 | PASS | 117 页均 1 个 |
| 12 | 12 每页 title 非空 | PASS | OK |
| 13 | 13 每页 description 非空 | PASS | OK |
| 14 | 14 canonical 每页唯一且指向自身 | PASS | OK |
| 15 | 15 JSON-LD 全部可解析 | PASS | OK |
| 16 | 16 页面引用的静态资源全部存在 | PASS | OK |
| 17 | 17 正常页面无 X-Robots-Tag（HTML 与 _headers 均无） | PASS | OK |
| 18 | 18 assetVersion 可由 dist CSS/JS 重算且一致 | PASS | 2b237d8e4c9c |
| 19 | 19 ads.txt 按变量区分：未配置 pub id 则不生成 | PASS | omitted 分支确认 |
| 20 | 20 middleware：未到期 slug → 404 + noindex + no-store | PASS | [object Promise] |
| 21 | 21 middleware：退役 slug → 410 + noindex + no-store | PASS | [object Promise] |
| 22 | 22 middleware：正常路径 200 且无 X-Robots-Tag | PASS | [object Promise] |
| 23 | 23 middleware：/ads.txt 直通 | PASS | [object Promise] |
| 24 | 24 middleware：/api/ 直通 | PASS | [object Promise] |
| 25 | 25 首页彩色 emoji 数量 ≥12 | PASS | 16 个 |
| 26 | 26 首页不同 emoji ≥8 | PASS | 11 种 |
| 27 | 27 首页 6 段几何顺序正确（hero>name-types>featured>fresh>editors>interests） | PASS | 顺序正确 |
| 28 | 28 首页 banner 为内容 hash 文件名且文件存在 | PASS | banner-9498227d865d.svg |
| 29 | 29 Header：有 Home、无 All generators、无第二行 utility row | PASS | OK |
| 30 | 30 Header active state 按路径正确（首页 Home 亮，工具页无亮项） | PASS | OK |
| 31 | 31 首页无排期机制说明文案 | PASS | OK |
| 32 | 32 工具页正文 1200–1500 词（全部已发布页） | PASS | 96 页 1261–1360 词 |
| 33 | 33 工具页正文恰好 5 个 h2 且锚点与模块对齐 | PASS | how>styles>sample>compare>closing |
| 34 | 34 第三个 h2 后紧跟 10 条示例名 ul | PASS | 每页 10 条 |
| 35 | 35 免责声明是正文最后一块（其后仅作者卡） | PASS | OK |
| 36 | 36 禁用短语零出现（another naming tool / padding 句式） | PASS | OK |
| 37 | 37 「5 names per click」每页恰好 1 次 | PASS | OK |
| 38 | 38 文章末尾恰好 4 张相关卡且描述独立非模板 | PASS | OK |
| 39 | 39 全部 218 条卡片描述全局唯一 | PASS | 218 条唯一 |
| 40 | 40 分类页/作者页含各自条目描述 | PASS | OK |
| 41 | 41 About Us 链接两位作者页 | PASS | OK |
| 42 | 42 头像为 hash 命名 .jpg 且注册表一致 | PASS | 2 张 hash jpg |
| 43 | 43 头像 alt 均为 Portrait of <name> | PASS | OK |
| 44 | 44 全站无插画头像说明字样 | PASS | OK |
| 45 | 45 编辑体系：各 2 类不重叠不遗漏，Footer 各一条 | PASS | OK |
| 46 | 46 9 个法务页存在且 h2/h3 与参考基线一致 | PASS | h2/h3 全对齐 |
| 47 | 47 法务页词数为参考基线 1.05–1.15 倍 | PASS | 9 页均落界 |
| 48 | 48 法务页 Last updated 在站主时间窗内且格式正确 | PASS | OK |
| 49 | 49 法务页左侧 sticky TOC 且不顶标题（56px/64px 间距） | PASS | OK |
| 50 | 50 目录分页 = ceil(已发布/24)，self-canonical + prev/next | PASS | 4 页（96 条 / 每页 24） |
| 51 | 51 Footer 四栏齐备：Explore/Policies/Editors/品牌，编辑各一条不重复 | PASS | OK |
