// studio 皮肤 · 第二组：清单、素材、波形、自检、封面、数字对比、时间线、证据卡、三支柱、规则入册、结尾。
import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {font, shadow} from '../core/theme';
import {fade, fadeRise, prog, easeIn, easeInOut} from '../core/motion';
import {Card, Shot, useStage} from '../ui/Stage';
import {Badge, CountNumber, DropText, HL, Pill, Rise, Strike} from './Atoms';

type Img = {src?: string; label?: string; video?: boolean};

/** pickList：选题/选项列表。行逐条出现，然后对勾逐个弹出（"我点头就行"）。 */
export const PickList: React.FC<{items: string[]; at: number[]; checkAt?: number[]; x?: number; y?: number; w?: number}> = ({items, at, checkAt = [], x = 300, y = 330, w = 1340}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {items.map((t, i) => f < at[i] ? null : (
        <div key={i} style={{position: 'absolute', left: x, top: y + i * 152, width: w, height: 130, borderRadius: 24, background: i === 0 ? '#18181A' : '#fff', color: i === 0 ? '#fff' : '#1A1A18', boxShadow: shadow.card, display: 'flex', alignItems: 'center', padding: '0 46px', fontSize: 40, ...fadeRise(f, at[i], 5)}}>
          <span style={{flex: 1}}>{t}</span>
          {checkAt[i] != null ? <Badge at={checkAt[i]} variant={i === 0 ? 'white' : 'ink'} /> : null}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** assetShelf：素材货架。并列枚举的每一项各自触发一张缩略图（间隔 = 口播间隔，不做匀速 stagger）。 */
export const AssetShelf: React.FC<{crumb?: string; items: (Img & {name: string})[]; at: number[]; files?: string[]; filesAt?: number; count?: {text: string; at: number}}> = ({crumb, items, at, files = [], filesAt, count}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const up = filesAt != null ? prog(f, filesAt - 8, 8, easeInOut) : 0;
  return (
    <AbsoluteFill>
      {crumb ? <div style={{position: 'absolute', left: 150, top: 205, fontFamily: font.mono, fontWeight: 400, fontSize: 26, color: c.sub, opacity: fade(f, 0, 5)}}>{crumb}</div> : null}
      <div style={{position: 'absolute', left: 170, top: 260, display: 'flex', gap: 67, transformOrigin: '0 0', transform: `scale(${1 - 0.18 * up})`}}>
        {items.map((it, i) => f < at[i] ? (
          // 空槽位先占位（虚线框逐个出现），素材说到才落进来，避免开场空台
          <div key={i} style={{width: 342, opacity: fade(f, 2 + i * 3, 6)}}><div style={{height: 234, borderRadius: 14, border: `3px dashed ${c.slot}`}} /></div>
        ) : (
          <div key={i} style={{width: 342, ...fadeRise(f, at[i], 4, -20)}}>
            <div style={{height: 234, borderRadius: 14, overflow: 'hidden', boxShadow: shadow.card}}><Shot {...it} seed={it.name} /></div>
            <div style={{textAlign: 'center', fontSize: 36, marginTop: 18}}>{it.name}</div>
          </div>
        ))}
      </div>
      {filesAt != null ? <div style={{position: 'absolute', left: 170, top: 600, width: 1500, display: 'flex', flexWrap: 'wrap', gap: 18}}>
        {files.map((n, i) => f < filesAt + i * 4 ? null : (
          <span key={i} style={{height: 62, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', borderRadius: 10, background: c.chip, fontFamily: font.mono, fontWeight: 400, fontSize: 24, ...fadeRise(f, filesAt + i * 4, 4, 10)}}><i style={{width: 16, height: 16, background: c.ink, borderRadius: 3}} />{n}</span>
        ))}
      </div> : null}
      {count ? <div style={{position: 'absolute', right: 150, top: 835, fontSize: 36, ...fadeRise(f, count.at, 5)}}><HL text={count.text} /></div> : null}
    </AbsoluteFill>
  );
};

/** waveformAlign：配音波形 + 字幕段对齐。播放头匀速扫，字幕格随播放头经过逐个出现。 */
export const WaveformAlign: React.FC<{path: string; tags?: string[]; cues: string[]; at?: number; tagsAt?: number; sweep?: number; note?: {text: string; at: number}}> = ({path, tags = [], cues, at = 0, tagsAt, sweep = 110, note}) => {
  const f = useCurrentFrame();
  const ph = ((f - at) % sweep) / sweep;
  const pass = Math.floor((f - at) / sweep);
  const N = 150;
  return (
    <div style={{position: 'absolute', left: 150, top: 230, width: 1620, height: 560, ...fadeRise(f, at, 8, 0), transform: `translateX(${400 * (1 - prog(f, at, 8))}px)`}}>
      <Card dark style={{width: '100%', height: '100%', background: '#26252A', color: '#fff'}}>
        <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 10, padding: '0 24px', fontFamily: font.mono, fontWeight: 400, fontSize: 22, color: '#8A8A90'}}>
          {['#FFAEAD', '#FFDF98', '#96DE9C'].map((k) => <span key={k} style={{width: 14, height: 14, borderRadius: 14, background: k}} />)}<span style={{marginLeft: 14}}>{path}</span>
        </div>
        <div style={{padding: '12px 40px', display: 'flex', gap: 16, height: 52}}>
          {tagsAt != null && f >= tagsAt ? tags.map((t, i) => <Pill key={i} text={t} at={tagsAt + i * 4} variant={i === 0 ? 'accent' : 'ghost'} size={22} style={i === 0 ? {background: '#8655EC', color: '#fff'} : {background: '#18181A', color: '#fff'}} />) : null}
        </div>
        <div style={{position: 'relative', margin: '20px 40px 0', height: 210, display: 'flex', alignItems: 'center', gap: 3}}>
          {Array.from({length: N}, (_, i) => { const e = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.21) * Math.sin(i * 0.053 + 1)) * (0.6 + 0.4 * random(`w${i}`)); return <span key={i} style={{flex: 1, height: `${e * 100}%`, background: '#8655EC', borderRadius: 2}} />; })}
          <span style={{position: 'absolute', left: `${ph * 100}%`, top: -10, bottom: -10, width: 3, background: '#fff'}} />
        </div>
        <div style={{margin: '36px 40px 0', display: 'grid', gridTemplateColumns: `repeat(${cues.length}, 1fr)`, gap: 12}}>
          {cues.map((t, i) => { const on = pass > 0 || ph > (i + 0.2) / cues.length; return (
            <div key={i} style={{height: 96, borderRadius: 8, border: '1px solid rgba(255,255,255,.18)', background: '#18181A', padding: '12px 16px', opacity: on ? 1 : 0}}>
              <div style={{fontFamily: font.mono, fontWeight: 400, fontSize: 16, color: '#8A8A90'}}>00:00:{String(52 + i * 2).padStart(2, '0')}</div>
              <div style={{fontSize: 22, marginTop: 6}}>{t}</div>
            </div>
          ); })}
        </div>
      </Card>
      {note ? <div style={{position: 'absolute', right: 0, bottom: -70, fontSize: 36, color: '#1A1A18', ...fadeRise(f, note.at, 5)}}><HL text={note.text} /></div> : null}
    </div>
  );
};

/** qaChecklist：出片自检。检查项先灰着，每项在对应词"说完之后" ≈0.6s 才变黑打勾（全片唯一刻意滞后）。at 传词的结束帧。 */
export const QaChecklist: React.FC<{title?: string; items: string[]; at: number[]; sheet?: Img[]; lag?: number; from?: number}> = ({title = '出片前自己检查', items, at, sheet = [], lag = 18, from = 0}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  return (
    <AbsoluteFill style={{opacity: fade(f, from, 8)}}>
      <div style={{position: 'absolute', left: 105, top: 250, width: 720, height: 470, borderRadius: 16, overflow: 'hidden', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 3, background: '#000'}}>
        {Array.from({length: 9}, (_, i) => <Shot key={i} {...(sheet[i] ?? {})} seed={`qa${i}`} />)}
      </div>
      <div style={{position: 'absolute', left: 940, top: 270, fontSize: 28, color: c.sub}}>{title}</div>
      {items.map((t, i) => { const on = f >= at[i] + lag; return (
        <div key={i} style={{position: 'absolute', left: 940, top: 340 + i * 110, display: 'flex', alignItems: 'center', gap: 22, fontFamily: font.display, fontWeight: 400, fontSize: 60, color: on ? c.ink : c.slot}}>
          <span style={{width: 50, height: 50}}>{on ? <Badge at={at[i] + lag} size={50} /> : null}</span>{t}
        </div>
      ); })}
    </AbsoluteFill>
  );
};

/** coverFan：3 张封面扇形叠牌。 */
export const CoverFan: React.FC<{covers: Img[]; at?: number; x?: number; y?: number; note?: string}> = ({covers, at = 0, x = 150, y = 280, note}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const rot = [-6, 0, 5];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 700, height: 520}}>
      {covers.slice(0, 3).map((cv, i) => { const p = prog(f, at + i * 5, 6); return (
        <div key={i} style={{position: 'absolute', left: i * 120 + 200 * (1 - p), top: i * 60 - 120 * (1 - p), width: 420, height: 300, borderRadius: 14, overflow: 'hidden', boxShadow: '0 16px 40px rgba(0,0,0,.25)', border: '6px solid #fff', opacity: p, transform: `rotate(${rot[i]}deg)`}}><Shot {...cv} seed={`cv${i}`} /></div>
      ); })}
      {note ? <div style={{position: 'absolute', left: 0, bottom: 0, fontSize: 24, color: c.accent, opacity: fade(f, at + 18, 5)}}>{note}</div> : null}
    </div>
  );
};

/** strikeNumberSwap：旧数字划掉 → 新数字。同一帧起：旧数字降到 35% + 红色删除线，箭头和新数字淡入。 */
export const StrikeNumberSwap: React.FC<{before: {label: string; value: string; unit: string}; after: {label: string; value: string; unit: string}; at: {before: number; after: number}; source?: string}> = ({before, after, at, source}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const grp = (g: typeof before, hot: boolean) => (
    <div>
      <div style={{fontSize: 30, color: c.sub, marginBottom: 14}}>{g.label}</div>
      <span style={{fontFamily: font.display, fontWeight: 400, fontSize: 170, color: hot ? c.accent : c.ink, lineHeight: 1}}>{g.value}</span>
      <span style={{fontSize: 52, marginLeft: 18}}>{g.unit}</span>
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 240, top: 380, opacity: fade(f, at.before, 8)}}>{f >= at.after ? <Strike at={at.after} thickness={8}>{grp(before, false)}</Strike> : grp(before, false)}</div>
      <div style={{position: 'absolute', left: 900, top: 470, fontSize: 80, fontWeight: 400, opacity: fade(f, at.after, 6)}}>→</div>
      <div style={{position: 'absolute', left: 1100, top: 380, ...fadeRise(f, at.after, 6)}}>{grp(after, true)}</div>
      {source ? <div style={{position: 'absolute', left: 240, top: 760, fontFamily: font.mono, fontWeight: 400, fontSize: 20, color: c.mute, opacity: fade(f, at.before, 8)}}>{source}</div> : null}
    </AbsoluteFill>
  );
};

/** overnightTimeline：里程碑时间线 + 顶部翻牌大时钟（硬跳，不滚动）。每个里程碑：圆点 → 进度线 → 缩略图 → 时钟跳。 */
export const OvernightTimeline: React.FC<{stops: (Img & {name: string; time: string})[]; at: number[]; total?: {text: string; at: number}; startClock?: string}> = ({stops, at, total, startClock = '--:--'}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const n = stops.length, x0 = 200, dx = (1720 - x0) / (n - 1);
  const idx = at.filter((t) => f >= t).length - 1;
  const reach = idx < 0 ? 0 : (idx - 1 + prog(f, at[idx], 8)) * dx;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: font.display, fontWeight: 400, fontSize: 180, letterSpacing: 6}}>{idx < 0 ? startClock : stops[idx].time}</div>
      <div style={{position: 'absolute', left: x0, top: 640, width: 1720 - x0, height: 2, background: 'rgba(255,255,255,.18)'}} />
      <div style={{position: 'absolute', left: x0, top: 639, width: Math.max(0, reach), height: 4, background: c.accent}} />
      {stops.map((s, i) => f < at[i] ? null : (
        <div key={i} style={{position: 'absolute', left: x0 + i * dx - 120, top: 410, width: 240, textAlign: 'center'}}>
          <div style={{height: 135, borderRadius: 10, overflow: 'hidden', ...fadeRise(f, at[i] + 3, 5)}}><Shot {...s} seed={s.name} /></div>
          <div style={{fontSize: 36, marginTop: 14, ...fadeRise(f, at[i] + 3, 5)}}>{s.name}</div>
          <div style={{width: 20, height: 20, borderRadius: 20, background: c.accent, margin: '22px auto 0'}} />
          <div style={{fontFamily: font.mono, fontWeight: 400, fontSize: 26, color: c.sub, marginTop: 14}}>{s.time}</div>
        </div>
      ))}
      {total ? <div style={{position: 'absolute', left: x0, width: 1720 - x0, top: 770, textAlign: 'center', ...fadeRise(f, total.at, 6)}}>
        <div style={{height: 14, border: `3px solid ${c.sub}`, borderTop: 'none', marginBottom: 14}} />
        <span style={{fontFamily: font.display, fontWeight: 400, fontSize: 76}}><HL text={total.text} /></span>
      </div> : null}
    </AbsoluteFill>
  );
};

/** evidenceCard：证据卡。卡里放真实成片/录屏原速播放；卡外标来源；结论处在右上角打 ✕ / ✓。换例子时卡不动，只换内容和来源注。 */
export const EvidenceCard: React.FC<{clips: (Img & {source: string; from: number})[]; verdict?: {kind: 'check' | 'cross'; at: number}; at?: number; x?: number; y?: number; w?: number; h?: number; dimAt?: number}> = ({clips, verdict, at = 0, x = 190, y = 220, w = 1000, h = 560, dimAt}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const cur = [...clips].reverse().find((k) => f >= k.from) ?? clips[0];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...fadeRise(f, at, 6)}}>
      <div style={{height: h, borderRadius: 20, overflow: 'hidden', boxShadow: shadow.card, position: 'relative'}}>
        <Shot {...cur} seed={cur.source} />
        {dimAt != null ? <AbsoluteFill style={{background: `rgba(0,0,0,${0.5 * fade(f, dimAt, 6)})`}} /> : null}
      </div>
      <div style={{marginTop: 16, fontSize: 26, fontWeight: 500, color: c.sub}}>{cur.source}</div>
      {verdict ? <Badge kind={verdict.kind} at={verdict.at} size={64} variant={verdict.kind === 'check' ? 'white' : 'ink'} style={{position: 'absolute', right: -22, top: -22}} /> : null}
    </div>
  );
};

/** phoneProof：竖屏成片证据卡 + 下方时间戳胶囊。 */
export const PhoneProof: React.FC<{items: (Img & {tag?: string; name?: string})[]; at: number[]; x?: number; y?: number; w?: number}> = ({items, at, x = 1450, y = 170, w = 290}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {items.map((it, i) => f < at[i] ? null : (
        <div key={i} style={{position: 'absolute', left: x + i * (w + 50), top: y, width: w, textAlign: 'center', ...fadeRise(f, at[i], 5)}}>
          <div style={{height: w * 1.78, borderRadius: 28, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.4)'}}><Shot {...it} seed={`ph${i}`} /></div>
          {it.tag ? <Pill text={it.tag} size={20} style={{marginTop: 16}} /> : null}
          {it.name ? <div style={{fontFamily: font.display, fontWeight: 400, fontSize: 48, marginTop: 14}}>{it.name}</div> : null}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** threePillars：三支柱。三个词先以 25% 摆好，口播到哪个词哪个变亮，随后下划线/标签/数字依次上浮。 */
export const ThreePillars: React.FC<{items: {word: string; label: string; value: string; unit?: string}[]; at: number[]; from?: number}> = ({items, at, from = 0}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  return (
    <AbsoluteFill style={{opacity: fade(f, from, 6)}}>
      {items.map((it, i) => { const on = f >= at[i]; return (
        <div key={i} style={{position: 'absolute', left: 330 + i * 630 - 260, width: 520, top: 300, textAlign: 'center'}}>
          <div style={{fontFamily: font.display, fontWeight: 400, fontSize: 170, opacity: on ? 1 : 0.25}}>{it.word}</div>
          <Rise at={at[i] + 3}><div style={{width: 360, height: 5, background: c.accent, margin: '24px auto 0'}} /></Rise>
          <Rise at={at[i] + 8}><div style={{fontSize: 34, color: c.sub, marginTop: 34}}>{it.label}</div></Rise>
          <Rise at={at[i] + 13}><div style={{marginTop: 12}}><span style={{fontFamily: font.display, fontWeight: 400, fontSize: 112, color: c.accent}}>{it.value}</span><span style={{fontSize: 44, marginLeft: 10}}>{it.unit}</span></div></Rise>
        </div>
      ); })}
    </AbsoluteFill>
  );
};

/** enumList：先列全、再逐项展开。focus[i] 帧起第 i 行缩成左上角页眉（collapseToHeader），其余行淡出。strikeAt 可逐行划掉。 */
export const EnumList: React.FC<{items: string[]; at: number[]; focus?: (number | undefined)[]; strikeAt?: number[]; x?: number; y?: number; size?: number}> = ({items, at, focus = [], strikeAt, x = 200, y = 300, size = 72}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const fi = focus.reduce<number>((acc, t, i) => (t != null && f >= t ? i : acc), -1);
  return (
    <AbsoluteFill>
      {items.map((t, i) => {
        if (f < at[i]) return null;
        const p = fi === i ? prog(f, focus[i]!, 9, easeInOut) : 0;
        const hide = fi >= 0 && fi !== i ? 1 - fade(f, focus[fi]!, 5) : 1;
        const top = y + i * (size + 42);
        return (
          <div key={i} style={{position: 'absolute', left: x + (60 - x) * p, top: top + (36 - top) * p, display: 'flex', alignItems: 'baseline', gap: 22, transformOrigin: '0 0', transform: `scale(${1 - 0.4 * p})`, opacity: hide, ...(p === 0 ? fadeRise(f, at[i], 5) : {})}}>
            <span style={{fontFamily: font.mono, fontWeight: 400, fontSize: 26, color: c.accent}}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{fontFamily: font.display, fontWeight: 400, fontSize: size}}>{strikeAt?.[i] != null ? <Strike at={strikeAt[i]} color={c.accent}>{t}</Strike> : t}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** ruleLedger：意见 → 规则入册。左侧引用气泡飞进右侧面板变成一行规则；计数器滚到总数。 */
export const RuleLedger: React.FC<{path?: string; notes: {quote: string; rule: string; at: number}[]; count?: {label: string; to: number; at: number}; checkAt?: number}> = ({path = 'SKILL.md / 规则', notes, count, checkAt}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 900, top: 170, width: 880, height: 690}}>
        <Card dark style={{width: '100%', height: '100%', background: '#26252A', color: '#fff', padding: '26px 36px'}}>
          <div style={{fontFamily: font.mono, fontWeight: 400, fontSize: 22, color: '#8A8A90', marginBottom: 20}}>{path}</div>
          {notes.map((n, i) => f < n.at + 22 ? null : (
            <div key={i} style={{display: 'flex', gap: 18, alignItems: 'baseline', marginBottom: 20, ...fadeRise(f, n.at + 22, 5, 10)}}>
              <span style={{fontFamily: font.mono, fontWeight: 400, fontSize: 20, color: '#D7BEFF'}}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{fontSize: 30}}>{n.rule}</span>
            </div>
          ))}
        </Card>
        {checkAt != null ? <Badge at={checkAt} variant="white" style={{position: 'absolute', right: -24, top: -24}} /> : null}
      </div>
      {notes.map((n, i) => {
        if (f < n.at || f > n.at + 24) return null;
        const p = prog(f, n.at + 14, 9, easeIn);
        return (
          <div key={i} style={{position: 'absolute', left: 140 + 760 * p, top: 330 + (i * 60 - 80) * p, width: 640, background: '#fff', color: '#1A1A18', borderRadius: 16, padding: '26px 32px', fontSize: 30, transformOrigin: '0 0', transform: `scale(${1 - 0.7 * p})`, opacity: fadeRise(f, n.at, 5).opacity as number * (1 - p * 0.6), boxShadow: shadow.card}}>
            “{n.quote}”<div style={{fontSize: 18, fontWeight: 500, color: '#727176', marginTop: 10}}>我的修改意见</div>
          </div>
        );
      })}
      {count ? <div style={{position: 'absolute', left: 140, top: 650, ...fadeRise(f, count.at, 5)}}>
        <div style={{fontSize: 32, color: c.sub}}>{count.label}</div>
        <CountNumber to={count.to} from={notes.length} at={count.at} dur={24} size={160} /><span style={{fontSize: 48, marginLeft: 12}}>条</span>
      </div> : null}
    </AbsoluteFill>
  );
};

/** painChips：痛点标签行，每个跟一个短语出现。 */
export const PainChips: React.FC<{items: string[]; at: number[]; y?: number}> = ({items, at, y = 450}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 150, right: 150, top: y, display: 'flex', gap: 20, flexWrap: 'wrap'}}>
      {items.map((t, i) => f < at[i] ? null : <div key={i} style={{height: 96, padding: '0 34px', display: 'flex', alignItems: 'center', borderRadius: 12, background: 'rgba(255,255,255,.10)', border: '1px solid rgba(255,255,255,.15)', fontFamily: font.display, fontWeight: 400, fontSize: 44, ...fadeRise(f, at[i], 5)}}>{t}</div>)}
    </div>
  );
};

/** recapMontage：回顾快切。一张圆角卡里每 11 帧硬切一张本片出现过的画面。 */
export const RecapMontage: React.FC<{shots: Img[]; at?: number; per?: number; caption?: string}> = ({shots, at = 0, per = 11, caption}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  if (f < at) return null;
  const i = Math.min(shots.length - 1, Math.floor((f - at) / per));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 370, top: 190, width: 1180, height: 640, borderRadius: 24, overflow: 'hidden', boxShadow: shadow.card}}><Shot {...shots[i]} seed={`re${i}`} /></div>
      {caption ? <div style={{position: 'absolute', left: 0, right: 0, top: 850, textAlign: 'center', fontSize: 26, fontWeight: 500, color: c.sub}}>{caption}</div> : null}
    </AbsoluteFill>
  );
};

/** endCTA：结尾标题 + 评论区关键词胶囊。标题逐字落下，胶囊 2 帧出现。 */
export const EndCTA: React.FC<{title: string; cta: string; keyword: string; at?: number; ctaAt: number}> = ({title, cta, keyword, at = 0, ctaAt}) => {
  const f = useCurrentFrame();
  const {tone} = useStage();
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{marginTop: 290}}><DropText text={title} at={at} size={120} /></div>
      <div style={{marginTop: 70, height: 96, padding: '0 56px', borderRadius: 48, display: 'flex', alignItems: 'center', background: tone === 'dark' ? '#fff' : '#18181A', color: tone === 'dark' ? '#18181A' : '#fff', fontFamily: font.display, fontWeight: 400, fontSize: 52, boxShadow: shadow.pill, opacity: fade(f, ctaAt, 2)}}>
        {cta}<span style={{color: tone === 'dark' ? '#8655EC' : '#D7BEFF'}}>{keyword}</span>
      </div>
    </AbsoluteFill>
  );
};
