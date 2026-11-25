# Cedar Cabin — Name Generator pSEO 站（技术速查）

深蓝夜色 × 彩色 emoji × 6 段参考几何的 Name Generator 静态站。零 npm 依赖，纯 Node.js ESM + Cloudflare Pages Functions。

- 线上：<https://www.cedarcabin.cloud>
- 首次上线：读 `DEPLOY-BRAND.html`
- 排期维护：读 `SCHEDULE-GUIDE.html`
- 查重台账：`/Users/nana/WorkBuddy AI/2026-11-05-14-10-59/valleydock-replica/sites-registry.json`

## 常用命令

```bash
npm run topics      # CSV → 交错词表 + generators.json + release-calendar.csv
npm run fingerprint # 派生 12 维指纹 + registry 查重（--commit 时追加登记）
npm run build       # 构建到 dist/（BUILD_TIME=ISO 可覆盖当前时刻，非法值退出 1）
npm run schedule    # plan-schedule：--start YYYY-MM-DD / --force --live N
npm run audit       # 51 项全站静态审计（全量模拟后加 --full）
npm run preview:html # 生成 4 份自包含离线预览到 preview/
npm run dev         # wrangler pages dev dist
node scripts/online-audit.mjs https://www.cedarcabin.cloud  # 线上复核
```

## 目录速查

| 路径 | 内容 |
|---|---|
| `content/topics.csv` | 交错后的词表（218 条，4 分类） |
| `content/generators.json` | 主数据：slug/分类/publishAt |
| `content/release-calendar.csv` | 排期报表（非输入） |
| `scripts/build.mjs` | 构建编排（publishAt 过滤、assetVersion、catalog/schedule 产物） |
| `scripts/content.mjs` | 内容引擎：emoji 族、style 体系、卡片描述、文章生成 |
| `scripts/legal.mjs` | 9 法务页内容（对齐参考站 h2/h3 基线，词数 1.05–1.15×） |
| `src/catalog.mjs` | build 生成的 slug→publishAt 目录（git 跟踪） |
| `functions/_middleware.js` | 未到期 404 / 退役 410 + noindex + no-store；ads.txt 与 /api 直通 |
| `functions/api/generate.js` | OpenRouter 代理（白名单、300 字上限、20s 超时、无 key 503） |
| `functions/schedule.js` | build 生成的中间件数据 |
| `design/fingerprint.json` | 12 维设计指纹（seed 233207facaeb982a） |
| `design/diff-report.md` | 与 9 个已建站逐维查重报告 |
| `design/editor-avatars.json` | 头像 hash 注册表 |
| `preview/` | 4 份自包含离线预览（首页/工具/目录/法务） |

## 构建行为要点

- `BUILD_TIME` 环境变量可模拟任意时刻；非法值报错退出 1。
- `assetVersion = sha256(css + '\0' + js).slice(0,12)`；HTML 两处引用带 `?v=`；banner/头像用内容 hash 文件名。
- 首批 88 条 `publishAt=2000-01-01`；其余每天 2 条 UTC 02:00，锚点 2026-11-25 次日。
- ADSENSE_PUB_ID 留空 → 不生成 ads.txt（审计走 omitted 分支）。

## 手册

- `DEPLOY-BRAND.html`：Pages vs Workers 红线、key 配置与 503 判读、域名绑定与归一。
- `SCHEDULE-GUIDE.html`：Deploy Hook、Actions Secrets、60 天无活动风险。
- `AUDIT.md`：51 项审计实测结果（脚本生成，勿手改）。
- `PROMPT-MASTER.md`：本站交付主 prompt 存档。
