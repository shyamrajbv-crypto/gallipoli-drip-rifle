// Gallipoli 1915 World: ANZAC trench, dugout, no-man's-land, Ottoman ridge, Anzac Cove & evacuation ships.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  V3, TR, DUGOUT, OTT, RIFLE_POS, OTHER_RIFLES,
  palette, sunDir, shotNo, flashAt, ottFlash, rnd,
} from './cues';
import { Actor } from './cast';
import { DripRifle } from './driprifle';

export type FxLight = { pos: V3; col: string; i: number };

export const fxLights = (t: number): FxLight[] => {
  const n = shotNo(t);
  const out: FxLight[] = [];

  // Dugout hanging lantern (Shot 3 & always warm)
  if (n === 3 || n === 6) {
    out.push({ pos: DUGOUT.lamp, col: '#FFAE52', i: n === 3 ? 22 : 12 });
  }
  // Trench lantern near Scurry in Shot 6 (midnight order)
  if (n === 6) {
    out.push({ pos: [0.45, -0.35, -0.45], col: '#FFB45A', i: 18 });
  }
  // Hero drip-rifle muzzle flash point light
  const f0 = flashAt(t, 0);
  if (f0 > 0.02) {
    out.push({ pos: [RIFLE_POS[0], RIFLE_POS[1] + 0.12, RIFLE_POS[2] - 0.72], col: '#FFAE48', i: 38 * f0 });
  }
  // Ridge drip-rifle flashes in Shot 8
  OTHER_RIFLES.forEach((p, idx) => {
    const f = flashAt(t, idx + 1);
    if (f > 0.02) {
      out.push({ pos: [p[0], p[1] + 0.12, p[2] - 0.72], col: '#FFAE48', i: 32 * f });
    }
  });
  // Ottoman counter-fire flashes in Shot 9
  if (n === 9) {
    for (let i = 0; i < 2; i++) {
      const f = ottFlash(t, i);
      if (f > 0.02) {
        out.push({ pos: [i === 0 ? -0.45 : 0.65, OTT.par + 0.25, OTT.z + 0.9], col: '#FF9E44', i: 30 * f });
      }
    }
  }
  return out;
};

// Procedural sandbag, earth & timber materials
const useWorldMats = () =>
  useMemo(
    () => ({
      earth: new THREE.MeshStandardMaterial({ color: '#7D684E', roughness: 0.92, metalness: 0.02 }),
      chalk: new THREE.MeshStandardMaterial({ color: '#9C8A6C', roughness: 0.9, metalness: 0.02 }),
      sandbag: new THREE.MeshStandardMaterial({ color: '#A8946E', roughness: 0.88, metalness: 0.02 }),
      sandbagDark: new THREE.MeshStandardMaterial({ color: '#8C7A58', roughness: 0.9, metalness: 0.02 }),
      timber: new THREE.MeshStandardMaterial({ color: '#583F28', roughness: 0.82, metalness: 0.04 }),
      iron: new THREE.MeshStandardMaterial({ color: '#4A4E54', roughness: 0.55, metalness: 0.65 }),
      crate: new THREE.MeshStandardMaterial({ color: '#785838', roughness: 0.8, metalness: 0.05 }),
      tin: new THREE.MeshStandardMaterial({ color: '#865A3C', roughness: 0.65, metalness: 0.6 }),
      sea: new THREE.MeshStandardMaterial({ color: '#1A3854', roughness: 0.22, metalness: 0.35 }),
      ship: new THREE.MeshStandardMaterial({ color: '#262C34', roughness: 0.65, metalness: 0.25 }),
      glowWarm: new THREE.MeshBasicMaterial({ color: '#FFD27D' }),
      wire: new THREE.MeshStandardMaterial({ color: '#3E3A36', roughness: 0.7, metalness: 0.7 }),
    }),
    []
  );

// Layered sandbag wall helper
const Sandbags: React.FC<{
  x0: number;
  x1: number;
  z: number;
  yBase: number;
  rows: number;
  matA: THREE.Material;
  matB: THREE.Material;
}> = ({ x0, x1, z, yBase, rows, matA, matB }) => {
  const bags = useMemo(() => {
    const arr: { p: V3; r: number; alt: boolean }[] = [];
    for (let row = 0; row < rows; row++) {
      const y = yBase + row * 0.16;
      const offset = (row % 2) * 0.22;
      for (let x = x0 + offset; x <= x1; x += 0.44) {
        const j = Math.round((x + row * 7) * 13);
        arr.push({
          p: [x, y, z + (rnd(j) - 0.5) * 0.05],
          r: (rnd(j + 1) - 0.5) * 0.12,
          alt: rnd(j + 2) > 0.5,
        });
      }
    }
    return arr;
  }, [x0, x1, z, yBase, rows]);

  return (
    <group>
      {bags.map((b, i) => (
        <mesh
          key={i}
          position={b.p}
          rotation={[0, b.r, 0]}
          scale={[1.0, 0.42, 0.62]}
          material={b.alt ? matA : matB}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[0.22, 10, 8]} />
        </mesh>
      ))}
    </group>
  );
};

// Sky dome shader matching LOCKED LOOK palette
const SkyDome: React.FC<{ t: number }> = ({ t }) => {
  const pal = palette(t);
  const sd = sunDir(t);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uZen: { value: new THREE.Color(pal.zen) },
          uHor: { value: new THREE.Color(pal.hor) },
          uSun: { value: new THREE.Vector3(...sd) },
          uSunCol: { value: new THREE.Color(pal.sun) },
          uStars: { value: pal.stars },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uZen, uHor, uSun, uSunCol;
          uniform float uStars;
          varying vec3 vDir;
          float hash(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }
          void main() {
            float h = clamp(vDir.y * 1.4 + 0.12, 0.0, 1.0);
            vec3 col = mix(uHor, uZen, pow(h, 0.65));
            float sunDot = max(dot(normalize(vDir), normalize(uSun)), 0.0);
            col += uSunCol * pow(sunDot, 48.0) * 0.55;
            if (uStars > 0.1 && vDir.y > 0.08) {
              float st = step(0.9965, hash(floor(vDir * 240.0)));
              col += vec3(0.9, 0.94, 1.0) * st * uStars * 0.85;
            }
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );
  mat.uniforms.uZen.value.set(pal.zen);
  mat.uniforms.uHor.value.set(pal.hor);
  mat.uniforms.uSun.value.set(...sd);
  mat.uniforms.uSunCol.value.set(pal.sun);
  mat.uniforms.uStars.value = pal.stars;

  return (
    <mesh material={mat}>
      <sphereGeometry args={[1800, 24, 16]} />
    </mesh>
  );
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const m = useWorldMats();
  const n = shotNo(t);

  // Duckboards along ANZAC trench floor
  const duckboards = useMemo(() => {
    const arr: number[] = [];
    for (let x = TR.x0 + 1; x <= TR.x1 - 1; x += 1.4) arr.push(x);
    return arr;
  }, []);

  // Barbed-wire pickets in no-man's-land
  const wirePickets = useMemo(() => {
    const arr: V3[] = [];
    for (let i = 0; i < 18; i++) {
      arr.push([-16 + i * 2.0 + (rnd(i) - 0.5) * 0.4, 0.1, -6.5 + (rnd(i + 50) - 0.5) * 1.8]);
    }
    return arr;
  }, []);

  // Scattered rocks/debris in no-man's-land & trench
  const rocks = useMemo(() => {
    const arr: { p: V3; s: number }[] = [];
    for (let i = 0; i < 65; i++) {
      arr.push({
        p: [(rnd(i * 3) - 0.5) * 44, -0.05, -3.5 - rnd(i * 3 + 1) * 38],
        s: 0.15 + rnd(i * 3 + 2) * 0.45,
      });
    }
    return arr;
  }, []);

  return (
    <group>
      <SkyDome t={t} />

      {/* ANZAC Trench Floor & Walls */}
      <mesh position={[0, TR.floor - 0.15, 0]} material={m.earth} receiveShadow>
        <boxGeometry args={[52, 0.3, 2.2]} />
      </mesh>
      {/* Front trench wall (enemy side -Z) */}
      <mesh position={[0, -0.65, -1.15]} material={m.chalk} castShadow receiveShadow>
        <boxGeometry args={[52, 2.2, 0.7]} />
      </mesh>
      {/* Fire step */}
      <mesh position={[0, TR.step - 0.45, -0.55]} material={m.earth} receiveShadow>
        <boxGeometry args={[52, 0.9, 0.55]} />
      </mesh>
      {/* Rear trench wall (+Z) */}
      <mesh position={[0, -0.65, 1.15]} material={m.chalk} castShadow receiveShadow>
        <boxGeometry args={[52, 2.2, 0.7]} />
      </mesh>

      {/* Duckboards along trench floor */}
      {duckboards.map((x, i) => (
        <mesh key={i} position={[x, TR.floor + 0.03, 0.05]} material={m.timber} receiveShadow>
          <boxGeometry args={[1.25, 0.05, 0.65]} />
        </mesh>
      ))}

      {/* ANZAC Sandbag Parapets */}
      <Sandbags x0={-16} x1={16} z={-1.18} yBase={0.45} rows={3} matA={m.sandbag} matB={m.sandbagDark} />
      <Sandbags x0={-16} x1={16} z={1.08} yBase={0.45} rows={2} matA={m.sandbagDark} matB={m.sandbag} />

      {/* Dugout Shelter (Shot 3) */}
      <group position={[DUGOUT.x, DUGOUT.floor, DUGOUT.z]}>
        <mesh position={[0, 1.0, 0.6]} material={m.chalk} receiveShadow>
          <boxGeometry args={[4.2, 2.2, 2.2]} />
        </mesh>
        <mesh position={[0, 2.05, -0.1]} rotation={[0.08, 0, 0]} material={m.iron} castShadow>
          <boxGeometry args={[4.4, 0.08, 2.6]} />
        </mesh>
        {/* Map table */}
        <mesh position={[0, 0.78, -0.2]} material={m.timber} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.08, 0.85]} />
        </mesh>
        {/* Gallipoli map sheet on table */}
        <mesh position={[0, 0.83, -0.2]} rotation={[-Math.PI / 2, 0, 0.12]}>
          <planeGeometry args={[0.85, 0.55]} />
          <meshStandardMaterial color="#EAE0C8" roughness={0.85} />
        </mesh>
        {/* Hanging warm lantern */}
        <mesh position={[0, 1.62, -0.2]} material={m.glowWarm}>
          <sphereGeometry args={[0.09, 10, 10]} />
        </mesh>
      </group>

      {/* Ration Crates & Rusty Tins near Scurry (Shot 4 & 5) */}
      <group position={[3.35, TR.floor, -0.25]}>
        <mesh position={[0, 0.22, 0]} material={m.crate} castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.44, 0.42]} />
        </mesh>
        {[0, 1, 2, 3].map((k) => (
          <mesh
            key={k}
            position={[-0.12 + k * 0.09, 0.51, (k % 2) * 0.08]}
            material={m.tin}
            castShadow
          >
            <cylinderGeometry args={[0.048, 0.048, 0.12, 12]} />
          </mesh>
        ))}
      </group>

      {/* Midnight lantern in Shot 6 */}
      {n === 6 && (
        <mesh position={[0.45, -0.35, -0.45]} material={m.glowWarm}>
          <sphereGeometry args={[0.075, 10, 10]} />
        </mesh>
      )}

      {/* Hero Drip Rifle + 4 Ridge Drip Rifles */}
      <DripRifle pos={RIFLE_POS} t={t} idx={0} hero />
      {OTHER_RIFLES.map((p, i) => (
        <DripRifle key={i} pos={p} t={t} idx={i + 1} />
      ))}

      {/* No-Man's-Land Terrain & Barbed Wire */}
      <mesh position={[0, -0.1, -23]} rotation={[-Math.PI / 2, 0, 0]} material={m.earth} receiveShadow>
        <planeGeometry args={[120, 42]} />
      </mesh>
      {wirePickets.map((p, i) => (
        <mesh key={i} position={[p[0], 0.45, p[2]]} material={m.wire} castShadow>
          <cylinderGeometry args={[0.035, 0.04, 1.1, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 0.55, -6.5]} rotation={[0, 0, Math.PI / 2]} material={m.wire}>
        <cylinderGeometry args={[0.015, 0.015, 36, 6]} />
      </mesh>
      {rocks.map((r, i) => (
        <mesh key={i} position={r.p} scale={[r.s, r.s * 0.55, r.s]} material={m.chalk} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.5, 0]} />
        </mesh>
      ))}

      {/* Ottoman Ridge & Trench (z = -44) */}
      <mesh position={[0, OTT.floor - 0.15, OTT.z]} material={m.earth} receiveShadow>
        <boxGeometry args={[60, 0.3, 2.4]} />
      </mesh>
      <Sandbags x0={-14} x1={14} z={OTT.z + 1.0} yBase={0.15} rows={4} matA={m.sandbagDark} matB={m.sandbag} />
      {n === 9 &&
        [0, 1].map((idx) => {
          const f = ottFlash(t, idx);
          if (f <= 0.01) return null;
          return (
            <mesh key={idx} position={[idx === 0 ? -0.45 : 0.65, OTT.par + 0.15, OTT.z + 1.2]} scale={[f * 1.4, f * 1.4, f * 2.4]}>
              <octahedronGeometry args={[0.1, 1]} />
              <meshBasicMaterial color="#FFE290" transparent opacity={0.9} />
            </mesh>
          );
        })}

      {/* Coastal Slope down to Anzac Cove & Aegean Sea (+Z) */}
      <mesh position={[0, -2.5, 16]} rotation={[0.18, 0, 0]} material={m.chalk} receiveShadow>
        <boxGeometry args={[120, 0.5, 30]} />
      </mesh>
      <mesh position={[0, -4.8, 95]} rotation={[-Math.PI / 2, 0, 0]} material={m.sea} receiveShadow>
        <planeGeometry args={[400, 160]} />
      </mesh>

      {/* Evacuation Transport Ships offshore (Shot 7 & Shot 11) */}
      {[-14, 2, 18].map((sx, i) => (
        <group key={i} position={[sx, -4.3, 52 + i * 8]} rotation={[0, 0.25, 0]}>
          <mesh material={m.ship} castShadow>
            <boxGeometry args={[9.5, 1.8, 2.8]} />
          </mesh>
          <mesh position={[0, 1.3, 0]} material={m.ship}>
            <boxGeometry args={[4.2, 1.2, 1.9]} />
          </mesh>
          <mesh position={[-0.8, 2.2, 0]} material={m.iron}>
            <cylinderGeometry args={[0.28, 0.32, 1.6, 10]} />
          </mesh>
          {[-2.2, 0, 2.2].map((lx, j) => (
            <mesh key={j} position={[lx, 0.4, -1.42]} material={m.glowWarm}>
              <sphereGeometry args={[0.14, 8, 8]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
