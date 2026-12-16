// Hero Object: William Scurry's Gallipoli Drip Rifle (Lee-Enfield SMLE Mk III + 2 Ration Tins + Water Drip + Trigger String).
// Modelled from Australian War Memorial (AWM) museum references at metre scale.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, dripFill, tinSink, flashAt, clamp, lerp } from './cues';

// Shared materials
const useRifleMats = () =>
  useMemo(
    () => ({
      wood: new THREE.MeshStandardMaterial({ color: '#5A341C', roughness: 0.55, metalness: 0.08 }),
      steel: new THREE.MeshStandardMaterial({ color: '#262A30', roughness: 0.35, metalness: 0.82 }),
      brass: new THREE.MeshStandardMaterial({ color: '#C49A3E', roughness: 0.32, metalness: 0.88 }),
      tinRust: new THREE.MeshStandardMaterial({ color: '#7E5438', roughness: 0.68, metalness: 0.55 }),
      tinRim: new THREE.MeshStandardMaterial({ color: '#9BA0A6', roughness: 0.42, metalness: 0.78 }),
      water: new THREE.MeshStandardMaterial({
        color: '#6AC4E8',
        roughness: 0.08,
        metalness: 0.15,
        transparent: true,
        opacity: 0.78,
      }),
      twine: new THREE.MeshStandardMaterial({ color: '#C8B088', roughness: 0.88, metalness: 0.0 }),
      flash: new THREE.MeshBasicMaterial({ color: '#FFE290', transparent: true, opacity: 0.95 }),
    }),
    []
  );

export const DripRifle: React.FC<{
  pos: V3;
  t: number;
  idx?: number;
  hero?: boolean;
  rotY?: number;
}> = ({ pos, t, idx = 0, hero = false, rotY = 0 }) => {
  const m = useRifleMats();
  const fill = hero ? dripFill(t) : 0.6;
  const sink = hero ? tinSink(t) : 0;
  const flash = flashAt(t, idx);

  // Lower tin drops 0.055 m as it fills with water, pulling the trigger string taut
  const lowerTinY = -0.22 - sink * 0.055;
  const triggerAngle = -sink * 0.42;

  // Falling water droplet cycle in Shot 10 (slow-motion proof between 58s and 71s)
  const dropCycle = (t * 0.9) % 1;
  const dropY = lerp(-0.025, lowerTinY + 0.05, dropCycle * dropCycle);
  const showDrop = hero && t >= 57.5 && t <= 71.1;

  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* Wooden cradle / sandbag rest */}
      <mesh position={[0, -0.05, 0.05]} material={m.wood} castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.08, 0.42]} />
      </mesh>
      <mesh position={[0, -0.22, 0.24]} material={m.wood} castShadow>
        <boxGeometry args={[0.06, 0.38, 0.06]} />
      </mesh>

      {/* Lee-Enfield SMLE Mk III Rifle (pointing toward -Z enemy ridge) */}
      <group position={[0, 0.04, 0]} rotation={[0.04, 0, 0]}>
        {/* Wooden stock & fore-end */}
        <mesh position={[0, -0.015, 0.28]} material={m.wood} castShadow>
          <boxGeometry args={[0.044, 0.095, 0.36]} />
        </mesh>
        <mesh position={[0, 0.0, -0.18]} material={m.wood} castShadow>
          <boxGeometry args={[0.04, 0.055, 0.62]} />
        </mesh>
        {/* Brass buttplate */}
        <mesh position={[0, -0.02, 0.465]} material={m.brass} castShadow>
          <boxGeometry args={[0.046, 0.11, 0.012]} />
        </mesh>
        {/* Blued steel barrel & nosecap */}
        <mesh position={[0, 0.026, -0.28]} rotation={[Math.PI / 2, 0, 0]} material={m.steel} castShadow>
          <cylinderGeometry args={[0.012, 0.014, 0.78, 12]} />
        </mesh>
        {/* Receiver, bolt handle & 10-round magazine */}
        <mesh position={[0, 0.018, 0.04]} material={m.steel} castShadow>
          <boxGeometry args={[0.042, 0.046, 0.18]} />
        </mesh>
        <mesh position={[0.032, 0.025, 0.06]} rotation={[0, 0, -0.4]} material={m.steel}>
          <cylinderGeometry args={[0.006, 0.006, 0.055, 8]} />
        </mesh>
        <mesh position={[0, -0.042, 0.01]} rotation={[0.12, 0, 0]} material={m.steel} castShadow>
          <boxGeometry args={[0.03, 0.075, 0.065]} />
        </mesh>
        {/* Trigger guard & pivoting trigger */}
        <mesh position={[0, -0.038, 0.11]} material={m.steel}>
          <torusGeometry args={[0.022, 0.004, 6, 14]} />
        </mesh>
        <mesh position={[0, -0.035, 0.11]} rotation={[triggerAngle, 0, 0]} material={m.steel}>
          <boxGeometry args={[0.006, 0.028, 0.008]} />
        </mesh>
      </group>

      {/* Upper Bully-Beef Ration Tin (water reservoir with pinhole) */}
      <group position={[0.095, 0.06, 0.10]}>
        <mesh material={m.tinRust} castShadow receiveShadow>
          <cylinderGeometry args={[0.052, 0.052, 0.125, 16, 1, true]} />
        </mesh>
        <mesh position={[0, -0.062, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.tinRust}>
          <circleGeometry args={[0.052, 16]} />
        </mesh>
        <mesh position={[0, 0.062, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.tinRim}>
          <torusGeometry args={[0.052, 0.004, 8, 18]} />
        </mesh>
        {/* Water level inside upper tin (drains as fill increases) */}
        <mesh position={[0, -0.05 + (1 - fill) * 0.045, 0]} material={m.water}>
          <cylinderGeometry args={[0.048, 0.048, Math.max(0.01, (1 - fill * 0.7) * 0.09), 14]} />
        </mesh>
        {/* Wire bracket holding upper tin to rifle fore-end */}
        <mesh position={[-0.048, -0.01, 0]} rotation={[0, 0, Math.PI / 2]} material={m.steel}>
          <cylinderGeometry args={[0.003, 0.003, 0.095, 6]} />
        </mesh>
      </group>

      {/* Falling Water Droplet */}
      {showDrop && (
        <mesh position={[0.095, dropY, 0.10]} scale={[0.8, 1.45, 0.8]} material={m.water}>
          <sphereGeometry args={[0.009, 10, 10]} />
        </mesh>
      )}

      {/* Lower Hanging Ration Tin (fills & sinks to pull trigger) */}
      <group position={[0.095, lowerTinY, 0.10]}>
        <mesh material={m.tinRust} castShadow receiveShadow>
          <cylinderGeometry args={[0.052, 0.052, 0.125, 16, 1, true]} />
        </mesh>
        <mesh position={[0, -0.062, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.tinRust}>
          <circleGeometry args={[0.052, 16]} />
        </mesh>
        <mesh position={[0, 0.062, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.tinRim}>
          <torusGeometry args={[0.052, 0.004, 8, 18]} />
        </mesh>
        {/* Rising water level inside lower tin */}
        <mesh position={[0, -0.055 + fill * 0.045, 0]} material={m.water}>
          <cylinderGeometry args={[0.048, 0.048, Math.max(0.008, fill * 0.095), 14]} />
        </mesh>
        {/* Twine connecting lower tin to rifle trigger */}
        <mesh position={[-0.048, 0.11, 0.005]} rotation={[0, 0, 0.44]} material={m.twine}>
          <cylinderGeometry args={[0.003, 0.003, 0.21, 6]} />
        </mesh>
      </group>

      {/* Muzzle Flash + Smoke Puff when fired */}
      {flash > 0.01 && (
        <group position={[0, 0.066, -0.72]}>
          <mesh scale={[flash * 1.4, flash * 1.4, flash * 2.8]} material={m.flash}>
            <octahedronGeometry args={[0.09, 1]} />
          </mesh>
          <mesh position={[0, 0.04, -0.14]} scale={[flash * 2.2, flash * 2.2, flash * 2.2]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshBasicMaterial color="#D8CFC4" transparent opacity={clamp(flash * 0.55)} />
          </mesh>
        </group>
      )}
    </group>
  );
};
