import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blurIn, prog, typeOn} from '../core/motion';
import {Motif, Sfx} from '../core/sfx';
import {color, font} from '../core/theme';

export type QuoteLine = {zh: string; en?: string; at: number};

/** 访谈引语卡：引号 + 中文逐字打出（约 3 帧/字）+ 英文小字 + 署名。放在素材之上（右侧），此时应隐藏字幕。 */
export const QuoteCard: React.FC<{lines: QuoteLine[]; name?: string; role?: string; side?: 'left' | 'right'; sfx?: boolean}> = ({lines, name, role, side = 'right', sfx = true}) => {
  const f = useCurrentFrame();
  const pos = side === 'right' ? {left: 820} : {left: 130};
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: side === 'right' ? 'linear-gradient(90deg, transparent 20%, rgba(8,12,22,.85) 60%)' : 'linear-gradient(270deg, transparent 20%, rgba(8,12,22,.85) 60%)'}} />
      <div style={{position: 'absolute', top: 150, width: 980, ...pos}}>
        <div style={{position: 'absolute', right: 30, top: -70, fontFamily: 'Georgia, serif', fontSize: 220, color: '#fff', opacity: 0.9 * prog(f, 0, 6)}}>”</div>
        {lines.map((l, i) => {
          const n = typeOn(f, l.at, l.zh, 3);
          const enN = l.en ? Math.floor((l.en.length * n) / Math.max(1, l.zh.length)) : 0;
          return (
            <div key={i} style={{marginBottom: 34, minHeight: 110}}>
              {sfx && Array.from({length: Math.ceil(l.zh.length / 3)}, (_, k) => <Sfx key={k} name="tick" at={l.at + k * 9} volume={0.16} />)}
              <div style={{fontFamily: font.display, fontSize: 68, color: '#fff', letterSpacing: 6, transform: 'skewX(-8deg)', transformOrigin: 'left'}}>{l.zh.slice(0, n)}</div>
              {l.en && <div style={{fontFamily: font.body, fontSize: 20, letterSpacing: 3, color: 'rgba(255,255,255,.55)', marginTop: 8}}>{l.en.slice(0, enN)}</div>}
            </div>
          );
        })}
        {name && (
          <div style={{position: 'absolute', right: 20, top: 400, textAlign: 'right', ...blurIn(f, lines[0].at + 10, 8)}}>
            {role && <div style={{fontFamily: font.display, fontSize: 26, color: '#fff', transform: 'skewX(-8deg)'}}>{role}</div>}
            <div style={{fontFamily: font.body, fontSize: 20, color: 'rgba(255,255,255,.7)', letterSpacing: 3}}>{name}</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** 文学引语卡：暗场模糊底，中文行 + 英文小字逐行 blur-in；可与右侧 PipRect 并排。 */
export const QuoteLines: React.FC<{lines: QuoteLine[]; x?: number; y?: number; sfx?: boolean; children?: React.ReactNode}> = ({lines, x = 200, y = 190, sfx = true, children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#101010'}}>
      <AbsoluteFill style={{filter: 'blur(18px) grayscale(1) brightness(.45)', transform: 'scale(1.1)'}}>{children}</AbsoluteFill>
      <div style={{position: 'absolute', left: x, top: y}}>
        {lines.map((l, i) => (
          <div key={i} style={{marginBottom: 46, transformOrigin: 'left center', ...blurIn(f, l.at, 9)}}>
            {sfx && <Motif name="quote" at={l.at} />}
            <div style={{fontFamily: font.display, fontSize: 84, letterSpacing: 14, color: '#ecebe6', transform: 'skewX(-10deg)', transformOrigin: 'left'}}>{l.zh}</div>
            {l.en && <div style={{fontFamily: font.body, fontSize: 18, letterSpacing: 5, color: 'rgba(255,255,255,.5)', marginTop: 10}}>{l.en}</div>}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** 新闻标题 + 中文译行：页面上滑 + 去模糊（10 帧）；译行随后 blur-in；可对关键词加荧光块。 */
export const HeadlineTranslate: React.FC<{headline: string; source?: string; zh: string; highlight?: string[]; translateAt?: number; highlightAt?: number; sfx?: boolean}> = ({headline, source = 'Finance News', zh, highlight = [], translateAt = 18, highlightAt = 34, sfx = true}) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 10);
  const hp = prog(f, highlightAt, 6);
  const parts = highlight.length ? zh.split(new RegExp(`(${highlight.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`)) : [zh];
  return (
    <AbsoluteFill style={{background: '#f4f4f2'}}>
      {sfx && <Motif name="headline" />}
      <div style={{position: 'absolute', left: 260, right: 260, top: 150, transform: `translateY(${(1 - p) * 260}px) scale(${1 + f * 0.0006})`, transformOrigin: 'top left', filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined}}>
        <div style={{fontFamily: font.body, fontSize: 20, color: '#8a8a8a', borderBottom: '1px solid #ddd', paddingBottom: 12, marginBottom: 28}}>{source}</div>
        <div style={{fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 70, lineHeight: 1.18, color: '#1c1c1c', fontWeight: 700}}>{headline}</div>
        <div style={{marginTop: 30, fontFamily: font.display, fontSize: 52, letterSpacing: 3, color: '#333', transformOrigin: 'left center', ...blurIn(f, translateAt, 8)}}>
          {parts.map((s, i) => highlight.includes(s)
            ? <span key={i} style={{background: `linear-gradient(90deg, ${color.red} ${hp * 100}%, transparent ${hp * 100}%)`, color: hp > 0.5 ? '#fff' : '#333', padding: '0 6px'}}>{s}</span>
            : <span key={i}>{s}</span>)}
        </div>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{height: 16, background: '#dedede', borderRadius: 4, marginTop: 26, width: `${92 - i * 9}%`}} />)}
      </div>
    </AbsoluteFill>
  );
};

/** 盖章：从大到小砸下（5 帧），落定时轻微震动。 */
export const Stamp: React.FC<{text: string; x?: number; y?: number; colorHex?: string; rotate?: number; sfx?: boolean}> = ({text, x = 620, y = 420, colorHex = '#6a2d8f', rotate = -8, sfx = true}) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 5, (n) => n * n);
  const shake = f >= 5 && f < 11 ? Math.sin(f * 4) * (11 - f) * 0.6 : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 2), transform: `translate(${shake}px, ${-shake}px) rotate(${rotate}deg) scale(${3 - 2 * p})`}}>
      {sfx && <Motif name="stamp" at={4} />}
      <div style={{padding: '10px 40px', border: `10px double ${colorHex}`, color: colorHex, fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 120, letterSpacing: 10, opacity: 0.88, mixBlendMode: 'multiply'}}>{text}</div>
    </div>
  );
};
