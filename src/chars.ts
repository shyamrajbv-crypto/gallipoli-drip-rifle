// The cast of "The Tin Cans That Saved 80,000 Men" (Gallipoli, December 1915), in the locked look.
// Hero marker: Lance Corporal William Scurry's pinned-up ANZAC slouch hat (#8F7B58) and khaki wool tunic.
import { CharSpec } from './draw';

const BASE = {
  eyes: 'half',
  mouth: 'line',
  brow: 0,
  armL: 0.25,
  armR: 0.25,
  legL: 0.04,
  legR: -0.04,
  bendL: 18,
  bendR: 18,
} as const;

export const KHAKI = '#9A8458';
export const KHAKI_DARK = '#7D6A44';

// William Scurry (20-year-old ANZAC Lance Corporal): wide bean head, slouch hat hero marker, khaki tunic + puttees
export const SCURRY: CharSpec = {
  ...BASE,
  coat: KHAKI,
  trousers: KHAKI_DARK,
  accent: '#C99B3B',
  outfit: 'tommy',
  puttees: '#756442',
  hat: 'slouch',
  hatCol: '#8F7B58',
  hairStyle: 'side',
  hairCol: '#3A281A',
  headShape: 'bean',
  headTilt: 0.04,
  bodyShape: 'barrel',
};

// ANZAC mates (extras in slouch hats / peaked caps)
export const MATE_A: CharSpec = {
  ...BASE,
  coat: '#927D52',
  trousers: '#766440',
  accent: '#B88E36',
  outfit: 'tommy',
  puttees: '#6C5C3D',
  hat: 'slouch',
  hatCol: '#84704E',
  mustache: true,
  headShape: 'squircle',
  headTilt: -0.04,
  bodyShape: 'bell',
};

export const MATE_B: CharSpec = {
  ...BASE,
  coat: '#8B764E',
  trousers: '#6E5D3B',
  accent: '#B88E36',
  outfit: 'tommy',
  puttees: '#665638',
  hat: 'forage',
  hatCol: '#7B6947',
  beard: '#5A4330',
  headShape: 'round',
  headTilt: 0.03,
  bodyShape: 'barrel',
};

// British/Allied General in the dugout: older, handlebar mustache, peaked officer cap, red collar tabs
export const GENERAL: CharSpec = {
  ...BASE,
  coat: '#766544',
  trousers: '#5E5035',
  accent: '#D4A843',
  outfit: 'uniform',
  boots: true,
  hat: 'peaked',
  hatCol: '#6B5B3C',
  mustache: true,
  hairStyle: 'slick',
  hairCol: '#8C8478',
  headShape: 'egg',
  headTilt: -0.05,
  bodyShape: 'barrel',
  brow: 0.25,
};

// Ottoman defenders across no-man's-land: grey-olive wool greatcoat, dark forage/kabalak cap
export const OTTOMAN_A: CharSpec = {
  ...BASE,
  coat: '#6E7360',
  trousers: '#565A4B',
  accent: '#9C8C68',
  outfit: 'feldgrau',
  puttees: '#4E5244',
  hat: 'forage',
  hatCol: '#5E6250',
  mustache: true,
  headShape: 'squircle',
  headTilt: 0.04,
  bodyShape: 'barrel',
};

export const OTTOMAN_B: CharSpec = {
  ...OTTOMAN_A,
  coat: '#646858',
  hatCol: '#545848',
  mustache: false,
  beard: '#2C221C',
  headShape: 'egg',
  headTilt: -0.04,
  bodyShape: 'bell',
};
