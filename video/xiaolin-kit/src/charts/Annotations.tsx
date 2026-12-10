import React from 'react';
import {useCurrentFrame} from 'remotion';
import {blurIn, easeOut, prog} from '../core/motion';
import {color, font} from '../core/theme';

/** 手绘感箭头：沿二次曲线 12 帧画出，末端带箭头。坐标为所在容器的 px。 */
export const DrawnArrow: React.FC<{from: [number, number]; to: [number, number]; bend?: number; at?: number; dur?: number; colorHex?: string; width?: number}> = ({from, to, bend = 0, at = 0, dur = 12, colorHex = '#f3e9a8', width = 5}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, dur, easeOut);
  if (p <= 0) return null;
  const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2;
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / len) * bend, cy = my + (dx / len) * bend;
  const q = (t: number): [number, number] => [(1 - t) ** 2 * from[0] + 2 * (1 - t) * t * cx + t * t * to[0], (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * cy + t * t * to[1]];
  const n = 24; const pts = Array.from({length: Math.max(2, Math.round(n * p) + 1)}, (_, i) => q((i / n)));
  const [ex, ey] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
  const ang = (Math.atan2(ey - py, ex - px) * 180) / Math.PI;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}} width={1} height={1}>
      <polyline points={pts.map((a) => a.join(',')).join(' ')} fill="none" stroke={colorHex} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M0,0 L${-width * 4},${-width * 2.2} M0,0 L${-width * 4},${width * 2.2}`} stroke={colorHex} strokeWidth={width} strokeLinecap="round" transform={`translate(${ex},${ey}) rotate(${ang})`} />
    </svg>
  );
};

/** 图表上的巨型水印字（如"美元化""去美元化"），vertical 为竖排。 */
export const WatermarkText: React.FC<{text: string; x: number; y: number; size?: number; vertical?: boolean; colorHex?: string; at?: number; out?: number}> = ({text, x, y, size = 150, vertical, colorHex = 'rgba(90,130,230,.55)', at = 0, out}) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - prog(f, out, 6);
  const b = blurIn(f, at, 10, {from: 1.1});
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: font.display, fontSize: size, lineHeight: 1.05, letterSpacing: vertical ? 0 : 12, color: colorHex, writingMode: vertical ? 'vertical-rl' : undefined, whiteSpace: 'nowrap', ...b, opacity: (b.opacity as number) * o, transform: `${b.transform} ${vertical ? '' : 'skewX(-10deg)'}`}}>{text}</div>;
};

/** 图表左上角的笔刷蒙版照片：每次换图用不同 seed 得到不同蒙版形状。children 放图片/视频。 */
export const BrushInset: React.FC<{x?: number; y?: number; w?: number; h?: number; seed?: number; at?: number; children?: React.ReactNode}> = ({x = 40, y = 40, w = 520, h = 330, seed = 1, at = 0, children}) => {
  const f = useCurrentFrame();
  const pts: string[] = []; const n = 60;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 0.84 + 0.1 * Math.sin(5 * a + seed) + 0.06 * Math.sin(13 * a + seed * 3) ;
    const sq = Math.min(1 / Math.abs(Math.cos(a) || 1e-6), 1 / Math.abs(Math.sin(a) || 1e-6));
    pts.push(`${(50 + Math.cos(a) * 50 * Math.min(1, r * sq * 0.72)).toFixed(1)}% ${(50 + Math.sin(a) * 50 * Math.min(1, r * sq * 0.72)).toFixed(1)}%`);
  }
  const p = prog(f, at, 8);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, clipPath: `polygon(${pts.join(',')})`, opacity: p, transform: `scale(${0.94 + 0.06 * p}) rotate(-2deg)`, background: color.navy, overflow: 'hidden'}}>{children}</div>
  );
};
