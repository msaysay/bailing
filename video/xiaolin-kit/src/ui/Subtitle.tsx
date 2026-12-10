import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {color, font} from '../core/theme';

export type Cue = {start: number; end?: number; text: string};

/** 把一句话按气口/长度拆成每屏 ≤ max 字的多屏字幕（时间按字数均分）。 */
export const splitCue = (c: Cue & {end: number}, max = 10): Cue[] => {
  const parts = c.text.split(/(?<=[，。？！、,?!；：])/).flatMap((p) => {
    const t = p.replace(/[，。、,；：]$/g, '');
    if (!t) return [];
    const out: string[] = [];
    for (let i = 0; i < t.length; i += max) out.push(t.slice(i, i + max));
    return out;
  });
  const total = parts.reduce((a, p) => a + p.length, 0) || 1;
  let t = c.start;
  return parts.map((p) => {
    const d = ((c.end - c.start) * p.length) / total;
    const cue = {start: t, end: t + d, text: p};
    t += d;
    return cue;
  });
};

/** 烧录字幕：单行居中、白色粗斜体、细描边 + 柔影、硬切替换。cues 的时间单位是秒。 */
export const Subtitle: React.FC<{cues: Cue[]; lead?: number; size?: number; hidden?: boolean}> = ({cues, lead = 1, size = 64, hidden}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame + lead) / fps;
  const i = cues.findIndex((c, k) => t >= c.start && t < (c.end ?? cues[k + 1]?.start ?? c.start + 3));
  if (hidden || i < 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 931, textAlign: 'center', pointerEvents: 'none'}}>
      <span
        style={{
          display: 'inline-block', fontFamily: font.display, fontSize: size, lineHeight: 1, color: color.white,
          transform: 'skewX(-10deg)', letterSpacing: 0, whiteSpace: 'nowrap',
          WebkitTextStroke: '2px rgba(20,20,20,.85)', paintOrder: 'stroke fill',
          textShadow: '2px 3px 6px rgba(0,0,0,.55)',
        }}
      >
        {cues[i].text}
      </span>
    </div>
  );
};
