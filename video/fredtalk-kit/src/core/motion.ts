// 运动原语。全部以帧为单位（30fps）。规则：到位即停，不回弹、不循环呼吸；一次入场 3–8 帧。
import {Easing, interpolate, random} from 'remotion';
import type {CSSProperties} from 'react';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.out(Easing.cubic);
export const strongOut = Easing.out(Easing.poly(4)); // 第 1 帧走完约 70%
export const easeIn = Easing.in(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);

export const prog = (f: number, at: number, dur: number, easing: (n: number) => number = easeOut) =>
  interpolate(f, [at, at + Math.max(1, dur)], [0, 1], {...clamp, easing});

/** fadeRise：最常用入场。opacity 0→1 + 上浮 20px，5 帧。 */
export const fadeRise = (f: number, at = 0, dur = 5, dy = 20): CSSProperties => {
  const p = prog(f, at, dur);
  return {opacity: p, transform: `translateY(${(1 - p) * dy}px)`};
};
/** 简单淡入/淡出进度 */
export const fade = (f: number, at = 0, dur = 6) => prog(f, at, dur, Easing.linear);
/** popBadge：对勾/叉 3 帧从小圆点长大，无回弹。 */
export const popBadge = (f: number, at = 0, dur = 3): CSSProperties => {
  const p = prog(f, at, dur);
  return {opacity: f >= at ? 1 : 0, transform: `scale(${0.2 + 0.8 * p})`};
};
/** charDrop：逐字从上方落下。返回第 i 个字的样式。每字 4 帧、间隔 2 帧。 */
export const charDrop = (f: number, at: number, i: number, stagger = 2, dur = 4, dy = 100): CSSProperties => {
  const p = prog(f, at + i * stagger, dur, strongOut);
  return {display: 'inline-block', opacity: Math.min(1, p * 2), transform: `translateY(${-(1 - p) * dy}px)`};
};
/** typeOn：返回应显示的字符数。 */
export const typeOn = (f: number, at: number, len: number, charsPerFrame = 1) =>
  Math.max(0, Math.min(len, Math.floor((f - at) * charsPerFrame) + (f >= at ? 1 : 0)));
/** countUp：ease-out，前 1/3 时间走完 2/3。默认 28 帧。 */
export const countUp = (f: number, at: number, to: number, dur = 28, from = 0) => from + (to - from) * prog(f, at, dur, Easing.out(Easing.quad));
/** strikeDraw：删除线宽度进度，7 帧。 */
export const strike = (f: number, at: number, dur = 7) => prog(f, at, dur);
/** dimBlurBack：上一层内容退后虚化。 */
export const dimBlurBack = (f: number, at: number, dur = 7, blur = 20, to = 0.35): CSSProperties => {
  const p = prog(f, at, dur);
  return {filter: p > 0.01 ? `blur(${(p * blur).toFixed(1)}px)` : undefined, opacity: 1 - (1 - to) * p};
};
/** pushLeft：旧内容出（9 帧 ease-in，-600px），新内容入（8 帧 ease-out，从 +400px）。 */
export const pushOut = (f: number, at: number): CSSProperties => {
  const p = prog(f, at, 9, easeIn);
  return {opacity: 1 - p, transform: `translateX(${-600 * p}px)`};
};
export const pushIn = (f: number, at: number): CSSProperties => {
  const p = prog(f, at + 6, 8);
  return {opacity: p, transform: `translateX(${400 * (1 - p)}px)`};
};
/** blurDissolve：财经皮肤的唯一入场——模糊叠化，不弹不滑。10 帧。 */
export const blurDissolve = (f: number, at = 0, dur = 10, blur = 16): CSSProperties => {
  const p = prog(f, at, dur, easeInOut);
  return {opacity: p, filter: p < 0.99 ? `blur(${((1 - p) * blur).toFixed(1)}px)` : undefined};
};
/** scrambleResolve：章节卡的乱码解析。返回当前帧应显示的字符串和已解析字数。 */
const POOL = '流辑动水剪布自量变质堆起规则组件素材配音字幕选题封面发布检查镜头画面节奏审美工作手册全程';
export const scramble = (f: number, at: number, text: string, perChar = 3) => {
  const done = Math.max(0, Math.min(text.length, Math.floor((f - at) / perChar)));
  const tick = Math.floor(f / 2);
  const out = [...text].map((ch, i) => (i < done || ch === ' ' ? ch : POOL[Math.floor(random(`s${i}-${tick}`) * POOL.length)]));
  return {text: out.join(''), done};
};
/** shutterWipe：百叶窗合拢进度（0→1，7 帧）。 */
export const shutter = (f: number, at: number, dur = 7) => prog(f, at, dur, easeInOut);
/** zoomInto：整版推近到某一点。返回 transform。 */
export const zoomInto = (f: number, at: number, cx: number, cy: number, scale = 2.5, dur = 12, W = 1920, H = 1080): CSSProperties => {
  const p = prog(f, at, dur, easeInOut);
  const s = 1 + (scale - 1) * p;
  return {transformOrigin: '0 0', transform: `translate(${(W / 2 - cx * s) * p + 0}px, ${(H / 2 - cy * s) * p}px) scale(${s})`.replace('translate(', `translate(`)};
};
