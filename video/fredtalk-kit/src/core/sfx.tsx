// 音效层。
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
/** 音效母题。拆解结论：音效很稀（≈每 10–15 秒一次），只给章节切换和重点落点；普通入场一律无声。 */
export const motifs = {
  chapter: [{name: 'whoosh', volume: 0.3, lead: 4}, {name: 'subBoom', volume: 0.35}],
  keyword: [{name: 'chime', volume: 0.3}],
  number: [{name: 'tick', volume: 0.2}],
  stamp: [{name: 'stamp', volume: 0.5}, {name: 'subBoom', volume: 0.25}],
  check: [{name: 'pop', volume: 0.25}],
  end: [{name: 'riser', volume: 0.25, lead: 20}, {name: 'impact', volume: 0.3}],
} satisfies Record<string, Layer[]>;
export type MotifName = keyof typeof motifs;

export const Motif: React.FC<{name: MotifName; at?: number; volume?: number}> = ({name, at = 0, volume = 1}) => (
  <>
    {(motifs[name] as Layer[]).map((l, i) => (
      <Sfx key={i} name={l.name} at={at} lead={l.lead} volume={l.volume * volume} />
    ))}
  </>
);
