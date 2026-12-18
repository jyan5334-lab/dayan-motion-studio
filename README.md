# 大琰DAYAN Motion Studio · AI 口播自动剪辑技能（v1.23.0）

把一条口播原片（或纯音频/纯录屏）交给 AI 助手，说一句"帮我剪辑好"，它会先通过**交互式弹窗卡片**分 5 步让你点选规格（支持自定义输入），再自动完成转写、去口误气口、中英双语字幕、语义编排 MG 动画、高拟真实景交互与机制可视化动画、录屏放大聚焦、转场音效与 60 帧渲染，同步输出可继续精修的剪辑工程（剪映 / Premiere / 达芬奇）与语义驱动横竖版封面。

这是一个 **Agent Skill**：全面兼容 **Antigravity（谷歌反重力）、Claude Code、Codex、WorkBuddy、豆包** 五大主流 AI 助手。全部动画由 HTML 时间轴引擎逐帧实时渲染（支持拟真 HTML/CSS、SVG、Canvas 2D 与 Three.js，纯时间函数驱动、可拖动预览），不依赖视频生成模型。

![12 类动效](assets/effects-overview.jpg)

---

## 核心能力（v1.23.0 最新特性）

- **真实办公场景仿真 + 强逻辑机制动画 3 件套 + 硬边界第 18–20 条（v1.23.0，动效库扩至 121 个）**：
  - **新增 3 套强逻辑机制动效入库**：`fx-multi-drop-ingest`（4 套真实办公软件界面逐拍光标框选 → 4 路带粒子发光 SVG 贝塞尔连线汇入 AI 接收框）、`fx-cross-audit-radar`（三文档并排激光扫描 → 红色逻辑连线击穿两表打架/断尾立项并放大锁定马赛克打码金额）、`fx-slop-filter`（AI 黑话防火墙实时画红叉拦截赋能/抓手/闭环 → 经流光导管输出真实业务人话）；
  - **规则与质检全面锁死（第 18–20 条硬边界）**：`dms.py direct` 新增真实办公场景词（文件夹 / Word周报 / Excel / 飞书 / 打码后台 / 交叉对账）语义拦截，严禁用纯文字卡片敷衍核心卖点；固化口播方位词强对齐、双行色块主标题行距呼吸感与防裁切防撞顶栏规范；
  - **防噪点无损画质渲染链路**：`dms.py build` 人物抽帧默认升级为最高质量 `-q:v 1 -qmin 1`；`dms.py render` 与 `render.mjs` 原生新增 `--lossless-png` 无损 PNG 帧管道直压 H.264，彻底消除细小文档文字与人物肤色噪点。

- **活态连续翻页舞台引擎（`preset: "living-stage"`）+ 7 套 1:1 复刻高定动效模板（v1.22.0，换客户只需换 JSON 内容）**：
  - **引擎级「永动水印舞台 + 连续翻页 + 共享形变」**：新增全局永动底布 `globalBackdrop: "brand-wall"`（深炭黑品牌水印墙跨段永不断裂、换客户只改 `brand.wall`）与 4 种物理级连续转场 `conveyor-left` / `conveyor-right` / `conveyor-up`（底层水印墙静止连贯，前景页卡像画廊滑轨连续推进）及 `stage-morph`（相邻段落同名 `share`/`persistId` 图层自动弹性缩移承接、新旧配角平滑侧滑进出）；完整联调样片见 [`examples/living-stage-demo.json`](examples/living-stage-demo.json)（`lint` + `sweep` 0 报错通过）。
  - **7 套 1:1 复刻高定活态动效模板全部过四画幅 `effect check` + `editcheck` 0 错 0 警入库（动效库扩至 118 个）**：
    1. `fx-kinetic-behind-title`（人物背后 95% 全宽通栏波浪飘字从下往上/从左往右级联 + 失重漂浮，以及 55% 画高超级巨字砸场，人物居中压字拒绝小气躲头）；
    2. `fx-conveyor-pages`（水平连续翻页画廊滑轨，居中放大当前页、右侧预告下一页边角）；
    3. `fx-stage-compare-morph`（单窗先居中展示 → 不切屏平滑左缩 + 右侧滑入对照窗 + 中间弹出 `≈/VS` 徽章）；
    4. `fx-poker-deck-fan`（3D 黑金菱形卡背逐张翻面发牌 + 聚拢成弧形扑克手牌扇面 + 红黑榜点名抬升）；
    5. `fx-receipt-ticker`（实拍开场热敏小票逐行打印、实时滚动合计 + `NO ADS` 贴纸）；
    6. `fx-chapter-rail`（全片顶部常驻磨砂章节进度胶囊条，随时间节点自动亮灯推进）；
    7. `fx-spatial-canvas-pan`（多平台 4→8 延展与元素周期表逐格亮灯聚焦矩阵）。

![活态连续翻页 7 件套四画幅验收样张](assets/活态连续翻页_7件套样张.jpg)

- **AI 自动生成封面黄金标准升级（`cover.mode: "ai-gen"` · v1.22.0）**：
  - **动态选人 + 动作可控双模式（`pose_mode`）**：每期可自由重选不同授权人物照作为锁脸底图；支持 `custom`（100% 锁人脸，自由设定手势穿搭与 3D 发光道具交互）与 `preserve-pose`（不设定新动作，保留原照姿态与服装，仅做暗场电影级冷暖轮廓光、环境反光重构与完整封面包装）；
  - **反套话爆款钩子 + 先竖后横双图锚定**：禁用“直接掀桌子/杀疯了”等空话，强制从逐字稿提炼「痛点反差 + 流量大词 + 真实数字」，先出竖版 `3:4` 逐字验图，再双图锚定独立重排同款穿搭横版 `4:3`/`16:9`；`dms_cover.py` 升级自动识别 `4:3` / `16:9` 命名并拼装总览图（官方黄金样板见下图）。

![AI 双版黄金样板总览（竖 3:4 + 横 4:3 同款锁脸穿搭）](assets/cover/custom/参考样式_AI双版黄金样板_总览.jpg)

- **剪映专业版原生可编辑草稿直出 + 无损轻量 RGBA 透明 `.mov`（v1.21.0，剪映 11.9.3 实测全轨通过）**：
  - `dms.py export` 在保留 Premiere / 达芬奇 XML 的同时，自动生成 **`deliver/剪映草稿/<标题>_剪映草稿/`** 与便携式 **`一键导入剪映.bat`**（自动探测本机剪映草稿目录并按当前真实路径重写素材地址，拷贝到任何盘符/电脑均不报素材丢失）；支持 `dms.py export proj --install-jianying` 一键直装到本机剪映草稿库；
  - 点开剪映直接全轨自动就位、随意更改：**V0 隐藏备用纯口播原片**（点亮即可替换局部包装）、**V1 按分镜切段无字幕主画面**、**V2 分镜切段透明动效轨**、**A1 人声 / A2 音效 / A3 配乐独立 48kHz WAV 音轨**、**T1 中文字幕 + T2 英文字幕剪映原生文本轨道**（非烧死画面，双击直接改字/字体/样式）；
  - `dms.py overlay` 与 `render.mjs` 新增 **`--codec png`**（无损 RGBA PNG-in-MOV，零重编码封装，剪映 11.9+ 实测 100% 透明不黑底且体积仅为 ProRes 4444 的 1/4）。

- **跨模型通用实拍图与视频节选取材 + 第 11–15 条代码级硬门禁（v1.20.0）**：
  - **去掉 AI 视频生成依赖，全面跨模型通用**：宏观/微观/科学/城市/抽象意象（如 DNA、黑洞、芯片算力、采访空镜）优先联网获取 **CC0 / 公有领域 / 官方 3–8 秒静音视频节选**（Pexels / Pixabay / Coverr / NASA / ESA / YouTube 官方频道）或 **Wikimedia / NASA 高清实拍图**（全部写入 `素材来源.json`），无合适实拍或网络受限时直接用或现写高精 Canvas 2D / SVG 语义动画演活意象，**严禁退回文字卡片堆叠**；
  - **第 11–15 条硬边界全部锁进 `lint` + `direct` 代码级硬拦截**：
    1. **反文字卡堆叠与反“大框小字”**：泛用纯文字卡（`checklist`/`chips`/`flow`/`compare`/`stamp`/`number`/`title`/`quote` 等）作主画面占比全片硬封顶 `≤ 35%`（`direct`【文字卡堆叠过度】硬拦），`number` 仅放真实数字严禁塞 `CEO`/`AI`/`核心`/`H1` 空壳词（`lint` 硬拦）；
    2. **评论与长文截图完整无裁切**：`direct` 智能区分软件操作录屏与原文阅读截图（网友评论、AI 完整回答、长文公告），豁免原文 `fit: "contain"` 全图展示，并硬拦原文图盲目 `zoom > 1.2` 裁切文字（【原文截图裁切】）；
    3. **开篇节奏与呼吸感**：有真人首选第 0 秒真人直出 + 局部抠像背后立体巨字（`fx-depth-word` + `personFront: true`）；纯标题开场 `dur < 2.2s` 闪切由 `lint` 直接硬拦；
    4. **单行横排与工程防呆**：`lint` 硬拦 `media` 表资源漏写 `@` 前缀（防透明空白框）与 `glow-quote` 矮框（`h ≤ 0.16`）未显式设 `size ≤ 28`；
    5. **渲染前 24 帧接触表双重验收**：≥ 2 分钟长片最终渲染前必须先出 24 帧 `stills/contact.jpg` 目视自查并经用户确认。
  - **新增 11 套原创 Canvas 2D / SVG 语义动效入库（全过四画幅 `effect check` + `editcheck` 0 error / 0 warn，动效库扩至 105 个）**：`fx-venn-insight`（技术∩人性交汇维恩图）、`fx-title-dock`（标题驻留平滑停靠）、`fx-ai-wave-rise`（AI 能力浪潮跃升）、`fx-code-flow-live`（代码自检实时闭环）、`fx-cosmos-science`（DNA/黑洞微观宏观科学演化）、`fx-crutch-vs-engine`（断裂拐杖 vs 咬合双齿轮引擎）、`fx-prompt-dispatch`（7 模型神经并发调度）、`fx-editorial-doc`（社论长文卡片高清展示）、`fx-watershed-ridge`（三道分水岭等高线进阶）、`fx-human-ai-loop`（人机决策校验双循环）、`fx-digital-tribute`（数字时代微光地球致敬）。

- **内置 328 张原卡库完整随仓接通 + 全库联合召回（v1.19.2）**：恢复内置 `assets/dayan-library.html`（已脱敏 `@XXX1` 占位）并重新生成 `references/catalog.md` 全部 479 项全量索引；同步修复 `dms.py catalog --batch` 默认跳过原卡且评分压低 `原卡库` 权重的检索断层，确保每条新片自动在「40 引擎组件 + 105 定制动效 + 334 原卡库」之间混合编排。

- **引擎稳定性与绝对对比度双锁（v1.19.1）**：彻底根治 `flow` 流程步骤组件未传 `highlightLast` 时的 30Hz 闪烁问题并升级四步双行紧凑排版；新增 `amber-contrast` 纯白高反差主题并重校 `a-amber`/`a-red`/`a-cobalt`/`a-blue` 放射与渐变底色，杜绝任何前景与背景近色撞车；`sweep` 与 `direct` 同步升级为**多色标/双射线逐色取最坏 WCAG 对比度硬门禁**，再也不漏拦“橙底橙字”类低对比画面。

- **双模高点击率极简封面系统（主力 AI 定制生图 `ai-gen` + 备用内置免额度版，均出横竖双版）**：彻底告别抠像缩角落与四卡文字墙！**方案一（`ai-gen`，主力）**锁定本人五官表情与特征痣，动作手势、服装与整场景配色全随项目创意，**严格保证同一选题横竖双版服装穿搭 100% 一致**，支持 Logo 环绕、3D 道具与 `person_pos`/`person_style`/`title_spec`/`visual_elements` 可选定制；**方案二（`custom`/`template`，0 配额备用）**紧密裁切并放大固定人物抠像占主视觉重心+地平线背光融底，文字密度与视觉结构向 AI 版极简高点击排版全面靠齐（样本见 `assets/cover/custom/极简AI视觉核心.html`，效果见下图 [双模封面_标准样张.jpg](assets/cover/custom/双模封面_标准样张.jpg)）。

- **硬边界第 10 条：语义动态数量 3D 星环旋转抽卡（`#11-09 fx-orbit-cards`，有人绕人 / 无人绕中心标识双模）**：深度学习头部 3D 环绕卡片演示语法，彻底拒绝固定凑数——**口播讲几个知识点就自动生成几张卡**（推荐 3–8 张、硬上限 12 张，`≤6` 张自动舒展单轨、`≥7` 张自动上下交错双轨），按每项 `cue`/`at` 说到哪点就主动旋转抽卡放大 + 暖金大字与金色微粒消散联动；内置 **`person-orbit`**（有真人出镜且 `scene.personFront:true` 时在人物双肩背后旋转、抽卡至安全侧 0 遮人脸）、**`hub-orbit`** / **`hub-center`**（无真人时围绕中心产品 Logo 或事件标识做真 3D 前后 Z 轴穿插环绕，横屏抽卡星环自动让位、竖屏 9:16 自动切换上下分屏），过四画幅 `effect check` + `editcheck` 0 error / 0 warn（样张见 `effects/fx-orbit-cards/sheet.png`）。

- **去平台化真实手机关注交互（`fx-phone-follow` 3 套旗舰样式 + `direct` 硬拦截）**：淘汰扁平白卡 `fx-follow-card`，新增苹果 Pro 钛金属原型机承载的 1:1 真实短视频关注组件 **`fx-phone-follow`**，内置 **`profile`（真实个人主页点红按钮关注）、`feed-plus`（刷视频右侧头像红加号关注+点赞）、`popup-card`（看片滑出半屏主页名片抽屉）** 3 套样式；全套采用**去平台化设计**（无抖音/小红书/视频号等具体平台 Logo 或水印，确保一稿无缝分发国内外全平台不限流），`direct`【语义模拟不到位】自动拦截结尾仍用扁平关注卡的工程（3 样式对比样张见 `assets/真实关注交互_3样式样张.jpg`）。

- **硬边界第 9 条：语义驱动高定开场背景（6 套内置高能轮换 + 主题不合必须现做 + 代码级质量门禁）**：在经典 `a-red` 红色放射光基础上，新增 3 套纯 Canvas 2D 高冲击背景动效（`fx-bg-vortex` 赛博霓虹透视隧道、`fx-bg-radar` 暗红警戒雷达冲击波、`fx-bg-prism` 电影级斜切棱镜光束）与 5 套 `LOOKS` 开场预设（`a-cobalt` 电光钴蓝放射、`a-amber` 黑金熔岩射线、`o-vortex`、`o-radar`、`o-prism`）；当口播主题不适配内置 6 套时，AI 必须按整篇口播语义现做专属高定 `fx-bg-*` 动态背景，并由 `direct`【开场背景质量不足】与 `effect check`（拦截 `Math.random` / 静态壳 / CSS `transition`）双层代码锁死质量底线；同步新增 `#04-06 fx-api-kill-switch`（API 连夜拉闸与生态防火墙透视）与 `douyin.svg` 官方矢量图标（样张见 `assets/高能开场背景_6套样张.jpg`）。

- **抗膨胀 O(1) 架构（Tree-shaking 按需打包 + 全库联合低 Token 召回）**：`dms.py build` 默认递归扫描 `timeline` 按需打包动效（仅拷贝/注入本片实际用到的组件，无需全量加载全部动效，需要时可加 `--all-effects`）；`dms.py catalog` 支持中文短语分词、`--compact` 极简模式、`--batch` 默认全库联合召回（覆盖 40 组件 + 118 定制动效 + 334 原卡，按需可用 `--src fx|comp|card|core` 定向过滤）与 `--show` 单项查参，动效库扩至数百/上千个也不拖慢渲染、不浪费 Token。
- **全链路代码级防呆（真 DOM WCAG 对比度 + 智能孤字折行 + 框选随图锚定 + 抓图净屏）**：`sweep` 逐帧检查升级为真实 DOM 合成色 WCAG 对比度硬阻断与 `Range` 行宽比孤字折行识别（放行均衡双行、硬拦 `≤8` 字折行与孤字尾行），并覆盖 `litAt`/`revealAt`/`winnerAt`/`markAt`/`sendAt` 全部延迟亮起时刻；`fx-browser-shot` 高亮框锚定在网页截图内同步滚动且标签四向自动避边；`grab` 抓网页图自动静默隐藏底部 Cookie 条；`stamp` 亮色色条自动切深色文字、`compare` 卡片去下半截大留白；`direct` 升级真实 WCAG 校验与短片强饱和背景（`a-red`/`a-lime`）重复提醒。
- **苹果最新款旗舰原型机 + 1:1 抖音评论区全流程交互**：所有模拟真实手机页面（`fx-phone-comment-send`、`fx-phone-comments` 及引擎内置 `phone` 组件）统一采用**苹果最新款 Pro 钛金属原型机外壳**（钛金属立体中框高光、超窄四等边 OLED 黑边、侧边 Action/音量/电源/相机控制物理键、带前摄光学反光的灵动岛与底部 Home Indicator）；`fx-phone-comment-send v2.1` 1:1 还原抖音推荐主页、半屏评论抽屉、拼音候选条与三排全键盘逐字打出关键词及作者置顶回复，已启用 `container-type: inline-size` 窄容器防溢出保护。

- **具象实景模拟 + 底层机制可视化（Show, don't just tell）**：不再把软件路径选择或底层运行过程只概括成抽象文字卡片与普通进度条——可见操作高拟真还原真实 OS/软件界面与光标点击交互（如 `#09-11 fx-win-explorer-bind` 完整还原 Windows 11「此电脑」标签/地址栏、左侧桌面树、右侧 C/D/E/F 分盘容量条与光标正反路径点选）；不可见的底层机制自动联想并演活为透视可视化动画（如 `#09-10 fx-ai-disk-scan` 红色激光扫盘 + Canvas 2D 无关文件粒子沿弧线吸入上下文核心 + 实时误扫计数与 5h 额度掉血联动），旁配精炼要点胶囊。
- **五大 Agent 丝滑弹窗交互（含 `kickoff --gui` 桌面卡片兜底）**：开工确认规格强制走弹窗卡片点选（末项均支持自定义输入，严禁纯文本刷屏让用户手打）。Antigravity / Claude Code / Codex（Plan 模式）直调原生弹窗；**Codex Default 模式及无原生弹窗宿主自动拉起 `dms.py kickoff --gui` 本地暗黑交互卡片窗口**，点选完直接输出 JSON 开剪，无需切换模式。

- **全画幅通用 & 有无真人精准分流**：**横屏 16:9 / 4:3、竖屏 3:4 / 9:16** 四画幅同一套高标准；支持**有真人出镜**与**无真人纯口播/纯录屏（`--no-presenter`）**自动分流，兼顾零遮挡与高信息密度。
- **画面跟着口播的字走**：字级时间码 + `cue` 对齐。说到数字就跳数字；讲对比就做滑块/分屏；讲步骤就逐格点亮；讲到现实可模拟操作（如「评论区打某某」「发消息」）自动触发**真实模拟手机/软件交互界面**（如 `fx-phone-comment-send v2.0` 完整模拟短视频动态页 → 点击评论图标 → 底部半屏抽屉评论区弹起 → 拟真拼音键盘打字发送 → 作者楼中楼回复、`fx-ai-chat-app`）；视频片头支持高定大标题开场页 `fx-hero-opener`（纯英文官方矢量 Logo 徽章 + 三级层次巨幅主标题 + 语义标签）。
- **人物连续迁移 + 精准抠像 + 额头后方滚动大字**：全屏、侧推、侧卡、圆窗、小方窗、角落抠像（`cutout`）之间平滑过渡，按人脸自动裁切；重点段可短暂退场把全画布交给演示；支持人物前景抠像 + **额头后方纯白大字滚动穿过**（`fx-depth-word`，不压脖子、不挡脸）。
- **真·录屏放大居中 & 精准避边圈选**：`window.zoom` 自动将目标控件平移至视口正中并夹紧不露黑边（原片自带缩放时以 `selfZoom: true` 锁定防二次叠加）；`highlight` 圈选支持 `out`/`dur` 自动退场防双框叠压，靠顶/靠右标签自动下翻/右对齐防裁切。
- **40 个引擎组件 + 118 个动效库 + 58 个官方高清 SVG Logo + 334 张原卡**：覆盖 12 大分类（含 v1.22.0 最新 1:1 复刻的 7 套活态连续舞台模板 `fx-kinetic-behind-title` / `fx-conveyor-pages` / `fx-stage-compare-morph` / `fx-poker-deck-fan` / `fx-receipt-ticker` / `fx-chapter-rail` / `fx-spatial-canvas-pan`、v1.21.1 的 6 套拟真交互动效 `fx-native-multimodal` / `fx-persistent-loop` / `fx-video-rewind-scan` / `fx-agent-stuck-vs-loop` / `fx-math-branch-solver` / `fx-quota-triple-ui` 与 v1.20.0 的 11 套原创 Canvas 2D / SVG 语义动效，以及 `#11-09 fx-orbit-cards`、`fx-phone-follow`、`fx-bg-vortex`/`radar`/`prism`、`fx-api-kill-switch`、`fx-depth-word`、`fx-phone-comment-send v2.1` 等），并支持安装/扩展行业 Motion 模板包。
- **动效不够就现做并沉淀**：找不到语义贴切的动效时按可编辑十条规范现做新动效，通过 **16:9 / 4:3 / 3:4 / 9:16 四画幅渲染 + `editcheck` 零错**并经确认后自动入库复用。
- **双模极简自媒体封面系统（主力 AI 定制 `ai-gen` + 备用免额度版，均出横竖双版）**：默认主力推荐 `ai-gen`（锁脸不锁姿、横竖统一穿搭、去文字墙、Logo 环绕/3D 道具高自由度）；备用支持 `custom` / `template` 0 生图配额极简 HTML 抠像放大衬底合成与自动对比度体检。

![双模极简自媒体封面标准样张](assets/cover/custom/双模封面_标准样张.jpg)

- **三道代码级硬质检闭环（杜绝有规不执行）**：
  - `lint`：硬拦层间重叠、压人物窗、压字幕禁区、脖子区静态背后字、`fx-settings-toggle` 右沿外溢、多圈选框重叠不退场、**`number` 非数字空壳词**、**无真人开篇纯标题 `< 2.2s` 闪切**、**`media` 表资源漏 `@` 前缀**与 **`glow-quote` 矮框未显式设字号**；
  - `direct`：18 项导演语义检查（含**第 11 条【文字卡堆叠过度 ≤ 35%】**、**第 12 条【原文截图裁切】**、**第 9 条【开场背景质量不足】**、**第 7 条【机制可视化不足】**、构图套路撞车、全 `look` 真 WCAG 对比度冲突、短片强饱和背景重复、录屏未放大聚焦、语义模拟不到位、照抄字幕、一段两件事、画面静止、口播有画面没有、出现错位、样式单一、画面单调、版面太空、动效断档、同句重复）；
  - `sweep`：全片按 1/30 秒逐帧真 DOM 试跑（含 `litAt`/`revealAt`/`winnerAt`/`markAt`/`sendAt` 延迟采样），硬拦真 DOM 合成色 WCAG 对比度不足、像素碰撞、文字冲出画布/圆角底框容器、短标题/孤字折行与控制台报错；≥ 2 分钟长片额外强制 24 帧接触表渲染前目视双检。
- **声音与交付**：默认人声 + CC0 动作音效（−15 LUFS，无背景音乐；需要时可选原创配乐）；一次交付 60fps 成片、无字幕净版、**中英双语 SRT/ASS 字幕**、人声/音效分轨、**剪映专业版原生可编辑草稿 + 一键导入脚本**（V0 备用原片 / V1 分镜切段画面 / V2 透明动效 / A1–A3 分轨 / T1–T2 原生双语字幕）、Premiere/达芬奇 XML、段落标记 CSV、HTML 动画工程 zip 与横竖版封面。
- **品牌完全属于你**：每次新作品通过 5 步 `kickoff` 确认画幅/字幕/品牌文字墙（支持「沿用上次」或自定义主副行），技能内不写死任何个人品牌。

---

## 安装

需要 Python 3.10+、Node.js 18+、FFmpeg，以及本机的 Chrome 或 Edge（渲染用）。

```bash
git clone https://github.com/jyan5334-lab/dayan-motion-studio.git
cd dayan-motion-studio
python -m pip install -r requirements.txt
npm install
python scripts/dms.py doctor      # 检查环境，缺什么会告诉你
```

Windows 可用 `winget install Gyan.FFmpeg` 和 `winget install OpenJS.NodeJS.LTS` 安装 FFmpeg 与 Node。语音识别模型（约 230MB）首次使用时自动下载，详见 [references/platforms.md](references/platforms.md)。

将整个目录放入对应 AI 助手的技能目录：

| 助手 | 放置路径 / 调用方式 |
|---|---|
| Antigravity | 放入工作区技能目录，或在对话中指定读取 `<路径>/SKILL.md` |
| Claude Code | `~/.claude/skills/dayan-motion-studio/` |
| Codex | `~/.codex/skills/dayan-motion-studio/`（Windows：`C:\Users\<你>\.codex\skills\`） |
| WorkBuddy | WorkBuddy 技能目录，或在对话中说「读取 `<路径>/SKILL.md`」 |
| 豆包 | 对话中说「读取 `<路径>/SKILL.md`」（开启「工作任务」模式） |

联网取材：Claude 与 Codex 使用 Chrome 扩展，WorkBuddy 与豆包使用技能内置 `grab` 命令，详见 [references/sourcing.md](references/sourcing.md)。

---

## 怎么用

直接对助手说：

> 用 dayan-motion-studio 剪辑这条口播：`D:\视频\口播.mp4`，素材在 `D:\视频\素材\`

开启新作品时，助手会按 5 步确认视频规格（画幅/分辨率/帧率/双语字幕/有无真人）、文字墙品牌、封面方式与人物资产，然后自动走完以下流水线：

```
转写 asr → 剪口误 cut → 双语字幕 subs → 分镜草稿 scaffold → 编排 edit.json
→ 三道硬检 lint / build / direct / stills / sweep → 混音 audio → 60fps 渲染 render → 交付包 export
```

也可以手动运行各子命令：

```bash
python scripts/dms.py asr 原片.mp4 work
python scripts/dms.py cut 原片.mp4 cut.json work
python scripts/dms.py subs work lines.txt
python scripts/dms.py scaffold work edit.json --canvas 1440x1080 --fps 60
python scripts/dms.py lint edit.json
python scripts/dms.py build edit.json proj
python scripts/dms.py direct proj
python scripts/dms.py sweep proj
python scripts/dms.py audio proj
python scripts/dms.py render proj 成片.mp4 --workers 4
python scripts/dms.py export proj
```

单独渲染封面：`python scripts/dms.py cover proj`；拉起本地交互规格弹窗：`python scripts/dms.py kickoff --gui --out work/kickoff_answers.json`；检索动效库：`python scripts/dms.py catalog 关键词`；单独渲染行业包模板：`python scripts/dms.py template list` / `template render`。

---

## 目录结构

```
SKILL.md          技能主规则（含全画幅通用总纲、有无真人分流、十七条执行硬边界）
CHANGELOG.md      完整版本演进记录（最新 v1.22.0）
references/       编排手册、剪辑语法 playbook、AI 封面黄金规范、组件/字段/质量/音效/取材文档
engine/           HTML 时间轴引擎（永动水印舞台、连续翻页与共享形变、组件、人物窗、抠像、字幕、58 个官方 SVG Logo）
effects/          118 个可复用语义动效库 + index.json 自动索引（共 492 项目录资产）
scripts/          dms.py 命令入口、逐帧渲染器、混音、抠像、封面、剪映草稿导出（dms_jianying.py）、工程打包、质检脚本
assets/           内置 334 张原卡库（dayan-library.html）、CC0 音效包、封面骨架与极简/参考样张、文字墙示例
examples/         完整样片工程（edit.json / cut.json / lines.txt）与行业包示例
```

---

## 许可

代码、模板、文档和动效库按 [MIT](LICENSE) 发布，可自由使用、修改与商用（保留署名）。随附音效（CC0）、人脸模型（MIT）、字体（OFL）保留各自原许可，见 [THIRD_PARTY.md](THIRD_PARTY.md)。

完整更新记录见 [CHANGELOG.md](CHANGELOG.md)。

作者：大琰DAYAN
