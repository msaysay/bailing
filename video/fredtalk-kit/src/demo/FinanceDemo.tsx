// 竖屏演示（finance 皮肤：黑 + 金 + 红）。数据是本仓库对 5 条视频的实测结果。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import words from '../../public/voice/finance/words.json';
import {cues, voiceFrames} from '../core/words';
import {Motif} from '../core/sfx';
import {Stage, FootageFull} from '../ui/Stage';
import {Subtitle, ChapterNav, SourceLine} from '../ui/Chrome';
import {Board, KineticTitle, Kicker, LowerThird, StatBlock, Stamp, ClosingStack} from '../finance/Fin1';
import {ColumnChart, TimelineH, BarChartH} from '../finance/Fin2';
import {VoiceBed, Span} from './Mix';

const W = words as {text: string; start: number; end: number}[];
export const financeFrames = voiceFrames(W, 4.2);
const c = cues(W, {
  q: '他的视频', beat: '很多人以为', open: '我们把五条', res: '结果', p28: '是百分之二十八', rnd: '随便乱放', p29: '也有百分之二十九',
  no: '也就是说', what: '那他卡的是什么', zi: '是字', p78: '百分之七十八', ms: '落在某个词', pace: '再看节奏', cutN: '硬切只有', chg: '但画面里的变化', so: '所以', not: '不是剪出来的', but: '是算出来的',
});
const SRC = '来源：本仓库 docs/fredtalk-style 实测（5 条视频，2026-12-10 采样）';
const nav = [{no: '01', title: '卡的不是鼓点'}, {no: '02', title: '卡的是字'}, {no: '03', title: '节奏'}];

export const FinanceDemo: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <VoiceBed voice="voice/finance/voice.mp3" bgm="bgm/bed.mp3" />
    {/* 钩子：第 0 帧就是画面，0.9s 内叠满眉题 + 标题 */}
    <Span from={0} to={c.open - 2}>
      <Stage skin="finance" tone="dark">
        <FootageFull label="实拍：剪辑时间线特写" dim={0.55} />
        <Kicker text="拆解 · 5 条视频 · 536 个画面事件" at={4} />
        <KineticTitle lines={['他的卡点', '到底卡在【哪】？']} at={c.q} out={c.beat - 3} />
        <KineticTitle lines={['卡音乐的', '【鼓点】？']} at={c.beat} />
        <LowerThird tag="传言" title="卡点 = 卡鼓点" sub="剪辑教程里最常见的说法" color="red" at={c.beat + 16} />
      </Stage>
    </Span>
    {/* 板 1：一块连续的黑板在换内容 */}
    <Span from={c.open - 2} to={c.what - 2}>
      <Stage skin="finance" tone="dark">
        <SeqT base={c.open - 2}>{(t) => (<>
          <ChapterNav items={nav} active={0} at={t(c.res)} />
          <Board out={t(c.res) - 6}><TimelineH nodes={[{year: '5 条', text: '成片逐帧拆开'}, {year: '536', text: '个画面事件'}, {year: '±1 帧', text: '逐词时间戳比对'}]} at={[t(c.open), t(c.open) + 22, t(c.open) + 44]} y={420} /></Board>
          <Board from={t(c.res)} dimAt={t(c.no)}>
            <ColumnChart title="画面事件落在鼓点 ±80ms 内" cols={[{name: '他的成片', value: 28, label: '28%', hero: true}, {name: '随机乱放', value: 29, label: '29%'}]} at={[t(c.p28) - 10, t(c.p29) - 10]} from={0} source="librosa 节拍检测 × 帧差事件检测" />
          </Board>
          <Stamp text="没在卡音乐" at={t(c.no) + 14} y="42%" />
          <SourceLine text={SRC} at={t(c.res)} />
        </>)}</SeqT>
      </Stage>
    </Span>
    <Motif name="stamp" at={c.no + 14} />
    {/* 黑场插字 → 大数字 */}
    <Span from={c.what - 2} to={c.pace - 2}>
      <Stage skin="finance" tone="dark">
        <SeqT base={c.what - 2}>{(t) => (<>
          <KineticTitle lines={['那他卡的是什么？']} at={t(c.what)} out={t(c.zi) - 3} size={92} />
          <KineticTitle lines={['是【字】']} at={t(c.zi)} out={t(c.p78) - 4} size={220} />
          <ChapterNav items={nav} active={1} at={t(c.p78)} />
          <Board from={t(c.p78) - 2}>
            <StatBlock kicker="画面变化 · 落在词起点 ±100ms 内" value={78} unit="%" at={t(c.p78) - 16} verdict={{text: '中位偏差只有 53 毫秒', at: t(c.ms)}} y={20} />
            <BarChartH y={420} title="画面事件 → 最近词起点" unit="中位偏差 ms" from={t(c.ms) + 20} rows={[{name: '黄仁勋又回英伟达', value: 40, label: '40'}, {name: '本月 GitHub 十大', value: 50, label: '50'}, {name: '一个月剪 90 条', value: 53, label: '53'}, {name: 'DeepSeek 融 1000 亿', value: 53, label: '53'}]} at={[0, 8, 16, 24].map((d) => t(c.ms) + 34 + d)} note="1 帧 = 33ms，即误差不到 2 帧" />
          </Board>
          <SourceLine text={SRC} at={t(c.p78)} />
        </>)}</SeqT>
      </Stage>
    </Span>
    <Motif name="keyword" at={c.zi} />
    <Span from={c.pace - 2} to={c.so - 2}>
      <Stage skin="finance" tone="dark">
        <SeqT base={c.pace - 2}>{(t) => (<>
          <ChapterNav items={nav} active={2} at={0} />
          <Board>
            <StatBlock kicker="再看节奏 · 一条视频" value={194} unit="秒" at={2} y={20} size={110} />
            <StatBlock kicker="硬切" value={13} unit="刀" at={t(c.cutN) - 12} y={300} size={150} />
            <StatBlock kicker="画面内变化 · 每分钟" value={48} unit="次" at={t(c.chg)} y={610} size={190} verdict={{text: '静止最长 3 秒', at: t(c.chg) + 40}} />
          </Board>
          <SourceLine text={SRC} at={0} />
        </>)}</SeqT>
      </Stage>
    </Span>
    {/* 结语：逐行堆叠，静止 3 秒后淡黑，不放关注引导 */}
    <Span from={c.so - 2} to={financeFrames}>
      <Stage skin="finance" tone="dark">
        <ClosingStack lines={[{text: '所 以 ， 卡 点', at: 2, small: true}, {text: '不是剪出来的', at: c.not - c.so + 2, strikeAt: c.but - c.so + 2}, {text: '是【算】出来的', at: c.but - c.so + 2}]} fadeOutAt={financeFrames - (c.so - 2) - 40} />
      </Stage>
    </Span>
    <Motif name="end" at={c.but} />
    <Subtitle words={W} variant="plain" />
  </AbsoluteFill>
);
const SeqT: React.FC<{base: number; children: (t: (g: number) => number) => React.ReactNode}> = ({base, children}) => <>{children((g) => g - base)}</>;
