// 设计令牌。数值来自 docs/xiaolin-style/README.md 第 3 节。
export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const color = {
  boardBg: '#121212',
  chartDarkBg: '#0a0a0a',
  paper: '#ffffff',
  paperGrey: '#e9e9e9',
  grid: 'rgba(0,0,0,0.06)',
  ink: '#1b1b1f',
  // 通用高亮（"当前在讲"）
  limeTop: '#f8fbd1',
  limeBottom: '#d9db89',
  limeText: '#74773d',
  // 国家金卡
  goldLit: '#f1f0b8',
  goldLitCenter: '#fbfad2',
  goldTextA: '#f6e7a0',
  goldTextB: '#b8913a',
  goldTextLit: '#a8862a',
  cardDark: '#0d0d0d',
  // 低饱和主色
  purple: '#4a2a5c',
  wine: '#6a2a30',
  navy: '#2d3a66',
  green: '#2f4a3c',
  olive: '#8a8f45',
  magenta: '#b0245a',
  red: '#d63a3a',
  rose: '#c2185b',
  pink: '#f4a7c0',
  orange: '#e8a23a',
  teal: '#3aa79a',
  blue: '#3b6fd8',
  iceA: '#d5e6ee',
  iceB: '#a6c6d3',
  iceStroke: '#2f3f7a',
  iceText: '#344073',
  grey: '#6f6f6f',
  white: '#ffffff',
} as const;

export const series = ['#c2185b', '#e8a23a', '#4caf50', '#3b6fd8', '#7e57c2', '#3aa79a', '#d63a3a'];

export const font = {
  // 标题/字幕：宽体切角黑体的替身。换成你有授权的字体（优设标题黑/钉钉进步体等）只需改这里。
  display: '"ZCOOL QingKe HuangYou", "Noto Sans SC", sans-serif',
  body: '"Noto Sans SC", sans-serif',
  brush: '"Ma Shan Zheng", "Noto Sans SC", serif',
  number: '"Oswald", "Noto Sans SC", sans-serif',
  axis: '"Orbitron", "Noto Sans SC", sans-serif',
} as const;

export const limeGradient = `linear-gradient(180deg, ${color.limeTop}, ${color.limeBottom})`;
export const skew = 'skewX(-10deg)';
export const sec = (s: number) => Math.round(s * FPS);
