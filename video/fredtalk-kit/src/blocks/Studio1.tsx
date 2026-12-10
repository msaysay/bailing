// studio 皮肤 · 第一组：开场、标题、对比、章节、时钟、流程条、文档窗。坐标按 1920×1080。
// 每个组件的 at* 参数都是"帧号"，用 cueFrame(words,'口播短语') 取，不要手写。
import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {font, radius, shadow} from '../core/theme';
import {fade, fadeRise, prog, typeOn, shutter, easeInOut, pushIn, pushOut, scramble} from '../core/motion';
import {Card, Shot, useStage} from '../ui/Stage';
import {Badge, CountNumber, DropText, HL, Pill, Rise, Strike} from './Atoms';

type Img = {src?: string; label?: string; video?: boolean};

/** tiltedCardWall：倾斜卡片墙背景（开场钩子，表达"量很多"）。整面墙匀速向左上漂 25px/s。 */
export const TiltedCardWall: React.FC<{images?: Img[]; tone?: 'dark' | 'light'; angle?: number; drift?: number}> = ({images = [], tone = 'dark', angle = -14, drift = 25}) => {
  const f = useCurrentFrame();
  const cells = Array.from({length: 48}, (_, i) => images[i % Math.max(1, images.length)] ?? {label: `ep-${100 + i}`});
  const d = (f / 30) * drift;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -300, top: -420, width: 2700, display: 'grid', gridTemplateColumns: 'repeat(8, 300px)', gap: 16, transform: `rotate(${angle}deg) translate(${-d}px, ${-d * 0.35}px)`}}>
        {cells.map((im, i) => <div key={i} style={{height: 170, borderRadius: 20, overflow: 'hidden'}}><Shot {...im} seed={`w${i}`} /></div>)}
      </div>
      <AbsoluteFill style={{background: tone === 'dark' ? 'rgba(0,0,0,.45)' : 'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,.92) 20%, rgba(255,255,255,.3) 100%)'}} />
    </AbsoluteFill>
  );
};

/** heroStatStack：开场大数字堆。5 行信息分 5 次进场，每次对应一句口播。 */
export const HeroStatStack: React.FC<{
  label: string; value: number; unit: string; sub?: {label: string; value: number; prefix?: string}; promise?: string; cta?: string; ctaKeyword?: string; proof?: Img;
  at: {label: number; value: number; sub?: number; promise?: number; cta?: number};
}> = ({label, value, unit, sub, promise, cta, ctaKeyword, proof, at}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 100, top: 205, fontSize: 56}}>{label.slice(0, typeOn(f, at.label, label.length))}</div>
      <div style={{position: 'absolute', left: 96, top: 300, display: 'flex', alignItems: 'baseline', gap: 36}}>
        <DropText text={String(value)} at={at.value} size={210} color={c.accent} />
        <DropText text={unit} at={at.value + 6} size={190} />
      </div>
      {sub && at.sub != null ? (
        <div style={{position: 'absolute', left: 100, top: 580, display: 'flex', alignItems: 'baseline', gap: 20, opacity: fade(f, at.sub, 4)}}>
          <span style={{fontSize: 48}}>{sub.label}</span>
          <CountNumber to={sub.value} at={at.sub} prefix={sub.prefix ?? '+'} size={112} />
        </div>
      ) : null}
      {promise && at.promise != null ? <div style={{position: 'absolute', left: 100, top: 752, fontSize: 52}}>{promise.slice(0, typeOn(f, at.promise, promise.length))}</div> : null}
      {cta && at.cta != null ? (
        <div style={{position: 'absolute', left: 95, top: 836, height: 96, padding: '0 44px', borderRadius: 50, background: '#fff', color: '#18181A', display: 'flex', alignItems: 'center', fontFamily: font.display, fontWeight: 400, fontSize: 60, opacity: fade(f, at.cta, 2)}}>
          {cta}<span style={{color: '#8655EC'}}>{ctaKeyword}</span>
        </div>
      ) : null}
      {proof && at.sub != null ? (
        <Rise at={at.sub} dur={8} style={{position: 'absolute', left: 1170, top: 180, width: 620, height: 520}}>
          <Card dark={false} style={{width: '100%', height: '100%', borderRadius: 28, transform: 'rotate(3deg)'}}><Shot {...proof} /></Card>
        </Rise>
      ) : null}
    </AbsoluteFill>
  );
};

/** keywordHeadline：单关键词大标题。用【】标出唯一关键词；可在同一位置原地换句。 */
export const KeywordHeadline: React.FC<{text: string; at?: number; out?: number; size?: number; align?: 'center' | 'left'; badgeAt?: number; y?: number}> = ({text, at = 0, out, size = 150, align = 'center', badgeAt, y}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = out != null ? 1 - fade(f, out, 4) : 1;
  return (
    <AbsoluteFill style={{alignItems: align === 'center' ? 'center' : 'flex-start', justifyContent: y == null ? 'center' : 'flex-start', paddingLeft: align === 'left' ? 240 : 0, paddingTop: y ?? 0, paddingBottom: y == null ? 120 : 0, opacity: o}}>
      <div style={{position: 'relative'}}>
        <DropText text={text} at={at} size={size} style={{textAlign: align}} />
        {badgeAt != null ? <Badge at={badgeAt} style={{position: 'absolute', right: -70, top: -20}} /> : null}
      </div>
    </AbsoluteFill>
  );
};

/** countCompareGrid：数量对比网格。数字数到几，格子就亮几格；最后整体推近右组。 */
export const CountCompareGrid: React.FC<{left: {label: string; value: number; unit: string}; right: {label: string; value: number; unit: string; note?: string}; images?: Img[]; at: {left: number; right: number; zoom?: number}}> = ({left, right, images = [], at}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const z = at.zoom != null ? prog(f, at.zoom, 45, easeInOut) : 0;
  const group = (g: typeof left & {note?: string}, t: number, cols: number, x: number, w: number, hot: boolean) => {
    const n = Math.round(g.value * prog(f, t, 24));
    const cw = (w - (cols - 1) * 8) / cols;
    return (
      <div style={{position: 'absolute', left: x, top: 215, width: w, opacity: fade(f, t - 2, 4)}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
          <span style={{fontSize: 40, color: hot ? c.accent : c.sub}}>{g.label}</span>
          <CountNumber to={g.value} at={t} dur={24} size={130} color={hot ? c.accent : c.ink} />
          <span style={{fontFamily: font.display, fontWeight: 400, fontSize: 48, color: hot ? c.accent : c.ink}}>{g.unit}</span>
        </div>
        <div style={{marginTop: 26, display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cw}px)`, gap: 8, height: 392, alignContent: 'start'}}>
          {Array.from({length: g.value}, (_, i) => (
            <div key={i} style={{height: 36, borderRadius: 4, overflow: 'hidden', background: c.slot}}>{i < n ? <Shot {...(images[i % Math.max(1, images.length)] ?? {})} seed={`${g.label}${i}`} /> : null}</div>
          ))}
        </div>
        <div style={{marginTop: 20, height: 5, background: hot ? c.accent : c.slot}} />
        {g.note ? <div style={{marginTop: 14, textAlign: 'center', fontSize: 28, color: c.accent, opacity: fade(f, t + 24, 5)}}>{g.note}</div> : null}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{transformOrigin: '72% 45%', transform: `scale(${1 + 0.35 * z})`}}>
      {group(left, at.left, 8, 170, 650, false)}
      {group(right, at.right, 9, 1010, 767, true)}
    </AbsoluteFill>
  );
};

/** beforeAfterCompare：新旧成片并排 + 下方一行逐词点亮的维度词。卡里放真片子。 */
export const BeforeAfterCompare: React.FC<{before: Img & {tag: string}; after: Img & {tag: string}; dims?: string[]; at: {before: number; after: number; dims?: number[]}}> = ({before, after, dims = [], at}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const p = prog(f, at.after, 10, easeInOut);
  const lw = 1170 - 300 * p, lx = 375 - 315 * p, lh = lw * 0.54;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: lx, top: 300 - (lh - 470) * 0.3 * (1 - p), width: lw, height: lh, ...fadeRise(f, at.before, 4)}}>
        <Card style={{width: '100%', height: '100%'}}><Shot {...before} style={{filter: 'saturate(.5) brightness(.9)'}} /></Card>
        <Pill text={before.tag} variant="ink" style={{position: 'absolute', left: 0, top: -58}} />
      </div>
      <div style={{position: 'absolute', left: 970 + 500 * (1 - p), top: 300, width: 890, height: 470, opacity: p}}>
        <Card style={{width: '100%', height: '100%'}}><Shot {...after} /></Card>
        <Pill text={after.tag} variant="accent" style={{position: 'absolute', left: 0, top: -58}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', gap: 56, fontFamily: font.display, fontWeight: 400, fontSize: 64, opacity: p}}>
        {dims.map((d, i) => { const on = at.dims?.[i] != null && f >= at.dims[i]; return <span key={i} style={{color: on ? c.ink : c.slot, borderBottom: `5px solid ${on ? c.ink : 'transparent'}`}}>{d}</span>; })}
      </div>
    </AbsoluteFill>
  );
};

/** chapterCard：章节卡。整屏墨黑，序号 + 乱码解析标题，只停 1.3–1.5s；out 帧起百叶窗合拢。 */
export const ChapterCard: React.FC<{no: string; title: string; at?: number; out?: number}> = ({no, title, at = 0, out}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = out != null ? shutter(f, out) : 0;
  if (s >= 1) return null;
  return (
    <AbsoluteFill style={{background: '#18181A', color: '#fff', clipPath: `inset(${s * 50}% 0 ${s * 50}% 0)`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: font.mono, fontWeight: 400, fontSize: 22, color: '#D7BEFF', opacity: f >= at + 4 ? 1 : 0}}>{no}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', transform: `scaleY(${1 - s})`}}>
        <ScrambleDark text={title} at={at + 8} />
      </div>
    </AbsoluteFill>
  );
};
const ScrambleDark: React.FC<{text: string; at: number}> = ({text, at}) => {
  const f = useCurrentFrame();
  const s = scramble(f, at, text);
  return <div style={{fontFamily: font.display, fontWeight: 400, fontSize: 120, whiteSpace: 'nowrap'}}>{[...s.text].map((ch, i) => <span key={i} style={{color: i < s.done ? '#fff' : '#6B6B70'}}>{ch}</span>)}</div>;
};

/** clockRing：时间预算环。24 小时里的一小段扇形 = 人的投入；再把环分段点亮 = 一期接一期。 */
export const ClockRing: React.FC<{center: string; unit: string; sliceLabel: string; sliceMinutes: number; captions: {text: string; at: number; strikeAt?: number}[]; segments?: number; at: {ring: number; slice: number; segs?: number[]}; cx?: number}> = ({center, unit, sliceLabel, sliceMinutes, captions, segments = 10, at, cx = 560}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const R = 250, cy = 470, C = 2 * Math.PI * R;
  const cap = [...captions].reverse().find((k) => f >= k.at);
  const lit = (at.segs ?? []).filter((t) => f >= t).length;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: fade(f, at.ring, 6)}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={40} />
        {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2, l = i % 3 === 0 ? 34 : 18; return <line key={i} x1={cx + Math.sin(a) * 200} y1={cy - Math.cos(a) * 200} x2={cx + Math.sin(a) * (200 - l)} y2={cy - Math.cos(a) * (200 - l)} stroke="#fff" strokeWidth={3} opacity={0.8} />; })}
        {Array.from({length: segments}, (_, i) => i < lit ? <circle key={i} cx={cx} cy={cy} r={R} fill="none" stroke="#fff" strokeWidth={40} strokeDasharray={`${(C / segments - 8) * prog(f, at.segs![i], 16)} ${C}`} strokeDashoffset={-(C / segments) * i} transform={`rotate(-90 ${cx} ${cy})`} /> : null)}
        {f >= at.slice ? <>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={c.accent} strokeWidth={40} strokeDasharray={`${(C * sliceMinutes) / 1440} ${C}`} transform={`rotate(-90 ${cx} ${cy})`} />
          <polyline points={`${cx + 8},${cy - R - 26} ${cx + 8},${cy - R - 70} ${cx + 60},${cy - R - 70}`} fill="none" stroke={c.accent} strokeWidth={3} />
        </> : null}
      </svg>
      <div style={{position: 'absolute', left: cx - 200, width: 400, top: cy - 62, textAlign: 'center', opacity: fade(f, at.ring, 6)}}>
        <span style={{fontFamily: font.display, fontWeight: 400, fontSize: 112}}>{center}</span><span style={{fontSize: 44, marginLeft: 12}}>{unit}</span>
      </div>
      {f >= at.slice ? <div style={{position: 'absolute', left: cx + 74, top: cy - R - 120, fontSize: 40, ...fadeRise(f, at.slice, 5)}}><HL text={sliceLabel} /></div> : null}
      {cap ? <div style={{position: 'absolute', left: cx - 400, width: 800, top: 770, textAlign: 'center', fontSize: 44, ...fadeRise(f, cap.at, 5, 10)}}>{cap.strikeAt != null ? <Strike at={cap.strikeAt}>{cap.text}</Strike> : cap.text}</div> : null}
    </AbsoluteFill>
  );
};

/** thumbnailPile：封面逐张堆叠（2 列，Z 字顺序）。每张的入场帧由 at[] 给。 */
export const ThumbnailPile: React.FC<{images: Img[]; at: number[]; x?: number; y?: number; w?: number; cols?: number; note?: {text: string; at: number}}> = ({images, at, x = 1290, y = 150, w = 250, cols = 2, note}) => {
  const f = useCurrentFrame();
  const h = w * 0.5625;
  return (
    <AbsoluteFill>
      {images.map((im, i) => at[i] == null || f < at[i] ? null : (
        <div key={i} style={{position: 'absolute', left: x + (i % cols) * (w + 14), top: y + Math.floor(i / cols) * (h + 14), width: w, height: h, borderRadius: 12, overflow: 'hidden', ...fadeRise(f, at[i], 4)}}><Shot {...im} seed={`p${i}`} /></div>
      ))}
      {note ? <div style={{position: 'absolute', left: x, top: y + Math.ceil(images.length / cols) * (h + 14) + 10, fontSize: 40, ...fadeRise(f, note.at, 5)}}><HL text={note.text} /></div> : null}
    </AbsoluteFill>
  );
};

/** stepper：流程条（舞台骨架）。条不动，激活态 1 帧跳到下一格；下方内容用 <StepPane> 左推换页。 */
export const Stepper: React.FC<{steps: string[]; at: number[]; y?: number; scale?: number}> = ({steps, at, y = 91, scale = 1}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const active = at.filter((t) => f >= t).length - 1;
  return (
    <div style={{position: 'absolute', left: 142, top: y, display: 'flex', gap: 14, alignItems: 'center', transformOrigin: '0 0', transform: `scale(${scale})`, opacity: fade(f, at[0] - 14, 10)}}>
      {steps.map((s, i) => {
        const on = i === active;
        return (
          <div key={i} style={{height: on ? 77 : 72, padding: '0 30px', borderRadius: 40, display: 'flex', alignItems: 'center', gap: 12, background: on ? '#1C1819' : c.chip, color: on ? '#fff' : c.mute, boxShadow: on ? shadow.pill : 'none', fontSize: 32}}>
            <span style={{fontFamily: font.mono, fontWeight: 400, fontSize: 22, color: on ? '#D7BEFF' : c.mute}}>{String(i + 1).padStart(2, '0')}</span>{s}
          </div>
        );
      })}
    </div>
  );
};
/** StepPane：某一步的内容区。from 帧左推进入，to 帧左推离开。 */
export const StepPane: React.FC<{from: number; to?: number; first?: boolean; children: React.ReactNode}> = ({from, to, first, children}) => {
  const f = useCurrentFrame();
  if (f < from - 2 || (to != null && f > to + 10)) return null;
  const st = to != null && f >= to ? pushOut(f, to) : first ? {opacity: fade(f, from, 6)} : pushIn(f, from - 6);
  return <AbsoluteFill style={st}>{children}</AbsoluteFill>;
};

/** docWindow：仿编辑器文档卡。不截图文档，直接用 markdown 原文重排；逐行 typeOn。 */
export const DocWindow: React.FC<{path: string; lines: {text: string; at: number; strikeAt?: number; accent?: boolean}[]; at?: number; x?: number; y?: number; w?: number; h?: number; dark?: boolean; note?: {text: string; at: number}; badgeAt?: number}> = ({path, lines, at = 0, x = 150, y = 250, w = 980, h = 600, dark, note, badgeAt}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const ink = dark ? '#fff' : '#1A1A18';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...fadeRise(f, at, 6)}}>
      <Card dark={dark} style={{width: '100%', height: '100%'}}>
        <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 10, padding: '0 24px', fontFamily: font.mono, fontWeight: 400, fontSize: 22, color: '#8A8A90', borderBottom: `1px solid ${dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'}`}}>
          {['#FFAEAD', '#FFDF98', '#96DE9C'].map((k) => <span key={k} style={{width: 14, height: 14, borderRadius: 14, background: k}} />)}<span style={{marginLeft: 14}}>{path}</span>
        </div>
        <div style={{padding: '30px 40px', color: ink}}>
          {lines.map((l, i) => f < l.at ? null : (
            <div key={i} style={{fontFamily: /^#/.test(l.text) ? font.mono : font.body, fontWeight: /^#/.test(l.text) ? 700 : 500, fontSize: /^#/.test(l.text) ? 28 : 30, lineHeight: 1.6, marginBottom: 10, color: l.accent ? (dark ? '#D7BEFF' : '#8655EC') : /^#/.test(l.text) ? (dark ? '#B9B8BF' : '#727176') : ink}}>
              {l.strikeAt != null ? <Strike at={l.strikeAt} thickness={4}>{l.text}</Strike> : l.text.slice(0, typeOn(f, l.at, l.text.length, 2.5))}
            </div>
          ))}
        </div>
      </Card>
      {note ? <Pill text={note.text} at={note.at} style={{position: 'absolute', left: 0, bottom: -64}} /> : null}
      {badgeAt != null ? <Badge at={badgeAt} style={{position: 'absolute', right: -28, top: -28}} /> : null}
      <span style={{display: 'none'}}>{c.bg}</span>
    </div>
  );
};
