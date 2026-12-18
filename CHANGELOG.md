# 更新记录

- **1.23.0**（2026-12-18 固化硬边界第 18–20 条「真实办公软件仿真 + 强逻辑机制动画 + 无损防噪点渲染链路」+ 3 套机制动效入库，动效库扩至 **121 个**）：
  - **3 套强逻辑机制动效入库（`effects/` + `effects/index.json` + `references/catalog.md`）**：
    - `fx-multi-drop-ingest`（4 套 2× 真实办公软件界面逐拍透视登场 + 光标拖选 + 4 路带粒子发光 SVG 贝塞尔连线汇入 AI 上传框）；
    - `fx-cross-audit-radar`（三份真实文件并排青色激光横扫 + 红色发光逻辑连接线击穿口径冲突/断尾立项 + 放大锁定像素马赛克打码金额）；
    - `fx-slop-filter`（AI 黑话实时扫描拦截改写机：红线闸门逐个拦死空洞黑话，经流光箭头实时吐出硬核业务人话）。
  - **新增硬边界第 18–20 条并锁进代码门禁（`SKILL.md` / `AGENTS.md` / `references/orchestration.md` / `scripts/dms.py` / `scripts/render.mjs`）**：
    - **第 18 条（真实软件仿真 + 逻辑连接动画 + 入口/出口全链堵漏）**：
      - `dms.py scaffold` 新增最高优先级 `ui_scene` 与 `mechanism` 语义识别，自动在分镜草稿写 `_todo` 强制提示真实界面/机制动效，并移除 `cta` 中已禁用的 `fx-follow-card` 残留；
      - `dms.py direct`【机制可视化不足】由“全片有 1 个柱状图就放行”升级为**逐段硬查**；【语义模拟不到位】扩展为全行业通用真界面触发器（Word/Excel/PDF/合同/文件夹/飞书/微信群/千川/聚光/后台看板/订单/打码/代码/终端等）；【文字卡堆叠过度】将无图 `fx-conveyor-pages`、`fx-myth-fact`、`fx-before-after` 纳入纯文字卡统计，占比硬红线收紧至 `≤ 25%` 并拦截连续 2 段及以上纯文字卡；
    - **第 19 条（方位强对齐 + 行距与防裁切）**：口播明确说“左边/右边”时主画面须摆在对应半屏；双行色块主标题必须留出清晰行距不粘连；放大高光标签不切窗口左右沿、弹起叠卡不撞顶部进度条、卡片简介无尾行孤字；
    - **第 20 条（防噪点无损画质链路）**：`dms.py build` 人物抽帧默认升级为 `-q:v 1 -qmin 1`；`render.mjs` 与 `dms.py render` 原生新增 `--lossless-png` 无损 PNG 帧管道直压 H.264，彻底消除细小文档文字与肤色压缩噪点。
  - **全量同步**：同步更新 `SKILL.md`、`AGENTS.md`、`references/orchestration.md`、`references/components.md`、`references/catalog.md`、`README.md`、`CHANGELOG.md` 与 `package.json` 至 `v1.23.0`。

- **1.22.0**（2026-12-14 AI 封面黄金标准全面升级 + 活态连续翻页舞台引擎 `preset: "living-stage"` + 7 套 1:1 复刻高定动效模板入库，动效库扩至 **118 个**）：
  - **AI 自动生成封面黄金标准升级（`references/cover.md` + `scripts/dms_cover.py` + 3 张官方黄金样板入库）**：
    - 支持每期动态重选不同授权人物底图，适配任意客户与出镜者；
    - 新增人物「动作可控」双模式 `cover.ai_gen.pose_mode`：**`custom`**（100% 锁人脸五官/眼镜/特征痣与肤质，自由设定手势动作、穿搭与 3D 发光道具交互）与 **`preserve-pose`**（不设定新动作，保留原照姿势与服装，仅重构暗场电影级冷暖轮廓光、环境反光与完整封面包装）；
    - 固化「反套话爆款钩子公式」（禁用“掀桌子/杀疯了”等空词，必含痛点反差 + 流量大词 + 真实数字）与「先竖 3:4 质检零错字 → 双图锚定独立重排横版 4:3/16:9 同款穿搭」SOP；
    - 修复 `scripts/dms_cover.py` `ai-gen` 模式横版命名写死 `横版16比9` 的问题，改为自动按画幅输出 `封面_AI定制_横版4比3` 或 `横版16比9` 并拼装 `封面_总览.jpg`；沉淀 `参考样式_AI双版黄金样板_竖3比4.jpg`、`参考样式_AI双版黄金样板_横4比3.jpg`、`参考样式_AI双版黄金样板_总览.jpg` 入库。
  - **引擎级「活态连续舞台」升级（`engine/core.js` + `scripts/dms.py` + `examples/living-stage-demo.json`）**：
    - 新增全局永动底布 `globalBackdrop: "brand-wall"` 与一键预设 `preset: "living-stage"`，深炭黑斜排品牌水印墙跨段永不断裂，换客户仅改 `brand.wall`；
    - 新增 4 种连续翻页/形变转场：**`conveyor-left` / `conveyor-right` / `conveyor-up`**（底布静止连贯，前景页卡如画廊滑轨连续推进）与 **`stage-morph`**（同名 `share`/`persistId` 图层自动 FLIP 弹性缩移承接，新旧配角平滑侧滑进出）；
    - 新增 4 段联调范例 `examples/living-stage-demo.json`，通过 `dms.py lint` + `dms.py build` + `dms.py sweep` 29 帧 0 错误验证。
  - **1:1 复刻高定活态 7 件套动效全部过四画幅 `effect check` + `editcheck` 0 error / 0 warn 入库**：
    - `fx-kinetic-behind-title`（95% 全宽通栏波浪飘字从下往上/从左往右级联 + 失重漂浮 + 55% 超级巨字砸场，人物居中压字）、`fx-conveyor-pages`（水平连续翻页画廊滑轨）、`fx-stage-compare-morph`（单窗左缩变双窗实时对比）、`fx-poker-deck-fan`（3D 黑金发牌翻面与弧形手牌扇面）、`fx-receipt-ticker`（实拍热敏小票打印与贴纸）、`fx-chapter-rail`（顶部常驻章节导航进度条）、`fx-spatial-canvas-pan`（多平台延展与元素周期表逐格亮灯）；
    - 同步固化官方实演视频优先、全片大字号下限与全屏真人互动片尾等实战经验为硬边界第 16–17 条；
    - 同步重建 [effects/index.json](effects/index.json)（118 个动效）与 [references/catalog.md](references/catalog.md)（共 492 项：组件 40 · 动效库 118 · 原卡 334），生成展示总览 [assets/活态连续翻页_7件套样张.jpg](assets/活态连续翻页_7件套样张.jpg)，全面同步 `SKILL.md`、`AGENTS.md`、`README.md`、`CHANGELOG.md`、`package.json` 至 `v1.22.0`。

- **1.21.1**（2026-12-14 新增 6 套原创拟真交互语义动效入库，动效库扩至 **111 个**）：
  - 新增 6 套通过四画幅（16:9 / 4:3 / 3:4 / 9:16）`effect check` + `editcheck` 0 error / 0 warn 检验的语义动效：`fx-native-multimodal`（旧抽帧拼凑 vs 原生多模态融合对比）、`fx-persistent-loop`（`∞` 无穷大 24h 持久自主循环台）、`fx-video-rewind-scan`（1 小时超长视频快扫预警与物理倒带放大镜复查器）、`fx-agent-stuck-vs-loop`（传统 AI 做两步卡死停摆模拟终端）、`fx-math-branch-solver`（高难数学多路径自动回溯求解树）、`fx-quota-triple-ui`（ChatGPT Plus/Pro/Business 额度翻 3 倍加量不加价控制台）；
  - 同步重建 [effects/index.json](effects/index.json)（111 个动效）与 [references/catalog.md](references/catalog.md)（共 485 项：组件 40 · 动效库 111 · 原卡 334），并同步更新 `README.md`。

- **1.21.0**（2026-12-09 二次可编辑工程包新增「剪映专业版原生可编辑草稿」直出 + `--codec png` 无损轻量透明 `.mov`，剪映 11.9.3 实测全轨通过）：
  - **新增剪映原生草稿导出器（`scripts/dms_jianying.py` + `scripts/dms_export.py`）**：
    - `dms.py export` 在保留 Premiere / 达芬奇 FCP7 XML 的基础上，自动在交付包中生成 **`剪映草稿/<标题>_剪映草稿/`**（明文标准 `draft_content.json` + `draft_meta_info.json` + `draft_cover.jpg`，经剪映 11.9.3 实测直接加载全轨无报错）；
    - 自动编排全套独立可编辑轨道：**V0 隐藏备用纯口播原片**（点亮即可随时露出真人替换局部包装）、**V1 按 `timeline.json` 分镜精确切段的无字幕主画面**、**V2 分镜切段透明动效层**（存在透明 `.mov` 时自动上轨）、**A1 人声 / A2 音效 / A3 配乐独立 48kHz WAV 音轨**、**T1 中文 + T2 英文剪映原生可双击改字双语字幕轨**；
    - 随包生成便携式 **`一键导入剪映.bat`**（自动探测本机剪映草稿目录并重写所有素材为当前真实路径，工程包移动到任意盘符/电脑均不丢素材），同时为 `dms.py export` 新增 **`--install-jianying`** 与 **`--jianying-dir`** 参数支持导出即直装进剪映草稿库。
  - **升级透明动效层编码（`scripts/render.mjs` + `scripts/dms.py overlay`）**：
    - 新增 **`--codec png`**（无损 RGBA PNG-in-MOV，直接 `-c:v copy` 零重编码封装，剪映 11.9.3 实测 100% 透明不黑底且体积仅为 ProRes 4444 的 1/4），淘汰旧版文档对剪映推荐 `.webm` 的容易黑底做法。
  - **文档与版本同步**：`SKILL.md`、`AGENTS.md`、`README.md`、`CHANGELOG.md`、`package.json` 同步升级至 `v1.21.0`。

- **1.20.0**（2026-12-09 跨模型通用实拍图与视频节选取材体系 + 硬边界第 11–15 条代码级硬门禁 + 11 套原创 Canvas 2D / SVG 语义动效沉淀入库）：
  - **去掉“AI 视频生成”依赖，固化跨模型通用「联网找真实图片 + 视频节选」规则（`references/sourcing.md` / `SKILL.md` / `AGENTS.md` / `references/orchestration.md`）**：
    - 彻底不依赖任何模型自带的 AI 视频生成能力，保证 Claude / Codex / Antigravity / WorkBuddy / 豆包表现一致；
    - 新增「宏观 / 微观 / 科学 / 城市 / 抽象意象」三级取材链路：① 优先联网获取 **CC0 / 公有领域 / 官方 3–8 秒静音视频节选**（Pexels / Pixabay / Coverr / NASA / ESA / YouTube 官方频道）；② 其次使用 **Wikimedia Commons / NASA / 官方高清实拍图**配平滑推镜；③ 无合适实拍或网络受限时，**严禁退回文字卡片**，必须启用或现写高精 Canvas 2D / SVG 语义动画演活画面；所有外采素材统一登记进 `素材来源.json`。
  - **新增执行硬边界第 11–15 条并锁死进 `scripts/dms.py`（`lint` + `direct` 代码级硬拦截）**：
    - **第 11 条 · 反文字卡堆叠与反“大框小字”**：`direct` 新增 **【文字卡堆叠过度】**（泛用纯文字卡作主画面的段落占比硬封顶 `≤ 35%`）；`lint` 新增硬拦截 `number` 填入非数字空壳词（如 `CEO`/`AI`/`核心`/`H1`）；
    - **第 12 条 · 评论与长文截图完整无裁切**：`direct` 智能区分软件操作录屏与原文阅读截图（网友评论、AI 完整回答、公告长文），豁免原文 `fit: "contain"` 全图展示，并新增 **【原文截图裁切】** 拦截对原文图盲目施加 `zoom > 1.2`；
    - **第 13 条 · 开篇节奏与呼吸感（禁 1–2s 闪切）**：有真人首选第 0 秒真人直出 + 局部抠像背后巨字（`fx-depth-word` + `personFront: true`）；`lint` 硬拦无真人开篇纯标题段 `dur < 2.2s` 闪切消失；
    - **第 14 条 · 单行横排与工程防呆**：标题/标签能单行不换行、能横排不竖排；`lint` 硬拦引用顶层 `media` 表资源漏写 `@` 前缀（防渲染透明空白框）及 `glow-quote` 进矮框（`h ≤ 0.16`）未显式设 `size ≤ 28`；
    - **第 15 条 · 渲染前 24 帧接触表双重验收**：≥ 2 分钟长片跑 60fps 最终渲染前，必须先出 24 帧 `stills/contact.jpg`，Agent 逐帧目视查错后再交用户确认放行。
  - **新增 11 套高精语义动效入库（全过四画幅 `effect check` + `editcheck` 0 error / 0 warn，动效库增至 105 个）**：
    - `fx-venn-insight`、`fx-title-dock`、`fx-ai-wave-rise`、`fx-code-flow-live`、`fx-cosmos-science`、`fx-crutch-vs-engine`、`fx-prompt-dispatch`、`fx-editorial-doc`、`fx-watershed-ridge`、`fx-human-ai-loop`、`fx-digital-tribute`；
    - 同步重建 [effects/index.json](effects/index.json)（105 个动效）与 [references/catalog.md](references/catalog.md)（共 479 项：组件 40 · 动效库 105 · 原卡 334）。
  - **文档与版本全面同步**：`SKILL.md`、`AGENTS.md`、`references/sourcing.md`、`references/orchestration.md`、`README.md`、`CHANGELOG.md`、`package.json` 同步升级至 `v1.20.0`。

- **1.19.2**（2026-12-07 恢复随仓内置 `dayan-library.html` 334 张原卡库 + 接通全库联合召回）：
  - **恢复并随仓随附原卡总库（`assets/dayan-library.html`）**：补回完整内置原卡库（含 328 张原卡 + 6 张 JS 平台界面包装件，已统一脱敏 `@XXX1` 占位），解除先前“不随仓库分发”限制，开箱即可直接运行 `dms.py card <卡号>` 预览样张并写 `replace` 替换表嵌入成片。
  - **修复全库召回断层（`scripts/dms_catalog.py` / `scripts/dms.py`）**：
    - 修复 `dms.py catalog --batch` 默认 `src='core'` 长期跳过原卡库的断层，统一改为默认 `src='all'`（全量联合检索 40 组件 + 94 定制动效 + 334 原卡）；
    - 优化 `_rank_items` 混合打分权重（`原卡库` 权重从 `sc` 提升至 `sc * 1.7 + 2.0`），彻底解决检索结果被组件/动效霸榜、原卡难以排进 Top-8 的问题；
    - 重建完整 [references/catalog.md](references/catalog.md)（共 468 项：组件 40 · 动效库 94 · 原卡 334）。
  - **文档与规范同步**：`SKILL.md`、`AGENTS.md`（同步修改第 5 步发版规范随仓推入 `assets/dayan-library.html`）、`references/orchestration.md`、`README.md`、`CHANGELOG.md`、`package.json` 同步更新至 `v1.19.2`。

- **1.19.1**（2026-12-07 根治 `flow` 组件 30Hz 闪烁 Bug + 前景/背景绝对对比度硬门禁与放射底主题重校）：
  - **彻底修复 `C.flow` 逐帧闪烁 Bug（`engine/components-data.js` / `engine/themes.css`）**：
    - 定位根因：`C.flow.update` 中 `classList.toggle('on', act == null ? (p.highlightLast && ...) : act === i)` 在未传 `active`/`highlightLast` 时第二参数求值为 `undefined`，导致 DOM 每帧翻转 `.on` 类产生 30Hz 连续闪烁；
    - 修复：对 `C.flow`、`C.compare`、`C.grid` 全部 `classList.toggle` 显式 `Boolean(...)` 强转，彻底杜绝 `undefined` 翻转；
    - 增强排版：`C.flow` 兼容 `t`/`title` 双字段，并将主标题与副标题升级为双行垂直紧凑结构（`fl-n4` 四步横排自适应不溢出），高亮态 `.st.on` 序号圆点与小字对比度同步拉满。
  - **前景与背景绝对对比度死规则锁死进引擎 + `sweep` + `direct`（`engine/core.js` / `engine/themes.css` / `scripts/dms.py`）**：
    - 新增高反差主题 `amber-contrast`（纯白 `#FFFFFF` 主色与数字高亮 + 亮金白 `#FFE875` 点缀），将 `a-amber` 升级为黑金深铜放射（`#0D0804` / `#5C2A06`）绑定 `amber-contrast`，彻底消灭“黑橙放射底配橙色大字”的近色碰撞；同步深化 `a-red`（`#991B1B`/`#C81E2B`）、`a-cobalt`（`#0C257A`/`#1849C6`）与 `a-blue`（`#1E40AF`→`#172554`，`comic-pop` `--fg` 改纯白 `#FFFFFF`）；
    - 修复 `engine/core.js` `sweep` 对比度盲区：废弃原先对 `bg-burst` 双色射线求平均的假底色算法，升级为 `sceneBackdrops(S)` **逐个射线色 / 渐变色标取最小最坏 WCAG 对比度**（大字 `≥ 2.8:1`、常规字 `≥ 3.2:1`），任何前景与任一射线撞色当场报错拦截；同步修复 `sceneBackdrops` 对非 `Element` 节点的容错保护（防 `o-vortex`/`o-radar`/`o-prism` 报错）；
    - 同步升级 `scripts/dms.py` `direct`【对比度冲突】为多色标最坏 WCAG 校验（阈值提升至 `≥ 3.0:1`）。
  - **文档与规范同步**：`SKILL.md`、`AGENTS.md`、`README.md`、`CHANGELOG.md`、`package.json` 同步升级至 `v1.19.1`。

- **1.19.0**（2026-12-07 双模极简自媒体封面系统全面升级：主力 AI 定制生图横竖双版统一穿搭 + 备用内置免额度人物放大去字墙极简优化）：
  - **方案一 · AI 智能体定制生图版（`cover.mode: "ai-gen"`，主力推荐）**：
    - **横版（`16:9`/`4:3`）+ 竖版（`3:4`）独立构图重排**：严禁简单裁切，按画幅独立布局；
    - **铁律：锁脸 + 同一选题服装穿搭严格统一**：挂载真实本人照锁定五官、眼镜、神态与特征痣不变；服装、动作手势与整体风格配色全随项目创意生成，且生成第二版画幅时强制将第一版图作为同款穿搭与道具锚点，确保同一期双图穿同一套衣服、同视觉系；
    - **去机械化 · 高自由度极简排版**：大标题 1–2 行自适应 + 1 条高亮副标题胶囊，视觉呈现不局限于固定矩形卡片（支持多平台 Logo 轨道环绕、双手虚托/单指指向发光 3D 道具、景深光环或 1–2 张极简指标卡等）；
    - **开放 4 项可选自定义参数（`cover.ai_gen`）**：`person_pos`（靠左/右/居中）、`person_style`（动作穿搭）、`title_spec`（标题与副标）及 `visual_elements`（辅助符号与摆放层级），沉淀参考锚点 `参考样式_单指炫光A.jpg` 与 `参考样式_双手托举Logo.jpg`。
  - **方案二 · 内置免额度极简版（`cover.mode: "custom"` / `"template"`，备用省额度）**：
    - 保持工作库固定人物原服装原动作原表情不变、0 生图额度；大幅放大抠像人物占比（竖版占下半区 `55%–65%`、横版占全高 `85%–92%`）+ 暖金/霓虹青地平线轮廓光晕融底；
    - 彻底砍掉“四卡密集文字墙”八股，向 AI 版极简排版看齐；新增极简内置自定义样板 [assets/cover/custom/极简AI视觉核心.html](assets/cover/custom/极简AI视觉核心.html)，优化 `assets/cover/cover.html` 人物占比，且 `dms_cover.py` 自动拷贝 `engine/logos/*.svg` 供极简封面直调。
  - **起片交互与校验同步升级**：`SKILL.md`、`references/cover.md`、`scripts/dms.py`（`kickoff` / `lint`）、`scripts/dms_cover.py`、`scripts/dms_kickoff_gui.py`（新增 `ai-gen` 选填定制面板）、`README.md`、`CHANGELOG.md`、`package.json` 同步升级至 `v1.19.0`。

- **1.18.10**（2026-12-07 新增语义动态数量 3D 星环旋转抽卡 `#11-09 fx-orbit-cards` 双模动效 + 硬边界第 10 条跨智能体调用合同）：
  - **新增旗舰级 3D 空间抽卡动效 `#11-09 fx-orbit-cards`（双模一体化 + 3 套预设）**：
    - **动态语义数量驱动**：按实际口播知识点 `items.length` 动态生成卡片（推荐 3–8 张，硬上限 12 张，绝不凑空卡；`≤6` 张走舒展单轨、`≥7` 张自动切上下交错双轨）；
    - **说到哪点旋转抽卡**：支持 `items[].cue` / `at` 自动与口播关键词对齐，星环顺势旋转并将当前知识点卡抽离放大，同步弹出上方暖金大字并在切换时以 24 颗确定性金色微粒消散过渡；
    - **双模分流**：`person-orbit`（有人出镜配 `scene.personFront:true` 绕人物双肩背后旋转、安全侧抽卡不压脸）；`hub-orbit` / `hub-center`（无真人时围绕中心产品 Logo 或事件标识做真 3D 前后 Z 轴穿插旋转，横屏抽卡星环智能让位、竖屏 9:16 自动上下分屏）；支持真实截图（带聚焦 `highlight` 框）与无图自动暗黑高定 UI 降级；
    - **全门禁零错**：通过 16:9 / 4:3 / 3:4 / 9:16 四画幅 `effect check` 与可编辑性 `editcheck` **0 error / 0 warn**（样张见 `effects/fx-orbit-cards/sheet.png`）。
  - **固化硬边界第 10 条（`SKILL.md` / `references/components.md` / `effect.json`）**：明确跨智能体调用红线（动态数量铁律、语义抽卡铁律、有人/无人双模分流铁律、真图与无图降级边界），防止切换智能体后出现凑空卡、忘开 `personFront` 或绕空气空转等错误。
  - **同步更新索引与文档**：`effects/index.json`（94 个）、`references/catalog.md`、`SKILL.md`、`README.md`、`CHANGELOG.md`、`package.json` 升级至 `v1.18.10`。

- **1.18.9**（2026-12-06 新增去平台化真实手机关注交互 `fx-phone-follow` 3 套样式 + 淘汰老旧扁平关注卡代码拦截）：
  - **新增旗舰级关注交互动效 `fx-phone-follow`（苹果 Pro 钛金属原型机承载 · 全平台去平台化）**：内置 `profile`（1:1 真实个人主页点关注 + 粉丝数 +1 + 灵动岛 Toast）、`feed-plus`（刷视频右侧头像红「+」点击变 ✓ + 爱心点赞）、`popup-card`（看片滑出半屏作者主页名片抽屉）3 套样式；刻意去除一切具体平台 Logo/水印，兼顾抖音真实交互手感与小红书/视频号/海外多平台分发合规；过 4 画幅 `effect check` + `editcheck` 0 错 0 警（样张见 `assets/真实关注交互_3样式样张.jpg`）。
  - **加固 `direct`【语义模拟不到位】硬拦截（`scripts/dms.py`）**：口播讲到「关注我 / 点关注 / 点加号关注」时若仍使用老旧扁平 `fx-follow-card`，直接拦截提示切换 `fx-phone-follow`。
  - **同步更新文档与索引**：`SKILL.md`、`README.md`、`CHANGELOG.md`、`package.json`、`effects/index.json`（93 个）升级至 `v1.18.9`。

- **1.18.8**（2026-12-06 硬边界第 9 条代码级锁死：语义驱动高定开场背景 + 双层质量门禁）：
  - **规则锁死（`SKILL.md` / `references/orchestration.md`）**：新增执行细节硬边界第 9 条——内置 6 套高能开场背景优先按语义轮换（相邻期严禁重复）；**当前主题不适合内置背景时，AI 必须按整篇口播核心语义现做专属高定动态开场背景（`fx-bg-<主题>`）**，严禁硬套违和背景或用平淡纯色敷衍，并明确 5 条硬质量底线（≥3 层视觉层次、纯 `lt/t` 确定性驱动、中心护字高对比、四画幅 `effect check` + `editcheck` 0 error / 0 warn、自动入库复用）。
  - **代码级硬拦截（`scripts/dms.py`）**：
    - `cmd_direct` 新增第 16 项检查 **【开场背景质量不足】**：无真人开场段若仅使用平淡纯色或普通文字墙而未采用 6 套高能预设或定制 `fx-bg-*` / `bg-burst` / `fx-horizon-title`，直接拦截不准渲染；
    - `cmd_effect check` 新增对 `fx-bg-*` 背景动效的代码质检：硬拦 `Math.random()`、缺少 `update(lt/t)` 动态驱动的静态壳及 CSS `transition:`。
  - **同步更新全部文档**：`SKILL.md`、`README.md`、`CHANGELOG.md`、`package.json`、`references/orchestration.md` 同步升级至 `v1.18.8`。

- **1.18.7**（2026-12-06 高能无真人开场背景 6 套轮换库 + API 权限拉闸机制透视 + 抖音官方矢量 Logo，全量四画幅 + `editcheck` 0 error / 0 warn）：
  - **新增 3 套 Canvas 2D 高能开场背景动效**：`fx-bg-vortex`（赛博霓虹透视隧道）、`fx-bg-radar`（暗红警戒雷达冲击波）、`fx-bg-prism`（电影级斜切棱镜光束），均通过 16:9 / 4:3 / 3:4 / 9:16 四画幅渲染与 `editcheck` 零错验证。
  - **新增 5 套高能开场 `LOOKS` 预设（`scripts/dms.py`）**：`a-cobalt`（电光钴蓝放射）、`a-amber`（黑金熔岩射线）、`o-vortex`、`o-radar`、`o-prism`，并纳入 `_LOOK_BG_RGB` 真实 WCAG 对比度检测，与 `a-red` 共同组成 6 套开场轮换库（样张见 `assets/高能开场背景_6套样张.jpg`）。
  - **新增机制透视动效与官方图标**：新增 `fx-api-kill-switch`（支持 `guillotine` 接口连夜拉闸与 `firewall` 生态边界防火墙双模式）及 `engine/logos/douyin.svg`；同步更新 `effects/index.json`（92 个）、`references/catalog.md`、`references/edit-spec.md`、`SKILL.md`、`README.md`、`package.json`。

- **1.18.6**（2026-12-04 人物背后拱形大字 + 空间轮播翻页 / 3D 翻面对比 / 局部荧光划重点 / 多日液位告警柱，v2.0 精修定稿，全量四画幅 + `editcheck` 0 error / 0 warn）：
  - **精修 `#01-03 fx-depth-word`（v1.2.0）**：新增逐字弹性弧线弹起的 `mode: "arch"`（头顶拱形环绕大字，运行时按字数自适应字号与跨度，修复偏右裁切并过四画幅实测），预设 `impact-gold` / `sub-left` 中心默认 `y: 32` 稳过 `lint` 额头区校验，老动效同步清零至 `editcheck 0 error / 0 warn`。
  - **精修 `#08-08 fx-coverflow-switch`（v2.0.0 · 空间卡片轮播翻页舞台）**：大画幅占比（`58cqw` 主卡）+ 接入官方矢量 `brand` Logo 与真实截图槽位 + 新增 `expandAt`（目标卡居中后放大铺满主舞台）与 `gridAt`（聚合成 `2×N` 总览墙）。
  - **精修 `#03-07 fx-flip-card`（v2.0.0 · 3D 正反翻转对比卡）**：接入官方 `brand` Logo + 厂商副名 + 底部结论条 + 要点逐条滑入 + 3D Y 轴 180° 原地翻面与扫光。
  - **精修 `#09-12 fx-quote-callout`（v2.0.0 · 局部弹出荧光划重点）**：彻底消除断行孤立逗号，改用完整自然原文 + 独立荧光笔左向右刷亮核心金句栏 + 背景窗官方 Logo 与压暗虚化。
  - **精修 `#02-09 fx-quota-bottles`（v2.0.0 · 多日液位消耗告警柱）**：移除全部 CSS `transition` 改为 100% 纯 `lt` 实时 RGB 插值（蓝→红）与正弦液面波动，补齐官方 Logo、柱顶定时任务图标与底部系统限额告警条。
  - **同步更新索引与文档**：`effects/index.json`（88 个）、`references/catalog.md`、`package.json`、`SKILL.md`、`README.md`、`CHANGELOG.md` 同步更新至 `v1.18.6`。

- **1.18.5**（2026-12-04 堵死智能体偷懒空子 + 消除 `chips` 标签渐亮闪烁）：
  - **新增第 7 条代码级硬拦截【机制可视化不足】（`scripts/dms.py` `cmd_direct`）**：当口播涉及底层机制、冷却、自迭代、雪崩、上限封顶、配额/额度池等过程演变，但全片未见任何机制可视化/定制动效（全用 `flow`/`checklist`/`compare`/`chips` 等通用文字卡拼凑）时直接拦截，倒逼按第 7 条用现有或现做 Canvas/SVG 可视化动画演活过程。
  - **新增【构图套路撞车】检测（`scripts/dms.py` `cmd_direct` `【样式单一】`）**：对场景主次图层分栏坐标签名统计，同一分栏骨架在 5 段以上片子中重复 ≥ 3 次即报警，杜绝“左 56% + 右 33%”套娃。
  - **修复 `chips` `reveal: "light"` 闪烁跳变（`engine/components-text.js` / `engine/themes.css`）**：将 `0.28` 半透明到 `.lit` 实色块的突变改为按时间进度连续变量 `--lit-k` 平滑渐变（`lerp(0.45, 1)` + `color-mix`），消除 60fps 渲染下标签闪烁。
  - **补充封面反同质化硬约束（`references/cover.md`）**：明确禁止多套/连续封面只换色套用同款“左侧深色玻璃卡”骨架，必须按选题视觉隐喻错开风格。

- **1.18.4**（2026-12-04 性能优化与抗膨胀架构升级：`build` 按需打包 Tree-shaking + `catalog` 轻量 O(1) 语义召回，确保动效库持续扩容至数百/上千个也不卡顿、不费 Token）：
  - **`dms.py build` 默认按需打包（Tree-shaking，`scripts/dms.py`）**：构建工程时递归扫描 `timeline.json` 实际用到的动效 id，仅拷贝与注入本片用到的动效文件夹及 `<link>`/`<script>`（自动清理旧工程残留未用动效；需要全量时加 `--all-effects`）。实测 P1 工程从 84 个动效降至 3 个（减少 96.4% 无效加载与导出 zip 体积），`sweep` 1514 帧零报错。
  - **`dms.py catalog` 低 Token 语义召回升级（`scripts/dms_catalog.py` / `scripts/dms.py`）**：
    - 新增中文短语自动分词（整词 + 二字片段 + 扩充同义词库），自然口语查询（如 `手机评论区打字`、`AI盲扫全盘文件`、`网页条款框选`）首位精准命中；
    - 新增 `--compact`（单行极简省 ~70% Token）、`--stage <01-12>`（按类号过滤）、`--src core|fx|comp|card`（跳过原卡库提速）、`--batch <分号语义串|edit.json|subs.json>`（一条命令一次召回整片各段候选）及 `--show <id...>`（选中后按需读取单个动效完整未截断参数与写法）；
  - **更新编排与首页文档**：同步更新 `references/orchestration.md`（确立 CLI Top-K 按需召回优先、严禁整份通读大目录）、`SKILL.md`、`README.md`、`package.json`、`CHANGELOG.md` 至 `v1.18.4`。

- **1.18.3**（2026-12-04 工程防呆四项升级定稿：真 DOM WCAG 对比度与孤字折行硬拦截 + 手机组件窄容器防溢出 + 浏览器框选锁死截图同步滚动与 Cookie 静默清理 + 对比卡留白收敛 & `stamp` 亮色自动切黑字）：
  - **引擎级真 DOM WCAG 对比度 & 精准孤字折行硬拦截（`engine/core.js` `DMS.overflowCheck`）**：
    - 新增真 DOM 合成背景色与前景色实时 WCAG 相对亮度计算（支持 `bg-burst`/`bg-solid`/`bg-paper`/`bg-wall` 及多层祖先底色/渐变叠加），大字 `<2.4:1`、常规字 `<3.0:1` 直接硬阻断，并对逐字拆分标题（如 `fx-hook-question`）按文本块去重合并报错；
    - 用 `Range.getClientRects()` 行宽比替代一刀切 `≤18` 字折行报错：`≤8` 字严禁折行，`9–18` 字仅在尾行宽度 `< 首行 34%` 时判定为孤字折行并硬阻断，放行均衡双行标题；
    - 修复 `worst` 越界时间戳误报起点时刻的 bug，并扩展延迟采样点覆盖 `litAt` / `revealAt` / `winnerAt` / `markAt` / `sendAt` 及段末 `end - 0.2s`。
  - **图章亮色底自动反差字 & 对比卡去大面积留白（`engine/components-text.js` / `engine/themes.css`）**：
    - `C.stamp`（`style: "tape"`）自动检测底色相对亮度（`> 0.30` 如琥珀黄/青绿/浅青时自动切深色文字 `#111`），根治亮色胶带白字对比度不足；
    - `.c-compare .card` 由 `align-self: stretch` 改为 `align-self: center; min-height: 56%; justify-content: center`，无大数字项时卡片内容紧凑居中不再下半截空框。
  - **手机组件窄容器容器查询防溢出加固（`effects/fx-phone-comment-send/style.css`）**：
    - 在保留 v2.1 苹果钛金属原型机外观基础上，为 `.pcs-phone` 补齐 `container-type: inline-size`，收紧 `.pcs-reply` 缩进、`.pcs-inp-txt`/`.pcs-ph` 窄屏字号及 `.pcs-kpy` 拼音候选条防折行规则，通过 `editcheck` **`error 0 / warn 0`**。
  - **浏览器框选随图锚定 + 四向避边 + 抓图 Cookie 静默隐藏 + 导演检查升级（`effects/fx-browser-shot` / `scripts/grab.mjs` / `scripts/dms.py`）**：
    - `fx-browser-shot`（v1.1.0）将 `.mk` 移入 `.pg` 内与截图 1:1 锚定并同步滚动，柔化遮罩透明度，并新增四向自动避边（右 → 左 → 正上 → 正下）防止宽框标签出画布；
    - `scripts/grab.mjs` 截图前自动静默隐藏底部 `fixed/sticky` Cookie 提示条（不触发同意点击、不干预登录墙）；
    - `scripts/dms.py`（`cmd_direct`）将【对比度冲突】升级为全 `look` 真实 WCAG 亮度计算，并新增【样式单一】短片（`<65s`）强饱和背景（`a-red`/`a-lime`）重复提醒。
  - **同步更新仓库首页与版本记录**：`package.json`、`SKILL.md`、`README.md`、`CHANGELOG.md`、`effects/fx-browser-shot/effect.json` 同步升级至 `v1.18.3`。

- **1.18.2**（用户 2026-12-04 验收苹果原型机抖音预览后定稿：统一全部模拟手机页面采用「苹果最新款 Pro 钛金属原型机」承载 + 升级抖音 v2.1 全流程交互并实现 `editcheck` 全零）：
  - **新增技能第 8 条执行硬边界（`SKILL.md` / `AGENTS.md` / `references/orchestration.md`）**：明确所有模拟真实手机页面一律采用苹果最新款 Pro 钛金属原型机外壳（钛金属立体高光中框、超窄四等边黑边、左侧 Action/音量物理键 + 右侧电源/相机控制键、带光学镀膜反光的灵动岛、iOS 信号电池状态栏与底部 Home Indicator 指示条）。
  - **三端手机组件全量统一外壳（均零错通过）**：
    - `effects/fx-phone-comment-send`（v2.1.0）：同步合并 1:1 抖音推荐主页（`探索/关注/推荐`、头像红加号、赞/评/藏/转、底部导航）+ 73% 深色半屏评论抽屉（顶部视频提示条完整保留不裁切）+ 拼音三排全键盘逐字输入 + 抖音玫红 `#FE2C55` 发送按钮，通过四画幅 `effect check` + `editcheck` **`error 0 / warn 0`**；
    - `effects/fx-phone-comments`：升级至同款苹果钛金属原型机外壳，通过四画幅 `effect check` + `editcheck` **`error 0 / warn 0`**；
    - `engine/components-ui.js` & `engine/themes.css`（`.c-phone`）：同步升级引擎内置 `phone` 组件为苹果钛金属原型机外壳，通过 `sweep` 逐帧无报错验证。
  - **同步更新仓库首页、目录与索引**：`README.md`、`CHANGELOG.md`、`package.json`、`effects/index.json`、`references/catalog.md` 同步升级至 `v1.18.2`。

- **1.18.1**（用户 2026-12-04 验收定稿：修复 `fx-phone-comment-send` 细长手机比例与输入法候选硬编码 + 补齐 `sweep`/`direct` 延迟入场裁切、短标题折行与同色背景撞色拦截）：
  - **修复真实手机动效比例与硬编码（`effects/fx-phone-comment-send` v2.1.0）**：将 `style.css` 机身宽度由 `min(94cqw, 72cqh)` 收窄为细长全面屏比例 `min(92cqw, 48cqh)` 并微调内嵌字号/按钮间距；将 `component.js` 输入法第二候选词由写死的 `"2. 调教指南"` 改为 `p.cand2` 参数化（默认 `关键词+攻略`）。
  - **加固延迟揭示越界与孤字折行硬拦截（`engine/core.js`）**：`DMS.overflowCheck` 新增对 `litAt` / `revealAt` 延迟亮起时刻及段末采样，根治 `logo` 延迟亮起后超出右边界漏检；将 `.c-compare .ttl`、`.fx-before-after .pane b`、`.fx-hook-question b`、`.c-logo b` 纳入短标题折行检查（≤18 字）并升级为硬错误拦截。
  - **新增导演检查【对比度冲突】（`scripts/dms.py`）**：拦截在 `a-red` 红色放射底使用红色前景 `tone`/`color`、以及在 `a-blue` 纯蓝底使用同色系蓝字的撞色配置。

- **1.18.0**（用户 2026-12-04 验收 20 秒试点样片后定稿：确立「具象实景模拟 + 底层机制可视化（Show, don't just tell）」第 7 条执行边界 + 新增 `fx-win-explorer-bind` 与 `fx-ai-disk-scan` 正式入库）：
  - **新增技能第 7 条核心执行边界（`SKILL.md` / `AGENTS.md` / `references/orchestration.md`）**：明确保留必要精炼文字与关键数据条的同时，凡讲到具体 OS/软件操作路径或看不见的底层运行机制，严禁只简化成几行大字或普通进度条——可见场景必须高拟真还原真实界面与光标点击交互，不可见底层过程必须联想并演活为透视可视化动画，旁配精炼要点；技术不限（HTML/CSS 拟真 UI、SVG、Canvas 2D、Three.js 3D 均可，须由 `lt` 纯时间函数驱动并过四画幅 `effect check` + `editcheck`）。
  - **新增真实 Win11「此电脑」选盘绑定模拟（`#09-11 fx-win-explorer-bind` v1.0.0，四画幅 `effect check` + `editcheck` 0 错 0 警）**：高拟真还原 Windows 11 资源管理器（顶部标签页、地址栏面包屑、工具栏、左侧桌面/下载/文档/此电脑树、右侧 `C:/D:/E:/F:` 四盘容量条与独立项目目录 `D:\Projects\MyApp`）与光标依次点击独立目录（绿标隔离）及桌面/C 盘（红框高危警示）的交互过程。
  - **新增 AI 盲扫全盘无关文件可视化（`#09-10 fx-ai-disk-scan` v1.0.0，四画幅 `effect check` + `editcheck` 0 错 0 警）**：左栏 `C:\Windows\System32\` / `Desktop\` / `AppData\` 目录树配红色激光扫盘与终端命令流，右栏通过 Canvas 2D 确定性动画将 `.dll/.sys/.tmp/.mp4/.zip/.log/.exe/.dat` 粒子沿弧线吸入 `Antigravity` 上下文核心，并联动实时误扫文件计数飙升与 5h 剩余额度掉血变红告警。
  - **同步更新仓库首页、目录与索引**：`effects/index.json`（84 个动效）、`references/catalog.md`、`README.md`、`package.json`、`CHANGELOG.md` 同步升级至 `v1.18.0`。

- **1.17.17**（用户 2026-12-03 升级定稿：新增高定开场大标题 `fx-hero-opener` + 重构真实手机短视频动态/半屏评论抽屉/拼音输入/作者回复 `fx-phone-comment-send v2.0` + 修复 `fx-analogy-map` 图标重叠）：
  - **新增高定大标题开场页（`effects/fx-hero-opener` v1.1.0，四画幅 `effect check` 0 错 0 警）**：顶部纯英文官方矢量 Logo 徽章 + 三级层次巨幅主标题（超大主标 `line0` + 副主标 `line1` + 琥珀金扫光大字 `line2`）+ 底部 3 枚按口播节奏弹出的语义动效标签，用于视频开头前 2–5 秒强视觉开场。
  - **重构真实手机动态评论区互动（`effects/fx-phone-comment-send` v2.0.0，四画幅 `effect check` 0 错 0 警）**：彻底告别静态消息框——真实模拟短视频动态画面（官方 Logo 播放标 + 播放进度条 + 右侧点赞/评论/收藏竖排按钮）→ 手指波纹点击评论图标 → 底部半屏抽屉式评论区从下弹起 → 输入框聚焦并弹出拟真拼音候选条与键盘逐字输入关键词 → 点击亮起「发送」→ 本人评论置顶 + 评论数跳涨 + 弹出作者楼中楼回复。
  - **修复库组件 `fx-analogy-map` 图标重叠缺陷（`effects/fx-analogy-map/style.css`）**：将全局 `.fx-analogy-map svg` 收窄为 `.fx-analogy-map .sv > svg`，根治节点卡片内 `.dms-ico` 图标被定位拉偏压到首字的问题。
  - **同步更新仓库首页、目录与索引**：`effects/index.json`（82 个动效）、`references/catalog.md`、`README.md`、`package.json`、`CHANGELOG.md` 同步升级至 `v1.17.17`。

- **1.17.16**（用户 2026-11-30 死命令定稿：五大 Agent 强制弹窗卡片交互 + `kickoff --gui` 专治 Codex Default 模式无法原生弹窗）：
  - **五大 Agent 强制弹窗死命令（`SKILL.md` / `scripts/dms.py` `cmd_kickoff`）**：明确要求 **Codex、Claude Code、谷歌反重力（Antigravity）、WorkBuddy、豆包** 开工确认规格参数时必须走弹窗卡片点选（且每项末位支持自定义输入），严禁直接输出纯文本编号列表让用户手打；锁定各宿主原生弹窗映射（Antigravity `ask_question` / Claude Code `AskUserQuestion` / Codex Plan 模式 `request_user_input` / WorkBuddy & 豆包原生弹窗）。
  - **新增本地交互卡片弹窗（`scripts/dms_kickoff_gui.py` + `dms.py kickoff --gui --out ...`）**：基于 Python 内置 `tkinter` 零额外依赖，专治 **Codex Default 模式**及无原生弹窗宿主——自动弹出 5 步暗黑交互卡片窗口（画幅/分辨率/帧率/双语字幕/有无真人、文字墙品牌、封面方式与人物来源），每题末位均内置「自定义输入」文本框并支持样张一键查看，点确认即输出结构化 JSON 给 Agent 直接开剪。
  - **同步更新仓库首页与文档**：`README.md`、`SKILL.md`、`package.json`、`CHANGELOG.md` 同步升级至 `v1.17.16`。

- **1.17.15**（用户 2026-11-30 验收《谷歌反重力新手必改6项设置与防踩坑指南》v3 后定稿：六条剪辑执行硬边界锁进引擎与代码质检 + 4 个新动效正式入库）：
  - **人物背后大字升级（`effects/fx-depth-word/component.js` / `scripts/dms.py` `cmd_lint` / `engine/core.js`）**：默认字色改为纯白 `#FFFFFF`、3–4 字默认字号提升至 `min(68cqh, 26cqw)`、`mode:"scroll"` 默认 `repeat:6 / speed:20`；`lint` 硬拦截落在脖子/口鼻区的静态 `pop` 大字（`centerY > 0.42`），强制改为额头后方或横向滚动；`core.js` 豁免 `.m-scroll` 内层 `.track` 误报。
  - **录屏圈选精度与防裁切闭环（`engine/components-ui.js` / `engine/themes.css` / `scripts/dms.py`）**：`window` `highlight` 新增 `dur` 退场与自动避边（`y < 0.09` 自动下翻 `.lbl-bot` 防顶栏裁切、`x > 0.68` 自动右对齐 `.lbl-right` 防右边界裁切）；`lint` 硬拦截同一 `window` 内重叠且未写 `out`/`dur` 的多圈选框，并校验 `fit:contain` 演示框宽高比贴近 16:9（1.55–1.95）。
  - **语义级真实交互模拟硬拦截（`scripts/dms.py` `cmd_direct`）**：新增【语义模拟不到位】检查项，口播提到「评论区打/扣/留言/回复」等可模拟现实操作时，若未使用真实模拟手机交互动效（如 `fx-phone-comment-send`）或仍用扁平 `fx-comment-ask`，直接拦截。
  - **防外延标注入画 + 防底框溢出 + 短标题单行不换行 + 下划线居中（`scripts/dms.py` / `engine/core.js` / `engine/themes.css`）**：`lint` 硬拦 `fx-settings-toggle` 带非空 `note` 且右沿 `> 0.80`；`core.js` 新增圆角底框容器文字溢出硬错与短标题/标签折行检测；`.c-chapter.ch-bar` 装饰线改为居中不穿字。
  - **隐身人物免 404 修复（`engine/presenter.js`）**：`if (on && g.o > 0.001)` 彻底根治 `cutout → hidden` 时触发的无效 `matte/` 请求。
  - **4 个新建高精语义动效经验收正式入库（均过四比例 `effect check` + `editcheck` 零错）**：`#02-06 fx-quota-drain`（夜间偷跑额度警报）、`#09-09 fx-context-compact`（上下文膨胀与压缩）、`#07-07 fx-cheat-sheet`（口诀截屏收藏卡）、`#05-07 fx-phone-comment-send`（手机评论区打字留言）。

- **1.17.14**（用户 2026-11-30 验收定稿：语义驱动 + 参考图极客精简骨架封面规范写入 `kickoff` 与 `cover.md`）：
  - **优化剪辑前 `kickoff` 第 4 步封面提问（`SKILL.md` / `references/cover.md` / `scripts/dms.py`）**：将「参考图极客精简风 · 按文章/口播语义 + 人物资产自动设计」设为默认推荐项，出 1 套横 4:3 + 竖 3:4，**去掉原先选自定义后还需追问套数与风格方向的冗余步骤**；
  - **固化「语义驱动 + 参考图黄金骨架」规范（`references/cover.md`）**：明确背景/配色/光影/悬浮 Logo 随文章语义（如 Antigravity / Codex / Claude / 宇宙等）动态切换，固定采用「顶部胶囊 + 2 行大标题 + 亮色副标题条 + 一侧 2–3 张透气玻璃卡 + 另一侧锁五官人物氛围光互动」主次结构。

- **1.17.13**（用户 2026-11-29 全链路排查定稿：打通 kickoff 触发条件 + 有无真人精准分流 + 全比例全形态零重叠闭环）：
  - **打通 `kickoff` → `scaffold` 有无真人触发链（`scripts/dms.py` / `SKILL.md` / `AGENTS.md`）**：`kickoff` 第 1 步新增「正片有没有真人出镜」提问并输出全画幅全局铁律与有无真人触发分支；`scaffold` 新增 `--no-presenter` 参数并自动识别纯音频母版（自动将 `presenter.keys` 设为 `hidden`，不再给无真人片生成虚假全屏/圆窗人物关键帧）。
  - **全形态人物零重叠闭环（`scripts/dms.py` / `engine/core.js`）**：
    - `cmd_lint` 新增 `_presenter_rect()` 与 `_resolve_box_for_lint()`，从原先仅检查 `cutout` 升级为覆盖**全部非全屏人物窗形态**（`circle`/`circle-big`/`pip`/`card`/`story`/`window`/`cutout`/竖屏 `side`）与**全部 `box` 写法**（显式坐标 / 命名 `zone` / 内置预设 `BOXES`）的硬错误拦截；无真人时自动豁免人物重叠，专守素材间与字幕零重叠；
    - `core.js` `DMS.overflowCheck` 新增全屏人物（`full`）**人脸遮挡硬拦截**（`动效遮挡人物面部`），并修复 `DMS.BOXES` 中 `left`/`right`/`top-left`/`top-right` 互叠与 `demo`/`lower`/`quote`/`wide` 越过双语字幕线的内置隐患；
    - `zone_box()` 新增 `_sub_ceil()` 自动夹紧，确保 16:9 / 4:3 / 3:4 / 9:16 下无论双语/纯中文/无字幕，`zone` 永不压字幕；
    - `cmd_direct` 新增无真人开场前 1 秒主题明确性检查、短片（< 4 段）同样查纯文字空洞，并在首行打印画幅与有无真人分支模式。

- **1.17.12**（用户 2026-11-29 定稿：视频剪辑包装与录屏放大居中全比例通用升级）：
  - **真·录屏放大居中（`engine/components-ui.js` / `engine/components.js`）**：修复 `window.zoom` 此前仅用 `transformOrigin + scale` 导致目标按钮仍钉在角落不居中的底层缺陷——升级为 `translate + scale` 自动将目标 `(x, y)` 平滑移至视口正中并夹紧边缘不露黑边（默认 `center: true`），光标 `cursor` 与便签 `callouts` 同步像素锁定跟随；同时为 `media` 组件补齐同款 `zoom` 放大居中能力。
  - **杜绝录屏“木瞪瞪”平铺（`scripts/dms.py` `cmd_direct`）**：不再把静止平铺的 `window` / `media` 无条件豁免为动态组件，新增全比例通用的 **【录屏未放大聚焦】** 导演检查——凡口播提到界面按钮/菜单/设置/顶栏/文件等局部细节，或素材静态平铺 ≥ 4.5s 且未做 `zoom` 聚焦的，一律拦截（原片自带缩放特效时写 `selfZoom: true` 锁定原画放行）。
  - **彻底拉齐 3:4 / 9:16 与 4:3 / 16:9 动效包装标准（`scripts/dms.py` / `engine/core.js`）**：
    - `dms.py effect check` 补齐 **3:4（1080×1440）**，所有新建动效必过 `16:9 / 4:3 / 3:4 / 9:16` 四画幅渲染与逐帧试跑；
    - 重修 `ZONES['portrait']`（区分上/下角人物窗 `corner-tr/tl` 与 `corner-r/l`，消除竖屏 16% 空白带）并改由内容区实际像素宽高比决定 `zone-main/aside` 左右切或上下切，消灭 3:4 极扁压缩条；
    - `cmd_lint` 补齐命名 `zone` 解析，使层间重叠、字幕禁区、抠像人物（升级为硬错误）全比例无盲区；`layout_density` 统一饱满度下限从 42% 提至 **55%**；
    - `core.js` `DMS.overflowCheck` 新增真实 DOM **动效压人物窗** 硬错误拦截与**非全屏段真实渲染留空**告警，对所有画幅用同一把像素尺子；
  - **全套文档同步（`SKILL.md` / `AGENTS.md` / `references/orchestration.md` / `references/playbook.md` / `references/components.md`）**：统一写入全比例通用剪辑包装与录屏放大居中铁律。

- **1.17.11**（用户 2026-11-29 封面验收后定稿：全比例通用封面版式标准 + 自动留空/主次校验）：
  - **排查并根治 3:4 效果弱于 4:3 的 5 项规则根因（`references/cover.md` / `SKILL.md` / `AGENTS.md`）**：废除「横版用 `KIT.free` 铺满、竖版走 `KIT.flow` 放 1–3 个元素」的分叉写法；所有画幅（3:4 / 4:3 / 9:16 / 16:9 / 1:1）统一采用「顶栏 + 两行通栏主标题（≥ 110u）+ 通栏副标题条 + 四卡 Bento 矩阵（`KIT.personTop()` 头顶双栏 + `KIT.free(y0, y1)` 人物身侧阶梯贴边）」骨架，卡内 4 层（状态条 + 40–44u 副标 + 双行描述/数据 + 底部标签/CTA），确立「补文案 → 改布局 → 加卡」的防留空处理顺序。
  - **固化标准样例入技能库（`assets/cover/custom/`）**：存入用户验收通过的 `四卡矩阵_极客汉化.html`、`四卡矩阵_自愈工具箱.html`、`四卡矩阵_上下文看板.html` 与 `四卡矩阵_标准样张.jpg`。
  - **代码级硬校验升级（`assets/cover/cover-kit.js` / `scripts/cover.mjs` / `scripts/dms_cover.py`）**：
    - `cover-kit.js` 新增 `KIT.fitFullTitle`（全比例通栏 + 缩高后自动重算字距）、`KIT.fitLine`（子项真实宽防 flex 挤压重叠）、`KIT.personTop()`（人物最高像素行）与 `KIT.layoutStd()`（全比例统一校验：主标题 ≥ 110u、卡片字 ≤ 主标题 42%、卡片最小字 ≥ 16u、卡片真实字高 ≥ 56%、人物外覆盖 ≥ 86%、最大空洞 ≤ 2.5%、自动忽略人物侧边 < 14% 画宽的呼吸缝）；
    - `cover.mjs` 与 `dms_cover.py` 每张输出一行 `[版面]` 实测指标，并允许无 `timeline.json` 时用最小 `edit.json` 单独出封面；
    - 正反例回归通过：3 套标准样例 6 张全部 0 告警（人物外覆盖 94–100%、空洞 0.1–1.0%、主次比 0.25–0.33），复刻旧稀疏版式反例在 3:4 / 4:3 上全部触发拦截。

- **1.17.10**（用户 2026-11-27 定，补全全球及中国主流 AI Agent 高清矢量 Logo + 明确生图配额边界）：
  - **补全 19 个主流 AI Agent 官方矢量 SVG（`engine/logos/`）**：新增 `antigravity`（谷歌反重力）、`manus`、`coze`、`dify`、`n8n`、`perplexity`、`lovable`、`v0`、`devin`、`cline`、`roocode`、`openclaw`、`opencode`、`replit`、`notebooklm`、`yuanbao`（腾讯元宝）、`stepfun`（阶跃星辰）、`baichuan`、`skywork`（天工），均可在视频 `logo` 组件和封面 HTML 中直接调用（无需现找或假画）。
  - **明确封面生图配额边界（`references/cover.md`）**：只要人物来自本地资产库，做氛围灯光、彩色轮廓光、发光 Logo 与语义 UI 一律走 `cover.mode: "custom"` 本地 HTML + `dms.py cover` 零配额链路，严禁误调 AI 生图模型；仅在需要新造人物动作或纯写实 3D 背景时才调用生图模型。

- **1.17.9**（用户 2026-11-27 定，封面人物零美颜零改脸硬约束）：
  - **禁止对已有/补发人物资产美颜或改脸（`references/cover.md` / `SKILL.md` / `AGENTS.md`）**：只要工作库已有对应人物资产或用户补发了人物照，在无特定条件时**严禁美颜、磨皮或过度美化，严禁改变人物任何面部特征与表情**（优先原图直接抠像合成，杜绝 AI 生图重绘导致五官形变、表情失真或额外生痣）；**仅允许适当处理人物的光线明暗度、色温对比以匹配封面风格，或叠加有颜色的环境光 / 轮廓光**。

- **1.17.8**（用户 2026-11-27 封面试跑验收后定稿）：
  - **封面语境 Logo 人物互动 + 语义 UI 编排（`references/cover.md` / `SKILL.md` / `AGENTS.md`）**：口播提到哪个产品、Agent 或品牌（如谷歌反重力、Codex、豆包、苹果等），封面必须出现对应官方 Logo；从人物资产库挑选契合动作的本人照片，编排手托发光 Logo、食指指向 Logo 等自然互动（保持五官与痣不变、不镜像），并围绕口播核心功能编排语义 UI 模块（如汉化开关、额度/上下文小窗等）。
  - **封面零遮挡人物全躯干（含手部/手臂/肩膀）硬规则**：严禁任何标题、卡片、徽章或底条与人物主体重叠或遮挡人物任何部位（重点防底部提醒条压住人物手部或手臂）；无论模板、自定义 HTML 还是 AI 生图封面，出现压手/压人即判不合格，写入交付前自检清单。

- **1.17.7**（用户 2026-11-27 定，人物背后嵌字 + 开场双模式 + 退场节拍 + 抠像编排与禁区）：
  - **人物背后嵌入文字升级（`effects/fx-depth-word`）**：配合 `scene.personFront: true` 在抠像人物后方嵌入标题、数字或关键词，新增 `pos: "center"`（居中正后方）、`mode: "scroll"`（人物后方横向滚动穿过）、按字数自适应字号及 `hold` 自动平滑消失退场。
  - **黄金前 5 秒控流失与灵活开场模式（`SKILL.md` / `playbook.md` / `orchestration.md` / `AGENTS.md`）**：明确前 2 秒控流失（目标 ≤30%）、前 5 秒亮清重点的核心指标，开场不强绑全屏封面标题——**横拍**支持「第 1s 钩子封面切人物全屏」或「第一帧直接人物全屏 + 安全区适中动效 / 人物背后嵌字」；**竖拍**支持「前 0.5–1s 钩子标题切分屏」或「第一帧直接人物+演示区并存 + 本期重点标题」（均不切全景）。`dms.py lint` 放行开场第 1 秒从钩子封面切入人物的快切，不再误报。
  - **人物退场节拍细化（`dms.py direct`）**：重点段短暂退场约 **5 秒左右**后返场 **3–5 秒**，`direct` 新增超长连续隐身（>9.5s）提醒，防止长时间不见人。
  - **抠像人物（`cutout`）支持右上角 `tr` + 平滑缩小衔接圆窗 + 静止禁区防重叠（`engine/presenter.js` / `scripts/dms.py`）**：`cutout` 支持 `bl` / `br` / `tr`（右上角双边柔化），支持「角落出现 → 原地平滑缩小 → 翻页切入圆窗 `circle`」的连续编排；`ZONES` 新增 `cutout-tr` 自动安全区，`dms.py lint` 新增显式 `box` 与 `cutout` 人物禁区重叠检测。

- **1.17.6**（用户 2026-11-27 定，避免人物全程挂小窗）：
  - **重点段允许人物短暂退场（全画面交给语义动画）**：新增规则写入 `SKILL.md`、`AGENTS.md`、`references/playbook.md`、`references/orchestration.md`——真人出镜口播在讲到核心重点、数据/流程/对比/架构拆解等高密度语义段时，允许并鼓励人物短暂不出现（`state: "hidden"`，单次约 3–10 秒），将整屏 `zone` 完全交给讲解和语义动效，讲完重点再平滑切回人物（全片约占 15%–30% 段落，开场/结尾保持在场、不连续多段隐身）。
  - **退场 / 返场平滑过渡修复（`engine/presenter.js`）**：修复此前人物切入/切出 `hidden` 时窗口会被拉伸到全屏再淡出的问题——改为切入 `hidden` 时原地保持几何尺寸平滑淡出，从 `hidden` 返回时直接按目标版式就位平滑淡入。
  - **分镜草稿与导演提示同步（`scripts/dms.py`）**：`scaffold` 的 `layout_plan` 在中间高密度语义段（`contrast` / `process` / `number` / `product`）自动穿插短暂 `hidden` 全屏动画段；`direct` 在「可选写法」中提醒全程挂人的长片可按语义适当穿插短暂退场段。

- **1.17.5**（用户 2026-11-26 定，内置 3 套模板 + 自定义封面全画幅占满升级）：
  - **内置 3 模板引擎升级（`assets/cover/cover.html`）**：有人物（P 版 `layoutHug`）主标题与副标题分离测宽，主标题字号上限提至 `225px(竖)/200px(横)`、副标题不再压低主标题，下方话题模块 `KIT.flow` 放大上限提至 `1.8×` 占满人物以外区域；无人物（T 版 `layout`）收紧边距、主标题上限提至 `240–250px`、知识模块放大上限提至 `1.75×`，彻底占满整幅画布。
  - **全封面占满规则固化（`SKILL.md` / `references/cover.md`）**：无论内置 3 套模板还是自定义、无论有人物还是无人物，封面均须由主标题、副标题及热点/槽点/知识模块占满，不留大片空白；有人物避开人物占满其余区域，无人物占满整个封面。

- **1.17.4**（用户 2026-11-26 定，自定义封面文字与人物控距 + 横版撑满）：
  - 在 `references/cover.md` 与 `SKILL.md` 新增自定义封面硬规范：横版 4:3 逐行调用 `KIT.free(y0, y1)` 让副标题、卡片、底条从左安全线起铺并自适应拉宽至紧贴人物轮廓（留约 18–22px 呼吸缝，消除左侧空白带）；卡片右侧定位标签放大匹配视觉重量并适当内收；竖版控宽防中段空洞，横竖版内容严格一致。
  - 新增自定义封面范例 `assets/cover/custom/元素周期表.html`。

- **1.17.3**（用户 2026-11-26 审片复盘，规则与组件根治）：
  - **元素零重叠**：修复 `gauge` 圆环模式（`gs-ring`）标签与圆环底边重叠的 CSS/DOM 缺陷；`dms.py lint` 新增同屏非背景图层显式 `box` 重叠检测。
  - **文字防折行 + 动效宁缺毋滥**：写入 `SKILL.md` / `references/orchestration.md` 硬规则——能不换行就不换行（调字号或直接拉宽/拉高承载区）；参考模板不贴合时严禁硬凑，直接按当前风格现做不低于模板水准的定制动效并入库。

- **1.17.2**（用户 2026-11-26 实战复盘）：
  - **AI 对话窗口按 Agent 严格匹配 Logo**：`fx-ai-chat-app` 新增 `antigravity`、`gemini`、`cursor`、`claudecode`、`kimi`、`qwen` 6 个原生 Agent 品牌（合计 12 个）及自定义 `name`/`logo`/`placeholder`；`dms.py lint` 新增硬错误拦截，严禁对话内容与 `brand` 串用其他 Agent Logo。
  - **画面质量巡检与铁律**：`dms.py lint` 新增 `progress` 过高（`h > 0.45`）空黑盒提醒与 `fx-mind-tree` 浅底白字提醒；`SKILL.md` / `references/orchestration.md` 固化用户素材原比例完整展示 + 居中 `zoom` 特写、4:3 真人零遮脸/零小窗压内容等规范。

- **1.17.1**（用户 2026-11-26 发现：Claude 桌面端能弹出示例图，Codex 和 Antigravity 弹不出）：
  - 原因：技能只写了「发图」，没写怎么发；Codex / Antigravity 读图只是模型自己看，用户看不到；提问弹窗也放不了图。
  - 新命令 `dms.py show <文字墙示例|风格样张|人物总览|图片路径>`：打印一行可贴进回复正文的 Markdown 图片，并用系统看图软件在用户电脑上打开（兜底，哪个 Agent 都有效）；`--no-open` 只打印。
  - `kickoff` 开头写明各 Agent 怎么发图，每张示例图附现成的 Markdown 行；SKILL.md / AGENTS.md / cover.md 同步写明「读图不算发」「先发图再弹问题」。

- **1.17.0**（用户 2026-11-23 定，看完《大琰AI剪辑助手》封面后提出）：
  - **开工提问每一题都问**：每条新视频把视频设置、字幕、文字墙品牌、封面的每一题都问一遍，不再因为上一期答过、本机或工作库有 `dms-brand.json` 就跳过默认；上一次的回答只作为选项「沿用上次」。
  - **封面元素环绕人物**：新增 `assets/cover/cover-kit.js`。抠像后算人物逐行轮廓（`prof`），标题按所在行的空区间缩字，徽章 / 截图 / 便签按货架排进人物身边、贴着人物那一侧，不压人物、边缘留 gap；`KIT.audit` 查「压到人物 / 离人物太远 / 出画布」，日志 `[排版]`。A/B/C 模板有抠像时自动用这套排版。
  - **自定义封面（不用模板）**：`cover.mode` = `template` / `custom` / `both`；`cover.custom` 每套一个 AI 按本期口播写的 HTML（视觉隐喻、配色、元素都从内容来），每套横竖各一张；`cover.styles` 选模板子集。`assets/cover/custom/` 放三套写法范例（剪辑台 / 踩坑报告 / 审片批改）。封面人物可每套单独给 `photo`、`outline: sticker`、`person: false`。
  - 封面问题新增：封面怎么做（自定义 / 模板 / 两种都出 / 参考图）、自定义出几套和风格方向、封面有没有人物、人物从哪来。

- **1.16.0**（用户 2026-11-20 定）：字幕语言开工必问——中英双语（中文在上、英文在下）/ 纯中文 / 不要字幕，写进 `subtitles.lang`（zh-en / zh / none）。双语时每条字幕写英文 `en`，ASS 烧录成中文一行 + 英文小一号浅灰一行，SRT 也带两行；lint 检查每条都有英文；选不要字幕时不烧录、不导出字幕文件。

- **1.15.5**（用户 2026-11-20 定）：交付流程加第 11 步「任务做完就清理临时数据」——删分片、临时文件、作废的旧成片、被替换的旧备份，保留成片 / 字幕 / 封面 / 工程包 / 原始素材；技能备份只留最新一份；大文件先 zip 再分片、拼回后核对校验值。

- **1.15.4**：写明开工提问用的两张示例图（`assets/文字墙示例.jpg`、`assets/cover/风格样张.jpg`）已在技能包里，直接发，不重新生成。

- **1.15.3**（用户 2026-11-20 重新演示时发现）：文字墙选「输入我的品牌」后，改为在对话里直接请用户回复「主行 / 副行」，不再用弹窗（弹窗里的提示选项会被误点，出不来输入框）。

- **1.15.2**（用户 2026-11-20 演示后提出）：开工提问改成分步——视频设置 → 文字墙（首次，先发示例图再问；选「输入我的品牌」马上单独请用户打字输入两行）→ 要不要封面 → 封面风格（先发样张再问）→ 封面人物；每一步的图紧挨着这一步的问题发，不一次全发。

- **1.15.1**（用户 2026-11-20 演示开工提问时提出）：开工提问改顺序——先问视频设置（画幅、分辨率、帧率、首次的文字墙），封面的三个问题（要不要封面、风格、人物）统一最后问。新增 `assets/文字墙示例.jpg`，首次使用问文字墙品牌前先发给用户看「什么是文字墙」；文字墙只在首次问，之后沿用，用户要改时再问。

- **1.15.0**（用户 2026-11-20 定）：
  - **每次剪辑前必问**：每条新视频都要问画幅、分辨率、帧率、封面（和品牌），等回答再剪，不能沿用上一期；只有同一条视频的修改不重问。`kickoff` 同步更新。
  - **封面问题**：选了生成封面再问第二轮——先发 `assets/cover/风格样张.jpg` 让用户选风格（三种都出 / A / B / C / 发参考封面），再问封面要不要人物；要人物就提醒提前准备人物图（Codex、豆包、WorkBuddy 能按人物照 + 参考图生成，Claude 不能生图要用户提供）。
  - 新参数 `cover.photo`：用准备好的人物图做封面（一张或 A/B/C 三张），自动抠像排版，不再只能从视频里挑帧。
  - cover.md 新增「从逐字稿提炼 + 爆款结构」：钩子 / 对象 / 证据都来自口播原话；吸引眼球、好看、风格统一；交付三种风格，用户发参考图就加一版。
  - 规则：不能整条都是动画，提到公司 / 产品时配真实的官网、新闻截图和官方视频，网上的视频一律静音。

- **1.14.9**（用户 2026-11-20 定，各平台实测后）：取材规则新增「〇、什么时候要上网找素材、去哪找」——只有音频、或口播提到新闻时主动找；海外只去 YouTube 和 X（能搜、能截、能下几秒片段，X 官方 / 创始人帖子和热门评论截图）；国内先看 DeepSeek、豆包、WorkBuddy 三家官网和公众号的更新，以截图为主，抖音用用户登录的 Chrome 截图；Vimeo、TikTok、B 站、抖音视频不硬下。

- **1.14.8**（《GPT-6.2 一次发两个》第一版没有口播声音，用户发现）：edit.json 的 `master`（口播母版）路径写错时，以前 build 会悄悄换成一条静音人声轨，成片只剩音效。现在 lint 直接报错「口播母版找不到」，build 也会停下；有口播字幕却没写 master 同样报错。render 发现 mix.wav 比人声轨 / 时间线旧时会重新混音（以前只在没有 mix.wav 时才混，修好 master 后 `--reuse` 出的片子还是旧的静音混音）。

- **1.14.7**（剪《GPT-6.2 一次发两个》测联网取材时补上）：`fx-browser-shot` 新参数 `markAt`（高亮框出现时刻，跟口播对齐；以前固定在网址打完 1.5 秒后），`markLabel` 不写时只画框、不出空黄条。sourcing.md 补「用 Chrome 扩展取得更清楚、更全」：存图不带 scale、正文栏用 zoom 局部截、页面嵌入视频下载不了时在浏览器里播放截关键帧。

- **1.14.6**（用户 2026-11-20 认可，剪辑 Skill 教程结尾 logo 段）：新增「先占位，念到才亮」写法——`logo` 组件新参数 `litAt`：图层出现时是一张虚线空卡（不露 logo 和名字），到 `litAt` 亮起、logo 弹进去，配轻 / 重两声 pop。适合口播依次念出几个已经定好的名字，画面从列举开头就是满的。playbook 语义对照表和版面规则、components.md、SKILL.md 补上用法；`direct` 新增不计分的「可选写法」提示（同一段 3 个以上 logo 依次出现时）。

- **1.14.5**（今天问题复查时补上）：导演检查新增「同一句话出现两次」——同一段里两个图层写着同样的字、又同时在画面上（例如大问句还没退场，顶上又出一行同样的小标题，用户在剪辑 Skill 教程 1:37 指出过），列为建议，要 0 建议才能渲染。

- **1.14.4**（用户 2026-11-20 定）：技能只面向四个 Agent——Claude、Codex、WorkBuddy、豆包；DeepSeek 从支持列表和取材规则里去掉（口播内容里讲到 DeepSeek 时照常用它的 logo 和对话界面）。README 安装表补上豆包。

- **1.14.3**（用户 2026-11-20 定：取材要稳定，规则要细）：
  - 新文件 `references/sourcing.md`：第一次使用怎么打通取材（Claude / Codex 必须装 Chrome 扩展，提示语「为了能更好地获取网上优质素材，从而提升视频质量」；WorkBuddy / 豆包用技能自带的 grab；DeepSeek 官方应用跑不了本技能）；按口播配素材的对照表（新闻、产品、仓库、博主、数据、评论、教程、实测、对话、观点各找什么、去哪找、怎么取、用什么承载）；截图 / 配图 / 视频片段的合格标准；取不到时的换路顺序。
  - 新命令 `dms.py grab check --agent <claude|codex|workbuddy|doubao>`（"检查连接情况"）：查授权、本机无头浏览器能不能截真网页、yt-dlp，并给出这个 Agent 该装什么、对用户怎么说。
  - 新命令 `dms.py grab image <网址>`：取文章配图（og:image + 正文大图），自动记来源。
  - 修复：grab 的输出路径按当前目录解析（之前会写到技能目录里）。

- **1.14.2**（剪辑 Skill 教程换上真实 GitHub 截图时发现）：`fx-browser-shot` 的真实截图以前按固定高度裁切（左右被裁掉、比例不对），现在按窗口宽度整幅显示，比窗口高的部分靠 `scroll` 往下滚（`scroll` = 滚到超出部分的几成）；`mark` 高亮框照旧相对窗口可视区。

- **1.14.1**（用户 2026-11-20 要求：技能里像账号的文字统一隐藏成占位，用到时再按口播语义替换）：
  - 原卡里的样板账号统一换成 `@XXX1`、`@XXX2`…（同一张卡按出现顺序编号）：T31、T33、T83、T86（6 个）、M15·5（3 个）；`fx-social-post` 示例账号也改成 `@XXX1`。
  - 新规则（SKILL.md、dayan-library.md）：用进片子时按口播语义换成真实账号 / 合适称呼 / 空；成片不能留 `@XXX`。
  - lint：图层参数或 `replace` 的替换结果里还有 `@XXX` 算错误；用了带占位账号的原卡却没替换，给提示。

- **1.14.0**（用户 2026-11-20 要求：工程要能在剪辑台里改字、改配色、拖动缩放任意元素，改了不能错位断开；连线箭头要自动跟随；把要求写死进入库流程）：
  - 新规范 `references/editable.md`「可编辑动效规范」十条硬规则：连线两端绑元素自动跟随、附着装饰跟着被装饰元素走、一个节点一个容器、文字自适应不出框、flex / grid 互相让位、数字和图形同参数、逐字 / 副本运行时生成、动画不占用 translate / scale / rotate、颜色走 CSS 变量、可编辑元素写稳定编号 `data-edit`。
  - 引擎新增 `DMS.link(根, 起点, 终点, 选项)`：每帧按两端元素当前位置重画连线 / 箭头，拖动、缩放、文字变长都接得上，自动选接口方向，画线进度按真实长度算。
  - 新命令 `dms.py effect editcheck <id>`（`effect check` 最后自动跑）：手画连线、`DMS.link` 终点挪开 120px 后是否跟上、附着装饰、文字加长 60% 后出框 / 压字。2026-11-20 以后新建的动效有 error 不能入库；老动效只记进 effect.json 的 `editable` 当待升级清单。
  - 入库流程：用户丢来的卡片 / 动效先按规范升级成可编辑动效再入库，不原样嵌入。
  - 全库体检：原卡 334 张里 162 张、动效库 77 个里 52 个至少有一类问题，逐张清单写在 editable.md 文末，按清单分批升级。
  - 新动效骨架默认给每个条目写 `data-edit` 编号。

- **1.13.4**（用户 2026-11-20 要求：没有真人出镜时要能自己上网找真实素材）：
  - 新命令 `dms.py grab`：`shot` 网页真实截图（检查样式是否加载全，不全就判失败，不出假样子的图）；`clip` 视频只截需要的几秒（自动装 yt-dlp）；`allow / deny` 第一次问用户一次是否允许联网取材，记在本机，以后不再问；`ok / no` 用户确认视频片段能不能用；`list` 列素材和来源。每个素材自动记进 `素材来源.json`。
  - lint 拦下还没经用户确认（或用户说不能用）的视频片段。
  - SKILL.md 新增「联网取材」流程（找 → 截图 → 视频片段先给用户看 → 记来源），截图失败时的换路顺序（本机无头浏览器 → Agent 自己的浏览器工具存图 → 请用户截）。
  - 参考博主匿名规则明确范围：只管技能仓库里蒸馏 / 复刻来的效果；口播里讲到某个博主时，照常截他的主页、作品页放进片子。

- **1.13.3**（用户 2026-11-20 反馈：对话场景要用真实的模拟界面；素材要越真实越好，网页、新闻要用真实截图）：
  - 新动效 `fx-ai-chat-app`（AI 产品对话界面）：按 Claude / ChatGPT / Codex / 豆包 / WorkBuddy / DeepSeek 的桌面端对话页还原（官方 logo、原生配色、侧边栏、输入框），我的话在输入框逐字打出再发送，AI 先思考再逐字回复，消息可带真实截图附件，消息多了自动往上滚。
  - 新硬规则：口播里只要有和 AI 对话的意思（提要求、提意见、告诉它、截图发过去、它回我……），主画面就用真实产品对话页，连续几句用同一个窗口；通用 `chat` 气泡只用于非 AI 的聊天。素材来源顺序：用户素材 / 往期成片 → 网上真实素材（网页截图、新闻页截图 / 配图 / 视频，注明来源）→ 拿不到就告诉用户，不生成假图；写明了抓网页截图的三条路。
  - 引擎自带 40 个常用官方品牌图标（`engine/logos/`，来自 LobeHub Icons，MIT），`logo` 组件写 `brand` 就能用。
  - 新规则：画面素材优先级——真实截图 / 录屏 / 视频 > 现成动效 > 现做新动效（检查通过自动入库）。
  - 动效库扩容不变慢：每个动效分配固定编号「类号-序号」（如 `#09-08`），全部汇总进 `effects/index.json`，`catalog` 搜索只读索引、默认列前 8 个，按匹配度 + 成熟度（stable / candidate / experimental）+ 本机使用次数排序，可直接搜编号；catalog.md 改成一行一个、按类浏览，库大了不用整份读。
  - 控制增长：`effect new` 查重很像时改为建议给已有动效加**变体**（effect.json 的 `presets`，图层写 `preset`），只换参数的不新建；新动效带 `status`（experimental 起步）和 `triggers`（触发词）。
  - 每次 build 自动记录用到的组件 / 动效 / 原卡（本机 `~/.dayan-motion-studio/usage.json`）；`dms.py library audit` 体检（可能重复、该升级成熟度、没用过、缺样张 / 触发词，只给建议不删除），`library promote` 改成熟度，`library index` 重建索引。
  - 修复：动效目录读不到原卡里 JS 写法的 6 张"真实产品界面"卡（P13·1–6：ChatGPT / Claude Code / DeepSeek / 豆包 / WorkBuddy / 六家横评），现在能搜到；搜索同义词补上"告诉 / 要求 / 意见 / 发过去 / 回我 → 对话"。

- **1.13.2**（用户 2026-11-20 反馈：剪辑 Skill 教程结尾"用哪个 Agent？"字太大，后半截出了画面）：
  - 原因：`fx-hook-question` 的字号只按 box 高度算（还设了宽度上限，但按 4 个字左右的短问句设计），问句一长、box 一高就冲出画面；检查流程里也没有任何一步量文字有没有出界——导演检查只看时间和内容，逐帧试跑只抓页面报错，看接触表时缩略图太小，末尾的"Agent？"被裁掉没看出来。
  - 修复：引擎新增 `DMS.fitText(元素, 可用宽度)`，字号写成 `calc(原字号 * var(--fit, 1))`，超宽就按比例缩小；`fx-hook-question`、`fx-impact-title` 用上它，`fx-name-strip` 名字太长时整体缩小。
  - 新检查：`dms.py sweep` 跑完后给每个图层在动作做完、停住的时刻量一次文字位置，**超出画布 = 错误**（sweep 失败，不能渲染），超出自己的 box 太多 = 提醒。用 11 种标题类动效 + 超长文字压测，修复后 0 出界。

- **1.13.1**（用户 2026-11-20 要求）：剪辑 Skill 教程第一版漏放真实 logo、真实素材偏少，补上规则和组件参数。
  - 新硬规则：口播提到品牌 / 产品 / 模型 / Agent 名字时，用 `logo` 组件放官方图标，在念到名字时弹出；图标先从开源图标库 `@lobehub/icons-static-svg` 取。讲参考视频、第一版、实测、效果对比时优先放真实片段或截图，标签如实写。
  - `logo` 组件新增 `size`（图标高度，字号跟着变，默认 90）和 `row`（图标和名字横排）。
  - 修复：导演检查遇到 `fx-cursor-tour` 这类 `zoom` 是数字的动效时报错。
  - 验证：剪辑 Skill 教程 v2（4:3 60fps，26 段，四个 Agent 真实 logo + 往期成片与第一版真实画面），导演检查 0 建议、逐帧试跑 0 报错。

- **1.13.0**（用户 2026-11-17 要求）：主技能定位为通用口播剪辑，行业画面交给 Motion 模板包。
  - **删掉 6 个内置模板**（钩子开场、章节页、对比裁决、术语讲解、侧推讲解、结尾）：质量不够，对应效果用动效库里的新动效（`fx-hook-question`、`fx-chapter-tag`、`fx-vs-split`、`fx-mind-tree`、`fx-side-caption`、`fx-follow-card` 等）；模板机制保留给行业包。
  - **行业模板包**（`scripts/dms_packs.py`，规范见 `references/motion-templates.md`）：`pack.json`（id、版本、行业、要求的主技能版本、仓库地址）；装在 `~/.dayan-motion-studio/packs/<包名>/` 自动发现；`dms.py pack list / install / update / new / check [--render]`；版本不满足直接报错；模板写 `<包名>:<模板 id>`，包里动效必须 `fx-<包名>-` 开头且不和主库重名。
  - **语义选模板**：模板合同新增 `role`、`triggers`（语义标签 + 关键词）、`priority`；edit.json 新增 `packs`；`scaffold --packs` 按语义 + 关键词 + 位置打分，开场类只放第一段、结尾类只放最后一段，同一模板不超过 35% 的段落，匹配明确的直接放模板草稿（`draftTemplate`），其余写提示；`catalog` 搜索时包里的模板和动效优先。
  - **画幅 / 人物 / 版位适配**：合同新增 `composition.aspects`、`presenterCompat`；不支持当前画幅直接报错；多画幅模板的版位只能用内容区、引擎版位或按画幅分别给；模板控制人物站位时替换这一段原有关键帧；`{{brand.*}}` 自动取使用者品牌。
  - **人物全屏时内容区避开脸**：按脸的位置把内容区放在脸的一侧；竖屏圆窗在下角时内容区不再和圆窗重叠。
  - **存档分流 + 查重**：`effect new --pack <包名>` 把行业专属动效存进包；新建前和已有动效比对名称用途，相似的列出，很像时拒绝新建（`--force` 才建）。
  - 版本号改为只从 package.json 读取（之前 dms.py 里写死的版本停在 1.11.1）。
  - 新增参照包 `examples/packs/demo/`（2 个模板 + 1 个包专属动效）；README 总览图换成 12 类动效。
  - 验证：ep1 只用主技能（版面 / 断档通过，逐帧试跑 0 报错）；ep1 + 示例包（分镜自动放上结尾模板、采纳结论模板，构建、逐帧试跑 0 报错，看图确认）。
- **1.12.1**（用户 2026-11-17 要求）：角落抠像（`cutout` bl / br）不再放大裁切——人物框和原片同比例，整幅装进去，拍到全身就显示全身；默认高度约画面 56%（竖屏画布 40%），比之前小一半左右、比圆窗稍大；按脸的位置贴到角落，朝画面内侧那条边做柔和渐隐，避免原片边框切到肩膀时出现竖直硬边；旁边的内容区相应加宽。按「参考博主匿名」规则清理动效说明：质量参照统一写风格代号（参考片 E1），示例文案换成中性内容，不再出现参考片原话、节目名和播放数据。
- **1.12.0**（用户 2026-11-17 要求；在 1.11.1 基础上合并）：补齐 12 类动效，每类新增 5 个（共 60 个，全部参数化，改 props 即可复用；三画幅检查通过）：
  - 01 开场·标识：`fx-depth-word` 人物前后巨字、`fx-flap-title` 翻牌标题、`fx-hook-question` 钩子提问、`fx-collab-badge` 联名徽标、`fx-impact-title` 冲击大字。
  - 02 数据·报表：`fx-line-chart` 折线、`fx-donut` 环形占比、`fx-rank-bars` 排行条、`fx-stat-hero` 大数字、`fx-price-card` 价格卡。
  - 03 对比·论证：`fx-price-eq` 价格等式、`fx-vs-split` 左右对决、`fx-scale-balance` 天平、`fx-myth-fact` 误区 vs 事实、`fx-spec-table` 参数表。
  - 04 流程·关系：`fx-analogy-map` 类比映射、`fx-step-pager` 分步翻页、`fx-funnel` 漏斗、`fx-cycle` 循环飞轮、`fx-mind-tree` 思维树。
  - 05 引用·社媒：`fx-news-card` 新闻卡、`fx-hot-list` 热榜、`fx-social-post` 社媒帖、`fx-phone-comments` 手机评论、`fx-poster-wall` 海报墙。
  - 06 人物·字幕：`fx-chapter-tag` 章节标签、`fx-name-strip` 名条、`fx-side-caption` 侧边说明、`fx-speaker-quote` 金句引用、`fx-keyword-pop` 关键词弹出。
  - 07 收尾·CTA：`fx-next-episode` 下期预告、`fx-follow-card` 关注名片、`fx-comment-ask` 评论区互动、`fx-series-list` 系列目录、`fx-end-brand` 品牌落版。
  - 08 转场（全屏覆盖层，盖住切点）：`fx-glitch-hit` 故障闪切、`fx-zoom-burst` 冲刺变焦、`fx-shutter` 快门开合、`fx-swipe-bands` 彩带横扫、`fx-light-sweep` 光斑过曝。
  - 09 界面演示：`fx-app-gen` AI 生成面板、`fx-browser-shot` 浏览器实拍、`fx-cursor-tour` 光标导览（放大圈）、`fx-terminal` 终端命令、`fx-settings-toggle` 设置开关。
  - 10 背景：`fx-bg-aurora` 极光、`fx-bg-dotwave` 点阵波浪、`fx-bg-tilt-words` 斜排关键词墙（实心 / 描边交替）、`fx-bg-spotlight` 舞台追光、`fx-bg-blueprint` 蓝图。
  - 11 浮窗·画中画：`fx-float-shot` 3D 悬浮截图、`fx-stack-shots` 截图叠放展开、`fx-tag-callout` 条码吊牌、`fx-sticker-pop` 贴纸印章、`fx-magnify` 放大镜。
  - 12 质感·调色层（放 globals）：`fx-vignette` 暗角、`fx-light-leak` 漏光、`fx-film-grain` 胶片颗粒、`fx-color-grade` 统一调色、`fx-scanlines` 扫描线。
  - **真实图片规则**：热点新闻、海报、网页、作品配图只能用真实图片并注明来源；带图字段没给真图时显示「待放真实图片」占位，绝不生成假图。
  - **版面要满 + 动效接力**：box 可写 `zone` / `zone-main` / `zone-aside` / `zone-top` 等内容区，按人物站位和画幅（16:9 / 4:3 / 9:16）自动给尺寸；同区动效自动接力到下一句再退场；`direct` 新增「版面太空」「动效断档」两项检查。
  - **人物前后层**：图层 `front: true` 放到人物前面；`scene.personFront` 按段让人物压在 MG 前（巨字在人身后）。
  - **抠像站位改正**：`cutout` 人物直接抠出站在左下 / 右下角（不放进圆里，带投影和细描边），不放大、不裁切，整幅原片按原比例装进去（拍到全身就显示全身），默认高度约画面 56%（竖屏画布 40%），比圆窗稍大；圆形 / 方形头像窗是普通裁切，随机轮换。
  - **每次调用先检查更新**：开工前先拉取 GitHub 仓库，有新版本就更新后再继续。
- **1.11.1**：封面修复（做《浏览器控制失效》封面时发现）：工程里没有抽好的人物帧时，先一次性按 4 帧/秒抽小图再选帧（原来逐帧 seek，180 秒竖拍视频选帧会超时）；选帧时脸以下的身体和手在动也扣分（避免手势糊掉的帧）；静止度比较改成隔一帧；截图标签里的英文不再被样式错位吃掉。
- **1.11.0**：按用户要求把"动画能力"写成硬标准，原卡可以改了直接用（用户 2026-11-13）：
  - **原卡可改**：`dayan` 组件新增 `replace: [[原文, 新文], …]`，把卡里任意样板文字、数字、价格、产品名换成本期口播内容（原卡库 mount 时替换，逐帧动画不受影响）。新增 `dms.py card <卡号> [--replace 表.json]`：出样张（入场 / 落定 / 后段），列出卡里全部可见文字，给出可直接抄的写法。catalog 里每张原卡的写法改成 replace 版。
  - **密度硬指标**（导演检查「画面单调」）：每分钟至少 15 个动效；一段超过 12 秒段内没翻页就提示拆段，要求一两句话换一次画面。
  - **背景更丰富**：新增 look `wall-<皮肤>`（16 套文字墙皮肤直接当章节外观，亮底 `light: true`）；scaffold 的外观轮换加入 5 套文字墙皮肤；外观检查按文字墙皮肤区分，要求每分钟 2–3 种背景、全片至少 max(4, 分钟 × 2.5) 种，同一背景连续不超过 20 秒。
  - 编排手册重写：硬指标表、按"一两句话一段"切段、段落配方（每段 2–4 层）、背景菜单（色块 / 质感 / 16 套文字墙）、原卡改用流程。
  - 范例 `examples/claude-vs-codex/` 按新标准调整：拆长段、换了 3 处文字墙皮肤，每分钟约 20 个动效、16 种背景，新导演检查只剩 2 条标签误匹配。
  - 修复：build 时原卡库有更新会重新拷进工程；没有真人的片子不再报"人物形态少于 3 种"。
- **1.10.0**：让 Codex、豆包等其他助手也能剪出有画面的片子。起因是用户把技能交给外部助手剪的一条 180 秒样本：19 段里 15 段是"小标题 + 同一个深色界面示意卡"，组件只用了 6 种，原卡库没碰，导演检查却显示 0 条建议。
  - 新增 `references/orchestration.md` 编排手册：6 条底线、先看素材、先写编排单再写 edit.json（附范例行）、选动效的顺序、现做新动效的要求和参考实现、语义 → 主画面速查、看图检查、失败复盘。
  - 新增 `dms.py catalog`：生成 `references/catalog.md`，按语义分组列出全部 390 项（组件 40 · 动效库 16 · 内置动效 6 · 原卡 328）；`dms.py catalog 关键词` 直接搜，并给出可抄进 edit.json 的写法。原卡的参考片来源不输出。
  - 新增 `dms.py plan`：把 edit.json 或工程整理成编排单 `plan.md`，每段的主画面一目了然，只有文字的段落会标出来。
  - 导演检查新增第 8 类「画面单调」：某段只有文字、同一个组件超过 35% 的段落、自制动效超过 3 段、画面组件种类少于 max(5, 段数 / 3)、超过 1/4 的段落只有文字。
  - 新增根目录 `AGENTS.md`（Codex 会读）；SKILL.md 顶部加"给所有助手的硬规则"。
  - 新增完整范例 `examples/claude-vs-codex/`（make_edit.py + edit.json + plan.md）。
  - 实测发现：多数原卡带写死的示例文字、价格和别家产品标（如 M03·2 显示"¥8,000"），直接嵌入会出现假内容。文档已改为"原卡当版式参考，用组件重搭；嵌入前必须确认文字都替换了并看静帧"。
- **1.9.2**：封面配色加"前景 / 背景对比"规则（用户 2026-11-13：深色字压深色底是失败的设计；浅底深字、深底浅字才对）。三种风格本身不变：
  - 模板对每处文字按 WCAG 对比度检查（大字 ≥ 3:1，其余 ≥ 4.5:1，底色按实际落在的色块 / 半透明混合 / 页面背景计算），不够就自动修，修完还偏低的在日志里打印"[对比度]"。
  - B 风格：深色胶囊里的高亮字不再直接用品牌主色（深紫时会看不清），改为按顺序取第一个看得清的颜色；白胶囊副标题自动加深；数字徽章改为深色玻璃底。
  - C 风格：数据卡提亮底色、加亮边；真人身后加青色背光，深色衣服不再和暗背景糊在一起。
- **1.9.1**：文字 + 背景版（没有真人）封面的主标题放大（用户 2026-11-13 反馈"主标题还可以再大一点"）：竖屏标题区左右边距 70 → 44px、字距收紧，最大字号 160 → 200；横屏标题区从 48% 宽加到 56%（话题元素区相应收窄），最大字号 150 → 180；标题里的 "vs" 缩成小号斜体。有真人的封面不变。
- **1.9.0**：成片渲染完**自动出一套封面**（用户 2026-11-13 要求；只新增封面输出，剪辑、动效、声音、字幕流程都不变）：
  - 新命令 `dms.py cover <工程>`；`render` 结束后自动调用（`--no-cover` 跳过，封面失败不影响成片），封面放在成片旁边的 `<成片名>_封面/`；`export` 复制到 `deliver/封面/`。
  - 三种风格（A 手账贴纸 / B 科技海报 / C 电影海报）× 竖屏 3:4（1080×1440）+ 横屏 4:3（1440×1080），另出 `封面_总览.jpg`。
  - **有真人**：在人物可见区间里抽帧，按人脸可信度、清晰度、静止度、正脸程度、抠像完整度（头顶留白、两侧不截、身体完整、没把椅背抠进来）打分，选 3 帧给 A/B/C。绿幕用色键，其他背景用 MODNet 人像抠图，抠不了退回照片卡。只做轻度美化（不改五官、不去痣、不镜像），A 版加贴纸描边。
  - **没有真人**：文字 + 背景版（大标题、副标题、数字徽章、话题截图，加各风格的背景装饰）。
  - edit.json 新字段 `cover`（标题两行、高亮词、副标题、便签、数字徽章、截图、品牌色、手动选帧、按风格覆盖），说明见 `references/cover.md`；模板 `assets/cover/cover.html`，截图脚本 `scripts/cover.mjs`。
- **1.8.1**：兼容性修复（在 Python 3.10 + ffmpeg 4.4 的 Linux 环境实测《Claude vs Codex 动画实测》时发现）：
  - `dms.py kickoff`：一处 f-string 内嵌引号在 Python < 3.12 报语法错误，改成先拼字符串再打印。
  - `dms_audio.py` 混音：ffmpeg 4.4 的 `sidechaincompress` 无法自动协商格式，输入前加 `aformat=fltp/48k/stereo`。
  - `presenter.fps`（新可选字段）：整片没有真人（纯录屏口播、人物全程 `hidden`）时可设 `"fps": 1`，人物帧只抽 1 帧/秒，省磁盘和 build 时间。
- **1.8.0**：用技能自己做了一条 62 秒的技能介绍动画（一条口播的流水线之旅），过程中新做并沉淀 9 个动效：
  - `fx-raw-clip` 口播原片（灰变彩、口误气泡蒸发）、`fx-word-tape` 字卡听写 / 口误剪除（listen / cut 两段画面连续，碎片带重力）、`fx-storyboard` 分镜翻牌（念到哪个词哪格就翻出来演）。
  - `fx-sound-desk` 音效台（波形落到接触点 + 响度表收敛到 −15 LUFS）、`fx-director-scan` 导演检查扫描（红框 → 自动改正 → 绿勾）、`fx-aspect-drop` 三画幅落地、`fx-deliver-fan` 交付文件发牌。
  - `fx-conveyor` 流水线传送带（globals 常驻，随 push 转场滚动，做"一镜到底"的跟拍感）、`fx-station-strip` 全景收束（拉远看全貌 → 收拢闪白接下一层）。
  - `title` 新增 `ebSize` / `subSize`：眉标和副标题字号可调（大标题做章节页时眉标不再只有 22px）。
- **1.7.0**：4:3 和竖屏不再"一面墙 + 一张人物卡用到底"（参考风格 A–D 迁移）：
  - 新字段 `scene.look` 章节外观预设 11 种（暗胶片、纯蓝色块、米白纸、霓虹紫 + 章节水印、紫色过渡、荧光绿色块、HUD 暗蓝、倾斜作品墙、品牌文字墙 ×2、红色放射），一键换主题 + 背景；新增主题 `neon-violet` `pop-red` `block-lime`；样张见 `references/looks_gallery.jpg`。
  - `scaffold` 自动排外观和人物版式：约两段一章换 look，开头暗底钩子、结尾红色放射 + 大圆喊话；人物按画幅菜单轮换（16:9 / 4:3 / 9:16 各一套），圆窗每章换角，全屏段超过 9 秒自动推近一次。
  - 导演检查新增第 7 类「样式单一」：同一外观连续超过 24 秒、全片外观少于 3 种、人物同一形态超过 25 秒、圆窗总在一个角、人物形态少于 3 种。
  - 播放键小精灵重新设计：果冻体渐变 + 高光、带反光点的大眼睛、悬浮手套和小圆脚（去掉火柴棍手脚）。
  - 修复：清单 / 数字卡 / Logo 卡在彩色底上的文字颜色；发光结论字在米白纸、荧光绿底上改成深色实字。
- **1.6.2**：片头 solo 延长到 10 秒（5 小节）并加入原创角色：新动效 `fx-play-sprite` 播放键小精灵（关键帧路径驱动的跑/跳/翻跟斗/滚/点击/踩/放技能/蓄力/挥手/鞠躬，自带挤压拉伸、拖影、影子、冲击环），放在 `globals` 里跨场景常驻，和画面元素按实测坐标互动；转场加入 split / rect / text-mask（▶）。
- **1.6.1**：片头 solo 定成"发布会感"结构：前 2 秒电影感开场（新动效 `fx-horizon-title` 地平线 + 衬线品牌字，配乐只有铺底）→ 第 2 秒鼓点进来，每拍 0.5 秒闪一个动效 → 大字砸下收住进人物。
- **1.6.0**：片头 solo：`cut.json` 加 `pre`（口播前补几秒，首帧定格 + 静音，词时间自动后移）；配乐加 `range` / `fadeOut`（只在片头 solo 里出卡点配乐，口播部分仍无配乐）。新转场 `page` / `page-back` 翻书（左侧书脊透视翻页，"翻来翻去"连用）。动效库新增 4 个：`fx-editor-timeline` 剪辑工程时间线、`fx-cta-buttons` 三连按钮、`fx-repo-card` 开源仓库卡、`fx-comment-pick` 评论区挑选。修复：演示区暗场底板不再压暗侧边人物卡；导演检查正确计算演示区里每一拍的子元素时间、识别"五分钟"这类单字数字；`type` 组件支持 `size`；动效骨架类名不再重复 `fx-`；引擎补 `inCubic` 缓动。新命令 `dms.py sweep`：渲染前逐帧试跑查页面报错，`effect check` 也自动逐帧试跑。
- **1.5.1**：新增 `references/quality.md` 动效质量标准：风格 A–D 都是质量参照（风格 C 最贴近用户口味），进与出、同页连续演示、翻页丝滑、高级感细节、新动效自检清单；`effect.json` 增加 `ref` 记录参考做法。
- **1.5.0**：动效不够时"先选、再做、检查、沉淀"写进技能：新增 `effects/` 动效库（`dms.py effect new / check / list`，build 自动加载），新动效标准（跟字走、入场落定、音效、三画幅、无品牌）+ 质量参照风格 C（少而连续、翻页丝滑、空间不换、逐个累加、不抢人）；`effect check` 三画幅各 4 帧出样张；首个沉淀动效 `fx-before-after` 前后对比滑块。
- **1.4.0**：三种画幅实测（16:9 / 4:3 1440×1080 / 9:16 1080×1920）：侧推讲解支持竖屏（人物上方宽幅圆角卡 + 下方演示区）；`demo` / `quote` 版式预设按画幅自动换位，4:3 自动加宽演示区；叠卡按演示区宽高自适应缩放；edit-spec 新增「画幅差异」。
- **1.3.1**：品牌也可以放在工作库里——作品所在文件夹或任一上层文件夹有 `dms-brand.json` 时自动使用，开工第 4 题不再问。
- **1.3.0**（用户 2026-11-07 定稿）：
  - 侧推讲解按素材分两种：横拍（16:9）整幅推到一侧 + 让出的一侧由深到透的渐变遮罩（参考风格 D3）；竖拍裁成大小适中、带圆角的人物卡放到一侧（上下不顶边），身后露出品牌文字墙。
  - 新组件 `demo-zone` 演示区：按逐字稿一拍一拍换演示（叠卡 / 对话 / 提示词输入 / 对比 / 流程 / 进度 / 数字 / 组成图 / 时间线 / 文档…），新拍前推、旧拍后退淡出，自带只压暗不模糊的暗场；playbook 新增「演示区语义对照」；lint 会提示"全是同一种演示"。
  - 开工问题只在**新作品**时问，并新增第 4 题「文字墙品牌」（带示例）；品牌存在本机配置 `~/.dayan-motion-studio/config.json`（`dms.py brand show/set`），文字墙、角标、名牌、窗口标题全部用使用者自己的品牌；没设置时用中性占位 MOTION · STUDIO，技能里不再写死任何人的品牌。
- **1.2.1**（按用户反馈调整"侧推讲解"）：人物侧移时和全屏完全一样（去掉羽化和额外模糊，干净平移）；侧边遮罩改成半透明讲解底板（不铺满半屏，约 50% 不透明，能隐约看到背景；横拍压在画面上并自动避开人物，竖拍放在竖幅下面）。
- **1.2.0**（新增"侧推讲解"效果，来自参考片风格 D3）：
  - 人物窗新状态 `side`：人物不缩小，整幅画面推到一侧并轻推近，让出的一侧用模糊延展补齐、压深色渐变遮罩；横拍整幅平移、竖拍整条竖幅移动，边缘羽化。
  - 新组件 `panel-stack`（叠卡讲解：新卡盖上、旧卡后退变暗，图标块分支连线到要点行，三种样式 ornate/glass/clean）和 `glow-quote`（结论逐字发光，可选得意黑字体，OFL 授权已随附）。
  - 新内置动效「侧推讲解」side-explainer，含 12 帧动效样张；样张用示意人物剪影，不放真人。
  - 嵌套列表里的 cue（cards[].items[].cue）也会按关键词对齐；lint 增加人物窗状态检查和"侧移停留过久"提示。
- **1.1.0**（全面提升到"均衡 9 分"）：
  - 转场：新增斜向擦除 `wipe-diag`、中线拉开 `split`、矩形展开 `rect`、百叶窗 `blinds`、文字镂空 `text-mask`、元素承接 `morph`（同名 `share` 层从旧位置平滑变到新位置）；遮罩类转场的旧画面会挖掉同一块，旧元素不会压在新背景上。
  - 质感：方向性运动模糊（按每帧位移）、卡片落地投影、弹性落定 `settle`、贴合形状的光泽扫过，默认开启。
  - 导演检查 `dms.py direct`：大字照抄字幕、一段讲两件事、画面静止、口播有画面没有、出现错位、字幕可读性；`lint` 增加转场检查。
  - 分镜草稿：按语义直接放好带 cue 的草稿元素、统一文字墙与转场。
  - 人脸：YuNet 五官关键点定位 + 前后向 one-euro 零延迟平滑，渲染端 Catmull-Rom 插值；Haar 兜底。
  - 字幕：说到关键词那一刻变色 + 外发光一闪 + 纵向轻弹；按词边界断行（jieba，可选），标点不进行首。
  - 声音：CC0 真实采样音效库（Kenney、Ben Burnes，137 个），按同类合成音效响度对齐；默认不加背景音乐。
  - 交付：透明动效层 `dms.py overlay`（ProRes 4444 / VP9 透明）；XML 增加 V2 动效层轨和每段标记点，另附段落标记 CSV。
- **1.0.4**：每次调用先问画幅、分辨率、帧率，用户回答后才开工；技能暂不定义模板（内置的 5 段只叫"内置动效"，不当作剪辑风格模板，开工时不让选），剪辑时按语义选用；内置动效不编号、用名称指代，各有一张 12 帧动效样张（`template gallery` 生成）。
- **1.0.3**：参考博主全部匿名为风格代号（风格 A–D / 参考片 A1…D3），技能规则要求以后蒸馏新风格也只记风格不记身份；文字墙定稿为标准（用户确认）：整面墙统一柔焦加深到 5px、亮度补偿到 1.55 保证墙字可读；前景背后的局部柔焦默认关闭（引擎保留 `depth` 可选）；`lint` 会提示偏离文字墙标准的参数；左上角「大琰DAYAN」角标默认关闭（`signature.enabled:true` 打开）；交付步骤加上"存进本地工作库 `D:\Claude\Claude motion动画`"。
- **1.0.2**：文字墙默认改为 tight 版式——主标识特粗黑体 + 实心中性灰，副行保持皮肤配色并提亮，行距/字距收紧，各行错位起步（开场不再有竖向空缝），轻柔焦，水平排列；`layout:'library'` 可回到原版。配乐改为按实测响度对齐电平、柔和闪避，成片里配乐约比人声低 11 dB（之前几乎听不到）。渲染时每个页面第一帧先预热，避免截图/成片首帧漏画；导出时优先用最近一次渲染的成片。
- **1.0.1**：文字墙改为原样沿用 DAYAN 动效库（上行「大琰DAYAN-AI」、下行「DAYAN · AI STUDIO」，16 套皮肤参数一致）；修复渲染时每段第一帧可能漏画文字的问题；混音结尾不再被截短。
