// E1 #07 "Kalau Carport Dijadikan Kamar?" (format "Kalau..."). Dibangun dengan RUMUS 2 (rumus2.tsx): kotak membulat warna solid,
// bayangan kontak lembut, gerak pegas + stagger + squash, kamera jalur spline tanpa dip putih, overlay minimal (pil, kicker, caption).
// 100% kode (Remotion + three.js), tanpa API AI. Waktu = VO final public/e1-07 (68,2 dtk). Rencana: e1/e07-carport.md.
// Potongan struktur pakai kit3d.tsx (adaptasi remotion-3d-skill, MIT). Versi lama: Carport07Lama.tsx.
import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter/600.css'; import '@fontsource/inter/700.css'; import '@fontsource/inter/800.css'; import '@fontsource/inter/900.css';
import * as THREE from 'three';
import {Env} from '../pengetahuan/Scene';
import {Captions} from '../kit/teks';
import {FPS, type V3} from '../kit/waktu';
import {Kicker} from './AnatomiRumah';
import {Langit, Mobil03, orb, proj2, Rig2, type Kam} from './Tiang03';
import {PanahGaya, Sloof} from './kit3d';
import {Blob, Cahaya2, clamp01, easeIO, kameraJalur, PAL, pegas, RB, seg, squash, type Jalur} from './rumus2';
import wordsJson from '../../public/e1-07/words.json';

export const R07_FRAMES = Math.round(68.6 * FPS);

// ---------- tata letak (meter) ----------
const ZF = -1.2, ZB = -6.0, ZP = 3.0, H = 3.0, Y0 = 0.3, TOP = Y0 + H;
const CX0 = -2.9, CX1 = -0.15, CXC = (CX0 + CX1) / 2, CW = CX1 - CX0, KZ = 2.5;
const LT = 0.18, COURSE = 0.26, NC = Math.floor((TOP - LT) / COURSE);
const XP = -3.04; // bidang potong (adegan potongan)
const WARNA = ['#efdcbf', '#dfe8d6', '#f1d7bd', '#e3dbe9', '#ece0c6'];
const ROW = [-12, -6, 0, 6, 12];
const MERAH = '#e0442e';

// ---------- adegan ----------
type Adegan = 'hook' | 'lantai' | 'sempadan' | 'jalan' | 'ambon' | 'warung' | 'cek' | 'pondasi' | 'lipat' | 'tutup';
const ADEGAN: [number, Adegan][] = [[10.2, 'hook'], [19.0, 'lantai'], [28.2, 'sempadan'], [37.6, 'jalan'], [45.5, 'ambon'], [52.5, 'warung'], [54.8, 'cek'], [58.5, 'pondasi'], [61.9, 'lipat'], [99, 'tutup']];
const adegan = (t: number): Adegan => ADEGAN.find(([b]) => t < b)![1];
const AWAL: Record<Adegan, number> = {hook: 0, lantai: 10.2, sempadan: 19.0, jalan: 28.2, ambon: 37.6, warung: 45.5, cek: 52.5, pondasi: 54.8, lipat: 58.5, tutup: 61.9};

// ---------- kamera: jalur spline per adegan (potong antar adegan = cut bersih, tanpa dip) ----------
const O = (az: number, el: number, d: number, look: V3) => orb(0, az, el, d, look).pos;
const J = (a: number, b: number, pts: [number, number, number, V3][]): Jalur => ({a, b, pos: pts.map(([az, el, d, l]) => O(az, el, d, l)), look: pts.map((p) => p[3])});
const JALUR: Jalur[] = [
  J(0, 3.4, [[32, 26, 29.2, [-0.6, 2.7, -0.5]], [26, 20, 23.2, [-1, 2.5, 0.4]], [22, 16, 17.2, [-1.4, 2.3, 1]]]),
  J(3.4, 7.7, [[22, 16, 17.2, [-1.4, 2.3, 1]], [8, 20, 21.5, [-1.2, 2.8, 1.2]], [-20, 24, 23.2, [-1.2, 3.0, 0.8]]]),
  J(7.7, 10.2, [[-20, 24, 23.2, [-1.2, 3.0, 0.8]], [-6, 18, 21.5, [-0.6, 2.5, 2.8]], [10, 14, 18.1, [-0.6, 2.2, 4.2]]]),
  // potongan: dari kiri, mendekat ke sambungan pondasi rumah vs lantai carport, lalu mundur ke dinding retak
  J(10.2, 13.6, [[-52, 16, 30, [-2.2, 1.6, 0.0]], [-62, 12, 25, [-2.8, 1.0, -0.4]], [-70, 9, 21, [-3.0, 0.7, -0.6]]]),
  J(13.6, 19.0, [[-70, 9, 21, [-3.0, 0.7, -0.6]], [-72, 11, 23, [-2.9, 1.5, 0.6]], [-66, 14, 26, [-2.6, 2.0, 1.0]]]),
  J(19.0, 28.2, [[20, 52, 58, [0, 0.4, 0.0]], [10, 48, 50, [-0.6, 0.6, 0.4]], [0, 44, 40, [-1.2, 1.2, 0.6]]]),
  J(28.2, 37.6, [[40, 10, 22, [1.2, 1.6, 4.6]], [52, 9, 21, [0.4, 1.5, 5.0]], [64, 12, 23, [0.2, 1.6, 5.0]]]),
  J(37.6, 45.5, [[34, 15, 22, [0, 1.9, 4.4]], [22, 16, 20, [0, 1.8, 4.4]], [12, 18, 21, [0, 1.9, 4.4]]]),
  J(45.5, 52.5, [[30, 13, 17, [-1.5, 2.1, 1.6]], [18, 14, 16, [-1.5, 2.0, 1.6]], [6, 15, 16, [-1.5, 2.0, 1.6]]]),
  J(52.5, 54.8, [[16, 52, 56, [0, 0.4, 0.0]], [8, 48, 52, [-0.4, 0.4, 0.2]]]),
  J(54.8, 58.5, [[-48, 14, 28, [-2.4, 1.2, 0.6]], [-60, 11, 25, [-2.6, 1.0, 0.6]]]),
  J(58.5, 61.9, [[28, 12, 15, [-1.5, 1.8, 1.6]], [12, 14, 15, [-1.5, 1.8, 1.6]]]),
  J(61.9, 68.6, [[32, 26, 29.2, [-0.6, 2.7, -0.5]], [22, 24, 33, [-0.6, 3.0, -0.3]]]),
];
const kamera = (t: number): Kam => { const j = JALUR.find((x) => t < x.b) ?? JALUR[JALUR.length - 1]; const k = kameraJalur(j, t); return {t, pos: k.pos, look: k.look, fov: k.fov}; };

// ---------- mobil utama ----------
const mobil = (t: number, ad: Adegan) => {
  if (ad === 'tutup') return {x: -1.52, z: 0.95, yaw: 0, pitch: 0};
  const a = easeIO(seg(t, 3.6, 4.7)), b = easeIO(seg(t, 4.5, 5.5));
  const x = -1.52 + 5.6 * b, z = 0.95 + 4.0 * a + 0.4 * b, yaw = (Math.PI / 2) * b;
  const rem = t > 5.5 && t < 9 ? Math.exp(-(t - 5.5) * 5) * Math.sin((t - 5.5) * 18) * 0.035 : 0;
  const mundur = a > 0 && a < 1 ? Math.sin(a * Math.PI) * 0.02 : 0;
  return {x, z, yaw, pitch: rem - mundur};
};

// ---------- objek ----------
const SEGI = (() => { const s = new THREE.Shape(); s.moveTo(-3.05, 0); s.lineTo(3.05, 0); s.lineTo(0, 1.6); s.closePath(); return s; })();
const Gevel: React.FC<{z: number; c: string; o: number}> = ({z, c, o}) => {
  const g = useMemo(() => { const e = new THREE.ExtrudeGeometry(SEGI, {depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2}); e.translate(0, 0, -0.07); return e; }, []);
  return <mesh geometry={g} position={[0, TOP, z]} castShadow={o > 0.99} receiveShadow><meshStandardMaterial color={c} roughness={0.8} transparent={o < 1} opacity={o} depthWrite={o > 0.99} /></mesh>;
};
const Jendela: React.FC<{p: V3; w: number; h: number; s?: number; o?: number}> = ({p, w, h, s = 1, o = 1}) => (<group position={p} scale={[s, s, s]}>
  <RB s={[w + 0.16, h + 0.16, 0.1]} c={PAL.kusen} rad={0.04} o={o} />
  <RB p={[0, 0, 0.03]} s={[w, h, 0.08]} c={PAL.kaca} rad={0.02} rough={0.15} emis={0.12} o={o} />
  <RB p={[0, 0, 0.08]} s={[0.05, h, 0.04]} c={PAL.kusen} rad={0.015} o={o} />
</group>);

/** rumah tipe 36 membulat: badan, atap pelana, teras kanan, carport kiri, pagar. o = tembus pandang (potongan). */
const Rumah: React.FC<{c: string; utama: boolean; kamar: boolean; o?: number; gerbang?: boolean}> = ({c, utama, kamar, o = 1, gerbang = true}) => {
  const RISE = 1.6, ang = Math.atan(RISE / 3.05), Ls = 3.05 / Math.cos(ang) + 0.3;
  return (<group>
    <Blob p={[0, 0.012, -3.4]} w={8.2} d={7.6} o={0.7} />
    <RB p={[0, Y0 / 2, (ZF + ZB) / 2]} s={[6.1, Y0, ZF - ZB + 0.1]} c={PAL.cor} rad={0.04} o={o} />
    <RB p={[0, Y0 + H / 2, (ZF + ZB) / 2]} s={[6, H, ZF - ZB]} c={c} rad={0.06} o={o} />
    <Gevel z={ZF + 0.02} c={c} o={o} /><Gevel z={ZB - 0.02} c={c} o={o} />
    {[-1, 1].map((sd) => <RB key={sd} p={[sd * 1.52, TOP + RISE / 2 + 0.08, (ZF + ZB) / 2]} s={[Ls, 0.14, ZF - ZB + 0.8]} c={PAL.atap} rad={0.05} rot={[0, 0, -sd * ang]} />)}
    <RB p={[0, TOP + RISE + 0.12, (ZF + ZB) / 2]} s={[0.3, 0.16, ZF - ZB + 0.84]} c={PAL.atapGelap} rad={0.06} />
    <RB p={[1.5, Y0 + 1.05, ZF + 0.03]} s={[0.92, 2.1, 0.1]} c={PAL.pintu} rad={0.04} />
    <RB p={[1.82, Y0 + 1.05, ZF + 0.1]} s={[0.06, 0.06, 0.06]} c="#f2d16b" rad={0.02} />
    <Jendela p={[-1.3, Y0 + 1.55, ZF + 0.04]} w={1.4} h={1.1} />
    <RB p={[1.5, 0.11, (ZF + 0.7) / 2]} s={[2.9, 0.22, 0.7 - ZF]} c={PAL.cor} rad={0.04} />
    {[0.2, 2.8].map((x) => <RB key={x} p={[x, 1.65, 0.5]} s={[0.2, 3.0, 0.2]} c="#ffffff" rad={0.05} />)}
    <RB p={[1.5, 3.2, (ZF + 0.7) / 2]} s={[3.0, 0.14, 0.7 - ZF + 0.12]} c="#ffffff" rad={0.05} />
    <RB p={[1.5, 0.04, (0.7 + ZP) / 2]} s={[2.9, 0.08, ZP - 0.7 - 0.05]} c={PAL.rumputGelap} rad={0.03} />
    {!utama && <RB p={[CXC, LT / 2, (ZF + ZP) / 2]} s={[CW, LT, ZP - ZF - 0.08]} c={PAL.cor} rad={0.03} />}
    {!kamar && <group>
      <RB p={[CXC, 2.85, (ZF + ZP) / 2]} s={[CW + 0.15, 0.04, ZP - ZF]} c="#d9eef6" rad={0.015} o={0.55} rough={0.2} rot={[-0.05, 0, 0]} bayang={false} />
      {[CX0 + 0.1, CX1 - 0.1].map((x) => <RB key={x} p={[x, 1.42, ZP - 0.25]} s={[0.09, 2.84, 0.09]} c={PAL.besi} rad={0.03} />)}
      <RB p={[CXC, 2.72, ZP - 0.25]} s={[CW, 0.09, 0.09]} c={PAL.besi} rad={0.03} />
    </group>}
    <RB p={[1.55, 0.45, ZP]} s={[2.75, 0.9, 0.16]} c={c} rad={0.05} />
    {Array.from({length: 9}, (_, i) => 0.4 + i * 0.29).map((x) => <RB key={x} p={[x, 1.2, ZP]} s={[0.05, 0.6, 0.05]} c={PAL.besi} rad={0.02} />)}
    <RB p={[1.55, 1.52, ZP]} s={[2.75, 0.06, 0.07]} c={PAL.besi} rad={0.02} />
    {[-2.92, 0.15, 2.92].map((x) => <RB key={x} p={[x, 0.7, ZP]} s={[0.26, 1.4, 0.26]} c={PAL.dinding2} rad={0.06} />)}
    {utama && gerbang && <group position={[-2.8, 0, ZP + 0.05]} rotation={[0, -1.35, 0]}>{[0.3, 0.7, 1.1].map((u) => <RB key={u} p={[u, 0.75, 0]} s={[0.04, 1.2, 0.04]} c={PAL.besi} rad={0.015} />)}<RB p={[0.7, 1.33, 0]} s={[1.3, 0.05, 0.05]} c={PAL.besi} rad={0.02} /></group>}
  </group>);
};

/** lantai cor carport utama (bisa disorot oranye; di adegan potongan menjulur ke bidang potong) */
const LantaiCarport: React.FC<{hi: number; potong: boolean}> = ({hi, potong}) => {
  const x0 = potong ? XP - 0.02 : CX0, w = CX1 - x0;
  const c = `#${new THREE.Color(PAL.cor).lerp(new THREE.Color('#f39a72'), hi).getHexString()}`;
  return <RB p={[x0 + w / 2, LT / 2, (ZF + ZP) / 2]} s={[w, LT, ZP - ZF - 0.08]} c={c} rad={0.03} emis={0.15 * hi} />;
};

/** retak di muka kiri dinding kamar */
const RETAK: [number, number][] = [[2.25, 0.3], [2.08, 0.6], [2.16, 0.86], [1.94, 1.18], [2.02, 1.44], [1.78, 1.78], [1.86, 2.02], [1.6, 2.4], [1.68, 2.66]];
const Retak: React.FC<{k: number}> = ({k}) => {
  if (k < 0.01) return null;
  const n = (RETAK.length - 1) * k;
  return (<group position={[CX0 - 0.012, LT, 0]}>{RETAK.slice(0, -1).map(([z0, y0], i) => { if (i > n) return null; const [z1, y1] = RETAK[i + 1], f = Math.min(1, n - i);
    const ze = z0 + (z1 - z0) * f, ye = y0 + (y1 - y0) * f, L = Math.hypot(ze - z0, ye - y0); if (L < 0.01) return null;
    return <mesh key={i} position={[0, (y0 + ye) / 2, (z0 + ze) / 2]} rotation={[Math.atan2(ze - z0, ye - y0), 0, 0]}><boxGeometry args={[0.02, L + 0.04, 0.055]} /><meshBasicMaterial color="#b52a1a" /></mesh>; })}</group>);
};

/** kamar baru: dinding lapis demi lapis (pegas + squash), genteng jatuh memantul, jendela muncul. turun = amblas (pegas). */
const Kamar: React.FC<{t: number; merah: number; turun: number; tembus?: number}> = ({t, merah, turun, tembus = 1}) => {
  const lapis: React.ReactNode[] = [];
  const col = `#${new THREE.Color(PAL.dinding).lerp(new THREE.Color('#ef8a72'), merah).getHexString()}`;
  for (let i = 0; i < NC; i++) {
    const k = pegas(t, 4.3 + i * 0.075, {damping: 10, stiffness: 170, mass: 0.6});
    if (k <= 0.001) continue;
    const y = LT + COURSE * i + COURSE / 2 + (1 - k) * 0.9, o = clamp01(k * 3) * tembus;
    const lubang = i >= 3 && i <= 7, zc = (ZF + KZ) / 2, dz = KZ - ZF;
    lapis.push(<group key={i} position={[0, y, 0]} scale={squash(k)}>
      <RB p={[CX0 + 0.08, 0, zc]} s={[0.16, COURSE - 0.015, dz]} c={col} rad={0.03} o={o} />
      <RB p={[CX1 - 0.08, 0, zc]} s={[0.16, COURSE - 0.015, dz]} c={col} rad={0.03} o={o} />
      {lubang ? <>
        <RB p={[CX0 + 0.35, 0, KZ]} s={[0.7, COURSE - 0.015, 0.16]} c={col} rad={0.03} o={o} />
        <RB p={[CX1 - 0.35, 0, KZ]} s={[0.7, COURSE - 0.015, 0.16]} c={col} rad={0.03} o={o} />
      </> : <RB p={[CXC, 0, KZ]} s={[CW, COURSE - 0.015, 0.16]} c={col} rad={0.03} o={o} />}
    </group>);
  }
  const genteng = Array.from({length: 6}, (_, i) => { const k = pegas(t, 5.25 + i * 0.09, {damping: 9, stiffness: 160, mass: 0.7}); if (k <= 0.001) return null;
    const z = ZF + 0.1 + i * ((KZ - ZF + 0.5) / 6) + 0.33, y = TOP + 0.42 - (z - ZF) * 0.06 + (1 - k) * 2.2;
    return <RB key={i} p={[CXC, y, z]} s={[CW + 0.35, 0.09, 0.72]} c={i % 2 ? PAL.atap : '#e8835f'} rad={0.035} rot={[0.06, 0, 0]} scale={squash(k)} />; });
  const kj = pegas(t, 6.45, {damping: 8, stiffness: 200, mass: 0.5});
  const pulse = merah > 0 ? 1 + 0.03 * Math.sin(Math.PI * clamp01(merah)) : 1;
  return (<group position={[0, -0.08 * turun, 0]} scale={[pulse, pulse, pulse]}>
    <Blob p={[CXC, LT + 0.01, (ZF + KZ) / 2]} w={CW + 1.2} d={KZ - ZF + 1.2} o={clamp01(seg(t, 4.3, 5.2)) * 0.6} />
    {lapis}{genteng}
    {kj > 0.001 && <Jendela p={[CXC, LT + COURSE * 5.5, KZ + 0.08]} w={1.25} h={1.15} s={Math.max(0.001, kj)} />}
  </group>);
};

/** domino bernomor */
const useAngkaTex = (n: number, c: string) => useMemo(() => {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const g = cv.getContext('2d')!;
  g.fillStyle = c; g.fillRect(0, 0, 256, 512); g.fillStyle = '#ffffff'; g.font = '900 230px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 128, 270);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}, [n, c]);
const Domino: React.FC<{n: number; x: number; t: number; t0: number; jatuh: number}> = ({n, x, t, t0, jatuh}) => {
  const c = n === 1 ? PAL.aksen : PAL.gelap, tx = useAngkaTex(n, c), k = pegas(t, t0, {damping: 9, stiffness: 180, mass: 0.6});
  if (k <= 0.001) return null;
  const W = 0.7, Hd = 1.4, D = 0.24;
  return (<group position={[x, 0.07, 4.9]}>
    <Blob p={[0, 0.005, 0]} w={1.3} d={0.9} o={0.6 * clamp01(k)} />
    <group rotation={[-jatuh * 1.45, 0, 0]} scale={squash(k)}>
      <group position={[0, Hd / 2 + (1 - k) * 1.2, 0]}>
        <RB s={[W, Hd, D]} c={c} rad={0.08} />
        <mesh position={[0, 0, D / 2 + 0.002]}><planeGeometry args={[W * 0.86, Hd * 0.86]} /><meshStandardMaterial map={tx} roughness={0.6} /></mesh>
      </group>
    </group>
  </group>);
};

/** pondasi menerus rumah (batu kali) + sloof bertulang, terlihat di bidang potong */
const PondasiRumah: React.FC<{t0: number; t: number}> = ({t0, t}) => {
  const k = pegas(t, t0, {damping: 12, stiffness: 120});
  if (k <= 0.001) return null;
  const s = Math.min(1, k);
  return (<group scale={[1, s, 1]}>
    <RB p={[XP + 0.3, -0.72, -3.6]} s={[0.66, 0.42, 5.4]} c="#8b8f96" rad={0.05} />
    <RB p={[XP + 0.24, -0.33, -3.6]} s={[0.5, 0.38, 5.2]} c="#9a9ea5" rad={0.05} />
    <Sloof p={[-2.93, 0.06, -3.6]} L={4.8} o={s} rotY={Math.PI / 2} />
  </group>);
};

/** pondasi telapak + kolom baru di sudut kamar (jalan yang aman) */
const PondasiBaru: React.FC<{t: number; t0: number}> = ({t, t0}) => (<group>{[[CX0 + 0.12, KZ - 0.1], [CX0 + 0.12, ZF + 0.25], [CX1 - 0.22, KZ - 0.1], [CX1 - 0.22, ZF + 0.25]].map(([x, z], i) => {
  const k = pegas(t, t0 + i * 0.15, {damping: 10, stiffness: 150}); if (k <= 0.001) return null; const kc = clamp01(pegas(t, t0 + 0.5 + i * 0.15, {damping: 14, stiffness: 90}));
  return <group key={i}>
    <RB p={[x, -0.95, z]} s={[0.8, 0.3, 0.8]} c="#8b8f96" rad={0.05} scale={squash(k)} />
    {kc > 0.01 && <RB p={[x, -0.82 + (TOP + 0.7) * kc / 2, z]} s={[0.24, (TOP + 0.7) * kc, 0.24]} c={PAL.aksen} rad={0.05} />}
  </group>; })}</group>);

/** warung di carport: rak + barang pop stagger, meja lapak lipat, tenda terpal */
const WARNA_BARANG = ['#e9b23c', '#e0442e', '#3e9ad6', '#7fbf6a', '#f0a080'];
const Warung: React.FC<{t: number; t0: number; lipat: number}> = ({t, t0, lipat}) => {
  const kr = pegas(t, t0, {damping: 11, stiffness: 150}), a = lipat * Math.PI / 2, zt = 2.35;
  return (<group>
    {kr > 0.001 && <group position={[CXC, 0, ZF + 0.42]} scale={squash(kr)}>
      <RB p={[0, 0.95, 0]} s={[2.4, 1.7, 0.42]} c="#b98b5a" rad={0.05} />
      {[0.55, 1.05, 1.55].flatMap((y, r) => [-0.9, -0.45, 0, 0.45, 0.9].map((dx, i) => { const k = pegas(t, t0 + 0.3 + (r * 5 + i) * 0.04, {damping: 9, stiffness: 220, mass: 0.4}); if (k <= 0.001) return null;
        return <RB key={`${y}${dx}`} p={[dx, y + 0.14, 0.24]} s={[0.3, 0.26, 0.14]} c={WARNA_BARANG[(i + r) % 5]} rad={0.04} scale={squash(k)} />; }))}
    </group>}
    {Array.from({length: 6}, (_, i) => { const k = pegas(t, t0 + 0.9 + i * 0.07, {damping: 9, stiffness: 170}); if (k <= 0.001) return null;
      return <RB key={i} p={[CX0 + 0.24 + i * 0.475, 2.62 + (1 - k) * 1.4, ZP + 0.2]} s={[0.47, 0.05, 0.75]} c={i % 2 ? '#ffffff' : PAL.aksen} rad={0.02} rot={[0.35, 0, 0]} />; })}
    {(() => { const k = pegas(t, t0 + 1.3, {damping: 10, stiffness: 160}); if (k <= 0.001) return null; return <group scale={squash(k)}>
      <group position={[CXC, 0.86, zt - 0.36]} rotation={[a, 0, 0]}>
        <RB p={[0, 0, 0.36]} s={[2.2, 0.06, 0.74]} c="#c79a63" rad={0.025} />
        {lipat < 0.4 && <>
          <RB p={[-0.55, 0.34, 0.38]} s={[0.72, 0.6, 0.5]} c="#d9eef6" rad={0.04} o={0.55} rough={0.15} />
          {[0.3, 0.6, 0.9].map((x, i) => <RB key={x} p={[x, 0.11, 0.4]} s={[0.22, 0.16, 0.3]} c={WARNA_BARANG[i + 1]} rad={0.04} />)}
        </>}
      </group>
      {[-1, 1].map((sd) => <group key={sd} position={[CXC + sd * 1.0, 0.84, zt - 0.06]} rotation={[-a, 0, 0]}><RB p={[0, -0.33, 0]} s={[0.06, 0.66, 0.06]} c={PAL.besi} rad={0.02} /></group>)}
    </group>; })()}
  </group>);
};

/** rumah polos (adegan Jl. Ambon) */
const RumahPolos: React.FC<{x0: number; c: string}> = ({x0, c}) => (<group position={[x0, 0, 0]}>
  <Blob p={[0, 0.012, -3.2]} w={7} d={7} o={0.6} />
  <RB p={[0, 1.7, -3.2]} s={[5.6, 3.4, 6.0]} c={c} rad={0.06} />
  {[-1, 1].map((s) => <RB key={s} p={[s * 1.4, 4.15, -3.2]} s={[3.3, 0.12, 6.6]} c={PAL.atap} rad={0.05} rot={[0, 0, -s * 0.5]} />)}
  <Jendela p={[-1.2, 1.6, -0.17]} w={1.3} h={1.1} />
  <RB p={[1.4, 1.05, -0.17]} s={[0.9, 2.1, 0.08]} c={PAL.pintu} rad={0.04} />
  <RB p={[0, 0.5, 3.0]} s={[5.6, 1.0, 0.16]} c={c} rad={0.05} />
</group>);
/** garasi semi-permanen di trotoar (ilustrasi), dibongkar: panel terlepas berpegas lalu jatuh mengecil */
const Garasi: React.FC<{t: number}> = ({t}) => {
  const P: {p: V3; s: V3; c: string}[] = [
    {p: [0, 2.5, 4.55], s: [5.5, 0.08, 2.5], c: '#9aa3aa'},
    {p: [0, 1.28, 3.42], s: [5.3, 2.4, 0.05], c: '#b8c0c6'},
    {p: [-2.66, 1.28, 4.55], s: [0.05, 2.4, 2.25], c: '#b8c0c6'},
    {p: [2.66, 1.28, 4.55], s: [0.05, 2.4, 2.25], c: '#b8c0c6'},
    ...[[-2.64, 3.44], [2.64, 3.44], [-2.64, 5.66], [2.64, 5.66]].map(([x, z]) => ({p: [x, 1.28, z] as V3, s: [0.09, 2.5, 0.09] as V3, c: PAL.besi})),
  ];
  return (<group>{P.map(({p, s, c}, i) => { const t0 = 43.55 + i * 0.12, lepas = t > t0 ? t - t0 : 0;
    if (lepas > 1.1) return null;
    const lo = pegas(t, t0, {damping: 7, stiffness: 120}), jatuh = lepas * lepas * 5, sc = 1 - clamp01((lepas - 0.6) / 0.5);
    const dx = (i % 2 ? 1 : -1) * 0.6 * lo, rz = (i % 2 ? 1 : -1) * 0.7 * lo;
    return <RB key={i} p={[p[0] + dx, p[1] - jatuh, p[2] + 0.5 * lo]} s={s} c={c} rad={0.025} rot={[0.3 * lo, 0, rz]} scale={[sc, sc, sc]} />; })}</group>);
};

const Tanah: React.FC<{potong: boolean}> = ({potong}) => {
  const x0 = potong ? XP + 0.06 : -45, w = 45 - x0, cx = (x0 + 45) / 2;
  return (<group>
    <RB p={[cx, -0.06, -2]} s={[w, 0.12, 90]} c={PAL.rumput} rad={0.04} />
    <RB p={[cx, potong ? -2.2 : -1.0, -2]} s={[w, potong ? 4.16 : 1.76, 90]} c="#b89b78" rad={0.04} />
    {potong && <RB p={[XP + 0.07, -0.55, -2]} s={[0.02, 0.4, 50]} c="#a88c6a" rad={0.005} bayang={false} />}
    <RB p={[cx, 0.0, 6.4]} s={[w, 0.1, 5.6]} c={PAL.jalan} rad={0.04} />
    {[-24, -16, -8, 0, 8, 16, 24].filter((x) => x - 1.5 > x0).map((x) => <RB key={x} p={[x, 0.055, 6.4]} s={[3, 0.02, 0.14]} c="#f4f1ea" rad={0.01} bayang={false} />)}
    <RB p={[cx, 0.05, 3.42]} s={[w, 0.12, 0.5]} c={PAL.trotoar} rad={0.04} />
  </group>);
};

const Dunia: React.FC<{t: number; ad: Adegan}> = ({t, ad}) => {
  const m = mobil(t, ad), t0 = AWAL[ad];
  if (ad === 'ambon') return (<group>
    <RB p={[0, -0.15, -4]} s={[90, 0.3, 30]} c={PAL.rumput} rad={0.1} />
    <RB p={[0, 0.1, 4.55]} s={[90, 0.24, 2.4]} c={PAL.trotoar} rad={0.04} />
    <RB p={[0, 0.13, 5.8]} s={[90, 0.3, 0.16]} c="#f4f1ea" rad={0.04} />
    <RB p={[0, -0.02, 9.0]} s={[90, 0.1, 6.4]} c={PAL.jalan} rad={0.04} />
    {[-24, -16, -8, 0, 8, 16, 24].map((x) => <RB key={x} p={[x, 0.04, 9.0]} s={[3, 0.02, 0.14]} c="#f4f1ea" rad={0.01} bayang={false} />)}
    {[-12.4, -6.2, 0, 6.2, 12.4].map((x, i) => <RumahPolos key={x} x0={x} c={WARNA[i]} />)}
    <Garasi t={t} />
    <group position={[0.2, 0.225, 4.55]} rotation={[0, Math.PI / 2, 0]}><Blob p={[0, 0.01, 0]} w={2.4} d={4.6} o={0.5} /><Mobil03 hi={0} /></group>
  </group>);
  const potong = ad === 'lantai' || ad === 'pondasi';
  const kamar = ad === 'hook' ? t > 4.25 : ad === 'lantai' || ad === 'sempadan' || ad === 'jalan' || ad === 'pondasi';
  const warung = ad === 'warung' || ad === 'lipat';
  const sempadan = ad === 'sempadan' || ad === 'cek';
  const lantaiHi = ad === 'lantai' ? clamp01(seg(t, 11.4, 12.0)) : 0;
  const turun = ad === 'lantai' ? pegas(t, 17.0, {damping: 14, stiffness: 80}) : 0;
  const merah = ad === 'sempadan' ? clamp01(seg(t, 23.8, 24.4)) : 0;
  const lewat = ad === 'jalan' ? easeIO(seg(t, 29.6, 33.4)) : 0;
  const remLewat = ad === 'jalan' && t > 33.4 ? Math.exp(-(t - 33.4) * 5) * Math.sin((t - 33.4) * 18) * 0.04 : 0;
  return (<group>
    <Tanah potong={potong} />
    {ROW.filter((x) => !potong || x >= 0).map((x, i) => <group key={x} position={[x, 0, 0]}><Rumah c={WARNA[ROW.indexOf(x)]} utama={x === 0} kamar={x === 0 && kamar} o={x === 0 && potong ? 0.32 : 1} gerbang={!warung} /></group>)}
    {(potong ? [6] : [6, -6]).map((x) => <group key={x} position={[x - 1.52, LT, 0.95]}><Blob p={[0, 0.01, 0]} w={2.4} d={4.6} o={0.55} /><Mobil03 hi={0} /></group>)}
    <LantaiCarport hi={lantaiHi} potong={potong} />
    {kamar && <Kamar t={t} merah={merah} turun={turun} tembus={ad === 'pondasi' ? 0.35 : 1} />}
    {ad === 'lantai' && <>
      <PondasiRumah t={t} t0={11.0} />
      <Retak k={clamp01(seg(t, 17.1, 18.1))} />
      {[0.3, 1.2, 2.1].map((z) => <PanahGaya key={z} p={[CX0 - 0.5, LT + 1.6, z]} t={t} k={clamp01(seg(t, 15.6, 16.0))} L={1.0} />)}
    </>}
    {ad === 'pondasi' && <><PondasiRumah t={t} t0={-1} /><PondasiBaru t={t} t0={55.3} /></>}
    {warung && <Warung t={t} t0={ad === 'warung' ? 45.9 : -1} lipat={ad === 'lipat' ? pegas(t, 60.3, {damping: 13, stiffness: 90}) : 0} />}
    {sempadan && <>
      {(() => { const k = pegas(t, t0 + 0.5, {damping: 14, stiffness: 70}); return <RB p={[-17 + 17 * Math.min(1, k), 0.34, (ZF + ZP) / 2]} s={[34 * Math.min(1, k) + 0.01, 0.03, ZP - ZF]} c={PAL.biru} o={0.5} rad={0.01} bayang={false} />; })()}
      {Array.from({length: 30}, (_, i) => -14.5 + i).map((x, i) => { const k = pegas(t, t0 + 0.7 + i * 0.025, {damping: 9, stiffness: 220, mass: 0.4}); if (k <= 0.001) return null;
        return <RB key={x} p={[x, 0.38, ZF + 0.05]} s={[0.55, 0.05, 0.14]} c="#1f6fb0" rad={0.02} scale={squash(k)} bayang={false} />; })}
    </>}
    {!warung && <group position={[m.x, m.z > 3.1 ? 0.05 : LT, m.z]} rotation={[0, m.yaw, 0]}>
      <Blob p={[0, 0.01, 0]} w={2.4} d={4.6} o={0.55} />
      <group rotation={[m.pitch, 0, 0]}><Mobil03 hi={0} /></group>
    </group>}
    {lewat > 0 && <group position={[-24 + 23.8 * lewat, 0.05, 5.35]} rotation={[0, -Math.PI / 2, 0]}>
      <Blob p={[0, 0.01, 0]} w={2.4} d={4.6} o={0.55} /><group rotation={[remLewat, 0, 0]}><Mobil03 hi={0} /></group></group>}
    {ad === 'hook' && <>
      <Domino n={1} x={-2.4} t={t} t0={8.95} jatuh={easeIO(seg(t, 9.85, 10.2))} />
      <Domino n={2} x={-0.8} t={t} t0={9.15} jatuh={0} />
      <Domino n={3} x={0.8} t={t} t0={9.35} jatuh={0} />
    </>}
  </group>);
};

// ---------- overlay 2D ----------
/** pil label mengikuti titik 3D, muncul dengan pegas */
type PilD = {a: number; b: number; at: V3 | ((t: number) => V3); text: string; c?: string};
const Pil: React.FC<{d: PilD; t: number; cam: Kam}> = ({d, t, cam}) => {
  const k = pegas(t, d.a, {damping: 10, stiffness: 190, mass: 0.5}), o = 1 - seg(t, d.b - 0.25, d.b); if (t >= d.b || k <= 0.01) return null;
  const [x, y] = proj2(cam, typeof d.at === 'function' ? d.at(t) : d.at);
  return <div style={{position: 'absolute', left: Math.max(170, Math.min(910, x)), top: y, transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: '50% 100%', opacity: o, padding: '12px 26px 14px', borderRadius: 999, background: d.c ?? PAL.gelap, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 42, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(30,30,30,0.25)'}}>{d.text}</div>;
};
const mobilAt = (t: number): V3 => { const m = mobil(t, adegan(t)); return [m.x, 1.8, m.z]; };
const PILS: PilD[] = [
  {a: 2.5, b: 3.7, at: mobilAt, text: 'Mobilnya?', c: PAL.aksen},
  {a: 6.7, b: 8.2, at: [CXC, TOP + 0.6, 1.0], text: 'Kamar baru'},
  {a: 11.5, b: 15.4, at: [XP, 0.25, 1.6], text: 'Lantai cor tipis', c: PAL.aksen},
  {a: 12.4, b: 15.4, at: [XP, -0.5, -2.6], text: 'Pondasi rumah'},
  {a: 13.3, b: 15.4, at: [XP, 0.2, 2.7], text: 'Miring ke jalan'},
  {a: 15.7, b: 18.9, at: [CX0 - 0.5, LT + 2.8, 0.0], text: 'Beban tembok', c: MERAH},
  {a: 17.6, b: 18.9, at: [CX0, LT + 0.2, 2.3], text: 'Retak', c: MERAH},
  {a: 20.2, b: 23.6, at: [3.0, 0.3, ZF], text: 'Garis sempadan bangunan', c: PAL.biru},
  {a: 24.0, b: 25.6, at: [CXC, TOP + 0.6, 1.0], text: 'Bangunan permanen', c: MERAH},
  {a: 25.7, b: 28.1, at: [CXC, TOP + 0.6, 1.0], text: 'Teguran', c: PAL.gelap},
  {a: 27.0, b: 28.1, at: [CXC, TOP + 2.0, 1.0], text: 'Perintah bongkar', c: MERAH},
  {a: 29.4, b: 31.3, at: mobilAt, text: 'Mobil di jalan', c: MERAH},
  {a: 38.6, b: 45.4, at: [-4.6, 0.3, 4.6], text: 'Trotoar'},
  {a: 41.3, b: 43.4, at: [1.2, 2.7, 4.5], text: 'Garasi di trotoar', c: MERAH},
  {a: 43.6, b: 45.4, at: [0, 3.0, 4.5], text: 'Dibongkar paksa', c: MERAH},
  {a: 47.7, b: 52.4, at: [CXC, 3.2, 2.3], text: 'Usaha kecil: boleh', c: PAL.hijau},
  {a: 49.4, b: 52.4, at: [CXC, 2.3, 3.2], text: 'Cukup daftar NIB'},
  {a: 52.8, b: 54.7, at: [0, 0.4, ZF], text: 'Cek ke pemda dulu', c: PAL.biru},
  {a: 55.6, b: 58.4, at: [XP, -0.95, KZ - 0.1], text: 'Pondasi sendiri', c: PAL.aksen},
  {a: 57.4, b: 58.4, at: [CXC, 1.6, KZ + 0.2], text: '+ Urus PBG', c: PAL.hijau},
  {a: 59.9, b: 61.8, at: [CXC, 1.5, 2.4], text: 'Lapak lipat'},
];
const KartuPerda: React.FC<{t: number}> = ({t}) => {
  const k = pegas(t, 31.5, {damping: 12, stiffness: 160}), o = 1 - seg(t, 37.1, 37.5); if (k <= 0.01 || t > 37.5) return null;
  const k2 = pegas(t, 33.3, {damping: 11, stiffness: 180}), k3 = pegas(t, 35.4, {damping: 11, stiffness: 180});
  return (<div style={{position: 'absolute', left: 90, right: 90, top: 330, padding: '26px 34px 30px', borderRadius: 32, background: 'rgba(253,250,244,0.97)', boxShadow: '0 16px 40px rgba(30,30,30,0.22)', fontFamily: 'Inter', opacity: o, transform: `scale(${k})`, textAlign: 'center'}}>
    <div style={{fontWeight: 700, fontSize: 34, color: '#6a6a6e'}}>Perda DKI 5/2014, Pasal 140</div>
    <div style={{fontWeight: 900, fontSize: 46, color: MERAH, marginTop: 10, opacity: clamp01(k2), transform: `scale(${Math.max(0.01, k2)})`}}>Dilarang simpan kendaraan di jalan</div>
    <div style={{fontWeight: 900, fontSize: 52, color: PAL.gelap, marginTop: 8, opacity: clamp01(k3), transform: `scale(${Math.max(0.01, k3)})`}}>Wajib punya garasi</div>
  </div>);
};
const SUMBER: [number, number, string][] = [
  [20.0, 28.0, 'Sumber: detikProperti, 3 Okt 2024'],
  [31.6, 37.4, 'Sumber: Perda DKI Jakarta No. 5 Tahun 2014'],
  [38.0, 45.4, 'Ilustrasi. Sumber: kumparan, detikOto, Juni 2026'],
  [47.8, 52.3, 'Sumber: UU 1/2011 Pasal 49; perizinan usaha mikro (OSS)'],
];
const Sumber: React.FC<{t: number}> = ({t}) => <>{SUMBER.map(([a, b, s]) => { const p = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.4, b)); if (p <= 0.01) return null;
  return <div key={s} style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 28, color: '#3a3a3e', opacity: p, textShadow: '0 1px 0 rgba(255,255,255,0.85)'}}>{s}</div>; })}</>;
const Tanya: React.FC<{t: number}> = ({t}) => <>{([['KAMAR?', PAL.aksen, 760, 560, 62.4], ['WARUNG?', PAL.hijau, 330, 680, 62.7], ['TETAP CARPORT?', PAL.biru, 560, 800, 63.0]] as [string, string, number, number, number][]).map(([s, c, x, y, a]) => {
  const k = pegas(t, a, {damping: 9, stiffness: 180, mass: 0.6}); if (k <= 0.01) return null;
  return <div key={s} style={{position: 'absolute', left: x, top: y + Math.sin((t - a) * 2.2) * 6, transform: `translate(-50%,-50%) scale(${k}) rotate(${(x > 540 ? 1 : -1) * 3}deg)`, padding: '14px 32px 16px', borderRadius: 999, background: c, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 48, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,30,30,0.25)'}}>{s}</div>; })}</>;

export const Carport07: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, words = (wordsJson as {words: {word: string; start: number; end: number}[]}).words;
  const ad = adegan(t), cam = kamera(t);
  return (<AbsoluteFill style={{background: 'linear-gradient(180deg,#a9d2f0 0%,#dcecf3 50%,#f4ead8 100%)'}}>
    <Audio src={staticFile('e1-07/vo.wav')} />
    <Langit t={t} />
    <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.15)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{position: cam.pos, fov: 32}} gl={{alpha: true, antialias: true}} shadows={{type: THREE.PCFSoftShadowMap}}>
        <Env intensity={0.3} /><Rig2 k={cam} /><Cahaya2 /><Dunia t={t} ad={ad} />
      </ThreeCanvas>
    </AbsoluteFill>
    {PILS.map((d) => <Pil key={d.text + d.a} d={d} t={t} cam={cam} />)}
    <KartuPerda t={t} />
    {ad === 'tutup' && <Tanya t={t} />}
    <Sumber t={t} />
    <Kicker t={t} a={0.3} b={4.1} text="Carport jadi kamar?" />
    <Kicker t={t} a={8.1} b={10.1} text="Efek domino" />
    <Kicker t={t} a={10.3} b={18.9} text="1 · Lantai" />
    <Kicker t={t} a={19.2} b={28.1} text="2 · Sempadan" />
    <Kicker t={t} a={28.4} b={37.4} text="3 · Mobil ke jalan" />
    <Kicker t={t} a={37.8} b={45.4} text="Bandung, Juni 2026" />
    <Kicker t={t} a={45.7} b={52.4} text="Kalau jadi warung" />
    <Kicker t={t} a={52.7} b={61.8} text="Yang aman" />
    <Kicker t={t} a={62.1} b={66.0} text="Carport kamu jadi apa?" />
    <Kicker t={t} a={66.1} b={68.6} text="Fakta Rumah" />
    <Captions ms={t * 1000} words={words} />
  </AbsoluteFill>);
};
