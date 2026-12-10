import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CamKey, blurIn, camAt, lightUp, pop, prog} from '../core/motion';
import {Motif} from '../core/sfx';
import {color, font, limeGradient} from '../core/theme';

/**
 * 3D 思维导图平面。所有看板都画在同一张平面上（children 用平面坐标绝对定位），
 * 摄影机只改"看向平面上的哪一点 + 缩放"：节点之间 whip（带运动模糊），其余时间慢漂。
 * cam 的 x/y 是平面坐标，表示该点位于画面中心。
 */
export const Board3D: React.FC<{width: number; height: number; cam: CamKey[]; tiltX?: number; tiltZ?: number; drift?: number; bg?: string; whipSfx?: boolean; children: React.ReactNode}> = ({width, height, cam, tiltX = 32, tiltZ = 0, drift = 0.012, bg = color.boardBg, whipSfx = true, children}) => {
  const f = useCurrentFrame();
  const {fps, width: vw, height: vh} = useVideoConfig();
  const c = camAt(f, cam);
  const last = [...cam].reverse().find((k) => f >= k.at) ?? cam[0];
  const s = c.scale * (1 + ((f - last.at) / fps) * drift);
  return (
    <AbsoluteFill style={{background: bg, perspective: 2400, overflow: 'hidden'}}>
      {whipSfx && cam.slice(1).map((k, i) => <Motif key={i} name="whip" at={k.at} />)}
      <div style={{position: 'absolute', left: vw / 2, top: vh / 2, width: 0, height: 0, transformStyle: 'preserve-3d', transform: `rotateX(${tiltX}deg) rotateZ(${tiltZ}deg) scale(${s})`, filter: c.blur > 0.4 ? `blur(${c.blur.toFixed(1)}px)` : undefined}}>
        <div style={{position: 'absolute', left: -c.x, top: -c.y, width, height}}>{children}</div>
      </div>
      {/* 极细噪点 + 暗角 */}
      <AbsoluteFill style={{background: 'radial-gradient(120% 100% at 50% 50%, transparent 55%, rgba(0,0,0,.55))', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

type Box = {x: number; y: number; w?: number; h?: number};

/** 流程卡：3 帧弹出、无回弹；白卡 + 中英双行；可在 [activeFrom, activeTo) 之间保持"当前"高亮，其余时间变灰（dimOthers）。 */
export const FlowCard: React.FC<Box & {title: string; en?: string; at?: number; accent?: string; dimAt?: number; relightAt?: number; sfx?: boolean}> = ({x, y, w = 340, h = 150, title, en, at = 0, accent = '#7a2a5a', dimAt, relightAt, sfx = true}) => {
  const f = useCurrentFrame();
  const dim = dimAt === undefined ? 0 : prog(f, dimAt, 5) * (relightAt === undefined ? 1 : 1 - prog(f, relightAt, 5));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...pop(f, at, 3)}}>
      {sfx && <Motif name="cardPop" at={at} />}
      <div style={{position: 'absolute', inset: 0, borderRadius: 12, background: 'linear-gradient(180deg,#ffffff,#e9e6f0)', border: `3px solid ${accent}`, boxShadow: '8px 10px 0 rgba(0,0,0,.28)', filter: dim ? `grayscale(${dim}) brightness(${1 - dim * 0.45})` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: font.display, fontSize: 46, lineHeight: 1.15, letterSpacing: 4, color: accent, transform: 'skewX(-10deg)', textAlign: 'center', whiteSpace: 'pre-line'}}>{title}</div>
        {en && <div style={{fontFamily: font.body, fontSize: 13, letterSpacing: 2, color: accent, opacity: 0.6, marginTop: 4}}>{en}</div>}
      </div>
    </div>
  );
};

/** 箭头/连线：at 帧出现（4 帧画出）。dashed 用于思维导图的白色虚线连线。 */
export const Connector: React.FC<{from: [number, number]; to: [number, number]; at?: number; colorHex?: string; dashed?: boolean; arrow?: boolean; width?: number}> = ({from, to, at = 0, colorHex = color.red, dashed, arrow = true, width = 9}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 4);
  if (p <= 0) return null;
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const len = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <div style={{position: 'absolute', left: from[0], top: from[1], width: len * p, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', left: 0, right: arrow ? width * 1.6 : 0, top: -width / 2, height: width, borderRadius: width, background: dashed ? `repeating-linear-gradient(90deg, ${colorHex} 0 14px, transparent 14px 24px)` : colorHex, opacity: dashed ? 0.6 : 1}} />
      {arrow && <div style={{position: 'absolute', right: 0, top: -width * 1.7, width: 0, height: 0, borderLeft: `${width * 2.4}px solid ${colorHex}`, borderTop: `${width * 1.7}px solid transparent`, borderBottom: `${width * 1.7}px solid transparent`}} />}
    </div>
  );
};

/**
 * 状态牌：灰骨架 → 默认色（colorAt）→ 柠檬黄高亮（activeFrom..activeTo）→ 退回默认色。
 * 规范：同一时刻只让一个牌处于高亮；"没问题"的一侧不传 colorAt，保持灰色。
 */
export const Tile: React.FC<Box & {title: string; sub?: string; en?: string; bg?: string; at?: number; colorAt?: number; activeFrom?: number; activeTo?: number; brush?: boolean; sfx?: boolean}> = ({x, y, w = 300, h = 170, title, sub, en, bg = color.magenta, at = 0, colorAt, activeFrom, activeTo, brush, sfx = true}) => {
  const f = useCurrentFrame();
  const col = colorAt === undefined ? 0 : lightUp(f, colorAt);
  const act = activeFrom === undefined ? 0 : lightUp(f, activeFrom) * (activeTo === undefined ? 1 : 1 - lightUp(f, activeTo));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...blurIn(f, at, 8)}}>
      {sfx && colorAt !== undefined && <Motif name="cardPop" at={colorAt} />}
      <div style={{position: 'absolute', inset: 0, borderRadius: 12, background: '#232323', border: '2px solid #4a4a4a'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 12, background: bg, border: '2px solid rgba(255,255,255,.35)', opacity: col, boxShadow: col ? `0 0 ${30 * col}px color-mix(in srgb, ${bg} 60%, transparent)` : undefined}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 12, background: limeGradient, opacity: act, boxShadow: act ? '0 0 40px rgba(240,236,150,.55)' : undefined}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: act > 0.5 ? color.limeText : col > 0.5 ? '#fff' : '#8a8a8a'}}>
        <div style={{fontFamily: brush ? font.brush : font.display, fontSize: brush ? 76 : 48, letterSpacing: 6, transform: brush ? undefined : 'skewX(-10deg)', lineHeight: 1.1, whiteSpace: 'pre-line', textAlign: 'center'}}>{title}</div>
        {sub && <div style={{fontFamily: font.display, fontSize: 28, marginTop: 4, opacity: 0.9}}>{sub}</div>}
        {en && <div style={{fontFamily: font.body, fontSize: 12, letterSpacing: 2, opacity: 0.6, marginTop: 4}}>{en}</div>}
      </div>
    </div>
  );
};

/** 小牌 chip：先给空白占位（at），说到才填字并点亮（fillAt）。 */
export const Chip: React.FC<{x: number; y: number; w?: number; text: string; at?: number; fillAt?: number; activeTo?: number; sfx?: boolean}> = ({x, y, w = 200, text, at = 0, fillAt, activeTo, sfx = true}) => {
  const f = useCurrentFrame();
  const fill = fillAt === undefined ? 1 : lightUp(f, fillAt, 5);
  const act = fill * (activeTo === undefined ? 1 : 1 - lightUp(f, activeTo));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 56, ...blurIn(f, at, 6)}}>
      {sfx && fillAt !== undefined && <Motif name="cardPop" at={fillAt} />}
      <div style={{position: 'absolute', inset: 0, borderRadius: 8, background: 'rgba(255,255,255,.08)', border: '1.5px solid rgba(255,255,255,.22)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 8, background: limeGradient, opacity: act}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font.display, fontSize: 30, letterSpacing: 3, color: act > 0.5 ? color.limeText : '#e6e6e6', opacity: fill}}>{text}</div>
    </div>
  );
};

/** 节点标签（如"各国情况不同""之前怎么没事儿？"）：柠檬黄小签。 */
export const NodeLabel: React.FC<{x: number; y: number; text: string; at?: number; rotate?: number; sfx?: boolean}> = ({x, y, text, at = 0, rotate = -4, sfx = true}) => {
  const f = useCurrentFrame();
  const b = blurIn(f, at, 8);
  return (
    <div style={{position: 'absolute', left: x, top: y, ...b, transform: `${b.transform} rotate(${rotate}deg)`}}>
      {sfx && <Motif name="node" at={at} />}
      <div style={{padding: '8px 26px', borderRadius: 8, background: limeGradient, color: color.limeText, fontFamily: font.display, fontSize: 36, letterSpacing: 4, transform: 'skewX(-10deg)', boxShadow: '0 0 30px rgba(240,236,150,.35)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

/** 国家金卡：未点亮=黑底金字，lightAt 帧 6 帧交叉淡化成发光淡金；下方可挂子标签（subAt 帧从卡底抽出）。 */
export const CountryCard: React.FC<{x: number; y: number; w?: number; h?: number; name: string; en?: string; at?: number; lightAt?: number; unlightAt?: number; sub?: string; subAt?: number; subColor?: string; mystery?: boolean; sfx?: boolean}> = ({x, y, w = 330, h = 460, name, en, at = 0, lightAt, unlightAt, sub, subAt = 0, subColor = color.purple, mystery, sfx = true}) => {
  const f = useCurrentFrame();
  const lit = lightAt === undefined ? 0 : lightUp(f, lightAt) * (unlightAt === undefined ? 1 : 1 - lightUp(f, unlightAt));
  const sp = prog(f, subAt, 8);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...blurIn(f, at, 8)}}>
      {sfx && lightAt !== undefined && <Motif name="node" at={lightAt} />}
      <div style={{position: 'relative', height: h, borderRadius: 18, overflow: 'hidden', border: `1.5px solid ${color.goldTextB}`, background: color.cardDark, boxShadow: lit ? `0 0 ${40 * lit}px rgba(240,236,150,${0.55 * lit})` : '0 20px 40px rgba(0,0,0,.5)'}}>
        <div style={{position: 'absolute', inset: 0, opacity: 0.12, backgroundImage: 'repeating-linear-gradient(45deg,#d9c27a 0 2px,transparent 2px 14px),repeating-linear-gradient(-45deg,#d9c27a 0 2px,transparent 2px 14px)'}} />
        <div style={{position: 'absolute', inset: 0, opacity: lit, background: `radial-gradient(60% 90% at 50% 50%, ${color.goldLitCenter}, ${color.goldLit})`}} />
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          {mystery ? (
            <div style={{fontFamily: 'Georgia, serif', fontSize: 240, color: '#555', textShadow: '0 0 30px rgba(255,255,255,.25)'}}>?</div>
          ) : (
            <>
              <div style={{fontFamily: font.brush, fontSize: 150, lineHeight: 1, color: lit > 0.5 ? color.goldTextLit : color.goldTextA}}>{name[0]}</div>
              {en && <div style={{fontFamily: font.body, fontSize: 20, letterSpacing: 7, margin: '10px 0', color: lit > 0.5 ? color.goldTextLit : color.goldTextB}}>{en}</div>}
              <div style={{fontFamily: font.brush, fontSize: 150, lineHeight: 1, color: lit > 0.5 ? color.goldTextLit : color.goldTextA}}>{name.slice(1)}</div>
            </>
          )}
        </div>
      </div>
      {sub && (
        <>
          <div style={{height: 46 * sp, margin: '0 40px', background: `linear-gradient(180deg, rgba(240,236,150,.18), color-mix(in srgb, ${subColor} 40%, transparent))`, clipPath: 'polygon(12% 0, 88% 0, 100% 100%, 0 100%)'}} />
          <div style={{height: 100, borderRadius: 12, background: subColor, border: '1.5px solid rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font.display, fontSize: 42, color: '#fff', letterSpacing: 4, transform: `translateY(${(1 - sp) * -60}px) skewX(-6deg)`, opacity: sp}}>{sub}</div>
        </>
      )}
    </div>
  );
};

/** 翻牌：问号牌在 flipAt 帧翻成答案（8 帧 rotateY），如"低/高"。 */
export const FlipTile: React.FC<Box & {value: string; bg?: string; at?: number; flipAt: number; label?: string; sfx?: boolean}> = ({x, y, w = 260, h = 300, value, bg = color.navy, at = 0, flipAt, label, sfx = true}) => {
  const f = useCurrentFrame();
  const p = prog(f, flipAt, 8);
  const front = p < 0.5;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...blurIn(f, at, 8)}}>
      {sfx && <Motif name="node" at={flipAt + 4} />}
      {label && <div style={{textAlign: 'center', fontFamily: font.display, fontSize: 22, color: '#cfcfcf', marginBottom: 10, letterSpacing: 3}}>{label}</div>}
      <div style={{height: h, borderRadius: 12, transform: `perspective(900px) rotateY(${front ? p * 180 : (p - 1) * 180}deg)`, background: front ? '#1c1c1c' : bg, border: '1.5px solid rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: front ? undefined : `0 0 40px color-mix(in srgb, ${bg} 70%, transparent)`}}>
        <div style={{fontFamily: front ? 'Georgia, serif' : font.display, fontSize: 190, color: front ? '#4a4a4a' : '#fff', transform: front ? undefined : 'skewX(-10deg)'}}>{front ? '?' : value}</div>
      </div>
    </div>
  );
};

/** 烟环强调：围绕结论节点的一圈扩散环（24 帧）。 */
export const SmokeRing: React.FC<{x: number; y: number; r?: number; at?: number; colorHex?: string}> = ({x, y, r = 180, at = 0, colorHex = color.pink}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 24);
  if (p <= 0 || p >= 1) return null;
  return <div style={{position: 'absolute', left: x - r, top: y - r * 0.55, width: r * 2, height: r * 1.1, borderRadius: '50%', border: `${16 * (1 - p)}px solid ${colorHex}`, filter: `blur(${6 + p * 10}px)`, opacity: 1 - p, transform: `scale(${0.6 + p * 0.7})`}} />;
};
