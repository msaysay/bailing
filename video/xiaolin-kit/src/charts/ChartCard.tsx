import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {driftScale, expoOut, prog} from '../core/motion';
import {Motif} from '../core/sfx';
import {color, font} from '../core/theme';

/**
 * 图表容器：白纸/灰纸/暗底 + 细网格 + 标题（中英双行）。
 * enter="wipeUp"：7 帧从底部上擦（expo-out，带竖向运动模糊），落位后带残余倾斜并持续慢漂。
 */
export const ChartCard: React.FC<{
  title?: string; en?: string; variant?: 'white' | 'grey' | 'dark'; enter?: 'wipeUp' | 'cut';
  tilt?: {x?: number; y?: number; z?: number}; inset?: number; sfx?: boolean; drift?: number; children: React.ReactNode;
}> = ({title, en, variant = 'white', enter = 'wipeUp', tilt, inset = 0, sfx = true, drift = 0.012, children}) => {
  const f = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const p = enter === 'wipeUp' ? prog(f, 0, 7, expoOut) : 1;
  const mb = enter === 'wipeUp' ? Math.sin(Math.PI * Math.min(1, f / 7)) * 14 * (1 - p * 0.5) : 0;
  const bg = variant === 'white' ? color.paper : variant === 'grey' ? color.paperGrey : color.chartDarkBg;
  const fg = variant === 'dark' ? '#e9e9f2' : '#7a2a5a';
  const t = tilt ?? {};
  const settle = 1 - prog(f, 7, 40);
  return (
    <AbsoluteFill style={{perspective: 2200}}>
      {sfx && enter === 'wipeUp' && <Motif name="chartIn" />}
      <AbsoluteFill
        style={{
          inset, width: `calc(100% - ${inset * 2}px)`, height: `calc(100% - ${inset * 2}px)`, borderRadius: inset ? 18 : 0, overflow: 'hidden',
          background: bg, boxShadow: inset ? '0 30px 80px rgba(0,0,0,.6)' : undefined,
          transform: `translateY(${(1 - p) * height}px) rotateX(${t.x ?? 0}deg) rotateY(${(t.y ?? 0) + settle * 4}deg) rotateZ(${(t.z ?? 0) - settle * 2}deg) scale(${driftScale(f, fps, drift)})`,
          filter: mb > 0.3 ? `blur(${(mb * 0.25).toFixed(1)}px)` : undefined,
        }}
      >
        {variant !== 'dark' && (
          <AbsoluteFill style={{backgroundImage: `linear-gradient(${color.grid} 1px, transparent 1px), linear-gradient(90deg, ${color.grid} 1px, transparent 1px)`, backgroundSize: '64px 64px'}} />
        )}
        {title && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center'}}>
            <div style={{fontFamily: font.display, fontSize: 38, color: fg, transform: 'skewX(-10deg)', letterSpacing: 3}}>{title}</div>
            {en && <div style={{fontFamily: font.body, fontSize: 14, letterSpacing: 3, color: variant === 'dark' ? '#8d8da6' : '#b79ab0', marginTop: 4}}>{en}</div>}
          </div>
        )}
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
