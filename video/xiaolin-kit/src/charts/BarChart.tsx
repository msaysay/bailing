import React from 'react';
import {useCurrentFrame} from 'remotion';
import {easeOut, prog} from '../core/motion';
import {color, font} from '../core/theme';

/** 柱状图：柱子自下而上生长（每根 10 帧，错开 2 帧）；可选趋势箭头。 */
export const BarChart: React.FC<{data: {label?: string; value: number}[]; x?: number; y?: number; w?: number; h?: number; max?: number; barColor?: string; dark?: boolean; arrow?: {at: number}; unit?: string}> = ({data, x = 220, y = 200, w = 1480, h = 640, max, barColor = color.red, dark = true, arrow, unit}) => {
  const f = useCurrentFrame();
  const m = max ?? Math.max(...data.map((d) => d.value)) * 1.1;
  const bw = (w / data.length) * 0.62;
  const ax = dark ? 'rgba(255,255,255,.45)' : 'rgba(0,0,0,.45)';
  const top = (i: number) => h - (data[i].value / m) * h;
  const ap = arrow ? prog(f, arrow.at, 14, easeOut) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <svg width={w} height={h + 50} style={{overflow: 'visible'}}>
        <line x1={0} x2={w} y1={h} y2={h} stroke={ax} strokeWidth={2} />
        {[0.25, 0.5, 0.75, 1].map((t) => (
          <text key={t} x={w + 14} y={h - t * h + 6} fontFamily={font.axis} fontSize={17} fill={ax}>{(m * t).toFixed(0)}</text>
        ))}
        {unit && <text x={w + 14} y={-14} fontFamily={font.body} fontSize={16} fill={ax}>{unit}</text>}
        {data.map((d, i) => {
          const p = prog(f, i * 2, 10, easeOut);
          const bh = (d.value / m) * h * p;
          const cx = (i + 0.5) * (w / data.length);
          return (
            <g key={i}>
              <rect x={cx - bw / 2} y={h - bh} width={bw} height={bh} fill={barColor} rx={3} />
              {d.label && <text x={cx} y={h + 32} textAnchor="middle" fontFamily={font.axis} fontSize={16} fill={ax}>{d.label}</text>}
            </g>
          );
        })}
        {arrow && ap > 0 && (
          <g opacity={Math.min(1, ap * 2)}>
            <defs><marker id="bar-arr" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={color.pink} /></marker></defs>
            <line x1={w * 0.2} y1={top(0) - 60} x2={w * 0.2 + (w * 0.6) * ap} y2={top(0) - 60 + (top(data.length - 1) - top(0)) * ap} stroke={color.pink} strokeWidth={5} markerEnd="url(#bar-arr)" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
};
