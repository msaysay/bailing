// 原子件：逐字落下标题、乱码解析、滚动数字、对勾/叉徽章、删除线、胶囊。
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {font, shadow} from '../core/theme';
import {charDrop, countUp, popBadge, scramble, strike, fadeRise, fade} from '../core/motion';
import {useStage} from '../ui/Stage';

/** 高亮写法：用【】包住唯一的关键词，例 "什么叫【全自动】剪辑？"。一句话最多一个。 */
export const splitHL = (text: string) => {
  const m = text.match(/^(.*?)【(.+?)】(.*)$/s);
  if (!m) return [{t: text, hl: false}];
  if (/【/.test(m[3])) throw new Error(`一句话最多点亮一个关键词：「${text}」`);
  return [{t: m[1], hl: false}, {t: m[2], hl: true}, {t: m[3], hl: false}].filter((x) => x.t);
};

/** 逐字落下的大标题（展示体）。 */
export const DropText: React.FC<{text: string; at?: number; size?: number; color?: string; stagger?: number; style?: React.CSSProperties}> = ({text, at = 0, size = 140, color, stagger = 2, style}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  let i = 0;
  return (
    <div style={{fontFamily: font.display, fontWeight: 400, fontSize: size, lineHeight: 1.12, color: color ?? c.ink, whiteSpace: 'pre', ...style}}>
      {splitHL(text).map((seg, k) => (
        <span key={k} style={{color: seg.hl ? c.accent : undefined}}>
          {[...seg.t].map((ch) => { const idx = i++; return ch === '\n' ? <br key={idx} /> : <span key={idx} style={charDrop(f, at, idx, stagger)}>{ch}</span>; })}
        </span>
      ))}
    </div>
  );
};

/** 行内高亮文字（不带动画），用于列表/卡片。 */
export const HL: React.FC<{text: string}> = ({text}) => {
  const {c} = useStage();
  return <>{splitHL(text).map((s, k) => <span key={k} style={{color: s.hl ? c.accent : undefined}}>{s.t}</span>)}</>;
};

export const ScrambleText: React.FC<{text: string; at?: number; size?: number; style?: React.CSSProperties}> = ({text, at = 0, size = 120, style}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const s = scramble(f, at, text);
  return (
    <div style={{fontFamily: font.display, fontWeight: 400, fontSize: size, whiteSpace: 'nowrap', ...style}}>
      {[...s.text].map((ch, i) => <span key={i} style={{color: i < s.done ? c.ink : c.mute}}>{ch}</span>)}
    </div>
  );
};

const fmt = (v: number, decimals: number, comma: boolean) => {
  const s = v.toFixed(decimals);
  return comma ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s;
};
/** 滚动数字。规则：在短语起点开始滚，口播念到数字之前滚完（25–35 帧）。 */
export const CountNumber: React.FC<{to: number; from?: number; at?: number; dur?: number; decimals?: number; comma?: boolean; prefix?: string; suffix?: string; size?: number; color?: string; family?: string; style?: React.CSSProperties}> = ({to, from = 0, at = 0, dur = 28, decimals = 0, comma = true, prefix = '', suffix = '', size = 130, color, family, style}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  return <span style={{fontFamily: family ?? font.display, fontWeight: 400, fontSize: size, color: color ?? c.accent, fontVariantNumeric: 'tabular-nums', lineHeight: 1, ...style}}>{prefix}{fmt(countUp(f, at, to, dur, from), decimals, comma)}{suffix}</span>;
};

/** 对勾 / 叉 圆徽章。 */
export const Badge: React.FC<{kind?: 'check' | 'cross'; at?: number; size?: number; variant?: 'accent' | 'ink' | 'white'; style?: React.CSSProperties}> = ({kind = 'check', at = 0, size = 76, variant = 'ink', style}) => {
  const f = useCurrentFrame();
  const {c, tone} = useStage();
  const bg = variant === 'accent' ? c.accent : variant === 'white' ? '#fff' : tone === 'dark' ? '#fff' : '#18181A';
  const fg = variant === 'accent' ? c.onAccent : variant === 'white' ? '#8655EC' : tone === 'dark' ? '#18181A' : '#fff';
  return (
    <div style={{width: size, height: size, borderRadius: size, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: shadow.pill, ...popBadge(f, at), ...style}}>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
        {kind === 'check' ? <path d="M4 12.5l5.2 5.2L20 6.8" /> : <path d="M5 5l14 14M19 5L5 19" />}
      </svg>
    </div>
  );
};

/** 删除线包裹：at 帧起从左到右划掉，并把内容降到 40%。 */
export const Strike: React.FC<{at: number; color?: string; children: React.ReactNode; thickness?: number}> = ({at, color, children, thickness = 6}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const p = strike(f, at);
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{opacity: 1 - 0.6 * p}}>{children}</span>
      <span style={{position: 'absolute', left: -6, top: '52%', height: thickness, width: `calc(${p * 100}% + ${12 * p}px)`, background: color ?? c.neg, borderRadius: thickness}} />
    </span>
  );
};

/** 小胶囊标签。 */
export const Pill: React.FC<{text: string; at?: number; variant?: 'accent' | 'ink' | 'ghost'; size?: number; mono?: boolean; style?: React.CSSProperties}> = ({text, at = 0, variant = 'accent', size = 24, mono, style}) => {
  const f = useCurrentFrame();
  const {c, tone} = useStage();
  const bg = variant === 'accent' ? (tone === 'dark' ? c.accent : '#8655EC') : variant === 'ink' ? (tone === 'dark' ? '#fff' : '#18181A') : c.chip;
  const fg = variant === 'accent' ? (tone === 'dark' ? c.onAccent : '#fff') : variant === 'ink' ? (tone === 'dark' ? '#18181A' : '#fff') : c.ink;
  return <span style={{display: 'inline-block', background: bg, color: fg, fontFamily: mono ? font.mono : font.body, fontWeight: 700, fontSize: size, padding: `${size * 0.3}px ${size * 0.75}px`, borderRadius: size * 2, whiteSpace: 'nowrap', ...fadeRise(f, at, 5, 10), ...style}}>{text}</span>;
};

/** 入场包裹：fadeRise。 */
export const Rise: React.FC<{at?: number; dy?: number; dur?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at = 0, dy = 20, dur = 5, style, children}) => {
  const f = useCurrentFrame();
  return <div style={{...style, ...fadeRise(f, at, dur, dy)}}>{children}</div>;
};
/** 出场包裹：out 帧起 5 帧淡出。 */
export const Until: React.FC<{out: number; children: React.ReactNode}> = ({out, children}) => {
  const f = useCurrentFrame();
  const o = 1 - fade(f, out, 5);
  return o <= 0 ? null : <div style={{opacity: o}}>{children}</div>;
};
