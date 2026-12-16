// "The Tin Cans That Saved 80,000 Men" (Gallipoli 1915): word-anchored timing, set geometry, palettes, camera & DOF.
import words from './words.json';

export const FPS = 30;
const W = words as { w: string; s: number; e: number }[];
const s = (i: number) => W[Math.min(i, W.length - 1)].s;
const e = (i: number) => W[Math.min(i, W.length - 1)].e;

export const DURATION = Math.round((e(W.length - 1) + 0.3) * FPS) / FPS; // ~78.9s

export const T = {
  hookStart: s(0),
  hookEnd: e(15),          // ~6.84s
  trappedStart: s(16),     // ~7.34s
  enemyCamp: s(24),        // ~11.42s
  generalsFear: s(27),     // ~13.23s
  stormBeach: s(35),       // ~17.26s
  scurryCollect: s(43),    // ~21.07s
  scurryHide: s(53),       // ~25.84s
  matesLaugh: s(60),       // ~28.99s
  canStopArmy: s(64),      // ~31.44s
  midnightOrder: s(71),    // ~34.57s (The Turn -> night)
  dec19Evac: s(80),        // ~39.35s
  firstShot: s(91),        // ~45.43s
  secondShot: s(98),       // ~48.03s
  hillsideFire: s(100),    // ~49.1s
  enemyFooled: s(106),     // ~52.11s
  twoTins: s(115),         // ~57.48s
  pinhole: s(121),         // ~60.67s
  dripFill: s(128),        // ~64.13s
  twentyMin: s(134),       // ~67.38s
  triggerSnap: 71.15,      // climax shot inside mechanism proof
  closer: s(144 >= W.length ? W.length - 11 : 132), // ~73.48s
  end: e(W.length - 1),
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};
export const prog = (t: number, a: number, b: number) => clamp((t - a) / Math.max(0.0001, b - a));
export const sprog = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export const tri = (t: number, a: number, m: number, b: number) =>
  t < a || t > b ? 0 : t < m ? (t - a) / Math.max(0.0001, m - a) : (b - t) / Math.max(0.0001, b - m);
export type V3 = [number, number, number];
export const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const cutAt = (t: number) => (Math.floor(t * FPS) + 0.5) / FPS;

// ---------- Set coordinates (metres) ----------
// ANZAC trench runs along X at Z = 0. Floor y = -1.65, fire step y = -0.75 on enemy side (-Z), parapet top +0.55.
// Enemy Ottoman ridge is at Z = -44 across no-man's-land.
// Anzac Cove beach & evacuation ships lie behind/below at Z = +28..+85, y = -4.5.
export const TR = {
  floor: -1.65,
  z0: -0.75,
  z1: 0.75,
  step: -0.75,
  par: 0.55,
  parZ: -1.45,
  x0: -22,
  x1: 22,
};

// Hero Drip Rifle mount on the parapet at x = 0, z = -1.15, y = 0.56
export const RIFLE_POS: V3 = [0, 0.58, -1.15];
// Secondary drip rifles along the ridge for the rule-of-three gunfire
export const OTHER_RIFLES: V3[] = [
  [-5.2, 0.58, -1.15],
  [4.8, 0.58, -1.15],
  [-11.5, 0.58, -1.15],
  [10.8, 0.58, -1.15],
];

// Dugout interior (x = -8.5, z = 1.6, floor = -1.65) with hanging warm lantern
export const DUGOUT = {
  x: -8.5,
  z: 1.65,
  floor: -1.65,
  lamp: [-8.5, -0.05, 1.45] as V3,
  table: [-8.5, -0.85, 1.35] as V3,
};

// Ottoman trench across no-man's-land
export const OTT = {
  z: -44,
  floor: -1.5,
  par: 0.65,
};

// ---------- Shot boundaries (11 shots) ----------
export const CUTS = [
  0,
  cutAt(7.1),    // S2: Trapped on Gallipoli hills
  cutAt(13.0),   // S3: Generals' fear in dugout
  cutAt(20.8),   // S4: Scurry collects & hides ration tins
  cutAt(28.8),   // S5: Mates laugh at Scurry
  cutAt(34.3),   // S6: Midnight evacuation order (The Turn -> Night)
  cutAt(39.1),   // S7: Dec 19 silent evacuation to ships
  cutAt(45.2),   // S8: Empty trench, 1st shot, 2nd shot, hillside gunfire
  cutAt(51.9),   // S9: Ottoman soldiers fooled, firing at ghosts
  cutAt(57.2),   // S10: Macro drip-rifle mechanism proof + climax shot
  cutAt(73.2),   // S11: Dawn closer, 80,000 saved
];

export const shotNo = (t: number) => {
  for (let i = CUTS.length - 1; i >= 0; i--) if (t >= CUTS[i]) return i + 1;
  return 1;
};
export const shotStart = (t: number) => CUTS[shotNo(t) - 1];
export const povOf = (_t: number): 'scope' | 'spy' | null => null;

// ---------- Drip-rifle & gunfire state ----------
// Water level in top tin (drains) and bottom tin (fills)
export const dripFill = (t: number) => {
  const n = shotNo(t);
  if (n === 1) return 0.65;
  if (n === 10) return sprog(t, 58.0, 70.9);
  if (n === 11) return 1.0;
  return 0.5;
};

// Trigger pull & lower tin sink as water fills
export const tinSink = (t: number) => {
  const n = shotNo(t);
  if (n === 10) return sprog(t, 67.4, 71.15);
  if (n === 11) return 1.0;
  return 0;
};

// Muzzle flash intensity at a given rifle index (0 = hero, 1..4 = ridge)
export const flashAt = (t: number, idx: number): number => {
  if (idx === 0) {
    return Math.max(
      tri(t, 45.55, 45.62, 45.82),
      tri(t, 71.12, 71.18, 71.40)
    );
  }
  if (idx === 1) return tri(t, 48.20, 48.26, 48.46);
  if (idx === 2) return tri(t, 49.55, 49.61, 49.82);
  if (idx === 3) return tri(t, 50.25, 50.31, 50.52);
  if (idx === 4) return tri(t, 50.90, 50.96, 51.18);
  return 0;
};

// Ottoman counter-fire flashes in Shot 9
export const ottFlash = (t: number, idx: number): number => {
  const times = [52.4, 53.1, 53.8, 54.6, 55.3, 56.1];
  let m = 0;
  for (let i = 0; i < times.length; i++) {
    if (i % 2 === idx % 2) m = Math.max(m, tri(t, times[i], times[i] + 0.05, times[i] + 0.22));
  }
  return m;
};

// ---------- Lighting Palettes (LOCKED LIGHT) ----------
export type Pal = {
  sun: string;
  sunI: number;
  hemiTop: string;
  hemiBot: string;
  hemi: number;
  zen: string;
  hor: string;
  fog: string;
  elev: number;
  az: number;
  exp: number;
  stars: number;
  cover: number;
  belly: string;
  fogNear: number;
  fogFar: number;
  amb: string;
  ambI: number;
};

const dayGallipoli: Pal = {
  sun: '#FFE8C2',
  sunI: 2.8,
  hemiTop: '#8C98FF',
  hemiBot: '#6A588C',
  hemi: 1.0,
  zen: '#3A74C4',
  hor: '#DFD8C8',
  fog: '#D8D2C6',
  elev: 0.48,
  az: 2.25,
  exp: 1.0,
  stars: 0,
  cover: 0.35,
  belly: '#B0B6C2',
  fogNear: 28,
  fogFar: 320,
  amb: '#DCDCFF',
  ambI: 0.5,
};

const duskTrench: Pal = {
  sun: '#FFAF6E',
  sunI: 2.3,
  hemiTop: '#7D88DC',
  hemiBot: '#4E3B68',
  hemi: 0.9,
  zen: '#2F4686',
  hor: '#EEAE7E',
  fog: '#D8A286',
  elev: 0.14,
  az: 2.55,
  exp: 1.02,
  stars: 0,
  cover: 0.3,
  belly: '#9C889C',
  fogNear: 20,
  fogFar: 260,
  amb: '#A89CFF',
  ambI: 0.3,
};

const dugoutLamp: Pal = {
  sun: '#8FA2D8',
  sunI: 0.25,
  hemiTop: '#5258E8',
  hemiBot: '#3A2470',
  hemi: 0.55,
  zen: '#0B1022',
  hor: '#1D2844',
  fog: '#1A1624',
  elev: 0.85,
  az: 0.4,
  exp: 1.0,
  stars: 1,
  cover: 0.2,
  belly: '#242838',
  fogNear: 12,
  fogFar: 90,
  amb: '#6E6CFF',
  ambI: 0.055,
};

const nightEvac: Pal = {
  sun: '#8EA8F0',
  sunI: 0.45,
  hemiTop: '#3A48C0',
  hemiBot: '#1E1436',
  hemi: 0.6,
  zen: '#040818',
  hor: '#162040',
  fog: '#101830',
  elev: 0.65,
  az: 1.15,
  exp: 1.15,
  stars: 1,
  cover: 0.25,
  belly: '#1A2238',
  fogNear: 16,
  fogFar: 180,
  amb: '#C0B4F0',
  ambI: 0.16,
};

const dawnSaved: Pal = {
  sun: '#FFB870',
  sunI: 2.6,
  hemiTop: '#8C98FF',
  hemiBot: '#5A4A76',
  hemi: 0.95,
  zen: '#3858A0',
  hor: '#F6C690',
  fog: '#EAC098',
  elev: 0.12,
  az: 2.8,
  exp: 1.02,
  stars: 0,
  cover: 0.28,
  belly: '#AE94A4',
  fogNear: 25,
  fogFar: 340,
  amb: '#A89CFF',
  ambI: 0.32,
};

export const todOf = (n: number): 'day' | 'dusk' | 'night' | 'lamp' | 'dawn' => {
  if (n === 3) return 'lamp';
  if (n === 4 || n === 5) return 'dusk';
  if (n >= 6 && n <= 10) return 'night';
  if (n === 11) return 'dawn';
  return 'day';
};

export const palette = (t: number): Pal => {
  const n = shotNo(t);
  if (n === 3) return dugoutLamp;
  if (n === 4 || n === 5) return duskTrench;
  if (n >= 6 && n <= 10) return nightEvac;
  if (n === 11) return dawnSaved;
  return dayGallipoli;
};

export const sunDir = (t: number): V3 => {
  const p = palette(t);
  const c = Math.cos(p.elev);
  return [c * Math.sin(p.az), Math.sin(p.elev), c * Math.cos(p.az)];
};

// ---------- Camera Path (monotone Hermite per shot, with DOF fd + ap) ----------
export type CamKey = { t: number; p: V3; l: V3; f: number; r?: number; fd?: number; ap?: number; near?: number };

const KEYS: CamKey[] = [
  // Shot 1 (0 - 7.1): Hook — close-up on the Lee-Enfield drip rifle & two tins on sandbags
  { t: 0.0,  p: [1.15, 0.98, -0.15], l: [0.0, 0.56, -1.15], f: 52, fd: 1.35, ap: 12 },
  { t: 2.2,  p: [0.55, 0.78, -0.52], l: [0.0, 0.52, -1.15], f: 46, fd: 0.85, ap: 14 },
  { t: 7.05, p: [-0.52, 0.74, -0.50], l: [0.0, 0.52, -1.15], f: 48, fd: 0.85, ap: 14 },

  // Shot 2 (7.1 - 13.0): Crane up over ANZAC trench showing Ottoman ridge across no-man's-land
  { t: 7.1,  p: [-2.2, 0.6, 0.3],   l: [0.0, 0.2, -12.0], f: 66, fd: 12.0, ap: 8 },
  { t: 10.2, p: [-1.5, 2.8, 1.4],   l: [0.0, 0.4, -22.0], f: 68, fd: 22.0, ap: 8 },
  { t: 12.95, p: [-0.8, 3.6, 2.2],  l: [0.0, 0.4, -40.0], f: 64, fd: 38.0, ap: 9 },

  // Shot 3 (13.0 - 20.8): Dugout interior — British General worried over Gallipoli map
  { t: 13.0, p: [-7.2, -0.25, 0.4], l: [-8.5, -0.25, 1.6], f: 68, fd: 1.75, ap: 13 },
  { t: 17.0, p: [-7.7, -0.15, 0.7], l: [-8.5, -0.18, 1.6], f: 58, fd: 1.25, ap: 15 },
  { t: 20.75, p: [-7.9, -0.1, 0.85], l: [-8.5, -0.12, 1.6], f: 52, fd: 1.0, ap: 16 },

  // Shot 4 (20.8 - 28.8): Scurry in the trench collecting & hiding rusty ration tins
  { t: 20.8, p: [1.6, -0.35, 0.25], l: [2.8, -0.55, -0.15], f: 64, fd: 1.35, ap: 12 },
  { t: 25.0, p: [1.9, -0.20, 0.35], l: [3.2, -0.50, -0.10], f: 58, fd: 1.45, ap: 12 },
  { t: 28.75, p: [2.2, -0.25, 0.45], l: [3.4, -0.45, -0.10], f: 54, fd: 1.35, ap: 14 },

  // Shot 5 (28.8 - 34.3): Two mates burst out laughing at Scurry
  { t: 28.8, p: [3.4, -0.15, 0.45], l: [5.2, -0.22, -0.15], f: 56, fd: 1.9, ap: 14 },
  { t: 31.5, p: [3.9, -0.10, 0.35], l: [5.4, -0.18, -0.15], f: 50, fd: 1.6, ap: 15 },
  { t: 34.25, p: [4.1, -0.08, 0.30], l: [5.4, -0.15, -0.15], f: 46, fd: 1.4, ap: 16 },

  // Shot 6 (34.3 - 39.1): Midnight evacuation order (Turn -> Night)
  { t: 34.3, p: [-1.4, -0.15, 0.45], l: [0.0, -0.25, -0.20], f: 62, fd: 1.5, ap: 14 },
  { t: 36.8, p: [-0.9, -0.12, 0.35], l: [0.0, -0.22, -0.20], f: 52, fd: 1.1, ap: 15 },
  { t: 39.05, p: [-0.7, -0.10, 0.30], l: [0.0, -0.20, -0.20], f: 48, fd: 0.9, ap: 16 },

  // Shot 7 (39.1 - 45.2): Dec 19 silent evacuation down to Anzac Cove ships
  { t: 39.1, p: [1.5, 1.4, 5.5],   l: [0.0, -1.2, 16.0],  f: 68, fd: 11.0, ap: 9 },
  { t: 42.2, p: [0.5, 2.4, 8.5],   l: [0.0, -1.8, 28.0],  f: 66, fd: 20.0, ap: 9 },
  { t: 45.15, p: [-0.5, 3.2, 11.0], l: [0.0, -2.5, 45.0], f: 64, fd: 32.0, ap: 8 },

  // Shot 8 (45.2 - 51.9): Empty trench — 1st shot, 2nd shot, hillside gunfire
  { t: 45.2, p: [-1.8, 1.05, 0.35], l: [0.0, 0.62, -1.15], f: 66, fd: 2.3, ap: 10 },
  { t: 48.2, p: [-3.2, 1.25, 0.9],  l: [-2.5, 0.62, -1.15], f: 68, fd: 3.5, ap: 9 },
  { t: 51.85, p: [-1.0, 1.85, 2.6], l: [1.0, 0.62, -1.15],  f: 70, fd: 5.0, ap: 8 },

  // Shot 9 (51.9 - 57.2): Ottoman soldiers ducking & firing at ghosts
  { t: 51.9, p: [1.8, 0.1, -43.2],  l: [0.0, -0.1, -44.2], f: 62, fd: 2.1, ap: 13 },
  { t: 54.5, p: [1.1, 0.25, -42.9], l: [0.0, -0.05, -44.2], f: 56, fd: 1.7, ap: 14 },
  { t: 57.15, p: [0.6, 0.35, -42.8], l: [0.0, 0.0, -44.2], f: 54, fd: 1.5, ap: 14 },

  // Shot 10 (57.2 - 73.2): Macro proof — two tins, pinhole, falling drop, trigger snap, flash
  { t: 57.2, p: [0.68, 0.68, -0.62], l: [0.0, 0.48, -1.15], f: 46, fd: 0.86, ap: 15, near: 0.02 },
  { t: 62.5, p: [0.46, 0.56, -0.74], l: [0.0, 0.44, -1.15], f: 40, fd: 0.62, ap: 16, near: 0.02 },
  { t: 67.0, p: [0.36, 0.44, -0.78], l: [0.0, 0.38, -1.15], f: 38, fd: 0.52, ap: 16, near: 0.02 },
  { t: 71.15, p: [0.58, 0.56, -0.62], l: [0.0, 0.52, -1.15], f: 48, fd: 0.78, ap: 14, near: 0.02 },
  { t: 73.15, p: [0.75, 0.66, -0.50], l: [0.0, 0.56, -1.15], f: 52, fd: 0.98, ap: 13, near: 0.02 },

  // Shot 11 (73.2 - 78.9): Dawn closer — lone drip rifle on parapet, ships safe out at sea
  { t: 73.2, p: [-0.85, 0.95, -2.1], l: [0.0, 0.55, 2.0],   f: 62, fd: 2.0, ap: 10 },
  { t: 76.0, p: [-1.4, 1.55, -3.2],  l: [0.0, 0.35, 18.0],  f: 66, fd: 12.0, ap: 9 },
  { t: 78.9, p: [-1.9, 2.25, -4.4],  l: [0.0, 0.15, 34.0],  f: 68, fd: 24.0, ap: 8 },
];

// Monotone Hermite segment interpolation
const hSeg = (a: CamKey, b: CamKey, t: number) => {
  const u = clamp((t - a.t) / Math.max(0.0001, b.t - a.t));
  const s = u * u * (3 - 2 * u);
  return {
    p: lerp3(a.p, b.p, s),
    l: lerp3(a.l, b.l, s),
    f: lerp(a.f, b.f, s),
    r: lerp(a.r ?? 0, b.r ?? 0, s),
    fd: lerp(a.fd ?? 4, b.fd ?? 4, s),
    ap: lerp(a.ap ?? 10, b.ap ?? 10, s),
    near: lerp(a.near ?? 0.08, b.near ?? 0.08, s),
  };
};

export const camAt = (t: number) => {
  const ct = clamp(t, 0, DURATION);
  const ss = shotStart(ct);
  let i = 0;
  while (i + 1 < KEYS.length && KEYS[i + 1].t <= ct) i++;
  if (i + 1 >= KEYS.length) {
    const k = KEYS[KEYS.length - 1];
    return { p: k.p, l: k.l, f: k.f, r: k.r ?? 0, fd: k.fd ?? 4, ap: k.ap ?? 10, near: k.near ?? 0.08 };
  }
  const a = KEYS[i];
  const b = KEYS[i + 1];
  // Never interpolate across a hard cut
  if (b.t > ss + 0.001 && a.t < ss - 0.001) {
    return { p: b.p, l: b.l, f: b.f, r: b.r ?? 0, fd: b.fd ?? 4, ap: b.ap ?? 10, near: b.near ?? 0.08 };
  }
  return hSeg(a, b, ct);
};
