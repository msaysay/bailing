// 横屏演示（studio 皮肤）。所有入场帧都来自 words.json —— 改稿重配音后画面自动重新对齐。
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import words from '../../public/voice/studio/words.json';
import {cues, voiceFrames, cueFrame} from '../core/words';
import {Motif} from '../core/sfx';
import {Stage, PushBack} from '../ui/Stage';
import {Subtitle, Brand, SectionHeader} from '../ui/Chrome';
import {TiltedCardWall, HeroStatStack, KeywordHeadline, ChapterCard, Stepper, StepPane, DocWindow} from '../blocks/Studio1';
import {AssetShelf, WaveformAlign, QaChecklist, RuleLedger, StrikeNumberSwap, RecapMontage, EndCTA} from '../blocks/Studio2';
import {VoiceBed, Span} from './Mix';

const W = words as {text: string; start: number; end: number}[];
export const studioFrames = voiceFrames(W, 1.6);

const c = cues(W, {
  open: '我们逐帧', count: '量了五百多', why: '就为了', q: '他的卡点', a1: '不是鼓点', a2: '是口播的字',
  ch: '那怎么做到', s1: '第一步', s1b: '稿子定了', s2: '第二步', s2b: '拿到每一个字', s3: '第三步', n1: '新闻画面', n2: '官方文件', n3: '数据图表', lego: '从组件库里',
  s4: '第四步', s5: '第五步', r1: '把每一句意见', old: '以前手动', hrs: '两个小时', now: '现在零分钟', end: '你现在看的', kit: '就是这套',
});
const qa = ['黑屏', '闪帧', '响度'].map((k) => cueFrame(W, k, {edge: 'end'}));
// 舞台级切换略提前 2 帧，落在两句之间的气口里
const cut = {q: c.q - 2, ch: c.ch - 2, steps: c.s1 - 2, swap: c.old - 2, end: c.end - 2};

export const StudioDemo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <VoiceBed voice="voice/studio/voice.mp3" bgm="bgm/bed.mp3" />
      {/* 舞台 1：暗色卡片墙 + 开场数字；问句压在虚化的舞台上 */}
      <Span from={0} to={cut.ch}>
        <Stage tone="dark">
          <PushBack at={cut.q}>
            <TiltedCardWall tone="dark" />
            <HeroStatStack label="逐帧拆了 5 条视频，一共量了" value={536} unit="个画面事件" promise="就为了搞清楚一件事" at={{label: c.open, value: c.count, promise: c.why}} />
          </PushBack>
          <KeywordHeadline text="他的【卡点】，到底卡在哪？" at={c.q} out={c.a1 - 3} size={140} />
          <KeywordHeadline text="不是鼓点" at={c.a1} out={c.a2 - 3} size={170} />
          <KeywordHeadline text="是口播的【字】" at={c.a2} size={190} badgeAt={c.a2 + 22} />
          <Brand />
        </Stage>
      </Span>
      <Motif name="chapter" at={cut.ch} />
      {/* 章节卡：只停 1.3–1.5s，百叶窗合拢进下一舞台 */}
      {/* 舞台 2：白台 + 流程条，五步共用一个舞台，条不动只换内容 */}
      <Span from={cut.steps - 8} to={cut.swap}>
        <Stage tone="light">
          <Stepper steps={['写稿', '配音', '配画面', '自检', '看片']} at={[c.s1, c.s2, c.s3, c.s4, c.s5].map((t) => t - cut.steps + 8)} />
          <SeqLocal base={cut.steps - 8}>
            {(t) => (
              <>
                <StepPane from={t(c.s1)} to={t(c.s2) - 4} first>
                  <DocWindow path="稿件 / 001_卡点到底卡在哪.md" at={t(c.s1)} x={150} y={240} w={1100} h={560} lines={[{text: '## 开头', at: t(c.s1) + 4}, {text: '我们逐帧拆了五条视频，量了五百多个画面事件。', at: t(c.s1) + 10}, {text: '他的卡点，到底卡在哪？', at: t(c.s1b)}, {text: '不是鼓点，是口播的字。', at: t(c.s1b) + 14, accent: true}]} note={{text: '改稿 → 画面自动跟着变', at: t(c.s1b) + 24}} />
                </StepPane>
                <StepPane from={t(c.s2)} to={t(c.s3) - 4}>
                  <WaveformAlign path="voice / words.json" at={t(c.s2)} tagsAt={t(c.s2b)} tags={['逐字时间戳', '精度 ±10ms']} cues={['他的卡点', '到底卡在哪', '不是鼓点', '是口播的字', '一共五步']} sweep={80} />
                </StepPane>
                <StepPane from={t(c.s3)} to={t(c.s4) - 4}>
                  <AssetShelf crumb="素材 / 本期" items={[{name: '新闻画面'}, {name: '官方文件'}, {name: '数据图表'}, {name: '组件库'}]} at={[c.n1, c.n2, c.n3, c.lego].map(t)} filesAt={t(c.lego) + 10} files={['HeroStatStack', 'KeywordHeadline', 'Stepper', 'DocWindow', 'WaveformAlign', 'QaChecklist', 'RuleLedger']} count={{text: '本片用了【14】个组件', at: t(c.lego) + 34}} />
                </StepPane>
                <StepPane from={t(c.s4)} to={t(c.s5) - 4}>
                  <QaChecklist items={['黑屏', '闪帧', '响度']} at={qa.map(t)} from={t(c.s4)} />
                </StepPane>
              </>
            )}
          </SeqLocal>
          <Brand />
        </Stage>
      </Span>
      {/* 舞台 3：墨黑台，规则入册（第五步单独换台：从"做"切到"沉淀"） */}
      <Span from={c.s5 - 2} to={cut.swap}>
        <Stage tone="dark">
          <SectionHeader no="05" title="看片" />
          <RuleLedger notes={[{quote: '这段太拖了，收紧一点', rule: '同一画面静止不超过 3 秒', at: c.s5 - (c.s5 - 2) + 14}, {quote: '每句都换一页，像 PPT', rule: '一段内容只用一个舞台', at: c.r1 - (c.s5 - 2)}]} count={{label: '手册里的规则', to: 56, at: c.r1 - (c.s5 - 2) + 26}} />
          <Brand />
        </Stage>
      </Span>
      <ChapterCard no="01" title="怎么做到" at={cut.ch} out={cut.steps - 8} />
      {/* 舞台 4：模糊实拍台，旧数字划掉换新数字 */}
      <Span from={cut.swap} to={cut.end}>
        <Stage tone="dark">
          <StrikeNumberSwap before={{label: '以前 · 手动对一次卡点', value: '2', unit: '小时'}} after={{label: '现在 · 时间戳自动对齐', value: '0', unit: '分钟'}} at={{before: -6, after: c.now - cut.swap}} source="docs/fredtalk-style · 实测 2026-12-10" />
          <Brand />
        </Stage>
      </Span>
      <Motif name="keyword" at={c.now} />
      {/* 舞台 5：白台，回顾快切 + 结尾 */}
      <Span from={cut.end} to={studioFrames}>
        <Stage tone="light">
          {f < c.kit ? <RecapMontage shots={Array.from({length: 9}, (_, i) => ({label: `本片第 ${i + 1} 个画面`}))} caption="就是这一条 · 每个画面都是代码渲染的" /> : null}
          {f >= c.kit ? <EndCTA title="fredtalk-kit【声画对齐】组件库" cta="改稿 → 重配音 → " keyword="自动对齐" at={c.kit - cut.end} ctaAt={c.kit - cut.end + 40} /> : null}
          <Brand />
        </Stage>
      </Span>
      <Motif name="end" at={c.kit} />
      <SubLayer />
    </AbsoluteFill>
  );
};
// 字幕永远在最上层
const SubLayer: React.FC = () => <AbsoluteFill><StageLess><Subtitle words={W} variant="pill" /></StageLess></AbsoluteFill>;
const StageLess: React.FC<{children: React.ReactNode}> = ({children}) => <>{children}</>;
/** 把全局帧换算成 <Span from=base> 内的本地帧 */
const SeqLocal: React.FC<{base: number; children: (t: (g: number) => number) => React.ReactNode}> = ({base, children}) => <>{children((g) => g - base)}</>;
