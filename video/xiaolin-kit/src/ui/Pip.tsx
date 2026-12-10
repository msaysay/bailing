import React from 'react';
import {useCurrentFrame} from 'remotion';
import {prog} from '../core/motion';
import {Host} from './Host';

type Corner = 'bl' | 'br' | 'tl' | 'tr';
/** 圆形画中画：直径 ≈278px、3px 深色描边环、右下柔影。默认硬切出现（fade=0）。 */
export const PipCircle: React.FC<{src?: string; corner?: Corner; size?: number; fade?: number; children?: React.ReactNode}> = ({src, corner = 'br', size = 278, fade = 0, children}) => {
  const f = useCurrentFrame();
  const m = 54;
  const pos: React.CSSProperties = {[corner[0] === 'b' ? 'bottom' : 'top']: m, [corner[1] === 'l' ? 'left' : 'right']: m};
  return (
    <div style={{position: 'absolute', width: size, height: size, borderRadius: '50%', overflow: 'hidden', border: '3px solid #12120f', boxShadow: '8px 8px 25px rgba(0,0,0,.35)', opacity: fade ? prog(f, 0, fade) : 1, ...pos}}>
      <div style={{position: 'absolute', inset: 0, transform: 'scale(1.9) translateY(12%)'}}>{children ?? <Host src={src} />}</div>
    </div>
  );
};

/** 矩形画中画：与单块面板/数据卡/引语并排时用。 */
export const PipRect: React.FC<{src?: string; x?: number; y?: number; w?: number; h?: number; children?: React.ReactNode}> = ({src, x = 1412, y = 124, w = 388, h = 678, children}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, overflow: 'hidden', border: '1.5px solid rgba(255,255,255,.5)', boxShadow: '0 8px 30px rgba(0,0,0,.5)', opacity: prog(f, 0, 2)}}>
      <div style={{position: 'absolute', inset: 0, transform: 'scale(2.1) translateY(10%)'}}>{children ?? <Host src={src} />}</div>
    </div>
  );
};
