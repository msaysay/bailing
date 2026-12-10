# fredtalk-kit

依据 `docs/fredtalk-style` 拆解做的 Remotion 组件库 + 全自动剪辑工作流。核心只有一条：**所有元素的入场帧都来自配音的逐字时间戳**，所以改稿、重配音之后画面自动重新"卡点"。

```bash
npm install
npm run studio                      # 预览（Showcase 横屏 / ShowcaseVertical 竖屏）
npm run render && npm run render:v  # 渲染两条演示片到 out/
npm run qa -- out/showcase.mp4 --words public/voice/studio/words.json --sheet out/qa
```
没有自动下载的 Chrome 时：`REMOTION_CHROME=/path/to/chrome npm run render`。

## 做一条新片（5 步）
1. 写稿 `script.txt`（空行分段）。
2. 配音：`ELEVENLABS_API_KEY=… node scripts/voice.mjs tts script.txt --voice <voice_id> --out public/voice/ep1`
   （自己录的音：`node scripts/voice.mjs stt my.mp3 --out public/voice/ep1`；用别家 TTS 也行，只要产出同结构的 `words.json`）
3. 复制 `src/demo/StudioDemo.tsx`（横屏/讲方法）或 `FinanceDemo.tsx`（竖屏/财经）改内容，在 `Root.tsx` 注册。
4. 渲染 → `npm run qa` → 看每秒截图。
5. 把修改意见写进 `SKILL.md` 的规则一节。

给 AI 用：把 `SKILL.md` + `docs/fredtalk-style/README.md` 交给它即可。

## 声画对齐 API（`src/core/words.ts`）
```ts
const c = cues(words, {open: '我们逐帧', q: '他的卡点', n: ['第一步', {nth: 0}]}); // 按书写顺序向后找，返回帧号
cueFrame(words, '黑屏', {edge: 'end'});   // 词说完那一刻（盖章/打勾用）
toLines(words, {maxChars: 16});           // 单行字幕
voiceFrames(words, 1.5);                  // 成片总帧数
```
找不到短语会直接报错（说明稿子和配音不一致）。

## 组件

**通用**（`ui/`、`blocks/Atoms`）：`Stage`（light / dark / 模糊实拍台；`skin="studio"|"finance"`）、`FootageFull`、`PushBack`、`Card`、`Shot`（素材槽，不给 src 时画占位）、`Subtitle`、`Brand`、`SectionHeader`、`ChapterNav`、`SourceLine`、`DropText`、`ScrambleText`、`CountNumber`、`Badge`、`Strike`、`Pill`、`Rise`、`HL`。高亮写法：`"什么叫【全自动】剪辑？"`，一句超过一个会报错。

**studio 皮肤**（白/墨黑 + 紫，1920×1080）

| 组件 | 讲什么时用 |
|---|---|
| `TiltedCardWall` + `HeroStatStack` | 开场钩子：大数字 + 承诺 |
| `KeywordHeadline` | 抛问题、给结论（压在虚化的上一层上） |
| `ChapterCard` | 章节切换（乱码解析，1.4s） |
| `CountCompareGrid` | 两个数量对比（格子随数字点亮） |
| `BeforeAfterCompare` | 新旧成片并排 + 维度词逐个点亮 |
| `ClockRing` + `ThumbnailPile` | 时间预算、"一期接一期" |
| `Stepper` + `StepPane` | 流程步骤（一个舞台讲完 N 步） |
| `DocWindow` | 稿子、配置、规则（仿编辑器，逐行打字、可划改） |
| `PickList` | 选题/选项 + 逐个打勾 |
| `AssetShelf` | 并列枚举的素材/类别 |
| `WaveformAlign` | 配音与字幕对齐 |
| `QaChecklist` | 检查项（说完 0.6s 才打勾） |
| `CoverFan` | 多版封面 |
| `StrikeNumberSwap` | 以前 X → 现在 Y |
| `OvernightTimeline` | 带时刻的过程（翻牌时钟 + 里程碑） |
| `EvidenceCard` | 正例/反例（真片子 + 来源 + ✓/✕） |
| `PhoneProof` | 竖屏成片证据、多赛道并排 |
| `ThreePillars` | 三个并列结论 + 数字 |
| `EnumList` | 先列全、再逐项缩成页眉展开 |
| `RuleLedger` | 意见 → 规则入册 + 计数 |
| `PainChips` | 痛点短语 |
| `RecapMontage` + `EndCTA` | 回顾快切 + 结尾 |

**finance 皮肤**（黑金红；组件写在 `Board` 960×990 里，竖屏横屏通用）

| 组件 | 讲什么时用 |
|---|---|
| `Kicker` + `LowerThird` | 给实拍定性：谁/什么事/出处 |
| `KineticTitle` | 钩子、转折、黑场插字 |
| `Stamp` | 一锤定音的否定/结论 |
| `AgendaList` | "今天讲清楚 3 件事" |
| `FinChapterCard` | 章节卡（空心巨号数字 + 一句悬念） |
| `StatBlock` | 一个关键数字 + 结论条 |
| `DocHighlightCard` | 原文出处（推近 + 高亮行） |
| `QuoteCard` | 引语（最后一句金色，带署名） |
| `TimelineH` / `TimelineV` | 年份脉络 / 事件日程 |
| `FlowLedger` | 钱从哪来、谁给谁（去程/回程箭头） |
| `HubMap` | 人物关系网、投资方分组 |
| `CompareTable` | 三方对比，主角列金色 |
| `BarChartH` / `ColumnChart` / `StackedBar` / `WaffleShare` / `LineChartCard` | 价格/排名、规模、构成、份额、走势 |
| `RankHeroCard` | 榜单条目模板 |
| `ClosingStack` | 结语逐行 + 淡黑 |

## 运动原语（`core/motion.ts`）
`fadeRise` `charDrop` `typeOn` `scramble` `countUp` `popBadge` `strike` `dimBlurBack` `pushIn/pushOut` `shutter` `blurDissolve` `zoomInto`。到位即停、无回弹；新组件只用这些。

## 声音（`demo/Mix.tsx`、`core/sfx.tsx`）
`<VoiceBed voice bgm bgmVolume />`：人声 + 一条铺到底的 BGM（默认 0.16 ≈ 低 9dB）。`<Motif name="chapter|keyword|stamp|number|check|end" at />`：音效，每 10 秒最多一次。

## 自检（`scripts/qa.mjs`）
规格 / 帧数 / 黑屏 / 闪帧（含连闪两帧）/ 静止过久（默认 >8s）/ 响度（-14 LUFS ±2.5、峰值、静音段）/ 与配音时长对齐；`--sheet` 导出每秒截图总览。

## 需要你自己准备
- 品牌角标：改 `<Brand text tag />`。
- 真素材：截图、文件、实拍、成片。演示片里的彩色条纹块是占位图。
- 配音声音：自己的复刻 voice_id。
- BGM：`public/bgm/bed.mp3` 是生成的示例底乐，可换成你有授权的曲子。
- 字体：展示体用的是优设标题黑；想更接近他"讲方法"那套，把 `theme.ts` 里 `font.display` 换成阿里妈妈数黑体（免费商用，需自行放入字体文件）。
