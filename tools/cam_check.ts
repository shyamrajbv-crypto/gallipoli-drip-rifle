// Check that the camera never enters the trench walls, ground, dugout roof, or sea across every frame.
import { camAt, FPS, DURATION, TR, DUGOUT, OTT, V3 } from '../src/cues';

function hit(p: V3): string | null {
  const [x, y, z] = p;
  if (y < TR.floor + 0.05 && Math.abs(z) < 1.2) return 'trench_floor';
  if (z < -0.78 && z > -1.52 && y < 0.50) return 'front_trench_wall';
  if (z > 0.78 && z < 1.52 && y < 0.50 && Math.abs(x - DUGOUT.x) > 2.2) return 'rear_trench_wall';
  if (z < -2.0 && z > OTT.z + 1.5 && y < 0.02) return 'nomansland_ground';
  if (y < -4.7 && z > 28) return 'sea';
  return null;
}

let bad = 0;
const nFrames = Math.round(DURATION * FPS);
for (let f = 0; f < nFrames; f++) {
  const t = f / FPS;
  const c = camAt(t);
  const h = hit(c.p);
  if (h) {
    console.log(`FRAME ${f} (t=${t.toFixed(2)}s): camera hit ${h} at [${c.p.map((v) => v.toFixed(2)).join(', ')}]`);
    bad++;
  }
}
if (bad === 0) console.log(`cam_check CLEAN (${nFrames} frames checked)`);
else process.exit(1);
