// finance 皮肤 · 第二组：时间轴、流程/关系图、对比表、图表。全部写在 Board（960×990）坐标里。
// 图表规则：数据必须是真的；每张图标来源和日期（查不到写"未取得"）；背后可以垫正在播放的实拍。
import React from 'react';
import {useCurrentFrame, random} from 'remotion';
import {font} from '../core/theme';
import {fade, fadeRise, prog, easeInOut} from '../core/motion';
import {Shot, useStage} from '../ui/Stage';
import {CountNumber, HL} from '../blocks/Atoms';
import {BW} from './Fin1';

type Img = {src?: string; label?: string; video?: boolean};

/** timelineH：横向节点时间轴。激活=实心金+辉光，过去=空心暗金且文字 45%，未到=虚线。标签上下交错。 */
export const TimelineH: React.FC<{nodes: {year: string; text: string}[]; at: number[]; y?: number}> = ({nodes, at, y = 300}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const act = at.filter((t) => f >= t).length - 1;
  const n = nodes.length, x0 = 150, dx = (BW - 2 * x0) / Math.max(1, n - 1);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: BW, opacity: fade(f, at[0] - 6, 6)}}>
      <div style={{position: 'absolute', left: x0 - 40, top: y - 2, width: BW - 2 * x0 + 80, height: 4, background: '#9C804D'}} />
      {nodes.map((nd, i) => {
        const st = i === act ? 'on' : i < act ? 'past' : 'todo', up = i % 2 === 0;
        return (
          <div key={i} style={{position: 'absolute', left: x0 + i * dx - 150, width: 300, top: y, textAlign: 'center', opacity: st === 'todo' ? 0.35 : 1}}>
            <i style={{position: 'absolute', left: 133, top: -17, width: 34, height: 34, borderRadius: 4, boxSizing: 'border-box', background: st === 'on' ? c.accent : c.bg, border: st === 'on' ? 'none' : `2px ${st === 'todo' ? 'dashed' : 'solid'} #9C804D`, boxShadow: st === 'on' ? '0 0 24px rgba(226,184,98,.6)' : 'none'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: up ? -150 : 50, opacity: st === 'past' ? 0.45 : 1}}>
              <div style={{fontFamily: font.tall, fontWeight: 400, fontSize: 54, color: c.accent}}>{nd.year}</div>
              <div style={{fontSize: 28, marginTop: 4}}>{nd.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** timelineV：竖向滚动时间轴。每个新节点 = 整列上滚 10 帧 + 新节点淡入 + 上一节点降到 45%。 */
export const TimelineV: React.FC<{nodes: {date: string; text: string; sub?: string; red?: boolean}[]; at: number[]; gap?: number}> = ({nodes, at, gap = 230}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const act = at.filter((t) => f >= t).length - 1;
  const scroll = at.reduce((s, t, i) => s + (i > 1 ? prog(f, t, 10, easeInOut) * gap : 0), 0);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 138, top: 0, bottom: 0, width: 4, background: '#9C804D', opacity: fade(f, at[0] - 6, 6)}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, transform: `translateY(${-scroll}px)`}}>
        {nodes.map((nd, i) => f < at[i] ? null : (
          <div key={i} style={{position: 'absolute', left: 120, top: i * gap, opacity: (i === act ? 1 : 0.45) * (fadeRise(f, at[i], 5).opacity as number)}}>
            <i style={{position: 'absolute', left: 0, top: 8, width: 40, height: 40, borderRadius: 4, boxSizing: 'border-box', background: i === act ? (nd.red ? c.neg : c.accent) : c.bg, border: `2px solid ${nd.red ? c.neg : '#9C804D'}`, boxShadow: i === act ? '0 0 24px rgba(226,184,98,.5)' : 'none'}} />
            <div style={{marginLeft: 70, whiteSpace: 'nowrap'}}>
              <span style={{fontFamily: font.tall, fontWeight: 400, fontSize: 60, color: nd.red ? c.neg : c.accent}}>{nd.date}</span>
              <span style={{fontSize: 46, marginLeft: 22}}>{nd.text}</span>
              {nd.sub ? <div style={{fontSize: 32, fontWeight: 500, color: c.sub, marginTop: 6}}>{nd.sub}</div> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** flowLedger：资金流向对照。先摆好右列和左列的"？"，讲到哪行：该行亮、其余 40% →"？"换成出资方 → 去程箭头 → 回程箭头+药丸。 */
export const FlowLedger: React.FC<{rows: {from: string; fromSub?: string; to: string; back?: string; oneWay?: boolean}[]; at: number[]; from?: number}> = ({rows, at, from = 0}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const act = at.filter((t) => f >= t).length - 1;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fade(f, from, 6)}}>
      {rows.map((r, i) => {
        const shown = f >= at[i], dim = act >= 0 && act !== i ? 0.4 : 1, hot = r.oneWay && shown;
        const go = prog(f, at[i] + 3, 6), bk = prog(f, at[i] + 10, 12);
        const box: React.CSSProperties = {position: 'absolute', top: 0, height: 150, borderRadius: 8, background: '#22201C', border: hot ? `2px solid ${c.accent}` : '1px solid rgba(255,255,255,.06)', boxShadow: hot ? '0 0 24px rgba(226,184,98,.45)' : 'none', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 26px', boxSizing: 'border-box'};
        return (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 40 + i * 190, height: 150, opacity: dim}}>
            {shown ? <div style={{...box, left: 0, width: 300, ...fadeRise(f, at[i], 3, 0)}}><div style={{fontSize: 42}}>{r.from}</div>{r.fromSub ? <div style={{fontSize: 24, fontWeight: 500, color: c.sub}}>{r.fromSub}</div> : null}</div>
              : <div style={{position: 'absolute', left: 110, top: 37, width: 76, height: 76, borderRadius: 76, border: '2px dashed rgba(255,255,255,.3)', color: 'rgba(255,255,255,.4)', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>?</div>}
            <div style={{...box, left: 660, width: 300}}><div style={{fontSize: 36}}>{r.to}</div></div>
            <svg width={340} height={150} style={{position: 'absolute', left: 310, top: 0}}>
              {shown ? <><line x1={10} y1={r.oneWay ? 75 : 50} x2={10 + 300 * go} y2={r.oneWay ? 75 : 50} stroke={c.accent} strokeWidth={r.oneWay ? 12 : 8} />
                {go >= 1 ? <polygon points={r.oneWay ? '310,53 340,75 310,97' : '310,34 336,50 310,66'} fill={c.accent} /> : null}
                {!r.oneWay && bk > 0 ? <><line x1={330} y1={106} x2={330 - 310 * bk} y2={106} stroke="#9C804D" strokeWidth={6} />{bk >= 1 ? <polygon points="22,92 0,106 22,120" fill="#9C804D" /> : null}</> : null}</> : null}
            </svg>
            {!r.oneWay && r.back && bk >= 1 ? <span style={{position: 'absolute', left: 480, top: 84, transform: 'translateX(-50%)', height: 44, lineHeight: '44px', padding: '0 18px', borderRadius: 22, background: '#0B0A08', fontSize: 26, whiteSpace: 'nowrap', ...fadeRise(f, at[i] + 22, 4, 6)}}>{r.back}</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** compareTable：三列对比表。按"列"揭晓；主角列常驻金描边金字。cellAt[col][row] 是每格入场帧。 */
export const CompareTable: React.FC<{rowsLabel: string[]; cols: {name: string; cells: string[]; hero?: boolean}[]; cellAt: number[][]; from?: number}> = ({rowsLabel, cols, cellAt, from = 0}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const actCol = cellAt.map((col) => col[0]).filter((t) => f >= t).length - 1;
  const cw = (BW - 160 - 18 * (cols.length - 1)) / cols.length;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fade(f, from, 6)}}>
      {rowsLabel.map((r, j) => <div key={j} style={{position: 'absolute', left: 0, width: 140, top: 330 + j * 230, textAlign: 'right', fontSize: 30, color: c.sub}}>{r}</div>)}
      {cols.map((col, i) => (
        <div key={i} style={{position: 'absolute', left: 160 + i * (cw + 18), width: cw, top: 40, height: 900, borderRadius: 6, boxSizing: 'border-box', background: col.hero ? 'rgba(226,184,98,.08)' : '#22201C', border: col.hero ? `2px solid ${c.accent}` : actCol === i ? '2px solid #fff' : '1px solid rgba(255,255,255,.06)', opacity: actCol >= 0 && actCol !== i && !col.hero ? 0.5 : 1, boxShadow: col.hero && actCol === i ? '0 0 30px rgba(226,184,98,.4)' : 'none'}}>
          <div style={{textAlign: 'center', marginTop: 60, fontSize: 30, color: col.hero ? c.accent : c.ink}}>{col.name}</div>
          {col.cells.map((cell, j) => f < cellAt[i][j] ? null : (
            <div key={j} style={{position: 'absolute', left: 10, right: 10, top: 250 + j * 230, textAlign: 'center', fontSize: cell.length <= 4 && col.hero ? 64 : 32, fontFamily: cell.length <= 4 && col.hero ? font.tall : font.body, fontWeight: cell.length <= 4 && col.hero ? 400 : 900, color: col.hero ? c.accent : c.ink, borderTop: j ? '1px solid rgba(255,255,255,.08)' : undefined, paddingTop: 40, ...fadeRise(f, cellAt[i][j], 5, 8)}}>{cell}</div>
          ))}
        </div>
      ))}
    </div>
  );
};

/** barChartH：纸质横向条形图。空卡先停，每行跟口播：名称 → 条生长 8 帧 → 数值；主角行金色并圈出。 */
export const BarChartH: React.FC<{title: string; unit?: string; rows: {name: string; value: number; label?: string; hero?: boolean}[]; at: number[]; from?: number; note?: string; heroNote?: string; y?: number}> = ({title, unit, rows, at, from = 0, note, heroNote = '最低', y = 60}) => {
  const f = useCurrentFrame();
  const max = Math.max(...rows.map((r) => r.value));
  const p0 = prog(f, from, 11);
  return (
    <div style={{position: 'absolute', left: 15, right: 15, top: y, height: 140 + rows.length * 89 + 70, background: '#F3EFE8', color: '#111', borderRadius: 6, boxShadow: '0 12px 40px rgba(0,0,0,.6)', opacity: p0, transform: `perspective(1600px) rotateY(${-35 + 33 * p0}deg) translateX(${300 * (1 - p0)}px)`}}>
      <div style={{position: 'absolute', left: 40, top: 40, fontSize: 44}}>{title}</div>
      {unit ? <div style={{position: 'absolute', right: 40, top: 56, fontSize: 24, fontWeight: 500, color: '#777'}}>{unit}</div> : null}
      <div style={{position: 'absolute', left: 40, right: 40, top: 108, height: 3, background: '#111'}} />
      {rows.map((r, i) => {
        const g = prog(f, at[i] + 3, 8);
        return f < at[i] ? null : (
          <div key={i} style={{position: 'absolute', left: 40, right: 40, top: 130 + i * 89, height: 89, borderBottom: '1px solid #DDD6CA', display: 'flex', alignItems: 'center'}}>
            <span style={{width: 340, fontSize: 30, opacity: fade(f, at[i], 3)}}>{r.name}</span>
            <span style={{height: 28, width: (r.value / max) * 365 * g, background: r.hero ? '#C99B45' : '#111'}} />
            <span style={{marginLeft: 14, fontSize: 38, fontFamily: font.tall, fontWeight: 400, color: r.hero ? '#D96B3A' : '#111', opacity: g, position: 'relative'}}>
              {r.label ?? r.value}
              {r.hero ? <svg width={150} height={76} style={{position: 'absolute', left: -32, top: -14, overflow: 'visible'}}><ellipse cx={72} cy={38} rx={70} ry={34} fill="none" stroke="#D5372C" strokeWidth={4} strokeDasharray={340} strokeDashoffset={340 * (1 - prog(f, at[i] + 20, 8))} transform="rotate(-4 72 38)" /></svg> : null}
            </span>
            {r.hero ? <span style={{marginLeft: 54, fontSize: 26, color: '#D5372C', opacity: fade(f, at[i] + 26, 4)}}>{heroNote}</span> : null}
          </div>
        );
      })}
      {note ? <div style={{position: 'absolute', left: 40, bottom: 22, fontSize: 22, fontWeight: 500, color: '#777'}}>{note}</div> : null}
    </div>
  );
};

/** columnChart：竖柱图。各柱跟口播长出（10–12 帧），主角柱金色带辉光，数值放大。 */
export const ColumnChart: React.FC<{title: string; note?: string; cols: {name: string; value: number; label?: string; hero?: boolean}[]; at: number[]; from?: number; source?: string}> = ({title, note, cols, at, from = 0, source}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const max = Math.max(...cols.map((k) => k.value)), base = 760, H = 520, dx = BW / cols.length;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fade(f, from, 6)}}>
      <div style={{position: 'absolute', left: 0, top: 70, fontSize: 44}}>{title}{note ? <span style={{fontSize: 22, fontWeight: 500, color: c.sub, marginLeft: 20}}>{note}</span> : null}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 138, height: 2, background: '#9C804D'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: base, height: 2, background: 'rgba(255,255,255,.25)'}} />
      {cols.map((k, i) => {
        if (f < at[i]) return null;
        const g = prog(f, at[i], 11), h = (k.value / max) * H * g;
        return (
          <div key={i} style={{position: 'absolute', left: i * dx, width: dx, top: 0, height: BW}}>
            <div style={{position: 'absolute', left: dx / 2 - 43, width: 86, top: base - h, height: h, background: k.hero ? 'linear-gradient(#E6C27F,#B08A3E)' : 'linear-gradient(#8A7F73,#4A443D)', boxShadow: k.hero ? '0 0 30px rgba(226,184,98,.5)' : 'none'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: base - h - (k.hero ? 66 : 50), textAlign: 'center', fontFamily: font.tall, fontWeight: 400, fontSize: k.hero ? 48 : 32, color: k.hero ? c.accent : c.ink, opacity: g}}>{k.label ?? k.value}</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: base + 16, textAlign: 'center', fontSize: 26, color: k.hero ? c.accent : c.sub}}>{k.name}</div>
          </div>
        );
      })}
      {source ? <div style={{position: 'absolute', left: 0, top: base + 80, fontSize: 20, fontWeight: 400, color: c.mute}}>{source}</div> : null}
    </div>
  );
};

/** stackedBar：分段堆叠条（金额构成）。空槽先在，每段跟口播生长 10 帧；标签上下交错；当前段带亮边。 */
export const StackedBar: React.FC<{segs: {name: string; value: number; label: string}[]; total: number; at: number[]; y?: number}> = ({segs, total, at, y = 520}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const cols = ['#E2B862', '#C99B45', '#B08433', '#7D6A45', '#5E5238'];
  const act = at.filter((t) => f >= t).length - 1;
  let acc = 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 110, border: '1px solid #9C804D', background: '#12100C', boxSizing: 'border-box'}}>
      {segs.map((s, i) => {
        const x = (acc / total) * BW, w = (s.value / total) * BW; acc += s.value;
        if (f < at[i]) return null;
        const g = prog(f, at[i], 10), up = i % 2 === 1;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x, top: 0, height: 108, width: w * g, background: cols[i % cols.length], boxSizing: 'border-box', border: i === act ? '2px solid #F3D48F' : 'none', boxShadow: i === act ? '0 0 20px rgba(226,184,98,.5)' : 'none'}} />
            <div style={{position: 'absolute', left: x + w / 2 - 150, width: 300, top: up ? -130 : 130, textAlign: 'center', ...fadeRise(f, at[i] + 4, 5, 8)}}>
              <div style={{fontSize: 34}}>{s.name}</div>
              <div style={{fontFamily: font.tall, fontWeight: 400, fontSize: 50, color: c.accent}}>{s.label}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** hubMap：关系图（人物关系网 / 投资方）。中心徽章 + 分组成员；每念到一家：卡淡入 → 连线 6 帧画到中心。 */
export const HubMap: React.FC<{center: string; pill?: string; groups: {title: string; members: {name: string; sub?: string; at: number}[]}[]; from?: number}> = ({center, pill, groups, from = 0}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const cx = BW / 2, cy = 470;
  const pos = (gi: number, mi: number, n: number) => {
    const top = gi === 0 ? 150 : gi === 1 ? 640 : 860;
    return {x: n <= 2 ? (mi === 0 ? 20 : 500) : 20 + mi * (BW - 40) / n, y: top + (n > 2 ? 0 : 0), w: n <= 2 ? 440 : (BW - 40) / n - 14};
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fade(f, from, 6)}}>
      {pill ? <div style={{position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center'}}><span style={{background: '#0B0A08', border: `1px solid ${c.accent}`, padding: '8px 24px', borderRadius: 30, fontSize: 26}}><HL text={pill} /></span></div> : null}
      <svg width={BW} height={990} style={{position: 'absolute'}}>
        {groups.flatMap((g, gi) => g.members.map((m, mi) => { const p = pos(gi, mi, g.members.length), d = prog(f, m.at + 4, 6); const x1 = p.x + p.w / 2, y1 = p.y + (gi === 0 ? 86 : 0); return f >= m.at ? <line key={`${gi}-${mi}`} x1={x1} y1={y1} x2={x1 + (cx - x1) * d} y2={y1 + (cy + (gi === 0 ? -40 : 40) - y1) * d} stroke={c.accent} strokeWidth={3} /> : null; }))}
      </svg>
      <div style={{position: 'absolute', left: cx - 130, top: cy - 44, width: 260, height: 88, borderRadius: 8, background: '#fff', color: '#111', fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,.5)'}}>{center}</div>
      {groups.map((g, gi) => {
        const done = g.members.every((m) => f >= m.at + 40) && groups[gi + 1]?.members.some((m) => f >= m.at);
        return (
          <div key={gi} style={{opacity: done ? 0.6 : 1}}>
            <div style={{position: 'absolute', left: 20, top: pos(gi, 0, g.members.length).y - 62, display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, color: c.accent, opacity: fade(f, from + gi * 6, 5)}}><i style={{width: 28, height: 28, background: c.accent, color: '#111', fontSize: 20, fontStyle: 'normal', textAlign: 'center', lineHeight: '28px'}}>{gi + 1}</i>{g.title}</div>
            {g.members.map((m, mi) => { const p = pos(gi, mi, g.members.length); return f < m.at ? null : (
              <div key={mi} style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: 86, borderRadius: 8, background: '#22201C', border: `2px solid ${f < m.at + 30 ? c.accent : 'rgba(255,255,255,.1)'}`, boxSizing: 'border-box', padding: '0 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', ...fadeRise(f, m.at, 5, 8)}}>
                <div style={{fontSize: p.w < 300 ? 28 : 36}}>{m.name}</div>{m.sub ? <div style={{fontSize: 20, fontWeight: 500, color: c.sub}}>{m.sub}</div> : null}
              </div>
            ); })}
          </div>
        );
      })}
    </div>
  );
};

/** waffleShare：华夫格份额图。金格 20 帧填完，其余分批；大数字最后落（晚于口播 ≈0.2s，作为这一屏的落点）。 */
export const WaffleShare: React.FC<{title: string; hero: {name: string; pct: number}; others: {name: string; pct: number}[]; at: number; legendAt?: number; note?: string}> = ({title, hero, others, at, legendAt, note}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const greys = ['#8A7F73', '#6E655B', '#575048', '#433E38'];
  const lit = prog(f, at, 20) * hero.pct;
  const la = legendAt ?? at + 22;
  let acc = hero.pct;
  const owner = (i: number) => { if (i < lit) return c.accent; let a = hero.pct; for (let k = 0; k < others.length; k++) { a += others[k].pct; if (i < a) return f >= la + k * 6 ? greys[k % 4] : '#2A2722'; } return '#2A2722'; };
  void acc;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 0, top: 150, fontSize: 44}}>{title}</div>
      <div style={{position: 'absolute', left: 50, top: 255, display: 'grid', gridTemplateColumns: 'repeat(10, 42px)', gap: 5}}>
        {Array.from({length: 100}, (_, i) => <i key={i} style={{width: 42, height: 42, borderRadius: 3, background: owner(i)}} />)}
      </div>
      <div style={{position: 'absolute', left: 570, top: 270}}>
        <div style={{fontSize: 40, color: c.accent}}>{hero.name}</div>
        <div style={{fontFamily: font.tall, fontWeight: 400, fontSize: 120, color: c.accent, opacity: fade(f, at + 26, 4)}}>{hero.pct}%</div>
        {others.map((o, k) => <div key={k} style={{display: 'flex', alignItems: 'center', gap: 14, height: 52, fontSize: 30, width: 380, ...fadeRise(f, la + k * 6, 5, 6)}}><i style={{width: 14, height: 14, background: greys[k % 4]}} /><span style={{flex: 1}}>{o.name}</span><span>{o.pct}%</span></div>)}
      </div>
      {note ? <div style={{position: 'absolute', left: 0, top: 770, fontSize: 20, fontWeight: 400, color: c.mute}}>{note}</div> : null}
    </div>
  );
};

/** lineChartCard：折线图卡（走势）。线 draw-on；背后垫压暗的实拍；末端标数值；可叠一个巨大的涨跌幅数字压在线上。 */
export const LineChartCard: React.FC<{title: string; sub?: string; data: number[]; xLabels?: string[]; color?: 'red' | 'gold'; at?: number; dur?: number; big?: {text: string; at: number}; source: string; backdrop?: Img; endLabel?: string; y?: number; h?: number}> = ({title, sub, data, xLabels = [], color = 'red', at = 0, dur = 50, big, source, backdrop, endLabel, y = 60, h = 760}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const col = color === 'red' ? c.neg : c.accent;
  const W = BW - 150, H = h - 300, lo = Math.min(...data), hi = Math.max(...data), pad = (hi - lo) * 0.12;
  const X = (i: number) => 100 + (i / (data.length - 1)) * W, Y = (v: number) => 170 + H - ((v - lo + pad) / (hi - lo + 2 * pad)) * H;
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const p = prog(f, at + 6, dur, easeInOut), len = 4000;
  const ei = Math.min(data.length - 1, p * (data.length - 1)), e0 = Math.floor(ei), e1 = Math.min(data.length - 1, e0 + 1);
  const ex = X(ei), ey = Y(data[e0] + (data[e1] - data[e0]) * (ei - e0));
  const tilt = big ? prog(f, big.at, 10, easeInOut) : 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, height: h, borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(140,170,255,.35)', background: 'rgba(12,14,20,.82)', ...fadeRise(f, at, 8, 0), transform: `perspective(1800px) rotateY(${-7 * tilt}deg) rotateX(${3 * tilt}deg)`}}>
      {backdrop ? <div style={{position: 'absolute', inset: 0, opacity: 0.22, filter: 'blur(6px)'}}><Shot {...backdrop} /></div> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 36, textAlign: 'center', fontFamily: font.display, fontWeight: 400, fontSize: 44, letterSpacing: 6, color: col}}>{title}</div>
      {sub ? <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', fontSize: 18, letterSpacing: 5, fontWeight: 700, color: 'rgba(255,255,255,.5)'}}>{sub}</div> : null}
      <svg width={BW} height={h} style={{position: 'absolute'}}>
        {[0, 1, 2, 3, 4].map((k) => { const v = lo + ((hi - lo) * k) / 4; return <g key={k}><line x1={100} x2={100 + W} y1={Y(v)} y2={Y(v)} stroke="rgba(255,255,255,.07)" /><text x={84} y={Y(v) + 7} textAnchor="end" fill="rgba(255,255,255,.55)" fontSize={20} fontFamily={font.mono}>{Math.round(v)}</text></g>; })}
        <line x1={100} x2={100} y1={170} y2={170 + H} stroke="rgba(255,255,255,.3)" /><line x1={100} x2={100 + W} y1={170 + H} y2={170 + H} stroke="rgba(255,255,255,.3)" />
        <path d={`${d} L${X(data.length - 1)},${170 + H} L100,${170 + H} Z`} fill={col} opacity={0.16 * p} />
        <path d={d} fill="none" stroke={col} strokeWidth={4} strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} pathLength={len} style={{filter: `drop-shadow(0 0 8px ${col})`}} />
        {p > 0 ? <circle cx={ex} cy={ey} r={7} fill="#fff" stroke={col} strokeWidth={3} /> : null}
        {xLabels.map((t, i) => <text key={i} x={100 + (i / Math.max(1, xLabels.length - 1)) * W} y={170 + H + 34} textAnchor="middle" fill="rgba(255,255,255,.55)" fontSize={20} fontFamily={font.body}>{t}</text>)}
        {endLabel && p >= 1 ? <text x={ex - 12} y={ey - 18} textAnchor="end" fill={col} fontSize={30} fontFamily={font.tall}>{endLabel}</text> : null}
      </svg>
      {big && f >= big.at ? <div style={{position: 'absolute', left: 0, right: 0, top: 170 + H * 0.2, textAlign: 'center', fontFamily: font.tall, fontWeight: 400, fontSize: 190, color: col, textShadow: `0 0 40px ${col}`, ...fadeRise(f, big.at, 5, 0)}}>{big.text}</div> : null}
      <div style={{position: 'absolute', right: 24, bottom: 16, fontSize: 16, fontStyle: 'italic', fontWeight: 400, color: 'rgba(255,255,255,.45)'}}>{source}</div>
    </div>
  );
};

/** rankHeroCard：榜单条目模板。英雄图 → 徽章 → 打字机项目名+下划线 → 数字滚动 → 定位句 chip（绑口播）。 */
export const RankHeroCard: React.FC<{rank: number; rankZh?: string; name: string; metric: {label: string; value: number; prefix?: string; total?: string}; repo?: string; tagline: {text: string; at: number}; hero?: Img; at?: number}> = ({rank, rankZh, name, metric, repo, tagline, hero, at = 0}) => {
  const f = useCurrentFrame();
  const {c} = useStage();
  const z = prog(f, at, 10, easeInOut);
  const chars = Math.max(0, Math.min(name.length, f - at - 19));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 0, top: 100, width: BW, height: 540, borderRadius: 10, overflow: 'hidden', transformOrigin: '20% 30%', transform: `scale(${0.34 + 0.66 * z})`, border: z < 1 ? `4px solid ${c.accent}` : 'none', boxSizing: 'border-box'}}>
        <Shot {...hero} seed={name} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(transparent 55%, #000 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 520, display: 'flex', alignItems: 'center', gap: 18, opacity: fade(f, at + 15, 2)}}>
        <span style={{background: c.accent, color: '#111', fontSize: 40, padding: '2px 16px', borderRadius: 4}}>No.{rank}</span><span style={{fontSize: 36, color: '#B7B1A5'}}>{rankZh}</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 606, fontFamily: font.display, fontWeight: 400, fontSize: 88, whiteSpace: 'nowrap'}}>{name.slice(0, chars)}</div>
      <div style={{position: 'absolute', left: 0, top: 718, height: 6, width: 220 * prog(f, at + 19, 10), background: c.accent}} />
      <div style={{position: 'absolute', left: 0, top: 752, display: 'flex', alignItems: 'baseline', gap: 16, opacity: fade(f, at + 29, 4)}}>
        <span style={{fontSize: 34, color: c.sub}}>{metric.label}</span><span style={{color: c.accent, fontSize: 60}}>★</span>
        <CountNumber to={metric.value} at={at + 29} dur={30} prefix={metric.prefix ?? '+'} size={104} family={font.tall} />
        {metric.total ? <span style={{fontSize: 30}}>{metric.total}</span> : null}
      </div>
      {repo ? <div style={{position: 'absolute', left: 0, top: 872, fontFamily: font.mono, fontWeight: 400, fontSize: 30, color: '#A9A49A', opacity: fade(f, at + 29, 4)}}>{repo}</div> : null}
      {f >= tagline.at ? <div style={{position: 'absolute', left: 0, top: 920, height: 68, lineHeight: '68px', padding: '0 26px', borderLeft: `4px solid ${c.accent}`, background: 'rgba(10,8,6,.85)', fontSize: 40, ...fadeRise(f, tagline.at, 6, 14)}}>{tagline.text}</div> : null}
      <span style={{display: 'none'}}>{random('x')}</span>
    </div>
  );
};
