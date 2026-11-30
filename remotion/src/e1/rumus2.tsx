// "Rumus 2" kode Remotion + three.js (30 Nov 2026, permintaan user: animasi lama dinilai jelek).
// Prinsip:
// 1. Bentuk: kotak membulat (RoundedBoxGeometry) + warna solid palet terang, tanpa tekstur kanvas berbintik.
// 2. Bayangan: bayangan kontak lembut (blob gradien) di bawah benda + bayangan matahari lembut.
// 3. Gerak: pegas Remotion (spring) per bagian dengan stagger; masuk dengan overshoot + squash/stretch; gerak sekunder (mobil mengangguk saat rem).
// 4. Kamera: satu jalur spline (CatmullRom) per adegan, easing halus, tanpa dip putih; potong antar adegan = match cut.
// 5. Semua gerak = fungsi detik t (deterministik), tanpa useFrame / Math.random.
import {useMemo} from 'react';
import {spring} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {FPS, type V3} from '../kit/waktu';

export const PAL = {
  dinding: '#f0dfc4', dinding2: '#eadcc3', atap: '#dd6c45', atapGelap: '#c9603f', kusen: '#ffffff', kaca: '#a9d6ea',
  pintu: '#3b8c8f', rumput: '#a5cc7f', rumputGelap: '#8fbb6a', jalan: '#9a9fa6', trotoar: '#e2dccf', cor: '#d6d0c4',
  besi: '#3b4048', aksen: '#ef6a4c', biru: '#3e9ad6', hijau: '#3f8a5c', gelap: '#2a2a2e',
};

const geoCache = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, rad: number) => {
  const k = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${rad.toFixed(3)}`;
  let g = geoCache.get(k);
  if (!g) { g = new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); geoCache.set(k, g); }
  return g;
};

/** kotak membulat warna solid. p = pusat, s = ukuran. */
export const RB: React.FC<{p?: V3; s: V3; c: string; rad?: number; rot?: V3; o?: number; rough?: number; emis?: number; bayang?: boolean; scale?: V3}> =
  ({p = [0, 0, 0], s, c, rad = 0.05, rot = [0, 0, 0], o = 1, rough = 0.75, emis = 0, bayang = true, scale = [1, 1, 1]}) => {
    const g = rbox(s[0], s[1], s[2], rad);
    const col = useMemo(() => new THREE.Color(c), [c]);
    return (<mesh geometry={g} position={p} rotation={rot} scale={scale} castShadow={bayang && o > 0.99} receiveShadow>
      <meshStandardMaterial color={col} roughness={rough} metalness={0} emissive={col} emissiveIntensity={emis} transparent={o < 0.999} opacity={o} depthWrite={o > 0.99} />
    </mesh>);
  };

let blobTex: THREE.Texture | null = null;
const getBlob = () => {
  if (blobTex) return blobTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(30,28,24,0.55)'); gr.addColorStop(0.55, 'rgba(30,28,24,0.22)'); gr.addColorStop(1, 'rgba(30,28,24,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); blobTex = new THREE.CanvasTexture(cv); return blobTex;
};
/** bayangan kontak lembut di lantai (ambient occlusion palsu) */
export const Blob: React.FC<{p: V3; w: number; d: number; o?: number}> = ({p, w, d, o = 1}) => (
  <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}><planeGeometry args={[w, d]} /><meshBasicMaterial map={getBlob()} transparent opacity={o} depthWrite={false} /></mesh>);

/** pegas 0..1 (bisa lewat 1 = overshoot) mulai t0 (detik) */
export const pegas = (t: number, t0: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  t < t0 ? 0 : spring({frame: (t - t0) * FPS, fps: FPS, config: {damping: cfg.damping ?? 11, stiffness: cfg.stiffness ?? 150, mass: cfg.mass ?? 0.7}});
/** squash & stretch dari nilai pegas: saat mendarat memipih lalu kembali */
export const squash = (k: number): V3 => { const d = Math.max(-0.25, Math.min(0.25, (k - 1) * 1.4)); return [1 - d * 0.5, 1 + d, 1 - d * 0.5]; };
export const easeIO = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/** kamera jalur spline: titik-titik posisi & target, u (0..1) di-ease */
export type Jalur = {a: number; b: number; pos: V3[]; look: V3[]; fov?: number};
export const kameraJalur = (j: Jalur, t: number) => {
  const u = easeIO(seg(t, j.a, j.b));
  const cp = new THREE.CatmullRomCurve3(j.pos.map((v) => new THREE.Vector3(...v)), false, 'centripetal');
  const cl = new THREE.CatmullRomCurve3(j.look.map((v) => new THREE.Vector3(...v)), false, 'centripetal');
  const p = cp.getPoint(u), l = cl.getPoint(u);
  return {pos: [p.x, p.y, p.z] as V3, look: [l.x, l.y, l.z] as V3, fov: j.fov ?? 32};
};

/** cahaya rumus 2: matahari hangat lembut + isi dingin + langit */
export const Cahaya2: React.FC = () => (<>
  <hemisphereLight args={['#e4f0ff', '#a8977a', 0.6]} />
  <directionalLight position={[-9, 16, 11]} intensity={2.1} color="#ffecd2" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6}
    shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-12} shadow-camera-near={1} shadow-camera-far={70} shadow-bias={-0.0003} shadow-normalBias={0.04} />
  <directionalLight position={[10, 6, -6]} intensity={0.45} color="#cfe2ff" />
</>);
