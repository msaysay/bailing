// finance 皮肤（黑 + 金 + 红）· 第一组：全屏类（下三分之一、眉题、印章、动感标题、章节卡、目录、结语）
// 与 Board（主舞台容器）。竖屏主舞台 x60–1020 / y300–1290；横屏把同一块 Board 居中缩放。
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {font} from '../core/theme';
import {blurDissolve, fade, fadeRise, prog, easeIn, easeInOut} from '../core/motion';
import {useStage, usePortrait, Shot} from '../ui/Stage';
import {CountNumber, HL, splitHL, Strike} from '../blocks/Atoms';

export const BW = 960, BH = 990;
/** Board：财经主舞台。里面的组件都按 960×990 的坐标写；竖屏放在 (60,300)，横屏居中并缩到 0.86。 */
export const Board: React.FC<{children: React.ReactNode; from?: number; out?: number; dimAt?: number; style?: React.CSSProperties}> = ({children, from = 0, out, dimAt, style}) => {
  const f = useCurrentFrame();
  const portrait = usePortrait();
  const {width} = useVideoConfig();
  if (f < from - 1) return null;
  const o = out != null ? 1 - prog(f, out, 8) : 1;
  if (o <= 0) return null;
  const s = portrait ? 1 : 0.86;
  const back = dimAt != null ? prog(f, dimAt, 8) : 0;
  return (
    <div style={{position: 'absolute', left: portrait ? 60 : (width - BW * s) / 2, top: portrait ? 300 : 70, width: BW, height: BH, transformOrigin: '0 0', transform: `scale(${s})`, ...blurDissolve(f, from, 8, 10), opacity: (blurDissolve(f, from, 8).opacity as number) * o * (1 - 0.75 * back), filter: back > 0.01 ? `blur(${back * 12}px)` : blurDissolve(f, from, 8, 10).filter, ...style}}>{children}</div>
  );
};

const wipe = (f: number, at: number, dur = 10) => `inset(0 ${(1 - prog(f, at, dur)) * 100}% 0 0)`;

/** lowerThird：新闻式下三分之一，叠在实拍上给画面"定性"。红标签=负面/禁令，金标签=中性事实。 */
export const LowerThird: React.FC<{tag: string; title: string; sub?: string; color?: 'red' | 'gold'; at?: number; out?: number; y?: number}> = ({tag, title, sub, color = 'gold', at = 0, out, y}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const portrait = usePortrait();
  if (f < at || (out != null && f > out + 8)) return null;
  const hide = out != null ? `inset(0 ${prog(f, out, 8, easeIn) * 100}% 0 0)` : undefined;
  return (
    <div style={{position: 'absolute', left: portrait ? 61 : 150, top: y ?? (portrait ? 1091 : 700), clipPath: hide}}>
      <div style={{display: 'flex', height: 80, clipPath: wipe(f, at)}}>
        <div style={{width: 120, background: color === 'red' ? c.neg : c.accent, color: color === 'red' ? '#fff' : '#111', fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{tag}</div>
        <div style={{background: '#F6F2EF', color: '#111', fontSize: 44, padding: '0 30px', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', clipPath: wipe(f, at + 2)}}>{title}</div>
      </div>
      {sub ? <div style={{display: 'inline-block', marginTop: 1, height: 50, lineHeight: '50px', padding: '0 24px', background: 'rgba(15,16,18,.9)', color: '#E8E4E0', fontSize: 26, fontWeight: 500, clipPath: wipe(f, at + 4)}}>{sub}</div> : null}
    </div>
  );
};

/** kicker：实拍左上角眉题（■ BREAKING · 来源），先于下三分之一 ≈10 帧。 */
export const Kicker: React.FC<{text: string; color?: 'red' | 'gold'; at?: number; y?: number}> = ({text, color = 'gold', at = 0, y}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const portrait = usePortrait();
  return (
    <div style={{position: 'absolute', left: portrait ? 60 : 150, top: y ?? (portrait ? 345 : 60), display: 'flex', alignItems: 'center', gap: 18, fontSize: 24, fontWeight: 700, letterSpacing: 6, color: '#fff', opacity: fade(f, at, 4)}}>
      <i style={{width: 10, height: 10, background: color === 'red' ? c.neg : c.accent}} />{text}
    </div>
  );
};

/** stamp：红色印章，3 帧砸下（scale 1.6→1），不震屏不回弹。 */
export const Stamp: React.FC<{text: string; at?: number; x?: number | string; y?: number | string; size?: number}> = ({text, at = 0, x = '50%', y = '40%', size = 110}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  if (f < at) return null;
  const p = prog(f, at, 3, easeIn);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-6deg) scale(${1.6 - 0.6 * p})`, opacity: p, border: `4px solid ${c.neg}`, background: 'rgba(213,55,44,.15)', color: c.neg, fontFamily: font.display, fontWeight: 400, fontSize: size, padding: '6px 34px', whiteSpace: 'nowrap', letterSpacing: 6}}>{text}</div>
  );
};

/** kineticTitle：实拍/黑场上的两行大标题（96–110px 展示体）。每句只有一个【关键词】上色；模糊叠化入场，不弹不滑。 */
export const KineticTitle: React.FC<{lines: string[]; at?: number; lineAt?: number[]; out?: number; size?: number; color?: 'gold' | 'red'; y?: number; sub?: string}> = ({lines, at = 0, lineAt, out, size, color = 'gold', y, sub}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const portrait = usePortrait();
  if (f < at) return null;
  const o = out != null ? 1 - fade(f, out, 4) : 1;
  if (o <= 0) return null;
  const sz = size ?? (portrait ? 104 : 120);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: y == null ? 'center' : 'flex-start', paddingTop: y ?? 0, paddingBottom: y == null ? (portrait ? 180 : 140) : 0, opacity: o}}>
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: font.display, fontWeight: 400, fontSize: sz, lineHeight: 1.12, letterSpacing: 4, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.6)', whiteSpace: 'nowrap', ...blurDissolve(f, lineAt?.[i] ?? at, 6, 14)}}>
          {splitHL(l).map((s, k) => <span key={k} style={{color: s.hl ? (color === 'red' ? c.neg : c.accent) : undefined}}>{s.t}</span>)}
        </div>
      ))}
      {sub ? <div style={{marginTop: 22, fontSize: portrait ? 24 : 26, fontWeight: 700, letterSpacing: 8, color: 'rgba(255,255,255,.6)', opacity: fade(f, at + 6, 6)}}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

/** finChapterCard：章节卡。空心描边巨号数字 + 一句悬念（不是章节名），只停 1.1–2s。 */
export const FinChapterCard: React.FC<{part: string; no: string; lines: string[]; at?: number; out?: number; pill?: string}> = ({part, no, lines, at = 0, out, pill}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const portrait = usePortrait();
  if (f < at) return null;
  const o = (out != null ? 1 - fade(f, out, 3) : 1) * fade(f, at + 2, 4);
  if (o <= 0 && f > at + 6) return null;
  return (
    <AbsoluteFill style={{background: c.bg, alignItems: 'center', justifyContent: 'center', paddingBottom: portrait ? 160 : 100, opacity: out != null && f > out ? 1 - fade(f, out, 3) : 1}}>
      <div style={{opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {pill ? <div style={{background: c.accent, color: '#111', fontSize: 28, padding: '6px 22px', borderRadius: 30, marginBottom: 26}}>{pill}</div> : null}
        <div style={{display: 'flex', alignItems: 'center', gap: 22, fontSize: 26, letterSpacing: 10, color: c.accent, fontWeight: 700}}><i style={{width: 55, height: 1, background: c.accent}} />{part}<i style={{width: 55, height: 1, background: c.accent}} /></div>
        <div style={{fontFamily: font.tall, fontWeight: 400, fontSize: 300, lineHeight: 1.05, color: 'transparent', WebkitTextStroke: `2px ${c.accent}`}}>{no}</div>
        <div style={{width: 300, height: 1, background: `linear-gradient(90deg, transparent, ${c.sub}, transparent)`, margin: '18px 0 46px'}} />
        {lines.map((l, i) => <div key={i} style={{fontFamily: font.display, fontWeight: 400, fontSize: 64, letterSpacing: 4, lineHeight: 1.45}}><HL text={l} /></div>)}
      </div>
    </AbsoluteFill>
  );
};

/** agendaList：目录"今天讲清楚 N 件事"。先全部列出，再逐项聚焦：当前项序号由空心变实心，其余降到 35%。 */
export const AgendaList: React.FC<{kicker: string; items: {title: string; sub?: string; red?: boolean}[]; at?: number; focusAt?: number[]}> = ({kicker, items, at = 0, focusAt = []}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const fi = focusAt.filter((t) => f >= t).length - 1;
  return (
    <Board from={at}>
      <div style={{position: 'absolute', left: 20, top: 100, fontSize: 28, letterSpacing: 6, color: c.sub, fontWeight: 700}}><HL text={kicker} /></div>
      {items.map((it, i) => {
        const on = fi < 0 || fi === i, hot = fi === i, col = it.red ? c.neg : c.accent;
        return (
          <div key={i} style={{position: 'absolute', left: 20, right: 20, top: 200 + i * 240, height: 220, borderBottom: '1px solid rgba(255,255,255,.15)', opacity: (on ? 1 : 0.35) * (fadeRise(f, at + 6 + i * 4, 6).opacity as number)}}>
            <span style={{position: 'absolute', left: 0, top: 30, fontFamily: font.tall, fontWeight: 400, fontSize: 104, color: hot ? col : 'transparent', WebkitTextStroke: hot ? undefined : '2px rgba(255,255,255,.28)'}}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{position: 'absolute', left: 185, top: 34, fontFamily: font.display, fontWeight: 400, fontSize: 60}}>{it.title}</span>
            {it.sub ? <span style={{position: 'absolute', left: 185, top: 122, fontSize: 30, fontWeight: 500, color: hot ? col : c.sub}}>{it.sub}</span> : null}
          </div>
        );
      })}
    </Board>
  );
};

/** statBlock：大数字块。眉题 + 滚动数字(口播念出前 ≈0.5s 滚完) + 单位 + 结论条（下一句口播时擦出）。 */
export const StatBlock: React.FC<{kicker?: string; value: number; decimals?: number; prefix?: string; unit?: string; color?: 'gold' | 'red'; verdict?: {text: string; at: number}; at?: number; y?: number; align?: 'center' | 'left'; size?: number; from?: number}> = ({kicker, value, decimals = 0, prefix, unit, color = 'gold', verdict, at = 0, y = 110, align = 'center', size = 165, from}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const col = color === 'red' ? c.neg : c.accent;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: align, opacity: fade(f, at, 5)}}>
      {kicker ? <div style={{fontSize: 30, letterSpacing: 4, color: c.sub, fontWeight: 700, marginBottom: 14}}>{kicker}</div> : null}
      <div style={{display: 'inline-flex', alignItems: 'baseline', gap: 16}}>
        <CountNumber to={value} from={from} at={at} dur={22} decimals={decimals} prefix={prefix} size={size} color={col} family={font.tall} style={{textShadow: `0 0 20px ${col}40`}} />
        {unit ? <span style={{fontSize: 62}}>{unit}</span> : null}
      </div>
      {verdict && f >= verdict.at ? <div style={{marginTop: 26}}><span style={{display: 'inline-block', height: 80, lineHeight: '80px', padding: '0 34px', borderRadius: 4, background: color === 'red' ? 'transparent' : 'linear-gradient(#D9B15F,#B08A3E)', border: color === 'red' ? `2px solid ${c.neg}` : undefined, color: color === 'red' ? c.neg : '#fff', fontSize: 42, clipPath: wipe(f, verdict.at)}}>{verdict.text}</span></div> : null}
    </div>
  );
};

/** docHighlightCard：文档截图高亮卡（全片最高频）。先整页入场，停 ≈20 帧，再推近到目标行并把其余压暗；之后卡不动，内容滚到下一处高亮。 */
export const DocHighlightCard: React.FC<{src?: string; title?: string; body?: string[]; highlights: {line: number; at: number}[]; at?: number; x?: number; y?: number; w?: number; h?: number; caption?: string}> = ({src, title = 'Official Press Release', body, highlights, at = 0, x = 0, y = 500, w = BW, h = 320, caption}) => {
  const f = useCurrentFrame();
  const lines = body ?? Array.from({length: 9}, (_, i) => `Lorem ipsum line ${i}`);
  const hi = [...highlights].reverse().find((k) => f >= k.at);
  const first = highlights[0]?.at ?? 1e9;
  const z = prog(f, first, 8, easeInOut);
  const idx = highlights.filter((k) => f >= k.at).length - 1;
  const cur = idx <= 0 ? highlights[0]?.line ?? 0 : highlights[idx - 1].line + (highlights[idx].line - highlights[idx - 1].line) * prog(f, highlights[idx].at, 10, easeInOut);
  const lh = 46;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...fadeRise(f, at, 6, 8)}}>
      <div style={{height: h, borderRadius: 6, overflow: 'hidden', background: '#fff', boxShadow: '0 12px 40px rgba(0,0,0,.6)', position: 'relative'}}>
        {src ? <Shot src={src} fit="cover" style={{transformOrigin: '50% 0', transform: `scale(${1 + 0.45 * z})`}} /> : (
          <div style={{position: 'absolute', left: 44, right: 44, top: 30, transformOrigin: '0 0', transform: `scale(${1 + 0.45 * z}) translateY(${-z * (60 + cur * lh - (h / 1.45 - lh) / 2)}px)`, color: '#111', fontFamily: 'Georgia, serif'}}>
            <div style={{fontFamily: font.body, fontSize: 30, fontWeight: 900, height: 60}}>{title}</div>
            {lines.map((l, i) => (
              <div key={i} style={{height: lh, lineHeight: `${lh}px`, fontSize: 24, fontWeight: 400, whiteSpace: 'nowrap', position: 'relative'}}>
                {hi && hi.line === i ? <span style={{position: 'absolute', left: -10, right: -400, top: 3, bottom: 3, background: 'rgba(232,185,84,.42)', border: '2px solid #D8A53C', borderRadius: 8, opacity: fade(f, hi.at + 4, 4)}} /> : null}
                <span style={{position: 'relative', opacity: hi && hi.line !== i ? 1 - 0.55 * z : 1}}>{l}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      {caption ? <div style={{fontSize: 22, fontWeight: 500, color: 'rgba(255,255,255,.5)', marginTop: 12}}>{caption}</div> : null}
    </div>
  );
};

/** quoteCard：引语卡。每行跟口播整行淡入；最后一句（结论）整句金色；必须有署名和出处。 */
export const QuoteCard: React.FC<{lines: string[]; at: number[]; by: string; y?: number}> = ({lines, at, by, y = 90}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  return (
    <div style={{position: 'absolute', left: -20, right: -20, top: y, padding: '80px 56px 50px', borderRadius: 6, background: 'linear-gradient(#24211D,#2B2620)', boxShadow: '0 12px 40px rgba(0,0,0,.6)', border: `1px solid ${c.accent}55`, ...fadeRise(f, at[0] - 4, 5, 8)}}>
      <span style={{position: 'absolute', left: 44, top: 6, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 130, color: '#7A6436'}}>“</span>
      {lines.map((l, i) => <div key={i} style={{fontSize: 50, lineHeight: '78px', color: i === lines.length - 1 ? c.accent : c.ink, ...fadeRise(f, at[i], 5, 8)}}>{l}</div>)}
      <div style={{marginTop: 36, fontSize: 26, fontWeight: 500, color: c.sub}}>—— {by}</div>
    </div>
  );
};

/** closingStack：结语逐行堆叠。可划掉一行（"不是…"），下一行金色（"而是…"）。片尾：静止 ≈3s 后 34 帧淡黑，不放关注引导。 */
export const ClosingStack: React.FC<{lines: {text: string; at: number; strikeAt?: number; small?: boolean; gold?: boolean}[]; fadeOutAt?: number}> = ({lines, fadeOutAt}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 34, paddingBottom: 160}}>
      {lines.map((l, i) => f < l.at ? null : (
        <div key={i} style={{fontFamily: l.small ? font.body : font.display, fontWeight: l.small ? 700 : 400, fontSize: l.small ? 40 : 66, letterSpacing: l.small ? 6 : 3, color: l.gold || l.small ? c.accent : c.ink, ...fadeRise(f, l.at, 6, 8)}}>
          {l.strikeAt != null ? <Strike at={l.strikeAt} color="#8A3B33" thickness={3}>{l.text}</Strike> : <HL text={l.text} />}
        </div>
      ))}
      {fadeOutAt != null ? <AbsoluteFill style={{background: '#000', opacity: prog(f, fadeOutAt, 34, easeIn)}} /> : null}
    </AbsoluteFill>
  );
};
