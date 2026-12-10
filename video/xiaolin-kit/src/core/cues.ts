import type {Cue} from '../ui/Subtitle';

/** 解析 "秒\t文本" 的 TSV（docs/xiaolin-style/audio/transcript.tsv 的格式）。 */
export const parseTsv = (tsv: string): Cue[] =>
  tsv.split('\n').map((l) => l.split('\t')).filter((a) => a.length >= 2 && !a.includes('EVENT')).map((a) => ({start: parseFloat(a[0]), text: a[a.length - 1]}));

/**
 * 找到关键词被说出的帧，并按规范提前 leadMs（默认 150ms，目标区间 0–250ms）。
 * 句内位置按字数线性估计；有逐字时间戳时请直接用逐字时间。
 */
export const frameOf = (cues: Cue[], keyword: string, opts: {fps?: number; leadMs?: number; nth?: number} = {}) => {
  const {fps = 30, leadMs = 150, nth = 0} = opts;
  const hits = cues.map((c, i) => ({c, i, k: c.text.indexOf(keyword)})).filter((h) => h.k >= 0);
  const h = hits[nth];
  if (!h) throw new Error(`口播稿里找不到关键词：${keyword}`);
  const end = h.c.end ?? cues[h.i + 1]?.start ?? h.c.start + h.c.text.length * 0.16;
  const t = h.c.start + ((end - h.c.start) * h.k) / Math.max(1, h.c.text.length);
  return Math.max(0, Math.round((t - leadMs / 1000) * fps));
};
