import React from 'react';
import {AbsoluteFill, OffthreadVideo, useCurrentFrame} from 'remotion';

/** 主持人画面来源：传 src 用真实视频；不传则显示占位（方便先搭结构后换素材）。 */
export const Host: React.FC<{src?: string; startFrom?: number; style?: React.CSSProperties; punch?: number}> = ({src, startFrom = 0, style, punch = 1}) => {
  const f = useCurrentFrame();
  if (src) {
    return <OffthreadVideo src={src} startFrom={startFrom} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${punch})`, ...style}} />;
  }
  const bob = Math.sin(f / 9) * 4;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#e9e4da 0%,#cfc8ba 55%,#8d8676 100%)', overflow: 'hidden', ...style}}>
      {/* 书柜暗示 */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{position: 'absolute', left: `${i * 17 - 1}%`, top: '4%', width: '15%', height: '52%', border: '10px solid rgba(255,255,255,.75)', background: 'rgba(60,70,90,.18)', filter: 'blur(3px)'}} />
      ))}
      <div style={{position: 'absolute', left: '50%', top: '50%', width: '34%', aspectRatio: '1', transform: `translate(-50%,${-62 + bob * 0.05}%) scale(${punch})`}}>
        <div style={{position: 'absolute', left: '31%', top: '6%', width: '38%', aspectRatio: '0.82', borderRadius: '50%', background: '#f1d6c4', boxShadow: '0 -30px 0 18px #1d1a1c'}} />
        <div style={{position: 'absolute', left: '2%', top: '52%', width: '96%', height: '90%', borderRadius: '45% 45% 0 0', background: '#fafafa'}} />
      </div>
    </AbsoluteFill>
  );
};

/** b-roll 占位/容器：传 src 放素材，否则给一张带噪点的暗底。dim 用于"压暗后叠图表"。 */
export const Broll: React.FC<{src?: string; dim?: number; blur?: number; tint?: string; children?: React.ReactNode}> = ({src, dim = 0, blur = 0, tint = '#27303d', children}) => (
  <AbsoluteFill style={{background: '#050505', overflow: 'hidden'}}>
    <AbsoluteFill style={{filter: blur ? `blur(${blur}px)` : undefined, transform: blur ? 'scale(1.08)' : undefined}}>
      {src ? <OffthreadVideo src={src} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : (
        <AbsoluteFill style={{background: `radial-gradient(120% 90% at 30% 20%, ${tint}, #0b0d12 70%)`}} />
      )}
    </AbsoluteFill>
    <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
    {children}
  </AbsoluteFill>
);
