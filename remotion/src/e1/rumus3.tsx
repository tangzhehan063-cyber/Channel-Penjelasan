// "Rumus 3": tambahan opsional di atas rumus2.tsx (3 Des 2026). Tidak mengubah rumus2 maupun video #08-#10.
// 1. jatuhkan(): jatuh berbasis gravitasi + pantulan teredam, memanjang saat jatuh (stretch), memipih saat mendarat (squash).
// 2. Debu: kepulan debu kecil saat benda mendarat (ber-seed, deterministik).
// 3. BayangTinggi: bayangan kontak mengecil & menebal saat benda mendekati tanah.
// 4. kameraKunci(): kamera kontinu melewati banyak kunci (Hermite, kecepatan tidak berhenti di tiap kunci).
// 5. guncang(): guncangan kamera teredam saat benda berat mendarat.
// 6. PilGaris: label 2D dengan garis penunjuk ke titik 3D, garis tergambar lalu label muncul berpegas.
// Semua fungsi murni dari waktu t (detik): tanpa useFrame, tanpa Math.random.
import * as THREE from 'three';
import {proj2, type Kam} from './Tiang03';
import {Blob, pegas, seg, clamp01} from './rumus2';
import type {V3} from '../kit/waktu';

const G = 9.8;

/** jatuh + pantul. h = tinggi awal (m). Mengembalikan offset y, skala (stretch/squash), status, dan waktu mendarat. */
export const jatuhkan = (t: number, t0: number, h = 1.2, pantul = 0.18) => {
  if (t < t0) return {ada: false, dy: h, s: [1, 1, 1] as V3, tDarat: t0 + Math.sqrt(2 * h / G), mendarat: false};
  const tau = t - t0, tD = Math.sqrt(2 * h / G), vMax = G * tD;
  if (tau < tD) {
    const v = G * tau, st = 1 + 0.16 * (v / vMax);
    return {ada: true, dy: h - 0.5 * G * tau * tau, s: [1 / Math.sqrt(st), st, 1 / Math.sqrt(st)] as V3, tDarat: t0 + tD, mendarat: false};
  }
  const u = tau - tD, A = pantul * h * 0.25, dy = A * Math.exp(-u * 7) * Math.abs(Math.sin(u * 16));
  const sq = 0.22 * Math.exp(-u * 11) * Math.cos(u * 22);
  return {ada: true, dy, s: [1 + sq * 0.5, 1 - sq, 1 + sq * 0.5] as V3, tDarat: t0 + tD, mendarat: true};
};

/** kepulan debu di titik p saat t0 (detik mendarat) */
const acak = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const Debu: React.FC<{p: V3; t: number; t0: number; n?: number; besar?: number; c?: string}> = ({p, t, t0, n = 8, besar = 1, c = '#d9cdb8'}) => {
  const u = t - t0; if (u < 0 || u > 0.7) return null;
  const f = u / 0.7;
  return (<group position={p}>{Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2 + acak(i, 1), r = (0.15 + 0.55 * Math.sqrt(f)) * besar * (0.7 + 0.6 * acak(i, 2)), s = (0.05 + 0.09 * f) * besar;
    return <mesh key={i} position={[Math.cos(a) * r, 0.05 + 0.25 * f * besar * acak(i, 3), Math.sin(a) * r]} scale={[s, s, s]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={c} transparent opacity={0.75 * (1 - f)} depthWrite={false} /></mesh>; })}</group>);
};

/** bayangan kontak yang bereaksi pada tinggi benda di atas lantai */
export const BayangTinggi: React.FC<{p: V3; w: number; d: number; tinggi: number; o?: number}> = ({p, w, d, tinggi, o = 0.6}) => {
  const k = 1 / (1 + tinggi * 0.6);
  return <Blob p={p} w={w * (1.15 - 0.15 * k) + tinggi * 0.25} d={d * (1.15 - 0.15 * k) + tinggi * 0.25} o={o * k} />;
};

/** kamera kontinu: kunci {t, pos, look}; interpolasi Hermite dengan tangen dari tetangga (tidak berhenti di kunci tengah) */
export type Kunci = {t: number; pos: V3; look: V3};
const hermite = (k: Kunci[], t: number, ambil: (x: Kunci) => V3): V3 => {
  if (t <= k[0].t) return ambil(k[0]);
  if (t >= k[k.length - 1].t) return ambil(k[k.length - 1]);
  const i = k.findIndex((x, j) => j < k.length - 1 && t >= x.t && t < k[j + 1].t);
  const a = k[i], b = k[i + 1], dt = b.t - a.t, u = (t - a.t) / dt;
  const tan = (j: number): V3 => { if (j === 0 || j === k.length - 1) return [0, 0, 0]; const p0 = ambil(k[j - 1]), p1 = ambil(k[j + 1]), d = k[j + 1].t - k[j - 1].t; return [(p1[0] - p0[0]) / d, (p1[1] - p0[1]) / d, (p1[2] - p0[2]) / d]; };
  const m0 = tan(i), m1 = tan(i + 1), pa = ambil(a), pb = ambil(b);
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  return [0, 1, 2].map((c) => h00 * pa[c] + h10 * dt * m0[c] + h01 * pb[c] + h11 * dt * m1[c]) as V3;
};
export const kameraKunci = (k: Kunci[], t: number, fov = 32, goyang: V3 = [0, 0, 0]): Kam => {
  const pos = hermite(k, t, (x) => x.pos), look = hermite(k, t, (x) => x.look);
  return {t, pos: [pos[0] + goyang[0], pos[1] + goyang[1], pos[2] + goyang[2]], look, fov};
};

/** guncangan kamera teredam setelah tiap waktu kejadian (detik) */
export const guncang = (t: number, kejadian: number[], amp = 0.12): V3 => {
  let x = 0, y = 0;
  kejadian.forEach((e, i) => { const u = t - e; if (u < 0 || u > 0.6) return; const d = amp * Math.exp(-u * 8); x += d * Math.sin(u * 55 + i); y += d * 0.7 * Math.sin(u * 47 + i * 2); });
  return [x, y, 0];
};

/** label dengan garis penunjuk: titik di objek, garis tergambar ke arah (dx, dy) piksel, lalu pil muncul */
export const PilGaris: React.FC<{t: number; a: number; b: number; at: V3; cam: Kam; text: string; dx?: number; dy?: number; c?: string}> = ({t, a, b, at, cam, text, dx = 160, dy = -150, c = '#2a2a2e'}) => {
  if (t < a || t >= b) return null;
  const o = 1 - seg(t, b - 0.25, b), g = clamp01(seg(t, a, a + 0.3)), k = pegas(t, a + 0.22, {damping: 10, stiffness: 200, mass: 0.5});
  const [x, y] = proj2(cam, at), x2 = x + dx * g, y2 = y + dy * g;
  return (<div style={{position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={x} y1={y} x2={x2} y2={y2} stroke={c} strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={11} fill="#fff" stroke={c} strokeWidth={5} />
    </svg>
    {k > 0.01 && <div style={{position: 'absolute', left: dx >= 0 ? Math.min(600, x + dx) : Math.max(420, x + dx), top: y + dy, transform: `translate(${dx >= 0 ? '0' : '-100%'},-50%) scale(${k})`, transformOrigin: dx >= 0 ? '0 50%' : '100% 50%', padding: '12px 26px 14px', borderRadius: 999, background: c, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 42, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(30,30,30,0.25)'}}>{text}</div>}
  </div>);
};

/** utilitas: warna lerp hex */
export const campur = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k)).getHexString()}`;
