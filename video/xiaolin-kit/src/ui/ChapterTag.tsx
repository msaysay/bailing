import React from 'react';
import {useCurrentFrame} from 'remotion';
import {expoOut, prog} from '../core/motion';
import {Motif} from '../core/sfx';
import {color, font} from '../core/theme';

export type TagSkin = {a: string; b: string; stroke: string; text: string; sub: string};
export const tagSkins: Record<string, TagSkin> = {
  ice: {a: color.iceA, b: color.iceB, stroke: color.iceStroke, text: color.iceText, sub: '#678794'},
  wine: {a: '#7a2a3a', b: '#4e1824', stroke: '#2a0c12', text: '#f6e3e6', sub: '#d9a9b2'},
  purple: {a: '#5a2f72', b: '#3c1d50', stroke: '#1f0f2a', text: '#f2e6fa', sub: '#c5a9d8'},
  navy: {a: '#33488a', b: '#22305e', stroke: '#101832', text: '#e9eefc', sub: '#a9b6dd'},
  olive: {a: '#a6ab52', b: '#7d8236', stroke: '#3c3f14', text: '#fbfbe6', sub: '#e3e5b4'},
};

/** 左下章节标签：三层叠放，主标签 7 帧滑入（expo-out），另两层错开约 100–230ms 滑出。建议比口播章节名早约 2 秒出现。 */
export const ChapterTag: React.FC<{title: string; en?: string; skin?: keyof typeof tagSkins | TagSkin; icon?: React.ReactNode; small?: string; sfx?: boolean}> = ({title, en, skin = 'ice', icon, small, sfx = true}) => {
  const f = useCurrentFrame();
  const s = typeof skin === 'string' ? tagSkins[skin] : skin;
  const main = prog(f, 0, 7, expoOut);
  const low = prog(f, 10, 5);
  const up = prog(f, 13, 6);
  return (
    <div style={{position: 'absolute', left: 0, top: 740, width: 300, height: 290}}>
      {sfx && <Motif name="tagIn" />}
      <div style={{position: 'absolute', left: 0, top: (1 - up) * 40, width: 135, height: 108, opacity: up, background: '#2a1a2e', border: '1px solid #777', borderRadius: '0 12px 0 0', transform: 'skewX(-4deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
        {icon ?? (
          <svg width="110" height="70" viewBox="0 0 110 70"><polyline points="2,55 18,40 30,48 46,22 60,34 78,10 108,26" fill="none" stroke={color.rose} strokeWidth="4" strokeLinejoin="round" /></svg>
        )}
      </div>
      <div style={{position: 'absolute', left: 0, top: 225 - (1 - low) * 40, width: 170, height: 45, opacity: low * 0.85, background: 'rgba(106,99,96,.7)', clipPath: 'polygon(0 0,92% 0,100% 100%,0 100%)', color: '#cfc7c4', fontFamily: font.display, fontSize: 24, lineHeight: '45px', paddingLeft: 24, transform: 'skewX(-4deg)'}}>
        {small ?? title}
      </div>
      <div style={{position: 'absolute', left: 0, top: 106, width: 276, height: 114, transform: `translateX(${-290 * (1 - main)}px)`}}>
        <div style={{position: 'absolute', inset: 0, background: s.stroke, clipPath: 'polygon(0 0,95% 0,100% 100%,0 100%)', borderRadius: '0 14px 14px 0'}} />
        <div style={{position: 'absolute', left: 0, top: 3, right: 5, bottom: 4, background: `linear-gradient(90deg, ${s.a}, ${s.b})`, clipPath: 'polygon(0 0,95% 0,100% 100%,0 100%)', borderRadius: '0 12px 12px 0'}}>
          <div style={{position: 'absolute', left: 32, top: 14, fontFamily: font.display, fontSize: 46, lineHeight: 1.05, color: s.text, transform: 'skewX(-10deg)', whiteSpace: 'nowrap'}}>{title}</div>
          {en && <div style={{position: 'absolute', left: 32, top: 78, fontFamily: font.body, fontSize: 15, letterSpacing: 2, color: s.sub, whiteSpace: 'nowrap'}}>{en}</div>}
        </div>
      </div>
    </div>
  );
};
