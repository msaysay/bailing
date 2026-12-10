import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {blurIn, driftScale, prog} from '../core/motion';
import {Motif} from '../core/sfx';
import {color, font} from '../core/theme';

const brushMask = (seed: number) => {
  const pts: string[] = []; const n = 70;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 0.8 + 0.1 * Math.sin(4 * a + seed) + 0.07 * Math.sin(11 * a + seed * 2.7) + 0.03 * Math.sin(23 * a + seed);
    pts.push(`${(50 + Math.cos(a) * 50 * r).toFixed(1)}% ${(50 + Math.sin(a) * 46 * r).toFixed(1)}%`);
  }
  return `polygon(${pts.join(',')})`;
};
const metal: React.CSSProperties = {background: 'linear-gradient(180deg,#fff 0%,#e9d9b0 40%,#8a6a2a 55%,#f3e6c0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.7))'};

/**
 * 梗图/综艺片段插入：红色爆裂底 + 笔刷蒙版里的片段（children）+ 两侧金属毛笔大字。
 * 规范：这类镜头持续约 1.7 秒，期间应隐藏字幕、画中画和章节标签。
 */
export const MemeInsert: React.FC<{left: string; right: string; bg?: string; sfx?: boolean; children?: React.ReactNode}> = ({left, right, bg = '#a3141c', sfx = true, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const side = (t: string, x: number, at: number) => {
    const p = prog(f, at, 6);
    return <div style={{position: 'absolute', left: x, top: 250, fontFamily: font.brush, fontSize: 420, lineHeight: 1, opacity: p, transform: `scale(${1.5 - 0.5 * p}) rotate(${x < 900 ? -4 : 4}deg)`, ...metal}}>{t}</div>;
  };
  return (
    <AbsoluteFill style={{background: '#0d0d0d', overflow: 'hidden'}}>
      {sfx && <Motif name="countryTitle" />}
      <AbsoluteFill style={{background: `radial-gradient(60% 70% at 50% 50%, ${bg}, #1a0406 75%)`, transform: `scale(${driftScale(f, fps, 0.03)})`}}>
        {Array.from({length: 28}, (_, i) => <div key={i} style={{position: 'absolute', left: 960, top: 540, width: 1400, height: 26 + (i % 3) * 16, background: 'rgba(255,90,90,.16)', transformOrigin: '0 50%', transform: `rotate(${(i * 360) / 28 + f * 0.4}deg)`, clipPath: 'polygon(0 50%,100% 0,100% 100%)'}} />)}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 560, top: 150, width: 800, height: 780, clipPath: brushMask(3), background: '#333', transform: `scale(${0.9 + 0.1 * prog(f, 0, 6)})`}}>{children}</div>
      {side(left, 120, 2)}
      {side(right, 1380, 5)}
    </AbsoluteFill>
  );
};

/** 漫画放射线大字（如"开源节流"）：放射速度线底 + 抠像人物槽位（children）+ 飞白毛笔大字分列两侧。 */
export const MangaBurst: React.FC<{left: string; right: string; bg?: string; ink?: string; sfx?: boolean; children?: React.ReactNode}> = ({left, right, bg = '#3f6b3a', ink = '#e8f0b8', sfx = true, children}) => {
  const f = useCurrentFrame();
  const col = (t: string, x: number, at: number) => (
    <div style={{position: 'absolute', left: x, top: 90, width: 520}}>
      {[...t].map((c, i) => {
        const p = prog(f, at + i * 3, 5);
        return <div key={i} style={{fontFamily: font.brush, fontSize: 400, lineHeight: 0.95, color: ink, textShadow: '10px 12px 0 rgba(0,0,0,.45)', marginLeft: i % 2 ? 110 : 0, marginTop: i ? -40 : 0, opacity: p, transform: `scale(${1.6 - 0.6 * p}) rotate(${i % 2 ? 6 : -7}deg)`}}>{c}</div>;
      })}
    </div>
  );
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      {sfx && <Motif name="countryTitle" />}
      {Array.from({length: 64}, (_, i) => <div key={i} style={{position: 'absolute', left: 960, top: 540, width: 1500, height: 10 + ((i * 7) % 26), background: i % 2 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.14)', transformOrigin: '0 50%', transform: `rotate(${(i * 360) / 64 + (Math.floor(f / 3) % 2) * 1.5}deg) translateX(${260 + ((i * 53) % 160)}px)`, clipPath: 'polygon(0 50%,100% 0,100% 100%)'}} />)}
      {col(left, 150, 0)}
      {col(right, 1270, 6)}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end'}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 仿电视直播包装：中间放素材（children），两侧主题图案边框，右上台标，左侧小插图槽位，底部红色高亮条。 */
export const TvInsert: React.FC<{logo?: string; sideColor?: string; inset?: React.ReactNode; banner?: string; children?: React.ReactNode}> = ({logo = 'LIVE', sideColor = '#5f9a3c', inset, banner, children}) => {
  const f = useCurrentFrame();
  const side = (l: boolean) => (
    <div style={{position: 'absolute', top: 0, bottom: 0, [l ? 'left' : 'right']: 0, width: 230, background: `repeating-radial-gradient(circle at ${l ? '30%' : '70%'} 40%, ${sideColor} 0 26px, color-mix(in srgb, ${sideColor} 70%, #fff) 26px 40px, color-mix(in srgb, ${sideColor} 80%, #000) 40px 62px)`}} />
  );
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {side(true)}{side(false)}
      <div style={{position: 'absolute', left: 230, right: 230, top: 0, bottom: 0, overflow: 'hidden', background: '#222'}}>{children}</div>
      <div style={{position: 'absolute', right: 250, top: 24, padding: '6px 16px', background: color.red, color: '#fff', fontFamily: font.number, fontWeight: 700, fontSize: 34, transform: 'rotate(-4deg)', boxShadow: '0 4px 12px rgba(0,0,0,.4)'}}>{logo}</div>
      {inset && <div style={{position: 'absolute', left: 16, top: 330, width: 200, height: 150, border: '4px solid #fff', overflow: 'hidden', boxShadow: '0 6px 18px rgba(0,0,0,.4)', ...blurIn(f, 4, 6)}}>{inset}</div>}
      {banner && <div style={{position: 'absolute', left: 230, right: 230, bottom: 230, height: 60, background: 'linear-gradient(90deg, rgba(214,58,58,.9), rgba(214,58,58,.55))', color: '#fff', fontFamily: font.body, fontWeight: 700, fontSize: 32, lineHeight: '60px', paddingLeft: 30, clipPath: `inset(0 ${(1 - prog(f, 8, 8)) * 100}% 0 0)`}}>{banner}</div>}
    </AbsoluteFill>
  );
};

export type Clipping = {headline: string; x: number; y: number; w?: number; rotate?: number; photo?: boolean};
/**
 * 新闻剪报拼贴：若干倾斜的报道截图压暗铺底并慢漂，其上逐行出现中文引文（关键词加粗）。
 * 规范：引文行比对应口播早 340–470ms 出现。
 */
export const NewsCollage: React.FC<{clippings: Clipping[]; lines: {text: string; bold?: string[]; at: number}[]; sfx?: boolean}> = ({clippings, lines, sfx = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#1a1a1a', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${driftScale(f, fps, 0.015)}) translateY(${-f * 0.4}px)`, filter: `brightness(${1 - 0.55 * prog(f, 12, 10)})`}}>
        {clippings.map((c, i) => (
          <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: c.w ?? 620, padding: 26, background: '#f3f1ec', boxShadow: '0 20px 50px rgba(0,0,0,.6)', transform: `rotate(${c.rotate ?? 0}deg)`, ...blurInOnly(f, i * 3)}}>
            {c.photo && <div style={{height: 190, background: 'linear-gradient(135deg,#7c8794,#39424e)', marginBottom: 16}} />}
            <div style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 30, lineHeight: 1.2, color: '#1b1b1b'}}>{c.headline}</div>
            {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{height: 9, background: '#cfcac0', marginTop: 12, width: `${96 - k * 7}%`}} />)}
          </div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 44}}>
        {lines.map((l, i) => {
          const parts = l.bold?.length ? l.text.split(new RegExp(`(${l.bold.join('|')})`)) : [l.text];
          return (
            <div key={i} style={{fontFamily: font.display, fontSize: 56, letterSpacing: 4, color: 'rgba(255,255,255,.88)', transform: 'skewX(-8deg)', ...blurIn(f, l.at, 8)}}>
              {sfx && <Motif name="quote" at={l.at} />}
              “{parts.map((s, k) => l.bold?.includes(s) ? <b key={k} style={{color: '#fff', fontSize: 64}}>{s}</b> : <span key={k}>{s}</span>)}”
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const blurInOnly = (f: number, at: number): React.CSSProperties => ({opacity: prog(f, at, 6)});
