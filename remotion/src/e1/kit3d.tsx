// Diadaptasi dari skill "remotion-3d-skill" (github.com/yusqohid/remotion-3d-skill, MIT, salinan di pustaka-skill/remotion-3d-skill/):
// - StructuralCutaway  -> Sloof: balok beton tembus pandang dengan besi tulangan + sengkang (potongan struktur)
// - ForceVectorArrow   -> PanahGaya: panah gaya dengan denyut naik-turun deterministik
// - proceduralNoise + CinematicCamera "handheldDrift" -> drift(): goyang kamera halus, fungsi waktu murni
// Disesuaikan ke gaya E1-03: tanpa zod/alias @3d-assets, semua gerak = fungsi detik t, warna palet channel.
import * as THREE from 'three';
import type {V3} from '../kit/waktu';

const hashInt = (x: number, seed = 0) => {
  let h = (x ^ seed) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};
/** noise 1D halus deterministik (smoothstep antar titik hash) */
export const noise1 = (t: number, seed = 0) => {
  const i0 = Math.floor(t), f = t - i0, s = f * f * (3 - 2 * f);
  const a = (hashInt(i0, seed) / 0xffffffff) * 2 - 1, b = (hashInt(i0 + 1, seed) / 0xffffffff) * 2 - 1;
  return a + (b - a) * s;
};
/** handheld drift: offset posisi kamera (meter) */
export const drift = (t: number, amp = 0.05): V3 => [amp * noise1(t * 0.55, 11), amp * 0.7 * noise1(t * 0.5, 23), amp * noise1(t * 0.45, 37)];

/** balok sloof terpotong: beton tembus pandang + 4 besi memanjang + sengkang. Sumbu panjang = x lokal. */
export const Sloof: React.FC<{p: V3; L: number; h?: number; d?: number; o: number; rotY?: number; sengkang?: number}> = ({p, L, h = 0.2, d = 0.15, o, rotY = 0, sengkang}) => {
  if (o < 0.01) return null;
  const n = sengkang ?? Math.max(4, Math.round(L / 0.2));
  const besi = '#2f6fb0', skg = '#e0442e';
  return (<group position={p} rotation={[0, rotY, 0]}>
    <mesh><boxGeometry args={[L, h, d]} /><meshStandardMaterial color="#b9b6ae" roughness={0.85} transparent opacity={0.4 * o} depthWrite={false} /></mesh>
    {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sy, sz], i) => <mesh key={i} position={[0, sy * h * 0.3, sz * d * 0.3]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.012, 0.012, L * 0.97, 8]} /><meshStandardMaterial color={besi} roughness={0.3} metalness={0.7} transparent={o < 1} opacity={o} /></mesh>)}
    {Array.from({length: n}, (_, i) => -L / 2 + 0.1 + (i * (L - 0.2)) / (n - 1)).map((x) => <group key={x} position={[x, 0, 0]}>
      {[1, -1].map((s) => <mesh key={`h${s}`} position={[0, s * h * 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.006, d * 0.66, 6]} /><meshStandardMaterial color={skg} transparent={o < 1} opacity={o} /></mesh>)}
      {[1, -1].map((s) => <mesh key={`v${s}`} position={[0, 0, s * d * 0.32]}><cylinderGeometry args={[0.006, 0.006, h * 0.66, 6]} /><meshStandardMaterial color={skg} transparent={o < 1} opacity={o} /></mesh>)}
    </group>)}
  </group>);
};

/** panah gaya: batang + ujung kerucut, denyut naik-turun deterministik (t = detik) */
export const PanahGaya: React.FC<{p: V3; t: number; k: number; L?: number; c?: string; arah?: 'bawah' | 'atas'}> = ({p, t, k, L = 0.9, c = '#e0442e', arah = 'bawah'}) => {
  if (k < 0.01) return null;
  const bob = 0.08 * Math.sin(t * Math.PI * 2 * 1.2 + p[2] * 2);
  const col = new THREE.Color(c);
  return (<group position={[p[0], p[1] + (arah === 'bawah' ? -bob : bob), p[2]]} rotation={[0, 0, arah === 'bawah' ? Math.PI : 0]}>
    <mesh position={[0, L * 0.4, 0]}><cylinderGeometry args={[0.05, 0.05, L * 0.8, 16]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.25} roughness={0.3} transparent={k < 1} opacity={k} /></mesh>
    <mesh position={[0, L * 0.9, 0]}><coneGeometry args={[0.16, 0.36, 16]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.25} roughness={0.3} transparent={k < 1} opacity={k} /></mesh>
  </group>);
};
