// 音效母题。规范第 6.3 节：重要入场 = 高频层 + 低频层，并提前 0.1–0.2s 起音；同类组件固定同一音色。
import React, {createContext, useContext} from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

export type SfxName = 'whoosh' | 'whooshHigh' | 'impact' | 'subBoom' | 'pop' | 'tick' | 'chime' | 'bellHigh' | 'riser' | 'stamp' | 'sparkle' | 'beep';

/** 全局开关与总音量。<SfxConfig enabled={false}> 可整体静音；dir 可换成你自己的音效包目录。 */
const Ctx = createContext({enabled: true, volume: 1, dir: 'sfx'});
export const SfxConfig: React.FC<{enabled?: boolean; volume?: number; dir?: string; children: React.ReactNode}> = ({enabled = true, volume = 1, dir = 'sfx', children}) => (
  <Ctx.Provider value={{enabled, volume, dir}}>{children}</Ctx.Provider>
);

export const Sfx: React.FC<{name: SfxName; at?: number; volume?: number; lead?: number}> = ({name, at = 0, volume = 0.5, lead = 0}) => {
  const c = useContext(Ctx);
  if (!c.enabled) return null;
  return (
    <Sequence from={Math.max(0, at - lead)} layout="none" name={`sfx:${name}`}>
      <Audio src={staticFile(`${c.dir}/${name}.mp3`)} volume={volume * c.volume} />
    </Sequence>
  );
};

type Layer = {name: SfxName; volume: number; lead?: number};
/** 组件类型 → 固定音色。 */
export const motifs = {
  chartIn: [{name: 'whoosh', volume: 0.45, lead: 5}, {name: 'impact', volume: 0.4, lead: 2}],
  tagIn: [{name: 'whooshHigh', volume: 0.4}, {name: 'impact', volume: 0.22}],
  keyword: [{name: 'chime', volume: 0.45}],
  cardPop: [{name: 'pop', volume: 0.35}],
  tick: [{name: 'tick', volume: 0.25}],
  interstitial: [{name: 'riser', volume: 0.35, lead: 24}, {name: 'chime', volume: 0.55}],
  countryTitle: [{name: 'bellHigh', volume: 0.5}, {name: 'impact', volume: 0.45}],
  numberLand: [{name: 'riser', volume: 0.3, lead: 12}, {name: 'subBoom', volume: 0.4}],
  quote: [{name: 'chime', volume: 0.35}],
  boardIn: [{name: 'subBoom', volume: 0.5, lead: 4}],
  stamp: [{name: 'stamp', volume: 0.6}, {name: 'subBoom', volume: 0.3}],
  node: [{name: 'chime', volume: 0.35}, {name: 'subBoom', volume: 0.3}],
  headline: [{name: 'whooshHigh', volume: 0.4}, {name: 'impact', volume: 0.2}],
  finale: [{name: 'riser', volume: 0.35, lead: 20}, {name: 'sparkle', volume: 0.45}, {name: 'impact', volume: 0.35}],
  whip: [{name: 'whoosh', volume: 0.3, lead: 3}],
  colorBars: [{name: 'beep', volume: 0.35}],
} satisfies Record<string, Layer[]>;
export type MotifName = keyof typeof motifs;

export const Motif: React.FC<{name: MotifName; at?: number; volume?: number}> = ({name, at = 0, volume = 1}) => (
  <>
    {(motifs[name] as Layer[]).map((l, i) => (
      <Sfx key={i} name={l.name} at={at} lead={l.lead} volume={l.volume * volume} />
    ))}
  </>
);
