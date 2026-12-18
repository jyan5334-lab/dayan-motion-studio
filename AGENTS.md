# AGENTS.md — 给 Codex 和其他编码助手

这是一个"口播自动剪辑 + 动效"技能。入口是 `SKILL.md`，命令行入口是 `python scripts/dms.py <命令>`。

## 开工前必读（按顺序）

1. `SKILL.md`：完整流程、每次剪辑前必问的问题（画幅、分辨率、帧率、封面、品牌，选了封面再问风格和人物）、必须遵守的规则。
2. `references/orchestration.md`：**编排手册**，先写编排单再写 edit.json，以及怎么选动效、怎么现做动效。
3. 找动效用 `python scripts/dms.py catalog 关键词`（读 `effects/index.json` 索引，按匹配度 + 成熟度 + 使用次数排序，默认前 8 个；知道编号可直接搜 `09-08`）。`references/catalog.md` 是按类浏览用的目录，库大了不要整份读。
4. 需要时再查：`references/playbook.md`（剪辑语法）、`references/edit-spec.md`（edit.json 字段）、`references/components.md`（组件参数）、`references/quality.md`（动效质量标准）、`references/cover.md`（封面）。

## 硬规则

- **开工示例图要让用户真的看到**：读图只是你自己看，不算发给用户。问文字墙 / 封面风格 / 封面人物之前，跑 `python scripts/dms.py show 文字墙示例|风格样张|人物总览`，把它打印的 Markdown 图片行原样贴进回复正文，再弹问题；这个命令同时会用看图软件在用户电脑上打开图片。
- **全画幅通用总纲 + 有无真人分流（2026-11-28 / 12-07 v1.19.0 更新）**：比例只是画幅，从封面到全局视频剪辑包装的所有硬规则对 **16:9 / 4:3 / 3:4 / 9:16** 一律全局执行，绝不降标。① **三大底线全局生效**：动效与动效零重叠、动效与字幕零重叠（含显式坐标/命名 `zone`/内置预设 `BOXES`）；全画幅高丰富度不留空（内容区覆盖 ≥ 55%、每分钟 ≥ 15–20 动效、`effect check` 必过四画幅）；录屏讲到按钮/局部必做放大居中（`window`/`media` `zoom` 默认 `center: true`，原片自带缩放则标 `selfZoom: true`）。② **有无真人从 `kickoff` 第 1 步直通分流**：**有真人**同时执行全形态人物窗（`circle`/`pip`/`card`/`story`/`window`/`cutout`/竖屏 `side`）与全屏人脸零重叠（`lint` + `sweep` 硬拦）；**无真人**（`scaffold --no-presenter` 或纯音频母版自动识别）豁免人物重叠，但严守素材间零重叠 + 字幕零重叠 + 开头前 1 秒明主题 + 全画面高丰富度。③ **双模极简高点击率封面体系（见 `references/cover.md`）**：均出横竖双版并彻底废除密集四卡文字墙——**方案一（`ai-gen` 主力）**：仅锁人脸特征（五官/眼镜/神态/特征痣不变），服装动作与风格配色全随当期项目创意，且**同一选题横竖双版服装穿搭严格一致**、视觉元素不局限于固定卡片（Logo 环绕/3D 道具/极简浮层）；**方案二（`custom`/`template` 0 额度备用）**：固定人物抠像紧密裁切并放大占主视觉重心（竖版占下半区 `55%–65%`、横版占全高 `85%–92%`）+ 轮廓光融底，排版向极简高点击封面看齐（样本见 `assets/cover/custom/极简AI视觉核心.html`）。
- **封面语境 Logo 互动 + 人物真实性与零遮挡（2026-11-27 / 12-07 更新）**：封面按口播语境配对应产品 / Agent / 品牌官方 Logo 并编排手托/指向等自然互动；**无论 AI 生图还是内置抠像，严禁改变人物五官与面部特征（不美颜成网红脸、不改眼镜与特征痣）**；**严禁任何标题、卡片或底条压到人物的脸、手部、手臂或肩膀**。
- **人物编排新规范（2026-11-27）**：① **黄金前 5 秒控流失 & 灵活开场**：前 2 秒强视觉钩子（控流失 ≤30%）、前 5 秒亮清重点，不一定非要全屏封面标题——**横拍**可选「第 1s 钩子封面 → 人物全屏 3–5s」或「第一帧直接人物全屏 + 左右安全区适中动效 / 人物背后嵌字」；**竖拍**可选「0.5–1s 钩子标题 → 人物+演示区」或「第一帧直接人物+演示区并存 + 本期重点标题」（均不切全景）。② **人物背后嵌字**：开场或重点词可用 `fx-depth-word` + `scene.personFront: true` 在抠像人物后方嵌入标题/数字/关键词（`mode:"pop"` 直接出现或 `mode:"scroll"` 横向滚动，出现后消失）。③ **短暂退场节拍**：重点/高密度语义段可 `hidden` 消失约 **5 秒左右**，随后返场 **3–5 秒**（不可长时间不见人）。④ **抠像人物（`cutout`）**：可放 `bl`/`br`/`tr`，支持原地缩小后翻页衔接圆窗 `circle`，且人物区为严格不重叠的静止禁区。
- **具象实景模拟与底层机制可视化（2026-12-04 定，Show, don't just tell）**：允许保留必要文字和关键数据条，但讲到具体 OS/软件操作路径或看不见的底层机制（如文件盲扫、系统进程、队列流转、额度消耗等）时，**不要只把口播概括成文字卡片或几根进度条**：① 可见操作高拟真还原真实界面与光标交互（如 `fx-win-explorer-bind` Win11「此电脑」分盘选目录）；② 不可见过程用透视动画“演出来”（如 `fx-ai-disk-scan` 激光扫盘 + Canvas 2D 文件粒子吸入 + 额度掉血联动），旁边配精炼提示词。SVG / HTML+CSS / Canvas 2D / Three.js 均可，必须由时间 `lt` 纯函数驱动并通过四画幅 `effect check` + `editcheck`。
- **手机画面一律使用苹果最新款原型机承载（2026-12-04 定）**：所有模拟真实手机页面（评论区、短视频动态、APP 界面、通知中心等）必须使用苹果最新款旗舰 Pro 钛金属原型机外壳（钛金属立体中框、侧边物理按键、光学镜片灵动岛、超窄等边与底部 Home Indicator；三端组件 `fx-phone-comment-send` / `fx-phone-comments` / `phone` 已统一）。
- **画面要证明口播，不能只有文字。** 每段都要有一个非文字的主画面：数字、对比、流程、界面、录屏放大、对话、物件动效等。
- **不能千篇一律。** 同一个组件不超过 35% 的段落；自己做的动效一条片子最多用 3 段；画面组件种类至少 5 种，且不少于段数的 1/3。
- **素材优先级**：真实截图 / 录屏 / 视频 > 现成动效 > 现做新动效（检查通过自动入库、分配编号）。**相似的做成已有动效的变体（`presets` + 图层 `preset`），只换参数的不新建**。
- **先找现成的**（catalog），找不到再现做；现做的动效要画"这一句话里的那个东西"，不要做通用面板。
- **行业模板包**：`dms.py pack list` 看本机装了哪些包；选题属于那个行业就在 edit.json 写 `"packs": ["包名"]`（scaffold 加 `--packs`），模板写 `"template": "<包名>:<模板 id>"`。新动效通用的存主库，行业专属的 `effect new --pack <包名>`。规范见 `references/motion-templates.md`。
- **剪辑台能改、改了不坏**：新动效按 `references/editable.md` 十条做（连线用 `DMS.link` 自动跟随、装饰做成被装饰元素的子元素、文字自适应不出框、flex / grid 互相让位、数字和图形同参数、可编辑元素写 `data-edit`），`effect check` 自带可编辑性体检，不通过不能入库；用户丢来的卡片 / 动效先升级再入库。
- **328 张原卡（`dayan` 组件）与 121 个动效协同混用（原则：优先高质量，绝不强行匹配）**：`assets/dayan-library.html` 已随仓库完整随附，默认 `dms.py catalog` 与 `--batch` 均开启全库联合召回（`src='all'`，同时检索 40 个组件 + 121 个动效 + 334 张原卡）；**编排时永远把视觉质量与语义贴合放第一位——只有原卡板式真正贴合当前口播与画幅且对比度/密度达标时才调用，严禁为了“用原卡”而强行凑数匹配**；选用时须跑 `dms.py card <卡号>` 列出样板字，用 `replace` 全部换成本期口播内容后看样张核对。
- **跨模型通用素材与第 11–15 条硬边界（2026-12-09 v1.20.0 锁死进 `lint` + `direct`）**：
  1. **去 AI 生视频，改为联网真实图片 + 免版权/官方视频节选**：不依赖任何 AI 视频生成模型；宏观/微观/科学/抽象意象优先联网取 Pexels/Pixabay/Coverr（CC0）、NASA/ESA、YouTube 官方科普 3–8 秒静音视频节选或 Wikimedia/NASA 实拍图（登记 `素材来源.json`，挂载 `media` 必带 `@` 前缀）；拿不到则用或现做高精 Canvas 2D / SVG 语义动画，严禁退回文字卡；
  2. **第 11 条 · 反文字卡堆叠 & 反“大框小字”**：泛用纯文字卡（`checklist`/`chips`/`flow`/`compare`/`stamp`/`number`/`title`/`quote` 等）作主画面的段落全片占比**硬封顶 ≤ 35%**（`direct`【文字卡堆叠过度】硬拦）；`number` 仅放真实数字，严禁塞 `CEO`/`核心`/`H1` 空壳词（`lint` 硬拦）；
  3. **第 12 条 · 评论与长文截图完整无裁切**：操作录屏继续局部 `zoom` 放大居中；网友评论、AI 完整回答、公告长文一律 `fit: "contain"` + `selfZoom: true`（或 `fx-editorial-doc`）全文展示，严禁盲目放大裁切（`direct` 自动区分并拦截）；
  4. **第 13 条 · 开篇呼吸感（禁 1–2s 闪切）**：有真人首选第 0 秒真人直出 + 局部抠像背后巨字（`fx-depth-word` + `personFront: true`）；纯标题开场至少停留 ≥ 2.5s 并推荐配合 `fx-title-dock` 停靠边角（`lint` 硬拦无真人开篇纯标题段 `< 2.2s`）；
  5. **第 14 条 · 单行横排 & 工程防呆**：标题/标签能单行绝不换行、能横排绝不竖排；`media` 引用顶层 `media` 表必带 `@` 前缀、`glow-quote` 矮框（`h ≤ 0.16`）必显式设 `size ≤ 28`（`lint` 硬拦）；
  6. **第 15 条 · 2 分钟以上长片渲染前 24 帧接触表双检**：最终 60fps 渲染前必出 24 帧 `stills/contact.jpg`，Agent 先逐帧目视排查空白框/`undefined`/切人头/压字，再发用户确认后才启动渲染。
- **AI 封面黄金标准与活态连续舞台（2026-12-14 v1.22.0 新增第 16–17 条硬边界）**：
  1. **第 16 条 · AI 自动生成封面双模式**：支持每期自由重选授权人物底图，开放 `cover.ai_gen.pose_mode`（`custom` 设定新动作穿搭 / `preserve-pose` 保留原姿服装仅做暗场电影级光影与封面包装）；禁用“掀桌子/杀疯了”空洞套话，先用「痛点反差 + 流量大词 + 真实数字」定钩子，再按「先竖 3:4 质检 → 双图锚定独立重排横版 4:3/16:9」生成并由 `dms_cover.py` 自动按画幅命名拼装总览图（黄金样板：`assets/cover/custom/参考样式_AI双版黄金样板_总览.jpg`）。
  2. **第 17 条 · 活态连续翻页舞台（`preset: "living-stage"`）与 7 件套 1:1 复刻模板**：引擎新增 `globalBackdrop: "brand-wall"` 永动品牌水印墙、`conveyor-left/right/up` 水平/纵向连续翻页（底布永动不切）与 `stage-morph` 跨段共享元素弹性形变；新增 7 套可一键换客户内容的活态动效（`fx-kinetic-behind-title`、`fx-conveyor-pages`、`fx-stage-compare-morph`、`fx-poker-deck-fan`、`fx-receipt-ticker`、`fx-chapter-rail`、`fx-spatial-canvas-pan`，范例见 `examples/living-stage-demo.json`）；并固化官方实演视频优先、全片大字号下限与全屏真人互动片尾。
- **真实办公场景仿真 + 逻辑连线机制动画与无损画质（2026-12-18 v1.23.0 新增第 18–20 条硬边界）**：
  1. **第 18 条 · 真实软件仿真界面 + 强逻辑机制动画（`direct` 硬拦）**：凡口播提到 Word 周报文件夹、Excel 统计表、飞书群聊/文档、打码财务后台截图、交叉对账、违禁词过滤等具体办公场景，**严禁退回抽象纯文字卡敷衍**；必须按真实业务数据 1:1 制作 2× 高清真实仿真界面，并用带粒子流光连接线/激光扫描/拦截改写的强逻辑机制动效演活过程（`fx-multi-drop-ingest`、`fx-cross-audit-radar`、`fx-slop-filter`、`fx-price-eq`、`fx-terminal`）。
  2. **第 19 条 · 口播方位强对齐 + 开场双行大标题行距与零裁切**：口播说“左边/右边”时主画面必须真实摆在对应半屏；侧推开场与带色块高亮的双行主标题必须拉开清晰行间距（拆层控距不粘连）；缩放窗口的高亮框标签严禁被左/右边界裁切，弹起卡片严禁穿入顶部章节条，简介严禁尾行单字孤行。
  3. **第 20 条 · 防噪点无损渲染链路**：`dms.py build` 人物抽帧默认升级为 `-q:v 1 -qmin 1`；含细小文档文字或高画质要求成片支持 `dms.py render proj 成片.mp4 --lossless-png --crf 13`（无损 PNG 帧管道直压 H.264，彻底消除细字蚊式噪点与肤色噪点）。
- **密度**：每分钟至少 15–20 个动效；一两句话（4–10 秒）换一次画面；每分钟 2–3 种背景，文字墙换皮肤（`look: "wall-jade"` 等 16 套）。
- **必须看图**：`stills` 出接触表后逐张看；`plan` 看编排单；`direct` 导演检查做到 0 条建议；`sweep` 0 报错，然后才能 `render`。
- **主体要大、字要清楚，前景与背景严禁近色（死规则，2026-12-07 v1.19.1 锁死进引擎与双门禁）**：1080p 下正文 ≥ 28px，前景文案/数字/动效与背景必须具备绝对对比度（深黑底配纯白/高亮反差色，绝不允许橙底配橙字、蓝底配青字或高饱和彩底配同色系字）；对于 `bg-burst` 双色放射与 `bg-solid` 渐变背景，`sweep` 与 `direct` 均强制逐个色标取最坏 WCAG 对比度硬拦（绝不做双色平均掩盖撞色）。编写自定义动效调用 `classList.toggle(cls, force)` 时，第二参数必须显式转布尔（`Boolean(...)`），严禁传入可能为 `undefined` 的短路表达式导致 60fps 逐帧闪烁。
- **真实**：数字、结论只来自口播原话，示意界面标"界面示意"。
- **对话场景**：口播里有"跟 AI 说 / 提要求 / 提意见 / 截图发给它 / 它回我"的意思，主画面就用 `fx-ai-chat-app` 还原那个 AI 产品的真实对话页（连续几句同一个窗口）；提到产品名用 `logo`（`brand`）放官方图标。
- **真实素材优先**：网站 / 仓库放真实网页截图，热点新闻放新闻页截图、配图或视频，注明来源；拿不到就告诉用户，不生成假图。取材按 `references/sourcing.md`：第一次跑 `dms.py grab check --agent …`（Claude / Codex 必须装 Chrome 扩展，WorkBuddy / 豆包用技能自带的 `grab`）；`grab shot / image / clip` 取网页截图、配图、视频片段，视频片段下载后先给用户确认。

## 最小命令序列

```bash
python scripts/dms.py doctor
python scripts/dms.py kickoff                       # 每条新视频：先问用户（画幅 / 分辨率 / 帧率 / 封面…），等回答再剪
python scripts/dms.py asr 原片.mp4 work
python scripts/dms.py cut 原片.mp4 cut.json work
python scripts/dms.py subs work lines.txt
python scripts/dms.py scaffold work edit.json --canvas 1920x1080 --fps 60
#   → 按 orchestration.md 填编排单，改写 edit.json（这一步最重要）
python scripts/dms.py catalog 关键词                # 每段按语义找动效
python scripts/dms.py card M03·2                    # 原卡：看样张和样板文字，用 replace 改成本期内容
python scripts/dms.py lint edit.json
python scripts/dms.py build edit.json proj
python scripts/dms.py plan proj
python scripts/dms.py stills proj 3,11,19,…
python scripts/dms.py direct proj
python scripts/dms.py sweep proj
python scripts/dms.py audio proj
python scripts/dms.py render proj 成片.mp4 --workers 2   # 渲染完自动出封面
python scripts/dms.py export proj --install-jianying   # 导出 PR/达芬奇 XML + 剪映 11.9+ 原生可编辑草稿（自动入轨）
```

完整可复现的范例：`examples/claude-vs-codex/`（`make_edit.py` 生成 edit.json，`plan.md` 是它的编排单）。

## 技能升级与发版闭环硬规范（2026-12-07 定，每次更新技能必逐条执行，严禁遗漏）

1. **文档与索引同步**：更新 `SKILL.md`（顶部 `version`、`description` 与核心规则）、`AGENTS.md`、`references/` 对应手册；有新增或修改动效时，运行 `dms.py catalog` 同步更新 `effects/index.json` 与 `references/catalog.md`。
2. **版本与变更记录**：同步递增 `package.json` 的 `version`，并在 `CHANGELOG.md` 顶部补充对应版本的清晰变更说明（含新增命令/字段/硬规则）。
3. **首页 README 与展示图片强一致**：同步更新 `README.md` 的版本标题、核心特性、目录文件与动效数量统计；**凡功能或视觉效果发生变化，必须同步重新生成并替换 `README.md` 中对应的展示样张图**（如封面展示图、开场背景样张、手机关注样张、动效 `sheet.png` 等），严禁“文字已升级、配图仍挂旧版”。
4. **全链路回归验证**：跑通 `py_compile` / `kickoff --test-headless` / 对应功能端到端测试，确认所有新增或调整项 0 报错。
5. **仓库推送（完整资产同步）**：推送修改至 `https://github.com/jyan5334-lab/dayan-motion-studio.git` `main` 分支，确保 `assets/dayan-library.html`、动效库、引擎与文档索引完整同步（排除临时渲染产物 `work/`、`proj/`、`*.mp4` 等 `.gitignore` 项）。
6. **打 Tag 并发布 GitHub Release**：每次发布新版本后，必须执行 `git tag -a vX.Y.Z` 并通过 `gh release create vX.Y.Z --latest` 同步创建/更新仓库右侧 **Releases** 页面与完整更新日志，确保用户刷新仓库主页就能一眼看到最新版本号与更新记录。
