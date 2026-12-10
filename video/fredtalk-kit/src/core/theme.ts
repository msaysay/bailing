// 设计令牌。数值来自 docs/fredtalk-style 的逐帧实测。
export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

/** 两套皮肤：studio = 白/墨黑 + 单一紫（讲方法、教程、盘点）；finance = 黑 + 金 + 红（无人出镜财经/热点）。 */
export const skins = {
  studio: {
    light: {bg: '#FFFFFF', ink: '#1A1A18', sub: '#727176', mute: '#A3A2A8', slot: '#D9D8DD', chip: '#F3F3F5', panel: '#FFFFFF', accent: '#8655EC', onAccent: '#FFFFFF'},
    dark: {bg: '#18181A', ink: '#FFFFFF', sub: '#B9B8BF', mute: '#6B6B70', slot: '#3A393F', chip: '#26252A', panel: '#26252A', accent: '#D7BEFF', onAccent: '#18181A'},
    neg: '#E0565B',
  },
  finance: {
    light: {bg: '#F4EFE4', ink: '#14120E', sub: '#6E675A', mute: '#A49C8C', slot: '#D8D0BF', chip: '#E9E2D3', panel: '#FFFFFF', accent: '#B8862B', onAccent: '#FFFFFF'},
    dark: {bg: '#0B0A09', ink: '#F4EFE4', sub: '#A8A090', mute: '#5E584D', slot: '#2A2721', chip: '#17150F', panel: '#12100C', accent: '#E8B954', onAccent: '#0B0A09'},
    neg: '#F0503C',
  },
} as const;
export type SkinName = keyof typeof skins;
export type Tone = 'light' | 'dark';
export type Palette = {bg: string; ink: string; sub: string; mute: string; slot: string; chip: string; panel: string; accent: string; onAccent: string; neg: string};

export const font = {
  /** 展示体：大标题/章节名/大数字。原片更接近「阿里妈妈数黑体」，这里用同为免费商用的优设标题黑；换字体只改这一行。 */
  display: '"YouSheBiaoTiHei", "Alimama ShuHeiTi", "Noto Sans SC", sans-serif',
  /** 正文粗黑：标签、列表、卡片内文字 */
  body: '"Noto Sans SC", "PingFang SC", sans-serif',
  /** 字幕：得意黑（窄、斜） */
  caption: '"Smiley Sans", "Noto Sans SC", sans-serif',
  /** 等宽：序号、路径、时刻、来源注 */
  mono: '"JetBrains Mono", "Noto Sans SC", monospace',
  /** 窄高数字（财经大数字） */
  tall: '"Anton", "YouSheBiaoTiHei", sans-serif',
};

/** 画幅。横屏 1920×1080；竖屏 1080×1920。组件用 useVideoConfig 读取，不写死。 */
export const safe = {
  landscape: {x: 150, top: 90, captionTop: 930},
  portrait: {x: 64, top: 200, captionTop: 1290},
};
export const radius = {card: 24, panel: 20, shot: 14, caption: 16};
export const shadow = {card: '0 20px 60px rgba(0,0,0,0.10)', pill: '0 12px 24px rgba(0,0,0,0.25)'};
