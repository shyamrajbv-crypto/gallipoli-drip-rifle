// Check every actor's filtered pose (castLook) across every frame for trench wall / floor clearance.
import { castLook } from '../src/lookmotion';
import { camAt, DURATION, FPS, TR, DUGOUT, OTT } from '../src/cues';

let bad = 0;
const nFrames = Math.round(DURATION * FPS);
for (let f = 0; f < nFrames; f++) {
  const t = f / FPS;
  const cam = camAt(t).p;
  for (const a of castLook(t, cam)) {
    const [x, y, z] = a.pos;
    if (a.id === 'general') {
      if (y < DUGOUT.floor - 0.05) {
        console.log(`FRAME ${f}: ${a.id} below dugout floor (${y.toFixed(2)})`);
        bad++;
      }
    } else if (a.id.endsWith('_evac')) {
      if (y < -4.6) {
        console.log(`FRAME ${f}: ${a.id} in sea (${y.toFixed(2)})`);
        bad++;
      }
    } else if (a.id.startsWith('ott')) {
      if (y < OTT.floor - 0.05 || z > OTT.z + 0.55) {
        console.log(`FRAME ${f}: ${a.id} clipped Ottoman wall (${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)})`);
        bad++;
      }
    } else {
      if (y < TR.floor - 0.05 || Math.abs(z) > 0.55) {
        console.log(`FRAME ${f}: ${a.id} clipped ANZAC trench (${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)})`);
        bad++;
      }
    }
  }
}
if (bad === 0) console.log(`overlap_check CLEAN (${nFrames} frames checked)`);
else process.exit(1);
