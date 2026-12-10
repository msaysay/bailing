// 舞台：一组内容只用一个舞台（同一底色、同一工作台），舞台内只换内容。
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {skins, font, radius, type Palette, type SkinName, type Tone} from '../core/theme';
import {useFontsReady} from '../core/fonts';
import {prog, fade} from '../core/motion';

type Ctx = {skin: SkinName; tone: Tone; c: Palette};
const StageCtx = createContext<Ctx>({skin: 'studio', tone: 'light', c: {...skins.studio.light, neg: skins.studio.neg}});
export const useStage = () => useContext(StageCtx);
export const usePortrait = () => { const {width, height} = useVideoConfig(); return height > width; };

/** 素材槽：给 src 就放真图/真视频（卡片里只放真东西）；不给就画一张带标签的占位，方便先排版。 */
export const Shot: React.FC<{src?: string; video?: boolean; label?: string; seed?: string; style?: React.CSSProperties; fit?: 'cover' | 'contain'; startFrom?: number}> = ({src, video, label, seed = label ?? 'shot', style, fit = 'cover', startFrom}) => {
  const {c, tone} = useStage();
  const base: React.CSSProperties = {width: '100%', height: '100%', objectFit: fit, display: 'block'};
  if (src) return video ? <OffthreadVideo src={src} muted startFrom={startFrom} style={{...base, ...style}} /> : <Img src={src} style={{...base, ...style}} />;
  const h = Math.floor(random(seed) * 360), dark = random(seed + 'd') > 0.45;
  const bars = [0.72, 0.5, 0.86, 0.38];
  return (
    <div style={{...base, position: 'relative', overflow: 'hidden', background: dark ? `linear-gradient(135deg, hsl(${h} 22% 16%), hsl(${(h + 40) % 360} 26% 9%))` : `linear-gradient(135deg, hsl(${h} 30% 94%), hsl(${(h + 40) % 360} 26% 86%))`, ...style}}>
      <div style={{position: 'absolute', left: '8%', top: '12%', width: '34%', height: '9%', borderRadius: 4, background: dark ? 'rgba(255,255,255,.85)' : 'rgba(20,20,24,.85)'}} />
      {bars.map((w, i) => <div key={i} style={{position: 'absolute', left: '8%', top: `${30 + i * 13}%`, width: `${w * 46}%`, height: '5%', borderRadius: 3, background: dark ? 'rgba(255,255,255,.22)' : 'rgba(20,20,24,.16)'}} />)}
      <div style={{position: 'absolute', right: '7%', top: '26%', width: '32%', height: '52%', borderRadius: 6, background: `hsl(${(h + 200) % 360} 55% ${dark ? 62 : 58}%)`, opacity: 0.85}} />
      {label ? <div style={{position: 'absolute', left: '8%', bottom: '8%', fontFamily: font.mono, fontSize: 14, color: dark ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.45)'}}>{label}</div> : null}
      <div style={{display: 'none'}}>{c.bg}{tone}</div>
    </div>
  );
};

/**
 * Stage：整屏舞台。
 * tone='light'|'dark'；footage 给一段实拍就变成"模糊实拍台"（模糊 48px + 黑蒙版 60%，只当背景板）。
 * skin='finance' 时暗台自带极淡方格底纹 + 径向暗角。
 */
export const Stage: React.FC<{
  tone?: Tone; skin?: SkinName; footage?: string; footageIsVideo?: boolean; footageBlur?: number; footageDim?: number;
  enter?: 'cut' | 'dissolve'; children?: React.ReactNode;
}> = ({tone = 'light', skin = 'studio', footage, footageIsVideo, footageBlur = 48, footageDim = 0.6, enter = 'cut', children}) => {
  useFontsReady();
  const f = useCurrentFrame();
  const t: Tone = footage ? 'dark' : tone;
  const c: Palette = {...skins[skin][t], neg: skins[skin].neg};
  return (
    <StageCtx.Provider value={{skin, tone: t, c}}>
      <AbsoluteFill style={{background: c.bg, color: c.ink, fontFamily: font.body, fontWeight: 900, opacity: enter === 'dissolve' ? fade(f, 0, 14) : 1}}>
        {footage ? (
          <AbsoluteFill>
            <AbsoluteFill style={{filter: `blur(${footageBlur}px)`, transform: 'scale(1.12)'}}>
              <Shot src={footage} video={footageIsVideo} />
            </AbsoluteFill>
            <AbsoluteFill style={{background: `rgba(0,0,0,${footageDim})`}} />
          </AbsoluteFill>
        ) : null}
        {skin === 'finance' && t === 'dark' ? (
          <AbsoluteFill>
            {!footage ? <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.018) 1px, transparent 1px)', backgroundSize: '60px 60px'}} /> : null}
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,.55) 100%)'}} />
          </AbsoluteFill>
        ) : null}
        {children}
      </AbsoluteFill>
    </StageCtx.Provider>
  );
};

/** 全屏实拍（财经皮肤）：cover 铺满并压暗 45–60%，带 1.00→1.06 的慢推；一个镜头只用一次，1.5–3.5s。 */
export const FootageFull: React.FC<{src?: string; video?: boolean; dim?: number; label?: string; dur?: number}> = ({src, video, dim = 0.5, label, dur = 90}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${1 + 0.06 * Math.min(1, f / dur)})`}}><Shot src={src} video={video} label={label} seed={label} /></AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
    </AbsoluteFill>
  );
};

/** 上一层内容退后虚化（再在上面叠标题）。 */
export const PushBack: React.FC<{at: number; out?: number; children: React.ReactNode}> = ({at, out, children}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 7) - (out != null ? prog(f, out, 7) : 0);
  return <AbsoluteFill style={{filter: p > 0.01 ? `blur(${(p * 20).toFixed(1)}px)` : undefined, opacity: 1 - 0.65 * p}}>{children}</AbsoluteFill>;
};

/** 卡片容器 */
export const Card: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; dark?: boolean}> = ({style, children, dark}) => {
  const {c, tone, skin} = useStage();
  const isDark = dark ?? tone === 'dark';
  return (
    <div style={{borderRadius: skin === 'finance' ? 8 : radius.card, background: isDark ? c.panel : '#FFFFFF', color: isDark ? c.ink : '#1A1A18', overflow: 'hidden',
      boxShadow: isDark ? (skin === 'finance' ? '0 12px 40px rgba(0,0,0,.6)' : 'none') : '0 20px 60px rgba(0,0,0,0.10)',
      border: isDark && skin === 'finance' ? '1px solid rgba(255,255,255,.06)' : undefined, ...style}}>{children}</div>
  );
};
