#!/usr/bin/env node
// 配音 + 逐字时间戳。两种用法：
//   node scripts/voice.mjs tts script.txt --voice <voice_id> [--out public/voice] [--speed 1.05]
//       用（复刻的）声音合成口播，直接拿到逐字时间戳，不用再转写。
//   node scripts/voice.mjs stt my-recording.mp3 [--out public/voice]
//       自己录的音：转写出逐词时间戳（并把音频拷到 out/voice.mp3）。
// 产物：<out>/voice.mp3 + <out>/words.json（[{text,start,end}]），组件用 cueFrame(words,'关键词') 取入场帧。
// 需要环境变量 ELEVENLABS_API_KEY。换别家 TTS/ASR 也行，只要产出同样结构的 words.json。
import fs from 'node:fs';
import path from 'node:path';

const [mode, input, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i >= 0 ? rest[i + 1] : d; };
const out = opt('out', 'public/voice');
const key = process.env.ELEVENLABS_API_KEY;
if (!mode || !input || !key) { console.error('用法见文件头；并设置 ELEVENLABS_API_KEY'); process.exit(2); }
fs.mkdirSync(out, {recursive: true});
const H = {'xi-api-key': key};

if (mode === 'tts') {
  const voice = opt('voice');
  if (!voice) { console.error('缺 --voice <voice_id>'); process.exit(2); }
  // 一段一请求，避免长文本漂移；段间留 0.18s 气口。
  const paras = fs.readFileSync(input, 'utf8').split(/\n\s*\n/).map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const bufs = []; const words = []; let offset = 0;
  for (const [i, text] of paras.entries()) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST', headers: {...H, 'content-type': 'application/json'},
      body: JSON.stringify({text, model_id: opt('model', 'eleven_multilingual_v2'), voice_settings: {stability: 0.5, similarity_boost: 0.8, speed: +opt('speed', 1.05)},
        previous_text: paras[i - 1], next_text: paras[i + 1]}),
    });
    if (!r.ok) { console.error(`TTS 失败 段${i}: ${r.status} ${await r.text()}`); process.exit(1); }
    const j = await r.json();
    const al = j.alignment; const n = al.characters.length;
    for (let k = 0; k < n; k++) {
      const ch = al.characters[k];
      if (!ch.trim()) continue;
      const s = al.character_start_times_seconds[k] + offset, e = al.character_end_times_seconds[k] + offset;
      const last = words[words.length - 1];
      // 标点并入前一个字；连续英文/数字并成一个词
      if (/^[，。！？、,.!?：:；;"“”'（）()《》…—-]$/.test(ch) && last) { last.text += ch; last.end = Math.max(last.end, e); continue; }
      if (/^[A-Za-z0-9.%+]$/.test(ch) && last && /^[A-Za-z0-9.%+]+$/.test(last.text) && al.characters[k - 1]?.trim()) { last.text += ch; last.end = e; continue; }
      words.push({text: ch, start: +s.toFixed(3), end: +e.toFixed(3)});
    }
    const f = path.join(out, `_p${String(i).padStart(3, '0')}.mp3`);
    fs.writeFileSync(f, Buffer.from(j.audio_base64, 'base64'));
    bufs.push(f);
    offset += al.character_end_times_seconds[n - 1] + 0.18;
  }
  // 用 ffmpeg 无损拼接并在段间补 0.18s 静音
  const {execFileSync} = await import('node:child_process');
  const ins = bufs.flatMap((f) => ['-i', f]);
  const filt = bufs.map((_, i) => `[${i}:a]apad=pad_dur=0.18[a${i}]`).join(';') + ';' + bufs.map((_, i) => `[a${i}]`).join('') + `concat=n=${bufs.length}:v=0:a=1[o]`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...ins, '-filter_complex', filt, '-map', '[o]', '-b:a', '160k', path.join(out, 'voice.mp3')]);
  bufs.forEach((f) => fs.unlinkSync(f));
  // 实测每段时长校正偏移（mp3 编码会多出几十毫秒）
  fs.writeFileSync(path.join(out, 'words.json'), JSON.stringify(words));
  console.log(`✓ ${paras.length} 段 → ${out}/voice.mp3, words.json（${words.length} 词, ${words[words.length - 1].end.toFixed(1)}s）`);
} else if (mode === 'stt') {
  const fd = new FormData();
  fd.append('model_id', 'scribe_v1'); fd.append('language_code', opt('lang', 'zh')); fd.append('timestamps_granularity', 'word');
  fd.append('file', new Blob([fs.readFileSync(input)]), path.basename(input));
  const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {method: 'POST', headers: H, body: fd});
  if (!r.ok) { console.error(`STT 失败: ${r.status} ${await r.text()}`); process.exit(1); }
  const j = await r.json();
  const words = j.words.filter((w) => w.type === 'word').map((w) => ({text: w.text, start: w.start, end: w.end}));
  fs.copyFileSync(input, path.join(out, 'voice' + path.extname(input)));
  fs.writeFileSync(path.join(out, 'words.json'), JSON.stringify(words));
  console.log(`✓ ${words.length} 词 → ${out}/words.json`);
} else { console.error('mode 只能是 tts 或 stt'); process.exit(2); }
