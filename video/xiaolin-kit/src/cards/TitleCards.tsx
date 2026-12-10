import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {blurIn, driftScale, easeOut, prog} from '../core/motion';
import {Motif} from '../core/sfx';
import {color, font} from '../core/theme';

/** 全屏关键词卡（如"通货膨胀 / Inflation"）。 */
export const KeywordCard: React.FC<{title: string; en?: string; bg?: string; fg?: string; sfx?: boolean; children?: React.ReactNode}> = ({title, en, bg = 'radial-gradient(80% 70% at 50% 50%, #3a1418, #0d0707)', fg = '#e2545c', sfx = true, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
      {sfx && <Motif name="keyword" />}
      <AbsoluteFill style={{transform: `scale(${driftScale(f, fps, 0.02)})`}}>{children}</AbsoluteFill>
      <div style={{textAlign: 'center', ...blurIn(f, 0, 8)}}>
        <div style={{fontFamily: font.display, fontSize: 170, letterSpacing: 24, color: fg, transform: 'skewX(-10deg)', textShadow: '0 8px 40px rgba(0,0,0,.6)'}}>{title}</div>
        {en && <div style={{fontFamily: font.body, fontSize: 30, letterSpacing: 12, color: fg, opacity: 0.55, marginTop: 10}}>{en}</div>}
      </div>
    </AbsoluteFill>
  );
};

/** 插页"奇怪点 N"：浅色网格底 + 漂浮几何体 + 手写感大字 + 下方小标题条。切点上直接完整出现（无入场），只有内部循环。 */
export const Interstitial: React.FC<{title: string; chip?: string; shape?: 'ring' | 'cube'; sfx?: boolean}> = ({title, chip, shape = 'ring', sfx = true}) => {
  const f = useCurrentFrame();
  const boil = Math.floor(f / 4) % 3; // 每 4 帧抖一次的"手绘沸腾"
  const shapes = Array.from({length: 26}, (_, i) => ({x: (i * 397) % 1920, y: (i * 613) % 1080, s: 60 + ((i * 53) % 90), r: i * 37}));
  return (
    <AbsoluteFill style={{background: '#efefef', overflow: 'hidden'}}>
      {sfx && <Motif name="interstitial" />}
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(0,0,0,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.07) 1px, transparent 1px)', backgroundSize: '48px 48px'}} />
      {shapes.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: s.x - s.s / 2, top: s.y - s.s / 2 + Math.sin((f + i * 20) / 30) * 14, width: s.s, height: s.s * (shape === 'ring' ? 0.6 : 1), borderRadius: shape === 'ring' ? '50%' : 12, border: shape === 'ring' ? `${s.s * 0.16}px solid #fff` : undefined, background: shape === 'cube' ? 'linear-gradient(135deg,#fff,#dcdcdc)' : undefined, boxShadow: '6px 10px 18px rgba(0,0,0,.18)', transform: `rotate(${s.r + f * 0.5}deg)`}} />
      ))}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: font.brush, fontSize: 250, color: '#1a1a1a', letterSpacing: 10, transform: `rotate(${-2 + boil * 0.25}deg) translate(${boil - 1}px, ${1 - boil}px)`, textShadow: '6px 8px 0 rgba(255,255,255,.9)'}}>{title}</div>
        {chip && (
          <div style={{marginTop: 4, padding: '6px 34px', fontFamily: font.display, fontSize: 40, color: '#2a2a2a', transform: 'skewX(-10deg)', background: `linear-gradient(90deg, transparent, ${color.pink} 12%, ${color.pink} 88%, transparent)`}}>{chip}</div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const inkBlob = (seed: number) => {
  const n = 90; const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 0.78 + 0.1 * Math.sin(3 * a + seed) + 0.07 * Math.sin(7 * a + seed * 2.3) + 0.04 * Math.sin(17 * a + seed * 5.1);
    pts.push(`${(50 + Math.cos(a) * 50 * r).toFixed(2)}% ${(50 + Math.sin(a) * 50 * r).toFixed(2)}%`);
  }
  return `polygon(${pts.join(',')})`;
};

/** 国家/章节标题卡：切入后约 10 帧墨迹遮罩开始扩散（15 帧），文字在墨迹内从做旧平色换成金属质感。 */
export const CountryTitle: React.FC<{title: string; en?: string; bg?: string; ink?: string; flag?: React.ReactNode; sfx?: boolean; children?: React.ReactNode}> = ({title, en, bg = '#cbbfd6', ink = '#2a1f33', flag, sfx = true, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = prog(f, 10, 15, easeOut);
  const text = (metal: boolean): React.CSSProperties => ({
    fontFamily: font.display, fontSize: 210, letterSpacing: 30, transform: 'skewX(-10deg)', lineHeight: 1,
    ...(metal ? {background: 'linear-gradient(180deg,#ffffff 0%,#c9c9d2 45%,#6d6d7a 52%,#e8e8ee 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {color: 'rgba(60,45,70,.55)'}),
  });
  const body = (metal: boolean) => (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={text(metal)}>{title}</div>
      {en && <div style={{fontFamily: font.body, fontSize: 30, letterSpacing: 12, marginTop: 20, color: metal ? '#d8d8e2' : 'rgba(60,45,70,.5)'}}>{en}</div>}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      {sfx && <Motif name="countryTitle" at={8} />}
      <AbsoluteFill style={{transform: `scale(${driftScale(f, fps, 0.015)})`}}>
        {flag && <div style={{position: 'absolute', left: 90, top: 640, zIndex: 2, opacity: blurIn(f, 2, 8).opacity, transform: 'rotate(-8deg)'}}>{flag}</div>}
        {body(false)}
        <AbsoluteFill style={{clipPath: inkBlob(title.length), transform: `scale(${0.05 + p * 1.05})`, opacity: Math.min(1, p * 3)}}>
          <AbsoluteFill style={{transform: `scale(${1 / (0.05 + p * 1.05)})`}}>
            <AbsoluteFill style={{background: ink}}>{children}</AbsoluteFill>
            <AbsoluteFill style={{background: 'rgba(0,0,0,.35)'}} />
            {body(true)}
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 系列标题卡 / 片尾标题卡：金属斜体大字 + 上方英文小字，背景放素材或暗场，持续慢推。 */
export const SeriesTitle: React.FC<{title: string; kicker?: string; en?: string; children?: React.ReactNode}> = ({title, kicker, en, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#0b0908', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${driftScale(f, fps, 0.02)})`}}>{children ?? <AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 85%, #5a4a2a, #0b0908 70%)'}} />}</AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(100% 80% at 50% 50%, transparent 30%, rgba(0,0,0,.75))'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{textAlign: 'center', ...blurIn(f, 4, 14, {blur: 30, from: 1.08})}}>
          {en && <div style={{fontFamily: font.body, fontSize: 20, letterSpacing: 10, color: '#cfc7b6', marginBottom: 14}}>{en}</div>}
          {kicker && <div style={{fontFamily: font.display, fontSize: 84, letterSpacing: 18, color: '#d9d4c8', transform: 'skewX(-10deg)'}}>{kicker}</div>}
          <div style={{fontFamily: font.display, fontSize: 160, letterSpacing: 22, transform: 'skewX(-12deg)', background: 'linear-gradient(180deg,#ffffff 0%,#bfc3cc 48%,#70747e 55%,#e4e6ea 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 10px 30px rgba(0,0,0,.8))'}}>{title}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
