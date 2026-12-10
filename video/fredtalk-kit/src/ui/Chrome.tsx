// 常驻 UI：字幕、角标、章节头、章节导航、来源行。
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {font, radius} from '../core/theme';
import {useStage, usePortrait} from './Stage';
import {toLines, type Line, type Word} from '../core/words';
import {fade, prog} from '../core/motion';

/**
 * 字幕。永远单行、整条硬切、不做逐词高亮；永远在最上层。
 * variant='pill'：黑底圆角条 + 白色得意黑 48px（studio 皮肤，横屏 y=953–1053）
 * variant='plain'：无底条，特粗黑体 44px + 投影（finance 皮肤；竖屏固定 y≈1352）
 */
export const Subtitle: React.FC<{words?: Word[]; lines?: Line[]; variant?: 'pill' | 'plain'; maxChars?: number; y?: number}> = ({words, lines, variant, maxChars, y}) => {
  const f = useCurrentFrame();
  const portrait = usePortrait();
  const {skin} = useStage();
  const v = variant ?? (skin === 'finance' ? 'plain' : 'pill');
  const ls = lines ?? (words ? toLines(words, {maxChars: maxChars ?? (portrait ? 15 : 18)}) : []);
  const cur = ls.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const text = cur.text.replace(/([一-鿿])([A-Za-z0-9+\-$¥])/g, '$1 $2').replace(/([A-Za-z0-9%+])([一-鿿])/g, '$1 $2');
  const top = y ?? (portrait ? (v === 'pill' ? 1330 : 1346) : v === 'pill' ? 953 : 968);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
        {v === 'pill' ? (
          <div style={{height: 100, padding: '0 22px', display: 'flex', alignItems: 'center', background: '#000', borderRadius: radius.caption, color: '#fff', fontFamily: font.caption, fontStyle: 'italic', fontWeight: 400, fontSize: 48, whiteSpace: 'nowrap', letterSpacing: 1}}>{text}</div>
        ) : (
          <div style={{color: '#F6F2EF', fontFamily: portrait ? font.body : font.caption, fontStyle: portrait ? 'normal' : 'italic', fontWeight: portrait ? 900 : 400, fontSize: portrait ? 44 : 50, letterSpacing: portrait ? 1 : 3, whiteSpace: 'nowrap', textShadow: '0 2px 6px rgba(0,0,0,.75)', opacity: 0.3 + 0.7 * fade(f, cur.from, 3)}}>{text}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** 右上角品牌角标（换成你自己的）。at 帧起从左到右"写"出来。 */
export const Brand: React.FC<{text?: string; tag?: string; at?: number}> = ({text = 'YourBrand', tag = 'AI', at = -100}) => {
  const f = useCurrentFrame();
  const {tone, c} = useStage();
  const p = prog(f, at, 30);
  return (
    <div style={{position: 'absolute', right: 31, top: 41, height: 74, display: 'flex', alignItems: 'center', gap: 10, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>
      <div style={{fontFamily: font.caption, fontStyle: 'italic', fontSize: 52, fontWeight: 400, color: tone === 'dark' ? '#fff' : '#3B1FA3', borderBottom: '5px solid #F5B921', lineHeight: 1.05}}>{text}</div>
      <div style={{fontFamily: font.display, fontSize: 40, color: '#fff', background: tone === 'dark' ? c.accent : '#3B1FA3', borderRadius: 12, padding: '2px 12px', transform: 'skewX(-8deg)'}}><span style={{color: tone === 'dark' ? '#18181A' : '#fff'}}>{tag}</span></div>
    </div>
  );
};

/** 左上角章节头：序号(等宽) + 标题(展示体)。进入小节后常驻，只换这一行。 */
export const SectionHeader: React.FC<{no: string; title: string; at?: number; big?: boolean}> = ({no, title, at = 0, big}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  return (
    <div style={{position: 'absolute', left: big ? 100 : 60, top: big ? 60 : 40, display: 'flex', alignItems: 'baseline', gap: big ? 28 : 16, opacity: fade(f, at, 5)}}>
      <span style={{fontFamily: big ? font.display : font.mono, fontSize: big ? 88 : 22, letterSpacing: big ? 14 : 0, color: c.accent, fontWeight: 400}}>{no}</span>
      <span style={{fontFamily: font.display, fontSize: big ? 60 : 44, fontWeight: 400}}>{title}</span>
    </div>
  );
};

/** 章节导航条（finance，竖屏 y≈258 / 横屏 y≈60）：`01 章节名 / 子节` + 其余章节灰色小号；激活项 3px 下划线。 */
export const ChapterNav: React.FC<{items: {no: string; title: string}[]; active: number; sub?: string; at?: number; badge?: string}> = ({items, active, sub, at = 0, badge}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const portrait = usePortrait();
  return (
    <div style={{position: 'absolute', left: portrait ? 60 : 150, right: portrait ? 60 : 150, top: portrait ? 236 : 48, height: 54, display: 'flex', alignItems: 'center', gap: 26, opacity: fade(f, at, 6)}}>
      {items.map((it, i) => i === active ? (
        <div key={i} style={{display: 'flex', alignItems: 'baseline', gap: 12, paddingBottom: 8, borderBottom: `3px solid ${c.accent}`}}>
          <span style={{fontFamily: font.tall, fontSize: 30, color: c.accent, fontWeight: 400}}>{it.no}</span>
          <span style={{fontSize: 27}}>{it.title}</span>
          {sub ? <span style={{fontSize: 27, color: c.sub}}>/ {sub}</span> : null}
        </div>
      ) : (
        <span key={i} style={{fontFamily: font.tall, fontSize: 22, color: c.mute, fontWeight: 400, paddingBottom: 11}}>{it.no}</span>
      ))}
      {badge ? <span style={{marginLeft: 'auto', border: `1px solid ${c.accent}`, color: c.accent, fontSize: 20, letterSpacing: 4, padding: '4px 12px', fontWeight: 700}}>{badge}</span> : null}
    </div>
  );
};

/** 来源行：每份资料都标出处和日期，查不到就写"未取得"。字幕下方 20px 灰字。 */
export const SourceLine: React.FC<{text: string; at?: number; y?: number}> = ({text, at = 0, y}) => {
  const f = useCurrentFrame();
  const portrait = usePortrait();
  const {height} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: y ?? (portrait ? 1478 : height - 44), textAlign: 'center', fontFamily: font.body, fontWeight: 400, fontSize: 20, color: 'rgba(255,255,255,.38)', opacity: fade(f, at, 6)}}>{text}</div>
  );
};
