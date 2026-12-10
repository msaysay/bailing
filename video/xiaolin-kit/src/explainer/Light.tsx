// 浅色卡通讲解子风格（"极简版"科普段）：米黄底 + 蜡笔线团 + 玻璃白卡 + 卡通角色 + 撒花收尾。
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {blurIn, driftScale, easeOut, prog} from '../core/motion';
import {Motif} from '../core/sfx';
import {font} from '../core/theme';

const ribbons = ['#f2b94b', '#8fd18a', '#8aa9f0', '#f39a8f', '#c9a2ee'];

/** 背景：米黄 + 5 条缓慢摆动的彩色蜡笔线团。 */
export const LightBg: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#fff6d8,#fdeec2)', overflow: 'hidden'}}>
      <svg width="1920" height="1080" style={{position: 'absolute', opacity: 0.75}}>
        {ribbons.map((c, i) => {
          const o = Math.sin(f / 40 + i) * 30, y = 120 + i * 200;
          return <path key={c} d={`M-100,${y + o} C300,${y - 260 - o} 500,${y + 320 + o} 900,${y - 40} S1500,${y - 300 + o} 2020,${y + 160 - o}`} fill="none" stroke={c} strokeWidth={34} strokeLinecap="round" />;
        })}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** 玻璃质感白卡容器：轻微 3D 倾斜 + 慢漂。 */
export const GlassCard: React.FC<{x?: number; y?: number; w?: number; h?: number; title?: string; en?: string; tilt?: number; at?: number; children?: React.ReactNode}> = ({x = 200, y = 110, w = 1520, h = 800, title, en, tilt = 0, at = 0, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = blurIn(f, at, 9);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, perspective: 1800, ...b, transform: undefined}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: 'linear-gradient(180deg, rgba(255,255,255,.96), rgba(244,246,252,.92))', border: '2px solid rgba(255,255,255,.9)', boxShadow: '0 30px 70px rgba(120,90,20,.22), inset 0 2px 0 #fff', transform: `${b.transform} rotateY(${tilt}deg) scale(${driftScale(f, fps, 0.008)})`}}>
        {title && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center'}}>
            <div style={{fontFamily: font.display, fontSize: 30, color: '#7a7fae', letterSpacing: 4, transform: 'skewX(-10deg)'}}>{title}</div>
            {en && <div style={{fontFamily: font.body, fontSize: 12, letterSpacing: 3, color: '#b3b6d1'}}>{en}</div>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

export type CurvePoint = {label: string; value: number};
/**
 * 收益率曲线：横轴是期限点。build 帧起逐点出现；focus 列表让某个点在指定帧放大并弹出数值气泡；
 * riseAt 帧起曲线从 base 形态升到 raised 形态（各点上方出现黄色上箭头）；jitter 区间内数值每 4 帧随机抖动。
 */
export const YieldCurve: React.FC<{points: CurvePoint[]; raised?: number[]; x?: number; y?: number; w?: number; h?: number; yMin?: number; yMax?: number; build?: number; focus?: {i: number; at: number; to?: number}[]; shortTo?: number; riseAt?: number; jitter?: [number, number]; colorA?: string; colorB?: string}> = ({points, raised, x = 130, y = 120, w = 1260, h = 560, yMin = 3, yMax = 5.5, build = 0, focus = [], shortTo = 1, riseAt, jitter, colorA = '#38b6c9', colorB = '#8a7cf0'}) => {
  const f = useCurrentFrame();
  const rp = riseAt === undefined ? 0 : prog(f, riseAt, 18, easeOut);
  const jit = (i: number) => (jitter && f >= jitter[0] && f < jitter[1] ? Math.sin(Math.floor(f / 4) * 12.9898 + i * 78.233) * 0.07 : 0);
  const val = (i: number) => points[i].value + ((raised?.[i] ?? points[i].value) - points[i].value) * rp + jit(i);
  const px = (i: number) => (i / (points.length - 1)) * w, py = (v: number) => h - ((v - yMin) / (yMax - yMin)) * h;
  const shown = points.map((_, i) => prog(f, build + i * 4, 6));
  const d = points.map((_, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${py(val(i)).toFixed(1)}`).join(' ');
  const lineP = prog(f, build, points.length * 4 + 8, easeOut);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <svg width={w} height={h + 60} style={{overflow: 'visible'}}>
        <defs>
          <linearGradient id="yc-l" x1="0" x2="1"><stop offset="0" stopColor={colorA} /><stop offset={shortTo / (points.length - 1)} stopColor={colorA} /><stop offset="1" stopColor={colorB} /></linearGradient>
          <linearGradient id="yc-a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={colorB} stopOpacity=".3" /><stop offset="1" stopColor={colorB} stopOpacity="0" /></linearGradient>
          <clipPath id="yc-c"><rect x={-20} y={-80} width={(w + 40) * lineP} height={h + 160} /></clipPath>
        </defs>
        <line x1={0} y1={h} x2={w} y2={h} stroke="#c9cbe0" strokeWidth={2} />
        <line x1={0} y1={0} x2={0} y2={h} stroke="#c9cbe0" strokeWidth={2} />
        {[0, 1, 2, 3, 4, 5].map((i) => <text key={i} x={-18} y={py(yMin + ((yMax - yMin) * i) / 5) + 6} textAnchor="end" fontFamily={font.axis} fontSize={16} fill="#a9acc8">{(yMin + ((yMax - yMin) * i) / 5).toFixed(1)}%</text>)}
        <g clipPath="url(#yc-c)">
          <path d={`${d} L${w},${h} L0,${h} Z`} fill="url(#yc-a)" />
          <path d={d} fill="none" stroke="url(#yc-l)" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {points.map((p, i) => {
          const fo = focus.find((q) => q.i === i);
          const fp = fo ? prog(f, fo.at, 6) * (fo.to === undefined ? 1 : 1 - prog(f, fo.to, 6)) : 0;
          const c = i <= shortTo ? colorA : colorB;
          return (
            <g key={i} opacity={shown[i]}>
              <line x1={px(i)} y1={py(val(i))} x2={px(i)} y2={h} stroke={c} strokeWidth={1.5} strokeDasharray="4 6" opacity={0.6} />
              <circle cx={px(i)} cy={py(val(i))} r={9 + fp * 9} fill="#fff" stroke={c} strokeWidth={5} />
              {fp > 0 && <circle cx={px(i)} cy={py(val(i))} r={30 * fp} fill={c} opacity={0.18} />}
              <text x={px(i)} y={h + 36} textAnchor="middle" fontFamily={font.display} fontSize={22 + fp * 6} fill={fp > 0.5 ? c : '#9a9dba'}>{p.label}</text>
              {rp > 0 && i > shortTo && <path d={`M${px(i)},${py(val(i)) + 70} v-44 m-12,14 l12,-14 l12,14`} stroke="#f2b94b" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={rp} />}
            </g>
          );
        })}
      </svg>
      {points.map((p, i) => {
        const fo = focus.find((q) => q.i === i);
        const show = fo ? prog(f, fo.at, 6) * (fo.to === undefined ? 1 : 1 - prog(f, fo.to, 6)) : rp && i > shortTo ? rp : jitter && f >= jitter[0] && f < jitter[1] ? 1 : 0;
        if (show <= 0) return null;
        const c = i <= shortTo ? colorA : colorB;
        return <div key={i} style={{position: 'absolute', left: px(i) - 50, top: py(val(i)) - 62, width: 100, textAlign: 'center', opacity: show, transform: `scale(${0.8 + 0.2 * show})`}}><span style={{padding: '4px 12px', borderRadius: 10, background: c, color: '#fff', fontFamily: font.number, fontWeight: 700, fontSize: 24}}>{val(i).toFixed(2)}%</span></div>;
      })}
    </div>
  );
};

/** 曲线上的浮动标签（"央行""国债市场"等），带小图标槽位。 */
export const CurveLabel: React.FC<{x: number; y: number; title: string; en?: string; colorHex?: string; at?: number; icon?: React.ReactNode; big?: boolean}> = ({x, y, title, en, colorHex = '#38b6c9', at = 0, icon, big}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, transformOrigin: 'left center', ...blurIn(f, at, 8)}}>
      {icon}
      <div>
        <div style={{fontFamily: font.display, fontSize: big ? 120 : 52, color: colorHex, letterSpacing: 6, opacity: big ? 0.45 : 1, transform: 'skewX(-10deg)'}}>{title}</div>
        {en && <div style={{fontFamily: font.body, fontSize: 14, letterSpacing: 3, color: colorHex, opacity: 0.6}}>{en}</div>}
      </div>
    </div>
  );
};

/** 步骤卡：N 张白卡依次出现（间隔由 at 决定），之间有 › 连接；最后一张可用暖色强调。 */
export const StepCards: React.FC<{steps: {title: string; en?: string; at: number; accent?: string; icon?: React.ReactNode}[]; y?: number; sfx?: boolean}> = ({steps, y = 250, sfx = true}) => {
  const f = useCurrentFrame();
  const w = 400, gap = 110, total = steps.length * w + (steps.length - 1) * gap, x0 = (1920 - total) / 2;
  return (
    <>
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          {sfx && <Motif name="cardPop" at={s.at} />}
          {i > 0 && <div style={{position: 'absolute', left: x0 + i * (w + gap) - gap + 30, top: y + 190, fontFamily: font.number, fontSize: 90, color: '#d9c98a', opacity: prog(f, s.at - 4, 6)}}>›</div>}
          <div style={{position: 'absolute', left: x0 + i * (w + gap), top: y, width: w, height: 480, ...blurIn(f, s.at, 9)}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: 'linear-gradient(180deg,#fff,#f3f4fa)', boxShadow: '0 24px 60px rgba(120,90,20,.22)', border: s.accent ? `3px solid ${s.accent}` : '2px solid #fff'}}>
              <div style={{position: 'absolute', left: 26, top: 22, padding: '2px 12px', borderRadius: 8, background: '#eef0f8', fontFamily: font.axis, fontSize: 16, color: '#9a9dba'}}>{String(i + 1).padStart(2, '0')}</div>
              <div style={{position: 'absolute', left: 40, right: 40, top: 70, height: 250, borderRadius: 20, background: '#f1f3fa', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{s.icon}</div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 350, textAlign: 'center', fontFamily: font.display, fontSize: 40, letterSpacing: 3, color: s.accent ?? '#6a6f9a', transform: 'skewX(-10deg)'}}>{s.title}</div>
              {s.en && <div style={{position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: font.body, fontSize: 13, letterSpacing: 2, color: '#b3b6d1'}}>{s.en}</div>}
            </div>
          </div>
        </React.Fragment>
      ))}
    </>
  );
};

/**
 * 卡通角色。传 src 用你自己的角色图（推荐：透明底 PNG/序列）；不传则画一个简化的圆润小人。
 * mood: cheer 举手欢呼 / point 指向 / idle。带 6 帧周期的轻微弹跳。
 */
export const Mascot: React.FC<{x: number; y: number; size?: number; src?: string; body?: string; hair?: string; mood?: 'cheer' | 'point' | 'idle'; at?: number; flip?: boolean}> = ({x, y, size = 360, src, body = '#8a5cc7', hair = '#5b3a2a', mood = 'idle', at = 0, flip}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 8);
  const bounce = Math.abs(Math.sin((f - at) / 6)) * (mood === 'cheer' ? 18 : 5);
  const arm = mood === 'cheer' ? -140 : mood === 'point' ? -60 : 20;
  return (
    <div style={{position: 'absolute', left: x, top: y + (1 - p) * 200 - bounce, width: size, height: size * 1.25, opacity: Math.min(1, p * 2), transform: flip ? 'scaleX(-1)' : undefined}}>
      {src ? <Img src={src} style={{width: '100%', height: '100%', objectFit: 'contain'}} /> : (
        <svg viewBox="0 0 200 250" width="100%" height="100%">
          <defs><radialGradient id={`ms-${body}`} cx=".35" cy=".3"><stop offset="0" stopColor="#fff" stopOpacity=".45" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
          <ellipse cx="100" cy="240" rx="60" ry="8" fill="rgba(0,0,0,.12)" />
          <g transform={`rotate(${arm} 58 150)`}><rect x="44" y="146" width="28" height="74" rx="14" fill={body} /><circle cx="58" cy="224" r="15" fill="#f6cfae" /></g>
          <g transform={`rotate(${mood === 'cheer' ? 140 : -20} 142 150)`}><rect x="128" y="146" width="28" height="74" rx="14" fill={body} /><circle cx="142" cy="224" r="15" fill="#f6cfae" /></g>
          <rect x="52" y="130" width="96" height="100" rx="40" fill={body} /><rect x="52" y="130" width="96" height="100" rx="40" fill={`url(#ms-${body})`} />
          <circle cx="100" cy="78" r="62" fill="#f6cfae" /><circle cx="100" cy="78" r="62" fill={`url(#ms-${body})`} />
          <path d="M38,78 a62,62 0 0 1 124,0 q-30,-34 -62,-30 q-34,-4 -62,30z" fill={hair} />
          <circle cx="78" cy="88" r="7" fill="#3a2a2a" /><circle cx="122" cy="88" r="7" fill="#3a2a2a" />
          <circle cx="66" cy="104" r="10" fill="#f39a8f" opacity=".55" /><circle cx="134" cy="104" r="10" fill="#f39a8f" opacity=".55" />
          <path d={mood === 'idle' ? 'M86,108 q14,10 28,0' : 'M82,104 q18,26 36,0z'} fill={mood === 'idle' ? 'none' : '#a33'} stroke="#7a2a2a" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** 撒花：从顶部落下的彩色纸片，配 finale 音效。 */
export const Confetti: React.FC<{at?: number; count?: number; sfx?: boolean}> = ({at = 0, count = 90, sfx = true}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return sfx ? <Motif name="finale" at={at} /> : null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {sfx && <Motif name="finale" at={at} />}
      {Array.from({length: count}, (_, i) => {
        const r = (n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
        const x = r(1) * 1920 + Math.sin(t / 9 + i) * 40, y = -80 + t * (9 + r(2) * 14) - r(3) * 500;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 12 + r(4) * 16, height: 8 + r(5) * 10, background: ribbons[i % ribbons.length], transform: `rotate(${t * (6 + r(6) * 14) + i * 40}deg) skewX(${r(7) * 40}deg)`, borderRadius: 2}} />;
      })}
    </AbsoluteFill>
  );
};
