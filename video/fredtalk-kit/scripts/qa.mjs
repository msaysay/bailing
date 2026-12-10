#!/usr/bin/env node
// 出片自检（7 道）。用法：node scripts/qa.mjs out/video.mp4 [--words public/voice/words.json] [--sheet out/qa]
// 依赖 ffmpeg/ffprobe。任何一道失败则退出码 1，并打印出问题的时间点，方便"哪段有问题只修哪段"。
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
if (!file) { console.error('用法: node scripts/qa.mjs <video.mp4> [--words words.json] [--sheet dir] [--fps 30] [--lufs -14]'); process.exit(2); }
const ff = (a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], {encoding: 'utf8', maxBuffer: 1 << 28}).stderr;
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], {encoding: 'utf8'}));
const v = probe.streams.find((s) => s.codec_type === 'video');
const a = probe.streams.find((s) => s.codec_type === 'audio');
const dur = +probe.format.duration;
const [fn, fd] = v.r_frame_rate.split('/').map(Number);
const fps = fn / fd;
const res = [];
const check = (name, ok, detail) => { res.push({name, ok, detail}); console.log(`${ok ? '✓' : '✗'} ${name}  ${detail}`); };

// 1 规格：分辨率 / 帧率 / 音轨
const wantFps = +opt('fps', 30);
check('1 规格', !!a && Math.abs(fps - wantFps) < 0.01 && [1080, 1920, 2160, 3840].includes(v.width),
  `${v.width}x${v.height} ${fps.toFixed(2)}fps ${a ? 'audio ' + a.codec_name : '无音轨'} ${dur.toFixed(1)}s`);

// 2 帧数：实际帧数 = 时长 × 帧率（丢帧/补帧会对不上）
const nb = +(v.nb_frames || 0) || Math.round(dur * fps);
check('2 帧数', Math.abs(nb - Math.round(+v.duration * fps || dur * fps)) <= 2, `${nb} 帧`);

// 3 黑屏：≥0.1s、99.5% 像素为黑的段（深色皮肤的稀疏文字帧不算；只剩字幕的空台靠每秒截图看）
const blackAll = [...ff(['-i', file, '-vf', 'blackdetect=d=0.1:pix_th=0.06:pic_th=0.995', '-an', '-f', 'null', '-']).matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
// 片尾 2 秒内的淡黑是设计，不算
const black = blackAll.filter(([s0]) => s0 < dur - 2).map(([s0, e0]) => `${s0.toFixed(2)}–${e0.toFixed(2)}s`);
check('3 黑屏', black.length === 0, black.length ? black.join(', ') : (blackAll.length ? '无（片尾淡黑除外）' : '无'));

// 4 闪帧：只存在 1–2 帧的画面（前后都是大幅跳变）。连闪两帧也要抓。
const sc = [...ff(['-i', file, '-vf', "select='gt(scene,0.30)',metadata=print:file=-", '-an', '-f', 'null', '-']).matchAll(/pts_time:([\d.]+)/g)].map((m) => +m[1]);
const out4 = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vf', "select='gt(scene,0.30)',metadata=print:file=-", '-an', '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 1 << 28}).stdout;
const cuts = [...out4.matchAll(/pts_time:([\d.]+)/g)].map((m) => +m[1]).concat(sc).sort((x, y) => x - y);
// 把相邻（间隔 ≤2.5 帧）的跳变归成一组：一组恰好 2 次 = 夹了 1–2 帧的闪帧；≥3 次连续跳变 = 擦除/快门类转场，放行
const flashes = []; const uniq = cuts.filter((t, i) => i === 0 || t - cuts[i - 1] > 1e-6);
for (let i = 0; i < uniq.length;) { let j = i; while (j + 1 < uniq.length && uniq[j + 1] - uniq[j] <= 2.5 / fps) j++; if (j - i === 1) flashes.push(`${uniq[i].toFixed(2)}s`); i = j + 1; }
check('4 闪帧', flashes.length === 0, flashes.length ? flashes.join(', ') : `无（${uniq.length} 次大幅跳变）`);

// 5 卡死：画面完全不动超过 N 秒（规则：每 4–6 秒必须有变化；>8s 判失败）
const maxStill = +opt('still', 8);
const fr = [...ff(['-i', file, '-vf', `freezedetect=n=0.001:d=${maxStill}`, '-an', '-f', 'null', '-']).matchAll(/freeze_start: ([\d.]+)/g)].map((m) => `${(+m[1]).toFixed(1)}s`);
check('5 静止过久', fr.length === 0, fr.length ? `>${maxStill}s 不动: ${fr.join(', ')}` : `无（阈值 ${maxStill}s）`);

// 6 响度：整体 LUFS、真峰值、静音段
if (a) {
  const eb = ff(['-i', file, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-']);
  const I = +(eb.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s)/) || [])[1];
  const peak = +(eb.match(/Peak:\s+(-?[\d.]+) dBFS(?![\s\S]*Peak:)/) || [])[1];
  const target = +opt('lufs', -14);
  const sil = [...ff(['-i', file, '-af', 'silencedetect=n=-50dB:d=1.5', '-vn', '-f', 'null', '-']).matchAll(/silence_start: ([\d.]+)/g)].map((m) => `${(+m[1]).toFixed(1)}s`);
  check('6 响度', Math.abs(I - target) <= 2.5 && peak <= -0.5 && sil.length === 0, `${I} LUFS（目标 ${target}±2.5） 峰值 ${peak} dBFS${sil.length ? ' 静音: ' + sil.join(',') : ''}`);
} else check('6 响度', false, '无音轨');

// 7 时长对齐：成片时长应 ≈ 配音时长（成片比配音短=被截断；尾巴超过 5s=多出空段）
const wp = opt('words');
if (wp && fs.existsSync(wp)) {
  const w = JSON.parse(fs.readFileSync(wp, 'utf8')); const ws = w.words || w; const end = ws[ws.length - 1].end;
  check('7 时长对齐', dur - end > -0.05 && dur - end < 5, `成片 ${dur.toFixed(2)}s / 配音 ${end.toFixed(2)}s`);
} else check('7 时长对齐', true, '跳过（未提供 --words）');

// 附：每秒一帧的总览图，交给人或看图模型检查"文字重叠 / 出框 / 假 UI / 复读标题"
const sheet = opt('sheet');
if (sheet) {
  fs.mkdirSync(sheet, {recursive: true});
  const land = v.width > v.height;
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', `fps=1,scale=${land ? 384 : 216}:-1,drawtext=text='%{pts\\:hms}':fontcolor=yellow:fontsize=16:box=1:boxcolor=black@0.6,tile=${land ? '6x6' : '10x4'}`, path.join(sheet, 'sheet_%02d.jpg')]);
  console.log(`· 每秒截图总览 → ${sheet}/sheet_*.jpg（逐张看：文字重叠、出框、折行、小字、假界面）`);
}
const bad = res.filter((r) => !r.ok);
console.log(bad.length ? `\n未通过 ${bad.length} 项：${bad.map((b) => b.name).join('、')}` : '\n全部通过');
process.exit(bad.length ? 1 : 0);
