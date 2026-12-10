// 声音三层：人声 0dB / BGM 一条从头铺到尾，比人声低 ≈8–10dB，不做静音留白 / 音效只给章节和重点（≈每 10–15 秒一次）。
import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig, interpolate} from 'remotion';

export const VoiceBed: React.FC<{voice: string; bgm?: string; bgmVolume?: number}> = ({voice, bgm, bgmVolume = 0.16}) => {
  const {durationInFrames} = useVideoConfig();
  return (
    <>
      <Audio src={staticFile(voice)} />
      {bgm ? <Audio src={staticFile(bgm)} loop volume={(f) => bgmVolume * interpolate(f, [0, 8, durationInFrames - 40, durationInFrames - 2], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /> : null}
    </>
  );
};
/** 从 from 到 to 帧显示（舞台级切换用）。 */
export const Span: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none">{children}</Sequence>
);
