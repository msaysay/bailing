// 声画对齐的核心：所有元素的入场帧都从"逐词时间戳"里取，而不是手写帧号或吸附鼓点。
// 拆解结论：FredTalk 的画面事件 72–85% 落在某个词起点 ±100ms 内（中位偏差 40–53ms），与 BGM 节拍无关。
// words.json 用 ElevenLabs STT / TTS-with-timestamps 的格式：[{text,start,end,type}]，scripts/voice.mjs 会生成。
import {FPS} from './theme';

export type Word = {text: string; start: number; end: number; type?: string};
export type Line = {text: string; from: number; to: number};

const clean = (s: string) => s.replace(/[\s，。！？、,.!?：:；;"'“”‘’（）()《》·\-—…]/g, '').toLowerCase();

const index = (words: Word[]) => {
  const ws = words.filter((w) => w.type !== 'spacing' && clean(w.text));
  let text = '';
  const map: number[] = []; // 字符下标 → 词下标
  ws.forEach((w, i) => {
    const c = clean(w.text);
    text += c;
    for (let k = 0; k < c.length; k++) map.push(i);
  });
  return {ws, text, map};
};

/**
 * 取口播里某个短语"开口那一刻"的帧号。
 * @param phrase 口播原文里的一小段（忽略标点/空格/大小写）
 * @param opts.nth 第几次出现（从 0 起）；opts.after 只在该帧之后找；opts.lead 提前几帧（默认 0：与词起点同帧）；
 *             opts.edge 'start' 短语开头 | 'end' 短语说完那一刻（揭晓/盖章类用 end）
 */
export const cueFrame = (
  words: Word[],
  phrase: string,
  opts: {nth?: number; after?: number; lead?: number; edge?: 'start' | 'end'} = {},
): number => {
  const {ws, text, map} = index(words);
  const p = clean(phrase);
  let from = 0;
  if (opts.after != null) {
    const wi = ws.findIndex((w) => w.start * FPS >= opts.after!);
    from = wi < 0 ? text.length : map.indexOf(wi);
  }
  let pos = -1;
  for (let n = 0; n <= (opts.nth ?? 0); n++) {
    pos = text.indexOf(p, n === 0 ? from : pos + 1);
    if (pos < 0) throw new Error(`cueFrame: 口播里找不到「${phrase}」(第 ${n} 次)。检查稿子和 words.json 是否一致。`);
  }
  const w = opts.edge === 'end' ? ws[map[pos + p.length - 1]] : ws[map[pos]];
  const t = opts.edge === 'end' ? w.end : w.start;
  return Math.max(0, Math.round(t * FPS) - (opts.lead ?? 0));
};

/** 批量取帧：cues(words, {a:'短语', b:['短语', {nth:1}]}) → {a:帧, b:帧}，并保证按书写顺序向后查找。 */
export const cues = <K extends string>(
  words: Word[],
  spec: Record<K, string | [string, Parameters<typeof cueFrame>[2]]>,
): Record<K, number> => {
  const out = {} as Record<K, number>;
  let last = 0;
  for (const k of Object.keys(spec) as K[]) {
    const v = spec[k];
    const [phrase, o] = typeof v === 'string' ? [v, {}] : v;
    out[k] = cueFrame(words, phrase, {after: last, ...o});
    last = out[k];
  }
  return out;
};

/**
 * 把逐词时间戳切成字幕行。规则来自拆解：单行、不折行、每行 ≤ maxChars 个字，
 * 在标点或 ≥ gap 秒的停顿处断行，行首帧 = 该行第一个词的起点（不提前不延后），行尾留到下一行开始或停顿 hold 秒。
 */
export const toLines = (words: Word[], opts: {maxChars?: number; gap?: number; hold?: number} = {}): Line[] => {
  const {maxChars = 16, gap = 0.35, hold = 0.25} = opts;
  const ws = words.filter((w) => w.type !== 'spacing' && w.type !== 'audio_event');
  const lines: Line[] = [];
  let cur: Word[] = [];
  const width = (s: string) => [...s].reduce((n, ch) => n + (/[\x00-\xff]/.test(ch) ? 0.5 : 1), 0);
  const flush = () => {
    if (!cur.length) return;
    const text = cur.map((w) => w.text).join('').replace(/[，。！？、,!?；;：:]+$/g, '').replace(/[，、,]/g, ' ').trim();
    if (text) lines.push({text, from: Math.round(cur[0].start * FPS), to: Math.round((cur[cur.length - 1].end + hold) * FPS)});
    cur = [];
  };
  ws.forEach((w, i) => {
    const txt = cur.map((x) => x.text).join('');
    if (cur.length && width(txt + w.text) > maxChars) flush();
    cur.push(w);
    const next = ws[i + 1];
    const punct = /[。！？!?；;]$/.test(w.text) || (/[，,、：:]$/.test(w.text) && width(cur.map((x) => x.text).join('')) >= maxChars * 0.45);
    if (punct || (next && next.start - w.end > gap)) flush();
  });
  flush();
  for (let i = 0; i < lines.length - 1; i++) lines[i].to = Math.min(lines[i].to, lines[i + 1].from);
  return lines;
};

/** 配音总帧数（末词结束 + tail 秒）。 */
export const voiceFrames = (words: Word[], tail = 0.6) => Math.ceil((words[words.length - 1].end + tail) * FPS);
