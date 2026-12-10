import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blurIn, popOvershoot, prog, typeOn} from '../core/motion';
import {Motif, Sfx} from '../core/sfx';
import {color, font} from '../core/theme';

/** 抠像主持人身后的毛笔大字。真实使用时把抠像后的主持人（带 alpha 的视频/序列）作为 children 传入，会叠在文字之上。 */
export const TextBehindHost: React.FC<{left: string; right: string; top?: string; colorHex?: string; children?: React.ReactNode}> = ({left, right, top, colorHex = '#f2f2ee', children}) => {
  const f = useCurrentFrame();
  const ch = (s: string, x: number, i: number) => (
    <div key={x} style={{position: 'absolute', left: x, top: 150 + (i % 2) * 190, fontFamily: font.brush, fontSize: 330, lineHeight: 1, color: colorHex, textShadow: '8px 10px 0 rgba(0,0,0,.35)', transform: `rotate(${i % 2 ? 6 : -8}deg)`, ...blurInKeepRotate(f, i * 2, i % 2 ? 6 : -8)}}>{s}</div>
  );
  return (
    <AbsoluteFill>
      {top && <div style={{position: 'absolute', left: 420, top: 70, fontFamily: font.brush, fontSize: 130, color: color.limeBottom, ...blurIn(f, 0, 6)}}>{top}</div>}
      {[...left].map((c, i) => ch(c, 360 + i * 230 - left.length * 115, i))}
      {[...right].map((c, i) => ch(c, 1330 + i * 230 - (right.length - 1) * 60, i + 1))}
      {children}
    </AbsoluteFill>
  );
};
const blurInKeepRotate = (f: number, at: number, rot: number): React.CSSProperties => {
  const p = prog(f, at, 6);
  return {opacity: p, filter: p < 1 ? `blur(${(1 - p) * 20}px)` : undefined, transform: `rotate(${rot}deg) scale(${1.25 - 0.25 * p})`};
};

/** "考考你"问答条：底部居中，题目按 2 帧/字打出。 */
export const QuizLowerThird: React.FC<{label?: string; question: string; en?: string; y?: number; sfx?: boolean}> = ({label = '考考你', question, en, y = 580, sfx = true}) => {
  const f = useCurrentFrame();
  const n = typeOn(f, 6, question, 2);
  return (
    <div style={{position: 'absolute', left: '50%', top: y, transform: 'translateX(-50%)'}}>
      {sfx && <Motif name="keyword" />}
      {sfx && Array.from({length: Math.ceil(question.length / 2)}, (_, k) => <Sfx key={k} name="tick" at={6 + k * 4} volume={0.14} />)}
      <div style={{transformOrigin: 'center', ...blurIn(f, 0, 7)}}>
        <div style={{position: 'absolute', left: 26, top: -30, padding: '2px 16px', background: color.iceStroke, color: '#fff', fontFamily: font.display, fontSize: 22, borderRadius: '8px 8px 0 0'}}>{label}</div>
        <div style={{minWidth: 720, padding: '18px 44px 14px', background: 'linear-gradient(180deg,#f4f8ff,#dde6f6)', border: `4px solid ${color.iceStroke}`, borderRadius: 12, boxShadow: '0 14px 40px rgba(0,0,0,.35)', textAlign: 'center'}}>
          <div style={{fontFamily: font.display, fontSize: 50, letterSpacing: 4, color: color.iceText, minHeight: 60, whiteSpace: 'nowrap'}}>{question.slice(0, n)}<span style={{opacity: 0}}>{question.slice(n)}</span></div>
          {en && <div style={{fontFamily: font.body, fontSize: 14, letterSpacing: 2, color: '#7f8db8', opacity: n >= question.length ? 1 : 0}}>{en}</div>}
        </div>
      </div>
    </div>
  );
};

/** 错误答案小牌：带红叉，小幅回弹（全库唯一带 overshoot 的元素）。 */
export const WrongChip: React.FC<{text: string; x: number; y: number; at?: number; sfx?: boolean}> = ({text, x, y, at = 0, sfx = true}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, ...popOvershoot(f, at, 8)}}>
      {sfx && <Motif name="cardPop" at={at} />}
      <div style={{padding: '14px 34px', background: 'rgba(20,20,22,.82)', border: '1.5px solid rgba(255,255,255,.25)', borderRadius: 10, fontFamily: font.display, fontSize: 44, color: '#bdbdbd', letterSpacing: 4}}>{text}</div>
      <div style={{position: 'absolute', left: '50%', top: -26, width: 46, height: 46, marginLeft: -23, borderRadius: '50%', background: color.red, color: '#fff', fontFamily: font.body, fontWeight: 900, fontSize: 30, lineHeight: '46px', textAlign: 'center'}}>✕</div>
    </div>
  );
};

/** 人物名牌：深色半透明条，名字 + 小号身份。 */
export const NameTag: React.FC<{name: string; role?: string; x: number; y: number; at?: number}> = ({name, role, x, y, at = 0}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, padding: '10px 26px', background: 'rgba(18,18,20,.82)', borderLeft: `5px solid ${color.limeBottom}`, borderRadius: 6, ...blurIn(f, at, 7)}}>
      <div style={{fontFamily: font.display, fontSize: 40, color: '#fff', letterSpacing: 3}}>{name}</div>
      {role && <div style={{fontFamily: font.body, fontSize: 18, color: 'rgba(255,255,255,.65)', letterSpacing: 2}}>{role}</div>}
    </div>
  );
};

/** 主持人身侧的悬浮小卡（回顾卡/图标卡/机构卡）。from="bottom" 时从下方升起。 */
export const FloatCard: React.FC<{title: string; sub?: string; tag?: string; x: number; y: number; w?: number; bg?: string; at?: number; from?: 'blur' | 'bottom'; sfx?: boolean; children?: React.ReactNode}> = ({title, sub, tag, x, y, w = 330, bg = color.purple, at = 0, from = 'blur', sfx = true, children}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 8);
  const st: React.CSSProperties = from === 'blur' ? blurIn(f, at, 8) : {opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 160}px)`};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...st}}>
      {sfx && <Motif name="cardPop" at={at} />}
      <div style={{background: bg, borderRadius: 12, border: '2px solid rgba(240,236,150,.55)', boxShadow: '0 16px 40px rgba(0,0,0,.4)', padding: '22px 20px 20px', textAlign: 'center', overflow: 'hidden'}}>
        <div style={{fontFamily: font.display, fontSize: 44, lineHeight: 1.25, color: '#fff', letterSpacing: 4, whiteSpace: 'pre-line'}}>{title}</div>
        {sub && <div style={{fontFamily: font.body, fontSize: 14, letterSpacing: 2, color: 'rgba(255,255,255,.6)', marginTop: 4}}>{sub}</div>}
        {children}
      </div>
      {tag && <div style={{margin: '-14px auto 0', width: 'fit-content', position: 'relative', padding: '3px 18px', background: `linear-gradient(180deg, ${color.limeTop}, ${color.limeBottom})`, color: color.limeText, fontFamily: font.display, fontSize: 22, borderRadius: 6}}>{tag}</div>}
    </div>
  );
};

/** SMPTE 彩条插入（15 帧，当梗用），配 1kHz 蜂鸣。 */
export const ColorBars: React.FC<{sfx?: boolean}> = ({sfx = true}) => (
  <AbsoluteFill style={{flexDirection: 'row'}}>
    {sfx && <Motif name="colorBars" />}
    {['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'].map((c) => <div key={c} style={{flex: 1, background: c}} />)}
  </AbsoluteFill>
);
