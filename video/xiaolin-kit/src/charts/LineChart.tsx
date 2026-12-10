import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {blurIn, easeOut, prog} from '../core/motion';
import {color, font, series as palette} from '../core/theme';

export type Series = {name: string; data: number[]; color?: string; at?: number; area?: boolean; reveal?: 'fade' | 'draw'};
export type Highlight = {from: number; to: number; at: number; label?: string};

type Props = {
  series: Series[];
  x?: number; y?: number; w?: number; h?: number;
  yMin?: number; yMax?: number; yTicks?: number; yFormat?: (v: number) => string; xLabels?: string[];
  dark?: boolean;
  /** 默认每条线之间错开的帧数（series.at 未给时） */
  stagger?: number;
  /** 聚焦：到 at 帧后只保留 name 的颜色，其余变灰，标签放大 */
  focus?: {name: string; at: number};
  /** 高亮窗：把 x 轴 [from,to]（0–1 比例）一段"抬起来"，其余罩灰。 */
  window?: Highlight;
  /** 粉色高亮带 / 虚线框 */
  band?: Highlight & {dashed?: boolean; color?: string};
  /** 阈值虚线 + 大数字 */
  threshold?: {value: number; at: number; label: string};
  strokeWidth?: number;
};

const pathOf = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

/**
 * 多线折线/面积图。默认整条线 8 帧淡入（规范：多数折线并不"画出来"）；reveal:'draw' 时 30 帧从左到右绘制。
 * 线尾带圆角国家标签。
 */
export const LineChart: React.FC<Props> = ({series, x = 150, y = 150, w = 1560, h = 700, yMin, yMax, yTicks = 5, yFormat = (v) => v.toFixed(1) + '%', xLabels, dark, stagger = 14, focus, window: win, band, threshold, strokeWidth = 3.5}) => {
  const f = useCurrentFrame();
  const all = series.flatMap((s) => s.data);
  const lo = yMin ?? Math.min(...all), hi = yMax ?? Math.max(...all);
  const sx = (i: number, n: number) => (i / (n - 1)) * w;
  const sy = (v: number) => h - ((v - lo) / (hi - lo)) * h;
  const geo = useMemo(() => series.map((s) => s.data.map((v, i) => [sx(i, s.data.length), sy(v)] as [number, number])), [series, w, h, lo, hi]);
  const axis = dark ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.35)';
  const focusP = focus ? prog(f, focus.at, 8) : 0;
  const winP = win ? prog(f, win.at, 8) : 0;

  const lines = (clipId?: string) => (
    <g clipPath={clipId ? `url(#${clipId})` : undefined}>
      {series.map((s, k) => {
        const at = s.at ?? k * stagger;
        const c = s.color ?? palette[k % palette.length];
        const draw = s.reveal === 'draw';
        const p = draw ? prog(f, at, 30, easeOut) : prog(f, at, 8);
        const dim = focus && s.name !== focus.name ? focusP : 0;
        const stroke = dim ? `color-mix(in srgb, ${c} ${100 - dim * 100}%, #c8c8c8)` : c;
        const d = pathOf(geo[k]);
        const last = geo[k][geo[k].length - 1];
        return (
          <g key={s.name} opacity={draw ? 1 : p}>
            <defs>
              <clipPath id={`rv-${k}-${clipId ?? 'b'}`}><rect x={-10} y={-40} width={(w + 20) * (draw ? p : 1)} height={h + 80} /></clipPath>
              <linearGradient id={`ar-${k}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".35" /><stop offset="1" stopColor={c} stopOpacity=".02" /></linearGradient>
            </defs>
            <g clipPath={`url(#rv-${k}-${clipId ?? 'b'})`}>
              {s.area && <path d={`${d} L${last[0]},${h} L0,${h} Z`} fill={`url(#ar-${k})`} opacity={1 - dim * 0.8} />}
              <path d={d} fill="none" stroke={stroke} strokeWidth={strokeWidth * (focus && s.name === focus.name ? 1 + focusP * 0.3 : 1)} strokeLinejoin="round" strokeLinecap="round" />
            </g>
          </g>
        );
      })}
    </g>
  );

  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <svg width={w} height={h} style={{overflow: 'visible', position: 'absolute', filter: win ? `grayscale(${winP}) opacity(${1 - winP * 0.55})` : undefined}}>
        {Array.from({length: yTicks + 1}, (_, i) => {
          const v = lo + ((hi - lo) * i) / yTicks;
          return (
            <g key={i}>
              <line x1={0} x2={w} y1={sy(v)} y2={sy(v)} stroke={axis} strokeWidth={1} strokeDasharray="2 8" opacity={0.5} />
              <text x={w + 16} y={sy(v) + 6} fontFamily={font.axis} fontSize={17} fill={axis}>{yFormat(v)}</text>
            </g>
          );
        })}
        {xLabels?.map((l, i) => (
          <text key={i} x={sx(i, xLabels.length)} y={h + 34} textAnchor="middle" fontFamily={font.axis} fontSize={16} fill={axis}>{l}</text>
        ))}
        {band && (() => {
          const p = prog(f, band.at, 8); const c = band.color ?? color.pink;
          return <rect x={band.from * w} y={0} width={(band.to - band.from) * w} height={h} fill={c} fillOpacity={0.28 * p} stroke={band.dashed ? color.red : 'none'} strokeOpacity={p} strokeWidth={2.5} strokeDasharray="10 8" rx={10} />;
        })()}
        {lines()}
        {threshold && (() => {
          const p = prog(f, threshold.at, 8); const yy = sy(threshold.value);
          return (
            <g opacity={p}>
              <rect x={0} y={yy - 26} width={w} height={52} fill={color.purple} fillOpacity={0.12} />
              <line x1={0} x2={w} y1={yy} y2={yy} stroke={color.purple} strokeWidth={2.5} strokeDasharray="12 8" />
            </g>
          );
        })()}
      </svg>

      {/* 高亮窗：抬起的白卡 + 彩色片段 */}
      {win && winP > 0 && (
        <div style={{position: 'absolute', left: win.from * w - 14, top: -30, width: (win.to - win.from) * w + 28, height: h + 60, borderRadius: 12, background: dark ? '#15151b' : '#fff', boxShadow: `${10 * winP}px ${18 * winP}px ${50 * winP}px rgba(0,0,0,.35)`, opacity: winP, transform: `translateY(${-10 * winP}px) scale(${1 + 0.03 * winP}) rotate(${-1.2 * winP}deg)`, overflow: 'hidden'}}>
          <svg width={w} height={h} style={{position: 'absolute', left: -(win.from * w - 14), top: 30, overflow: 'visible'}}>{lines('win')}</svg>
          {win.label && <div style={{position: 'absolute', left: 0, right: 0, top: 10, textAlign: 'center', fontFamily: font.number, fontSize: 30, fontWeight: 700, color: color.rose}}>{win.label}</div>}
        </div>
      )}

      {/* 线尾标签 */}
      {series.map((s, k) => {
        const at = (s.at ?? k * stagger) + (s.reveal === 'draw' ? 26 : 2);
        const c = s.color ?? palette[k % palette.length];
        const last = geo[k][geo[k].length - 1];
        const isFocus = focus?.name === s.name;
        const dim = focus && !isFocus ? focusP : 0;
        return (
          <div key={s.name} style={{position: 'absolute', left: last[0] + 14, top: last[1] - 22, transformOrigin: 'left center', ...blurIn(f, at, 8)}}>
            <div style={{padding: '4px 16px', borderRadius: 8, fontFamily: font.display, fontSize: 28, letterSpacing: 4, whiteSpace: 'nowrap', background: dim ? '#ededed' : `color-mix(in srgb, ${c} 22%, #fff)`, border: `2px solid ${dim ? '#cfcfcf' : c}`, color: dim ? '#b5b5b5' : c, transform: `scale(${isFocus ? 1 + focusP * 0.35 : 1})`, transformOrigin: 'left center', boxShadow: isFocus && focusP ? '4px 6px 14px rgba(0,0,0,.2)' : undefined}}>{s.name}</div>
          </div>
        );
      })}
      {threshold && (
        <div style={{position: 'absolute', right: -6, top: sy(threshold.value) - 92, fontFamily: font.number, fontWeight: 700, fontSize: 64, color: color.purple, ...blurIn(f, threshold.at + 2, 8)}}>{threshold.label}</div>
      )}
    </div>
  );
};
