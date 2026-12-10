import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blurIn, countUp, prog} from '../core/motion';
import {Motif} from '../core/sfx';
import {color, font, limeGradient} from '../core/theme';

const gradText: React.CSSProperties = {background: 'linear-gradient(90deg,#f3ecd0,#dfe39a)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};

/** 大数字滚动计数：34 帧从 from 滚到 to，落在口播数字上（landAt 为落定帧）。 */
export const BigNumber: React.FC<{title: string; en?: string; from: number; to: number; landAt?: number; dur?: number; prefix?: string; suffix?: string; format?: (n: number) => string; sfx?: boolean}> = ({title, en, from, to, landAt = 46, dur = 34, prefix = '$', suffix = '', format = (n) => Math.round(n).toLocaleString('en-US'), sfx = true}) => {
  const f = useCurrentFrame();
  const v = countUp(f, landAt - dur, dur, from, to);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(90% 80% at 50% 45%, #1d1b18, #070707)', alignItems: 'center', justifyContent: 'center'}}>
      {sfx && <Motif name="numberLand" at={landAt} />}
      <div style={{textAlign: 'center', ...blurIn(f, 0, 8)}}>
        <div style={{fontFamily: font.display, fontSize: 44, letterSpacing: 8, color: '#e8e4d6', transform: 'skewX(-10deg)'}}>{title}</div>
        {en && <div style={{fontFamily: font.body, fontSize: 16, letterSpacing: 4, color: '#8d8878', marginTop: 6}}>{en}</div>}
        <div style={{fontFamily: font.number, fontWeight: 700, fontSize: 168, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums', marginTop: 24, ...gradText}}>
          <span style={{fontSize: 80, verticalAlign: '0.35em', marginRight: 10}}>{prefix}</span>{format(v)}{suffix}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 占比数据卡："A / B = N%"。数字可滚动（rollFrom→value），应比口播数值早约 250ms 落定。 */
export const StatCard: React.FC<{header?: string; top: string; topEn?: string; bottom: string; bottomEn?: string; value: number; rollFrom?: number; rollAt?: number; rollDur?: number; suffix?: string; x?: number; y?: number; w?: number; sfx?: boolean}> = ({header, top, topEn, bottom, bottomEn, value, rollFrom, rollAt = 0, rollDur = 48, suffix = '%', x = 160, y = 190, w = 1140, sfx = true}) => {
  const f = useCurrentFrame();
  const v = rollFrom === undefined ? value : Math.round(countUp(f, rollAt, rollDur, rollFrom, value));
  const num = prog(f, rollFrom === undefined ? 6 : 0, 8);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 560, borderRadius: 18, background: '#16131a', border: '1.5px solid rgba(255,255,255,.18)', boxShadow: '0 30px 80px rgba(0,0,0,.55)'}}>
      {sfx && <Motif name="keyword" at={rollFrom === undefined ? 6 : rollAt + rollDur} />}
      {header && <div style={{position: 'absolute', left: 56, top: 34, fontFamily: font.brush, fontSize: 50, color: '#efe6f5'}}>{header}</div>}
      <div style={{position: 'absolute', left: 40, right: 40, top: 130, bottom: 40, borderRadius: 12, background: color.purple}}>
        <div style={{position: 'absolute', left: 70, top: 70, width: 380, textAlign: 'center', color: '#fff'}}>
          <div style={{fontFamily: font.display, fontSize: 60, transform: 'skewX(-10deg)'}}>{top}</div>
          {topEn && <div style={{fontFamily: font.body, fontSize: 14, letterSpacing: 2, opacity: 0.6}}>{topEn}</div>}
          <div style={{height: 3, background: 'rgba(255,255,255,.55)', margin: '18px 0'}} />
          <div style={{fontFamily: font.display, fontSize: 60, transform: 'skewX(-10deg)'}}>{bottom}</div>
          {bottomEn && <div style={{fontFamily: font.body, fontSize: 14, letterSpacing: 2, opacity: 0.6}}>{bottomEn}</div>}
        </div>
        <div style={{position: 'absolute', left: 500, top: 150, fontFamily: font.number, fontSize: 80, color: 'rgba(255,255,255,.7)'}}>=</div>
        <div style={{position: 'absolute', left: 590, top: 78, fontFamily: font.number, fontWeight: 700, fontSize: 220, lineHeight: 1, fontVariantNumeric: 'tabular-nums', opacity: num, ...gradText}}>
          {v}<span style={{fontSize: 96}}>{suffix}</span>
        </div>
      </div>
    </div>
  );
};

/** 比例卡：左侧分子/分母两块（依次点亮成柠檬黄），» ，右侧数值，再变成结论。 */
export const RatioCard: React.FC<{title?: string; top: string; bottom: string; topValue: string; bottomValue: string; result: string; times?: {top: number; bottom: number; result: number}; x?: number; y?: number; sfx?: boolean}> = ({title, top, bottom, topValue, bottomValue, result, times = {top: 20, bottom: 50, result: 90}, x = 160, y = 200, sfx = true}) => {
  const f = useCurrentFrame();
  const lt = prog(f, times.top, 5), lb = prog(f, times.bottom, 5), r = prog(f, times.result, 8);
  const block = (label: string, lit: number) => (
    <div style={{width: 330, height: 130, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: '#7a1f2b', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: limeGradient, opacity: lit}} />
      <span style={{position: 'relative', fontFamily: font.display, fontSize: 54, transform: 'skewX(-10deg)', color: lit > 0.5 ? color.limeText : '#f6dfe2'}}>{label}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 1160, height: 520, borderRadius: 18, background: '#1a0d10', border: '1.5px solid rgba(240,236,150,.35)', boxShadow: '0 30px 80px rgba(0,0,0,.55)'}}>
      {sfx && <><Motif name="cardPop" at={times.top} /><Motif name="cardPop" at={times.bottom} /><Motif name="keyword" at={times.result} /></>}
      {title && <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: font.display, fontSize: 30, letterSpacing: 6, color: '#e9dcc0', transform: 'skewX(-10deg)'}}>{title}</div>}
      <div style={{position: 'absolute', left: 60, top: 110, display: 'flex', flexDirection: 'column', gap: 18}}>{block(top, lt * (1 - r))}{block(bottom, lb * (1 - r) * (1 - lt * 0) )}</div>
      <div style={{position: 'absolute', left: 430, top: 200, fontFamily: font.number, fontWeight: 700, fontSize: 110, color: '#e9dcc0'}}>»</div>
      <div style={{position: 'absolute', left: 560, top: 110, width: 540, height: 278, opacity: 1 - r}}>
        <div style={{height: 130, display: 'flex', alignItems: 'center', fontFamily: font.number, fontWeight: 700, fontSize: 96, opacity: lt, ...gradText}}>{topValue}</div>
        <div style={{height: 130, marginTop: 18, display: 'flex', alignItems: 'center', fontFamily: font.number, fontWeight: 700, fontSize: 96, opacity: lb, ...gradText}}>{bottomValue}</div>
      </div>
      <div style={{position: 'absolute', left: 560, top: 110, width: 540, height: 278, borderRadius: 10, background: limeGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font.number, fontWeight: 700, fontSize: 170, color: color.limeText, ...blurIn(f, times.result, 8)}}>{result}</div>
    </div>
  );
};
