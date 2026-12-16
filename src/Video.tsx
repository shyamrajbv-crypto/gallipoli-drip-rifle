// Video composition: 1080x1920 30fps, Noto Sans Malayalam one-word captions, speed lines, mixed audio.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, delayRender, continueRender, getInputProps } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Scene } from './Scene';
import { FPS, camAt, clamp, shotStart } from './cues';
import words from './words.json';

const FONT_STYLE = `
@font-face {
  font-family: 'NotoMalayalam';
  src: url('${staticFile('fonts/NotoSansMalayalam.ttf')}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}
`;

// One word at a time, 66 px, white with 11 px black stroke, y = 1150 (~60% down)
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const W = words as { w: string; s: number; e: number }[];
  let i = -1;
  for (let k = 0; k < W.length; k++) {
    if (W[k].s <= t + 0.02) i = k;
    else break;
  }
  if (i < 0) return null;
  const nextS = i + 1 < W.length ? W[i + 1].s : W[i].e + 0.35;
  if (t > Math.min(W[i].e + 0.35, nextS)) return null;
  const pop = Math.min(1, (t - W[i].s + 0.02) / 0.07);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1150, textAlign: 'center' }}>
      <span
        style={{
          display: 'inline-block',
          transform: `scale(${0.84 + 0.16 * pop})`,
          fontFamily: "'NotoMalayalam', sans-serif",
          fontWeight: 900,
          fontSize: 66,
          lineHeight: 1.15,
          color: '#FFFFFF',
          WebkitTextStroke: '11px #000000',
          paintOrder: 'stroke fill',
          textShadow: '0 4px 14px rgba(0,0,0,0.55)',
        }}
      >
        {W[i].w.replace(/[.,!?]+$/, '')}
      </span>
    </div>
  );
};

// White comic speed lines only on fastest camera moves (> 8 m/s)
const SpeedLines: React.FC<{ t: number }> = ({ t }) => {
  if (shotStart(t) !== shotStart(t + 1 / FPS) || shotStart(t) !== shotStart(t - 1 / FPS)) return null;
  const a = camAt(t);
  const b = camAt(t + 1 / FPS);
  const v = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]) * FPS;
  const o = clamp((v - 8) / 6) * 0.4;
  if (o <= 0.01) return null;
  const lines = Array.from({ length: 28 }, (_, i) => {
    const an = (i / 28) * Math.PI * 2 + Math.sin(i * 7.3) * 0.1;
    const r0 = 560 + ((i * 97 + Math.floor(t * 20) * 31) % 200);
    const len = 260 + ((i * 53) % 220);
    return (
      <line
        key={i}
        x1={540 + Math.cos(an) * r0}
        y1={960 + Math.sin(an) * r0 * 1.4}
        x2={540 + Math.cos(an) * (r0 + len)}
        y2={960 + Math.sin(an) * (r0 + len) * 1.4}
        stroke="white"
        strokeWidth={6 + (i % 3) * 3}
        strokeLinecap="round"
      />
    );
  });
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', opacity: o }}>
      {lines}
    </svg>
  );
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender('fonts'));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);

  const props = getInputProps() as { noCaptions?: boolean; noAudio?: boolean };

  return (
    <AbsoluteFill style={{ backgroundColor: '#10141c' }}>
      <style>{FONT_STYLE}</style>
      {ready && (
        <ThreeCanvas
          width={1080}
          height={1920}
          dpr={1}
          gl={{ antialias: false, preserveDrawingBuffer: true }}
          camera={{ fov: 50, position: [0, 1, 2] }}
          shadows
        >
          <Scene t={t} frame={frame} />
        </ThreeCanvas>
      )}
      <SpeedLines t={t} />
      {!props.noCaptions && <Captions t={t} />}
      {!props.noAudio && <Audio src={staticFile('mix.wav')} />}
    </AbsoluteFill>
  );
};
