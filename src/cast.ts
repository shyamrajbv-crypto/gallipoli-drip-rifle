// Acting & poses for "The Tin Cans That Saved 80,000 Men" (Gallipoli 1915).
// Follows LOCKED MOTION: dead still between accents, slow wind-up -> fast 3-7f move -> hold.
import { CharSpec } from './draw';
import {
  SCURRY, MATE_A, MATE_B, GENERAL, OTTOMAN_A, OTTOMAN_B,
} from './chars';
import {
  V3, TR, DUGOUT, OTT, shotNo, sprog, clamp, lerp,
} from './cues';

export type Actor = {
  id: string;
  spec: CharSpec;
  pos: V3;
  s?: number;
  pivot?: number;
  roll?: number;
  noShadow?: boolean;
  deck?: string;
  ground?: boolean;
};

// Wind-up -> fast move -> hold helper
const act = (t: number, at: number, wind = 0.25, hit = 0.14) => {
  if (t < at - wind) return 0;
  if (t < at) return -0.18 * sprog(t, at - wind, at);
  return sprog(t, at, at + hit);
};

export const castRaw = (t: number, _cam: V3): Actor[] => {
  const n = shotNo(t);
  const actors: Actor[] = [];

  // Shot 3: Dugout interior — British General worried over Gallipoli map
  if (n === 3) {
    const lean = act(t, 14.5, 0.3, 0.18);
    const shock = t >= 17.3;
    actors.push({
      id: 'general',
      spec: {
        ...GENERAL,
        eyes: shock ? 'ring' : 'half',
        mouth: shock ? 'o' : 'squiggle',
        brow: shock ? -0.35 : 0.3,
        armL: 0.5 + 0.35 * lean,
        armR: 0.45 + 0.25 * lean,
        propR: 'letterpad',
      },
      pos: [DUGOUT.x, DUGOUT.floor, DUGOUT.z + 0.35],
      s: 0.96,
    });
    return actors;
  }

  // Shot 4: Scurry in the ANZAC trench collecting & hiding rusty ration tins
  if (n === 4) {
    const crouch = act(t, 22.0, 0.28, 0.18);
    const glance = t >= 25.8;
    actors.push({
      id: 'scurry',
      spec: {
        ...SCURRY,
        eyes: glance ? 'wedge' : 'half',
        mouth: glance ? 'squiggle' : 'line',
        brow: glance ? -0.25 : 0.2,
        armL: 0.45 + 0.4 * crouch,
        armR: 0.35 + 0.3 * crouch,
        legL: 0.12 * crouch,
        legR: -0.12 * crouch,
        turn: glance ? -0.3 : 0.15,
        propR: 'none',
      },
      pos: [2.8, TR.floor, 0.05],
      s: 0.94,
    });
    return actors;
  }

  // Shot 5: Two mates burst out laughing at Scurry holding a tin
  if (n === 5) {
    const laugh = t >= 29.1;
    actors.push({
      id: 'scurry',
      spec: {
        ...SCURRY,
        eyes: 'half',
        mouth: 'line',
        brow: 0.25,
        armL: 0.55,
        armR: 0.15,
        propR: 'none',
      },
      pos: [4.55, TR.floor, 0.05],
      s: 0.94,
    });
    actors.push({
      id: 'mateA',
      spec: {
        ...MATE_A,
        eyes: laugh ? 'arc' : 'half',
        mouth: laugh ? 'laughHold' : 'smirk',
        brow: laugh ? -0.2 : 0,
        armL: 0.2,
        armR: laugh ? 0.85 : 0.3,
        turn: -0.25,
      },
      pos: [5.55, TR.floor, -0.05],
      s: 0.95,
    });
    actors.push({
      id: 'mateB',
      spec: {
        ...MATE_B,
        eyes: laugh ? 'wedge' : 'half',
        mouth: laugh ? 'grin' : 'smirk',
        armL: laugh ? 0.7 : 0.2,
        armR: 0.25,
        turn: -0.3,
      },
      pos: [6.25, TR.floor, 0.12],
      s: 0.93,
    });
    return actors;
  }

  // Shot 6: Midnight evacuation order (The Turn -> Night)
  if (n === 6) {
    const read = act(t, 35.0, 0.25, 0.18);
    const shock = t >= 36.2;
    actors.push({
      id: 'scurry',
      spec: {
        ...SCURRY,
        eyes: shock ? 'ring' : 'half',
        mouth: shock ? 'o' : 'line',
        brow: shock ? -0.3 : 0.2,
        armL: 0.5 + 0.3 * read,
        armR: 0.5 + 0.3 * read,
        propR: 'letterpad',
      },
      pos: [0.0, TR.floor, 0.05],
      s: 0.95,
    });
    return actors;
  }

  // Shot 7: Dec 19 silent evacuation down the slope toward Anzac Cove ships
  if (n === 7) {
    const walkU = sprog(t, 39.1, 45.2);
    const stride = (phase: number) => Math.sin(walkU * 26 + phase) * 0.28;
    actors.push({
      id: 'scurry_evac',
      spec: {
        ...SCURRY,
        eyes: 'half',
        mouth: 'line',
        legL: stride(0),
        legR: stride(Math.PI),
        armL: 0.25 + stride(Math.PI) * 0.5,
        armR: 0.25 + stride(0) * 0.5,
        propR: 'rifle',
        back: true,
      },
      pos: [lerp(-0.4, -0.9, walkU), lerp(-1.8, -3.4, walkU), lerp(11.0, 21.0, walkU)],
      s: 0.92,
    });
    actors.push({
      id: 'mateA_evac',
      spec: {
        ...MATE_A,
        legL: stride(1.2),
        legR: stride(1.2 + Math.PI),
        armL: 0.25,
        armR: 0.25,
        propR: 'rifle',
        back: true,
      },
      pos: [lerp(0.6, 0.2, walkU), lerp(-2.0, -3.6, walkU), lerp(12.5, 22.5, walkU)],
      s: 0.92,
    });
    actors.push({
      id: 'mateB_evac',
      spec: {
        ...MATE_B,
        legL: stride(2.4),
        legR: stride(2.4 + Math.PI),
        armL: 0.25,
        armR: 0.25,
        back: true,
      },
      pos: [lerp(-1.1, -1.6, walkU), lerp(-2.2, -3.8, walkU), lerp(14.0, 24.0, walkU)],
      s: 0.90,
    });
    return actors;
  }

  // Shot 9: Ottoman trench — soldiers ducking & firing at ghosts
  if (n === 9) {
    const duck = act(t, 52.3, 0.2, 0.14);
    actors.push({
      id: 'ottA',
      spec: {
        ...OTTOMAN_A,
        eyes: 'ring',
        mouth: 'o',
        brow: -0.35,
        armL: 0.65,
        armR: 0.65,
        legL: 0.22 * clamp(duck),
        legR: -0.22 * clamp(duck),
        propR: 'rifle',
      },
      pos: [-0.45, OTT.floor + 0.35 - 0.18 * clamp(duck), OTT.z - 0.15],
      s: 0.94,
    });
    actors.push({
      id: 'ottB',
      spec: {
        ...OTTOMAN_B,
        eyes: 'wedge',
        mouth: 'squiggle',
        brow: -0.3,
        armL: 0.5,
        armR: 0.5,
        legL: 0.18,
        legR: -0.18,
        propR: 'none',
      },
      pos: [0.65, OTT.floor + 0.15, OTT.z - 0.10],
      s: 0.93,
    });
    return actors;
  }

  return actors;
};

export const castAt = castRaw;
