# xiaolin-kit · 财经讲解视频 Remotion 组件库

依据 `docs/xiaolin-style/`（一条 22 分钟横屏视频的逐帧拆解）实现的组件、动效原语和音效母题。1920×1080 / 30fps。

## 用法

```bash
npm install
```

```bash
npm run studio
```

```bash
npm run render
```

- `npm run studio`：打开 Remotion Studio，`Showcase` 合成里是全部组件的标准用法（106 秒）。
- `npm run render`：输出 `out/showcase.mp4`。
- 本机没有可用 Chrome 时，用环境变量 `REMOTION_CHROME=/path/to/chrome` 指定。

在你自己的合成里：

```tsx
import {ChartCard, LineChart, PipCircle, Subtitle, ChapterTag, useFontsReady} from './lib';

export const MyScene = () => {
  useFontsReady(); // 每个合成根组件调用一次，保证中文字体分片加载完再截帧
  return (
    <>
      <ChartCard title="各国长期国债收益率" en="Long-term Government Bond Yields">
        <LineChart series={[{name: '法国', data: [...]}, {name: '德国', data: [...]}]} focus={{name: '法国', at: 120}} />
      </ChartCard>
      <PipCircle src={hostVideo} corner="bl" />
      <ChapterTag title="直接原因" en="Direct Cause" />
      <Subtitle cues={cues} />
    </>
  );
};
```

所有时间参数（`at`、`lightAt`、`flipAt`…）都是**相对所在 `<Sequence>` 的帧数**。

## 组件一览

| 分类 | 组件 | 说明 |
|---|---|---|
| 常驻 UI | `Subtitle` / `splitCue` | 烧录字幕：单行、硬切、每屏 ≤10 字 |
| | `PipCircle` / `PipRect` | 圆形 / 矩形画中画，默认硬切出现 |
| | `ChapterTag` | 左下三层章节标签，7 帧滑入；5 种皮肤 |
| | `Host` / `Broll` | 主持人、素材容器；不传 `src` 时显示占位 |
| 图表 | `ChartCard` | 白/灰/暗底容器，`wipeUp` 入场 + 残余倾斜 + 慢漂 |
| | `LineChart` | 多线折线/面积图：线尾标签、`focus`（其余变灰）、`window`（高亮窗）、`band`、`threshold`；`reveal:'draw'` 才逐笔绘制 |
| | `BarChart` | 柱子生长 + 趋势箭头 |
| 数据卡 | `BigNumber` | 大数字滚动，`landAt` 对准口播数字 |
| | `StatCard` | "A / B = N%"，可滚动 |
| | `RatioCard` | 分子/分母依次点亮 → 结论 |
| 标题 | `KeywordCard` `Interstitial` `CountryTitle` `SeriesTitle` | 关键词卡、"奇怪点 N"插页、墨迹国家标题、系列/片尾标题 |
| 文字 | `QuoteCard` `QuoteLines` | 逐字打出的访谈引语；逐行出现的文学引语 |
| | `HeadlineTranslate` `Stamp` | 新闻标题 + 译行 + 荧光块；盖章 |
| | `TextBehindHost` | 主持人身后的毛笔大字（需自备抠像层，作为 children 传入） |
| | `QuizLowerThird` `WrongChip` `NameTag` `FloatCard` `ColorBars` | 问答条、错误答案、名牌、悬浮小卡、彩条梗 |
| 图表标注 | `DrawnArrow` `WatermarkText` `BrushInset` | 手绘箭头、巨型水印字、笔刷蒙版照片 |
| 插入 | `MemeInsert` `MangaBurst` `TvInsert` `NewsCollage` | 梗图插入、漫画放射线大字、仿电视包装、新闻剪报拼贴 + 逐行引文 |
| 浅色讲解 | `LightBg` `GlassCard` `YieldCurve` `CurveLabel` `StepCards` `Mascot` `Confetti` | "极简版"科普子风格：蜡笔线团底、玻璃卡、收益率曲线（聚焦点/抬升/抖动）、步骤卡、卡通角色、撒花 |
| 看板 | `Board3D` | 一张 3D 平面 + 摄影机关键帧（whip + 慢漂）。所有看板画在同一平面上 |
| | `FlowCard` `Connector` | 流程卡（3 帧弹出）、箭头/虚线 |
| | `Tile` `Chip` `NodeLabel` | 三态牌（灰骨架 → 上色 → 柠檬黄高亮）、先占位后填充的小牌、节点标签 |
| | `CountryCard` `FlipTile` `SmokeRing` | 国家金卡 + 子标签、翻牌、烟环 |

## 动效原语（`core/motion.ts`）

`blurIn`（通用入场，8 帧，无回弹）、`pop`、`popOvershoot`（仅红叉用）、`lightUp`、`slideInLeft`、`driftScale`、`countUp`、`typeOn`、`camAt`（看板摄影机）。写新组件时直接用它们，就能保持同一手感。

## 音效（`core/sfx.tsx`）

- 组件自带音效母题，`sfx={false}` 可单独关闭；`<SfxConfig enabled={false}>` 整体关闭，`dir` 可换成你自己的音效包。
- `motifs` 表把"组件类型 → 固定音色"写死：重要入场是高频层 + 低频层，并提前几帧起音。
- `public/sfx/` 里的 12 个音效是用 ElevenLabs 音效生成接口新生成的（`beep` 为 ffmpeg 合成），不是从原视频提取的。
- 库里**不含配乐**。规范建议：人声下配乐压到极低，设问句处切静音 1–3 秒。

## 口播驱动（`core/cues.ts`）

```ts
const cues = parseTsv(transcriptTsv);      // "秒\t文本"
const at = frameOf(cues, '通货膨胀');       // 关键词帧，默认提前 150ms
```

## 换字体 / 换颜色

都在 `core/theme.ts`。默认字体是开源替身（站酷庆科黄油体、马善政毛笔、思源黑体、Oswald、Orbitron），和原片字体不同；换成你有授权的字体只改 `font` 对象。

## 需要你自备的素材

- 抠像：`TextBehindHost`、`MangaBurst` 的人物需要带透明通道的图层，作为 children 传入。
- 卡通角色：`Mascot` 内置的是简化小人，传 `src` 可换成你自己的角色图。
- 演示片里的主持人、素材、新闻截图都是占位图形。
