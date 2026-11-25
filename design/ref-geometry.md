# Hushkite 参考站几何提取（只取几何，不取色值/类名/文案）

提取时间：2026-11-25。以下参数作为 Cedar Cabin 首页与工具页布局几何的唯一参考来源。

## 首页（ref-home.html 内联 CSS）

| 区块 | 几何参数 |
|---|---|
| hero | 双列 grid `1fr 1fr`，min-height 90vh，底部圆角 `0 0 40px 40px`，overflow hidden |
| hero badge | pill（999px 圆角），上下 6px 左右 16px，12px 字号 600 字重，letter-spacing 0.08em 大写 |
| hero 副文案 | 17px / line-height 1.7 / max-width 420px / 下边距 36px |
| hero 主按钮 | padding 14px 28px，12px 圆角，15px 字号 700 |
| hero 示例卡网格 | 2×2，gap 14px，max-width 380px；卡 16px 圆角，padding 20px 16px，细边框，居中文本，hover 过渡 0.25s |
| section 标签 | pill 999px，4px 14px，12px 700 大写 |
| 分类网格 | 3 列，gap 20px；卡 20px 圆角，padding 28px 24px，细边框 |
| featured 横滚条 | flex 横向滚动；chip 14px 圆角，padding 16px 20px，min-width 180px |
| fresh posts 网格 | 3 列，gap 22px，上边距 40px；卡 18px 圆角，overflow hidden |
| editors 网格 | 4 列，gap 18px，上边距 40px；卡 20px 圆角 padding 28px 22px 纵向居中；头像 72px 圆形 object-fit cover |
| interest tags 容器 | 24px 圆角，padding 36px 40px，上边距 40px；tag pill 8px 18px，13px 600，1.5px 边框 |
| section 纵向间距 | 上边距 40px 一族；stats 条 margin 20px 30px、28px 40px padding、20px 圆角 |
| 断点 | 900px（hero 单列、网格降 2 列）、580px（全部单列） |

## 工具页表单（wp-coder style-90.css）

| 部件 | 几何参数 |
|---|---|
| 表单容器 | max-width 800px，margin 0 auto，padding 20px，圆角 12px |
| label | 16px，下边距 8px |
| hint | 14px 斜体，下边距 15px |
| textarea | 宽 100%，padding 15px，圆角 8px，min-height 100px，resize vertical |
| 选项行 | flex 横排，gap 15px；按钮 flex:1，padding 12px，圆角 8px |
| 生成按钮 | 全宽，padding 15px，圆角 8px，18px 字号，上下 margin 20px |
| loading | 居中文本，默认隐藏 |
| 结果卡 | 堆叠卡，padding 15px，12px 下边距，8px 圆角，细边框 |

## 复刻映射到 Cedar Cabin（Cedar 参数 = 参考几何 + fingerprint 微调）

- hero：split 双列、底部 40px 圆角、badge pill、示例名链接卡 2×2（约 380px）
- name-types：3 列网格 gap 20px（D5 第 2 段）
- featured strip：横滚 chip（min-width ~180px）
- fresh posts：3 列 gap 22px
- editors：2 位编辑卡（72px 圆头像）
- interests：pill 容器
- 断点沿用 900 / 580px
- 表单容器：~760px 居中（由 seed 决定，800px 家族），12px 圆角，textarea min-height 100px，4 chip 横排 flex gap ~14px flex:1，全宽按钮，居中 loading
