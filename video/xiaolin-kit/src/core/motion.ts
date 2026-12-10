// 动效原语。时长一律用帧（30fps），与规范第 4 节一一对应。
import {Easing, interpolate} from 'remotion';
import type {CSSProperties} from 'react';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.out(Easing.cubic);
export const expoOut = Easing.out(Easing.exp);
export const easeInOut = Easing.inOut(Easing.cubic);

/** 0→1 进度。f 为当前帧，at 为起始帧，dur 为时长。 */
export const prog = (f: number, at: number, dur: number, easing: (n: number) => number = easeOut) =>
  interpolate(f, [at, at + Math.max(1, dur)], [0, 1], {...clamp, easing});

/** 通用入场：opacity + blur 20px→0 + scale .92→1，默认 8 帧，无回弹。 */
export const blurIn = (f: number, at = 0, dur = 8, opts: {blur?: number; from?: number} = {}): CSSProperties => {
  const p = prog(f, at, dur);
  const b = (1 - p) * (opts.blur ?? 20);
  const s = (opts.from ?? 0.92) + (1 - (opts.from ?? 0.92)) * p;
  return {opacity: p, filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined, transform: `scale(${s})`};
};

/** 快速弹出：默认 3 帧，scale .6→1，无回弹。 */
export const pop = (f: number, at = 0, dur = 3, from = 0.6): CSSProperties => {
  const p = prog(f, at, dur);
  return {opacity: Math.min(1, p * 1.5), transform: `scale(${from + (1 - from) * p})`};
};

/** 带小幅回弹的弹出，只给"否定"类元素（红叉）用。 */
export const popOvershoot = (f: number, at = 0, dur = 8): CSSProperties => {
  const p = prog(f, at, dur, Easing.out(Easing.back(2.2)));
  return {opacity: prog(f, at, 3), transform: `scale(${p})`};
};

/** 亮/暗两层交叉淡化的进度，默认 6 帧。 */
export const lightUp = (f: number, at: number, dur = 6) => prog(f, at, dur, Easing.linear);

/** 从左滑入：7 帧 expo-out。 */
export const slideInLeft = (f: number, at = 0, dist = 280, dur = 7): CSSProperties => ({
  transform: `translateX(${-dist * (1 - prog(f, at, dur, expoOut))}px)`,
});

/** 落位后的匀速慢推（scale），ratePerSec 约 0.01–0.02。 */
export const driftScale = (f: number, fps = 30, ratePerSec = 0.012) => 1 + (f / fps) * ratePerSec;

/** 数字滚动：后段加权的 ease-in-out。 */
export const countUp = (f: number, at: number, dur: number, from: number, to: number) =>
  from + (to - from) * prog(f, at, dur, Easing.bezier(0.6, 0, 0.25, 1));

/** 逐字打出：返回当前应显示的字符数。 */
export const typeOn = (f: number, at: number, text: string, framesPerChar = 3) =>
  Math.max(0, Math.min(text.length, Math.floor((f - at) / framesPerChar) + (f >= at ? 1 : 0)));

/** 摄影机关键帧插值（看板用）。相邻关键帧之间在最后 dur 帧内 whip 过去，其余时间停在上一个位置慢漂。 */
export type CamKey = {at: number; x: number; y: number; scale?: number; dur?: number};
export const camAt = (f: number, keys: CamKey[]) => {
  let x = keys[0].x, y = keys[0].y, s = keys[0].scale ?? 1, blur = 0;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const d = k.dur ?? 10;
    const p = prog(f, k.at, d, easeInOut);
    const nx = x + (k.x - x) * p, ny = y + (k.y - y) * p, ns = s + ((k.scale ?? s) - s) * p;
    if (p > 0 && p < 1) {
      const v = Math.hypot(k.x - x, k.y - y) / d; // px/帧
      blur = Math.min(14, v / 12) * Math.sin(Math.PI * p);
    }
    x = nx; y = ny; s = ns;
  }
  return {x, y, scale: s, blur};
};
