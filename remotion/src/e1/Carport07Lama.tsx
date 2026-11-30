// E1 #07 "Kalau Carport Dijadikan Kamar?" (format eksperimen "Kalau..., apa yang terjadi?"). Gaya E1-03 (style/gaya-e1-03.md).
// 100% kode: Remotion + three.js, tanpa API AI. Waktu = VO final public/e1-07 (68,2 dtk, Gemini Achernar). Rencana: e1/e07-carport.md.
// Skill pustaka: isometric-animation (kamera tele untuk denah sempadan, build di sumbu Y), threejs-animation (gerak = fungsi waktu, acak ber-seed),
// breakdown (x-ray lantai carport vs pondasi rumah, satu momen).
// Bentuk acuan: rumah tipe 36/72 perumahan; carport di halaman depan kiri (atap polikarbonat, 2 tiang besi), teras + pintu kanan.
// 1 satuan = 1 m. Aturan z-fighting: tak ada permukaan sebidang; benda menumpu menancap 0,02 m.
import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter/600.css'; import '@fontsource/inter/700.css'; import '@fontsource/inter/800.css'; import '@fontsource/inter/900.css';
import * as THREE from 'three';
import {Env} from '../pengetahuan/Scene';
import {Captions} from '../kit/teks';
import {camAt, FPS, nudgeKey, r, type Key, type V3} from '../kit/waktu';
import {Kicker, useTex} from './AnatomiRumah';
import {Blok, useBahan, type Bahan} from './look';
import {back, Cahaya, iso, Kabut, Label2, Langit, lerp, Mobil03, orb, Rig2, tele, type Kam, type Lb} from './Tiang03';
import {ANG, BZ, Chip, Dinding, FZ, Gevel, H, Jendela, KM, rnd, RISE, SX, T, TOP, WARNA, Y0, ZB, ZBLK, ZF, ZPAGAR} from './Tipe06';
import {drift, PanahGaya, Sloof} from './kit3d';
import wordsJson from '../../public/e1-07/words.json';

export const R07L_FRAMES = Math.round(68.6 * FPS);
type Tex = ReturnType<typeof useTex>;
const ROW = [-12, -6, 0, 6, 12];
const io = Easing.inOut(Easing.cubic);

// ---------- ukuran carport & kamar baru ----------
const CX0 = -2.95, CX1 = -0.1, CXC = (CX0 + CX1) / 2, CW = CX1 - CX0;   // lebar carport (x)
const CZ0 = ZF + 0.02, CZ1 = ZPAGAR - 0.1, CZC = (CZ0 + CZ1) / 2, CD = CZ1 - CZ0; // dalam carport (z)
const LT = 0.21;                // puncak lantai cor carport
const KZ = 2.55;                // muka depan kamar baru
const KH = TOP - LT;            // tinggi dinding kamar baru

// ---------- shot ----------
type Shot = {a: number; b: number; tele: boolean; keys: Key[]; amb?: boolean; kiriSembunyi?: boolean};
const LK: V3 = [-1.2, 1.4, 0.8];
const SHOTS: Shot[] = [
  {a: 0, b: 10.2, tele: false, keys: [orb(0, 30, 15, 25, LK), orb(3.4, 22, 15, 23, LK), orb(5.0, 2, 18, 26, [-1.2, 1.7, 0.8]), orb(10.2, -26, 21, 27, [-1.2, 1.8, 0.8])]},
  {a: 10.2, b: 19.0, tele: false, kiriSembunyi: true, keys: [orb(10.2, -58, 12, 22, [-1.4, 0.3, 0.6]), orb(11.6, -60, 17, 13, [-2.6, 0.1, 0.4]), orb(14.9, -66, 17, 11.5, [-2.8, 0.15, 0.3]), orb(16.2, -72, 13, 19, [-1.6, 0.5, 1.0]), orb(19.0, -68, 13, 20, [-1.6, 0.8, 1.0])]},
  {a: 19.0, b: 28.2, tele: true, keys: [iso(19.0, [0, 0.4, 0.6], 44, 26, 50), iso(23.6, [-0.8, 0.5, 0.8], 52, 22, 48), iso(28.2, [-1.2, 0.6, 0.8], 60, 18, 46)]},
  {a: 28.2, b: 37.6, tele: false, keys: [orb(28.2, 40, 10, 22, [-0.6, 1.0, 3.4]), orb(31.4, 52, 9, 21, [-1.4, 1.0, 4.2]), orb(37.6, 62, 12, 23, [-2.0, 1.0, 4.6])]},
  {a: 37.6, b: 45.5, tele: false, amb: true, keys: [orb(37.6, 30, 15, 19, [0, 1.2, 4.4]), orb(43.0, 18, 16, 18, [0, 1.2, 4.4]), orb(45.5, 12, 18, 19, [0, 1.3, 4.4])]},
  {a: 45.5, b: 52.5, tele: false, keys: [orb(45.5, 30, 11, 14, [-1.5, 1.2, 1.4]), orb(52.5, 10, 13, 13, [-1.5, 1.2, 1.4])]},
  {a: 52.5, b: 54.8, tele: true, keys: [iso(52.5, [0, 0.4, 0.6], 44, 24, 50), iso(54.8, [0, 0.4, 0.6], 47, 20, 50)]},
  {a: 54.8, b: 58.5, tele: false, kiriSembunyi: true, keys: [orb(54.8, -40, 11, 19, [-1.5, 0.9, 0.8]), orb(58.5, -56, 9, 18, [-1.6, 0.8, 0.9])]},
  {a: 58.5, b: 61.9, tele: false, keys: [orb(58.5, 26, 11, 13, [-1.5, 1.1, 1.4]), orb(61.9, 12, 13, 13, [-1.5, 1.1, 1.4])]},
  {a: 61.9, b: 69, tele: false, keys: [orb(61.9, 30, 15, 25, LK), orb(69, 16, 18, 30, [-0.8, 1.8, 0.6])]},
];
const shotAt = (t: number) => SHOTS.find((s) => t < s.b) ?? SHOTS[SHOTS.length - 1];
const di = (t: number, a: number, b: number) => t >= a && t < b;

// ---------- keadaan per waktu ----------
const keadaan = (t: number) => {
  const s1 = di(t, 0, 10.2), s3 = di(t, 10.2, 19.0), s4 = di(t, 19.0, 28.2), s5 = di(t, 28.2, 37.6);
  const s7 = di(t, 45.5, 52.5), s8a = di(t, 52.5, 54.8), s8b = di(t, 54.8, 58.5), s8c = di(t, 58.5, 61.9);
  const kamarAda = s3 || s4 || s5 || s8b;
  return {
    tembok: s1 ? r(t, 4.3, 5.2, Easing.out(Easing.cubic)) : kamarAda ? 1 : 0,
    atapKamar: s1 ? r(t, 5.1, 6.0, back) : kamarAda ? 1 : 0,
    jendelaKamar: s1 ? r(t, 6.4, 6.9) : kamarAda ? 1 : 0,
    tembokO: s8b ? 0.38 : 1,
    xray: s3 ? r(t, 10.6, 11.3) : s8b ? 1 : 0,
    lantaiHi: s3 ? r(t, 11.4, 12.0) * (1 - r(t, 18.6, 19.0)) : 0,
    miring: s3 ? r(t, 13.2, 13.7) * (1 - r(t, 14.6, 15.0)) : 0,
    beban: s3 ? r(t, 15.6, 16.1) : 0,
    retak: s3 ? r(t, 17.1, 18.1) : 0,
    turun: s3 && t > 17.0 ? spring({frame: (t - 17.0) * FPS, fps: FPS, config: {damping: 14, stiffness: 80}}) : 0,
    gsb: s4 ? r(t, 19.6, 20.3) : s8a ? r(t, 52.6, 53.0) : 0,
    merahKamar: s4 ? r(t, 23.8, 24.5) : 0,
    warung: s7 || s8c ? 1 : 0,
    lipat: s8c ? r(t, 60.3, 61.1, io) : 0,
    pondasiBaru: s8b ? r(t, 55.4, 56.7, Easing.out(Easing.cubic)) : 0,
    mobilLewat: s5 ? r(t, 29.8, 33.6, Easing.out(Easing.quad)) : 0,
  };
};
type K = ReturnType<typeof keadaan>;

/** pose mobil utama: parkir di carport, mundur keluar lalu parkir sejajar di jalan */
type Pose = {x: number; z: number; yaw: number; ada: boolean};
const poseMobil = (t: number): Pose => {
  const sh = shotAt(t);
  if (sh.amb || di(t, 45.5, 52.5) || di(t, 58.5, 61.9)) return {x: 0, z: 0, yaw: 0, ada: false};
  if (t < 3.6 || t >= 61.9) return {x: -1.52, z: 0.95, yaw: 0, ada: true};
  const a = r(t, 3.6, 4.6, io), b = r(t, 4.5, 5.4, io);
  return {x: lerp(-1.52, 0.6, b), z: lerp(0.95, 4.9, a) + 0.45 * b, yaw: (Math.PI / 2) * b, ada: true};
};

// ---------- objek ----------
/** atap carport: polikarbonat bening kebiruan di rangka besi ringan, 2 tiang di depan */
const AtapCarport: React.FC = () => (<group>
  <mesh position={[CXC, 2.86, CZC]} rotation={[-0.045, 0, 0]}><boxGeometry args={[CW + 0.1, 0.03, CD + 0.15]} /><meshStandardMaterial color="#cfe6ef" roughness={0.2} transparent opacity={0.5} depthWrite={false} /></mesh>
  {[CX0 + 0.08, CX1 - 0.08].map((x) => <Blok key={x} p={[x, 1.42, CZ1 - 0.12]} s={[0.08, 2.84, 0.08]} c="#3a3d42" r={0.4} />)}
  <Blok p={[CXC, 2.73, CZ1 - 0.12]} s={[CW, 0.08, 0.08]} c="#3a3d42" r={0.4} />
  {[0.2, 0.5, 0.8].map((f) => <Blok key={f} p={[CXC, 2.86 - (f - 0.5) * CD * 0.045 - 0.04, CZ0 + f * CD]} s={[CW, 0.05, 0.05]} c="#4a4e54" r={0.4} bayang={false} />)}
</group>);

/** lantai cor carport: tipis, miring ke jalan */
const LantaiCarport: React.FC<{x: Tex; hi: number}> = ({x, hi}) => {
  const c = `#${new THREE.Color('#c9c4b8').lerp(new THREE.Color('#f0a080'), hi).getHexString()}`;
  return <mesh position={[CXC, 0.095, CZC]} rotation={[-0.022, 0, 0]} receiveShadow castShadow>
    <boxGeometry args={[CW - 0.02, 0.23, CD]} /><meshStandardMaterial color={c} map={x.beton} roughness={0.9} emissive={new THREE.Color('#e0442e')} emissiveIntensity={0.25 * hi} /></mesh>;
};

/** rumah tipe 36 dengan carport kiri + teras kanan (tanpa kamar baru) */
const Rumah07: React.FC<{b: Bahan; x: Tex; c: string; utama: boolean; k: K}> = ({b, x, c, utama, k}) => {
  const hs = 3.1, Ls = hs / Math.cos(ANG) + 0.02, RZ0 = ZF + 0.35, RZ1 = ZB - 0.3, rl = RZ0 - RZ1, rc = (RZ0 + RZ1) / 2;
  const gt = useMemo(() => { const m = x.genteng.clone(); m.repeat.set(3, 4); m.needsUpdate = true; return m; }, [x.genteng]);
  const adaKamar = utama && k.tembok > 0.001, warung = utama && k.warung > 0.5, o = utama ? 1 - 0.68 * k.xray : 1;
  return (<group>
    <Blok p={[0, Y0 / 2, (ZF + ZB) / 2]} s={[6, Y0, ZF - ZB]} map={x.beton} c="#bdb8ad" o={o} />
    <group position={[0, Y0, FZ]}><Dinding L={6} Ht={H} holes={[[1.5, 0, 0.9, 2.1], [-1.3, 0.9, 1.5, 1.1]]} map={b.plester} o={o} c={c} /></group>
    <group position={[0, Y0, BZ]}><Dinding L={6} Ht={H} holes={[[1.2, 0.9, 1.2, 1.0]]} map={b.plester} o={o} c={c} /></group>
    {[-SX, SX].map((sx) => <Blok key={sx} p={[sx, Y0 + H / 2, -3.6]} s={[T, H, ZF - ZB - 2 * T]} map={b.plester} rep={[3, 1.8]} bump={0.4} c={c} o={o} />)}
    <Blok p={[1.5, Y0 + 1.04, FZ + 0.01]} s={[0.86, 2.06, 0.05]} map={b.kayu} bump={0.4} />
    <Jendela x={-1.3} y={Y0 + 1.45} z={FZ} w={1.5} h={1.1} b={b} o={1} gelap={adaKamar ? 0.7 : 0} />
    <Jendela x={1.2} y={Y0 + 1.4} z={BZ} w={1.2} h={1.0} b={b} o={1} />
    {/* atap pelana */}
    <group position={[0, TOP, 0]}>
      <group position={[0, 0, FZ]}><Gevel map={b.plester} o={o} c={c} /></group>
      <group position={[0, 0, BZ]}><Gevel map={b.plester} o={o} c={c} /></group>
      {[-1, 1].map((s) => <mesh key={s} position={[s * hs / 2, RISE - KM * hs / 2 + 0.06, rc]} rotation={[0, 0, -s * ANG]} castShadow receiveShadow>
        <boxGeometry args={[Ls, 0.08, rl]} /><meshStandardMaterial map={gt} bumpMap={gt} bumpScale={0.8} roughness={0.85} /></mesh>)}
      <Blok p={[0, RISE + 0.1, rc]} s={[0.26, 0.12, rl + 0.04]} c="#a34a2a" r={0.8} />
    </group>
    {/* teras kanan: lantai + 2 tiang + dak tipis */}
    <Blok p={[1.5, 0.12, (ZF + 0.6) / 2]} s={[2.8, 0.24, 0.6 - ZF]} map={x.beton} c="#d2cdc2" />
    <Blok p={[1.5, 0.05, (0.6 + ZPAGAR) / 2]} s={[2.8, 0.1, ZPAGAR - 0.6 - 0.02]} map={b.rumput} rep={[2, 1]} />
    {[0.2, 2.8].map((sx) => <Blok key={sx} p={[sx, 0.24 + 1.45, 0.45]} s={[0.18, 2.9, 0.18]} c="#f4efe4" map={b.plester} />)}
    <Blok p={[1.5, 3.2, (ZF + 0.6) / 2]} s={[2.9, 0.12, 0.6 - ZF + 0.1]} map={x.beton} c="#e8e3d8" />
    {/* carport: lantai cor miring + atap polikarbonat (hilang saat jadi kamar) */}
    <LantaiCarport x={x} hi={utama ? k.lantaiHi : 0} />
    {!adaKamar && <AtapCarport />}
    {/* pagar: dinding rendah + jeruji di kanan, gerbang terbuka di kiri */}
    <Blok p={[1.55, 0.5, ZPAGAR]} s={[2.7, 0.8, 0.14]} map={b.plester} rep={[2, 0.5]} c={c} />
    {Array.from({length: 10}, (_, i) => 0.35 + i * 0.27).map((xx) => <Blok key={xx} p={[xx, 1.18, ZPAGAR]} s={[0.04, 0.58, 0.04]} c="#2f3236" r={0.4} />)}
    <Blok p={[1.55, 1.48, ZPAGAR]} s={[2.7, 0.05, 0.05]} c="#2f3236" r={0.4} />
    {[-2.9, 0.15, 2.9].map((xx) => <Blok key={xx} p={[xx, 0.65, ZPAGAR]} s={[0.24, 1.3, 0.24]} map={b.plester} c="#d8cdb9" />)}
    {!warung && <group position={[-2.75, 0, ZPAGAR + 0.05]} rotation={[0, -1.35, 0]}>{[0.3, 0.7, 1.1].map((u) => <Blok key={u} p={[u, 0.75, 0]} s={[0.03, 1.2, 0.03]} c="#2f3236" r={0.4} />)}<Blok p={[0.7, 1.33, 0]} s={[1.3, 0.04, 0.04]} c="#2f3236" r={0.4} /><Blok p={[0.7, 0.18, 0]} s={[1.3, 0.04, 0.04]} c="#2f3236" r={0.4} /></group>}
    <Blok p={[3, 0.85, (ZB + ZBLK) / 2 - 0.02]} s={[0.12, 1.7, ZB - ZBLK - 0.04]} map={b.plester} rep={[2, 1]} c="#d8cdb9" />
  </group>);
};

/** retak diagonal di muka luar dinding kiri kamar (bidang y-z, x tetap) */
const RETAK: [number, number][] = [[2.32, 0.32], [2.14, 0.62], [2.2, 0.86], [1.98, 1.18], [2.04, 1.42], [1.8, 1.76], [1.86, 2.0], [1.62, 2.36], [1.7, 2.6]];
const Retak: React.FC<{k: number}> = ({k}) => {
  if (k < 0.01) return null;
  const n = (RETAK.length - 1) * k;
  return (<group position={[CX0 - 0.09, LT, 0]}>
    {RETAK.slice(0, -1).map(([z0, y0], i) => { if (i > n) return null; const [z1, y1] = RETAK[i + 1], f = Math.min(1, n - i);
      const ze = lerp(z0, z1, f), ye = lerp(y0, y1, f), L = Math.hypot(ze - z0, ye - y0); if (L < 0.01) return null;
      return <mesh key={i} position={[0, (y0 + ye) / 2, (z0 + ze) / 2]} rotation={[Math.atan2(ze - z0, ye - y0), 0, 0]}><boxGeometry args={[0.02, L + 0.03, 0.05]} /><meshBasicMaterial color="#c9301f" /></mesh>; })}
  </group>);
};

/** kamar baru di bekas carport: dinding tumbuh, atap genteng sambungan turun, jendela depan, pintu ke teras */
const Kamar: React.FC<{k: K; b: Bahan; x: Tex; c: string; t: number}> = ({k, b, x, c, t}) => {
  if (k.tembok < 0.001) return null;
  const o = k.tembokO, sink = 0.07 * k.turun;
  const col = `#${new THREE.Color(c).lerp(new THREE.Color('#e86a55'), 0.6 * k.merahKamar).getHexString()}`;
  return (<group>
    <group position={[0, LT - 0.02 - sink, 0]} scale={[1, Math.max(0.001, k.tembok), 1]}>
      <group position={[CXC + 0.03, 0, KZ]}><Dinding L={CW - 0.05} Ht={KH} holes={[[0, 0.95, 1.4, 1.1]]} map={b.plester} o={o} c={col} /></group>
      <Blok p={[CX0 + T / 2, KH / 2, (CZ0 + KZ) / 2]} s={[T, KH, KZ - CZ0 - 0.08]} map={b.plester} rep={[2.4, 1.8]} bump={0.4} c={col} o={o} />
      <Blok p={[CX1 - T / 2, KH / 2, (CZ0 + KZ) / 2]} s={[T, KH, KZ - CZ0 - 0.08]} map={b.plester} rep={[2.4, 1.8]} bump={0.4} c={col} o={o} />
      {k.jendelaKamar > 0.01 && <Jendela x={CXC + 0.03} y={0.95 + 0.55} z={KZ} w={1.4} h={1.1} b={b} o={k.jendelaKamar * o} />}
    </group>
    {/* atap sambungan: genteng miring ke depan, turun dari atas */}
    {k.atapKamar > 0.001 && <group position={[0, (1 - Math.min(1, k.atapKamar)) * 3.5, 0]}>
      <mesh position={[CXC, TOP + 0.12, (CZ0 + KZ) / 2 + 0.1]} rotation={[0.1, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[CW + 0.14, 0.08, KZ - CZ0 + 0.55]} /><meshStandardMaterial map={x.genteng} roughness={0.85} transparent={o < 1} opacity={o} depthWrite={o >= 1} /></mesh>
    </group>}
    <Retak k={k.retak} />
    {/* beban dinding baru: panah merah menekan lantai tipis */}
    {[0.4, 1.3, 2.2].map((zz) => <PanahGaya key={zz} p={[CX0 - 0.45, LT + 1.35, zz]} t={t} k={k.beban} />)}
  </group>);
};

/** pondasi menerus rumah lama (batu kali) di bawah dinding depan & kiri, tampak saat x-ray */
const PondasiRumah: React.FC<{o: number; b: Bahan; x: Tex}> = ({o, b, x}) => {
  if (o < 0.01) return null;
  const strip: [V3, V3][] = [[[0, 0, FZ], [6, 0, 0.7]], [[-SX, 0, -3.6], [0.7, 0, 4.8]]];
  return (<group>{strip.map(([p, s], i) => <group key={i}>
    <Blok p={[p[0], -0.66, p[2]]} s={[s[0] || 0.7, 0.4, s[2] || 0.7]} map={b.batuan} bump={0.6} o={o} />
    <Blok p={[p[0], -0.26, p[2]]} s={[s[0] ? s[0] - 0.1 : 0.42, 0.4, s[2] ? s[2] - 0.1 : 0.42]} map={b.batuan} bump={0.6} o={o} />
  </group>)}
    <Sloof p={[0, 0.16, FZ]} L={6} o={o} />
    <Sloof p={[-SX, 0.16, -3.6]} L={4.8} o={o} rotY={Math.PI / 2} />
  </group>);
};

/** pondasi telapak + kolom baru untuk kamar (jalan yang aman) */
const PONDASI_BARU: [number, number][] = [[CX0 + 0.2, KZ - 0.1], [CX1 - 0.2, KZ - 0.1], [CX0 + 0.2, 0.7], [CX1 - 0.2, 0.7]];
const PondasiBaru: React.FC<{k: number; x: Tex}> = ({k, x}) => {
  if (k < 0.01) return null;
  const h = k * (TOP + 0.05);
  return (<group>{PONDASI_BARU.map(([cx, cz], i) => <group key={i}>
    <Blok p={[cx, -1.0, cz]} s={[0.8, 0.28, 0.8]} map={x.beton} o={Math.min(1, k * 2)} />
    <Blok p={[cx, -0.86 + h / 2, cz]} s={[0.22, h, 0.22]} c="#ef6a4c" r={0.6} />
  </group>)}</group>);
};

/** warung di carport: meja lapak lipat + etalase + tenda terpal */
const Warung: React.FC<{lipat: number; b: Bahan}> = ({lipat, b}) => {
  const zt = 2.35, a = lipat * Math.PI / 2;
  return (<group>
    {/* meja: daun meja berengsel di tepi belakang, kaki terlipat */}
    <group position={[CXC, 0.86, zt - 0.36]} rotation={[a, 0, 0]}>
      <Blok p={[0, 0, 0.36]} s={[2.2, 0.05, 0.72]} map={b.kayu} />
      {lipat < 0.5 && <>
        <Blok p={[-0.55, 0.36, 0.38]} s={[0.7, 0.62, 0.5]} c="#cfe6ef" o={0.55 * (1 - lipat * 2)} r={0.15} />
        {[-0.75, -0.55, -0.35].map((xx, i) => <Blok key={xx} p={[xx, 0.12, 0.38]} s={[0.14, 0.14, 0.14]} c={['#e9b23c', '#e0442e', '#3e9ad6'][i]} r={0.6} o={1 - lipat * 2} />)}
        {[0.3, 0.6, 0.9].map((xx, i) => <Blok key={xx} p={[xx, 0.1, 0.4]} s={[0.22, 0.16, 0.3]} c={['#f2d16b', '#7fbf6a', '#f0a080'][i]} r={0.7} o={1 - lipat * 2} />)}
      </>}
    </group>
    {[-1, 1].map((s) => <group key={s} position={[CXC + s * 1.0, 0.84, zt - 0.06]} rotation={[-a * 1.0, 0, 0]}>
      <Blok p={[0, -0.32, 0]} s={[0.05, 0.64, 0.05]} c="#3a3d42" r={0.4} />
    </group>)}
    {/* rak barang di belakang */}
    <Blok p={[CXC, 0.9, CZ0 + 0.35]} s={[2.4, 1.6, 0.4]} map={b.kayu} />
    {[0.5, 1.0, 1.45].flatMap((y) => [-0.9, -0.45, 0, 0.45, 0.9].map((dx, i) => <Blok key={`${y}${dx}`} p={[CXC + dx, y + 0.14, CZ0 + 0.6]} s={[0.3, 0.24, 0.12]} c={['#e9b23c', '#e0442e', '#3e9ad6', '#7fbf6a', '#f0a080'][(i + Math.round(y * 2)) % 5]} r={0.6} />))}
    {/* tenda terpal belang di depan atap carport */}
    {Array.from({length: 6}, (_, i) => <Blok key={i} p={[CX0 + 0.24 + i * 0.475, 2.62, CZ1 + 0.18]} s={[0.475, 0.04, 0.7]} c={i % 2 ? '#f4efe4' : '#ef6a4c'} rot={[0.35, 0, 0]} r={0.8} />)}
  </group>);
};

/** tetangga generik (adegan Bandung) */
const RumahPolos: React.FC<{x0: number; c: string; x: Tex; b: Bahan}> = ({x0, c, x, b}) => (<group position={[x0, 0, 0]}>
  <Blok p={[0, 1.7, -3.2]} s={[5.6, 3.4, 6.0]} map={b.plester} rep={[3, 1.6]} />
  {[-1, 1].map((s) => <mesh key={s} position={[s * 1.4, 4.15, -3.2]} rotation={[0, 0, -s * 0.5]} castShadow><boxGeometry args={[3.3, 0.08, 6.6]} /><meshStandardMaterial map={x.genteng} roughness={0.85} /></mesh>)}
  <Blok p={[-1.2, 1.5, -0.18]} s={[1.3, 1.1, 0.06]} c="#9fc3d6" r={0.15} />
  <Blok p={[1.4, 1.05, -0.18]} s={[0.9, 2.1, 0.06]} map={b.kayu} />
  <Blok p={[0, 0.5, 3.0]} s={[5.6, 1.0, 0.14]} map={b.plester} rep={[3, 0.5]} c={c} />
</group>);

/** garasi semi-permanen di atas trotoar (ilustrasi kasus Jl. Ambon), dibongkar: panel jatuh & memudar */
const GarasiTrotoar: React.FC<{c: number}> = ({c}) => {
  if (c >= 0.999) return null;
  const o = 1 - r(c, 0.5, 1);
  const P: {p: V3; s: V3; col: string; i: number}[] = [
    {p: [0, 2.48, 4.5], s: [5.4, 0.06, 2.4], col: '#9aa3aa', i: 0},
    {p: [0, 1.25, 3.42], s: [5.2, 2.4, 0.04], col: '#b4bcc2', i: 1},
    {p: [-2.62, 1.25, 4.5], s: [0.04, 2.4, 2.2], col: '#b4bcc2', i: 2},
    {p: [2.62, 1.25, 4.5], s: [0.04, 2.4, 2.2], col: '#b4bcc2', i: 3},
    ...[[-2.6, 3.42], [2.6, 3.42], [-2.6, 5.58], [2.6, 5.58]].map(([xx, zz], i) => ({p: [xx, 1.25, zz] as V3, s: [0.08, 2.5, 0.08] as V3, col: '#3a3d42', i: 4 + i})),
  ];
  return (<group>{P.map(({p, s, col, i}) => { const d = r(c, 0.05 * i, 0.35 + 0.06 * i, Easing.in(Easing.quad));
    return <Blok key={i} p={[p[0] + (rnd(i, 1) - 0.5) * 1.4 * d, lerp(p[1], 0.25 + s[1] * 0.1, d), p[2] + (rnd(i, 2) - 0.2) * 1.6 * d]} s={s} c={col} r={0.5} o={o} rot={[(rnd(i, 3) - 0.5) * 1.6 * d, 0, (rnd(i, 4) - 0.5) * 2.4 * d]} />; })}
  </group>);
};

const Dunia: React.FC<{t: number; sh: Shot}> = ({t, sh}) => {
  const b = useBahan(), x = useTex(), k = keadaan(t), pm = poseMobil(t);
  const go = 1 - 0.9 * k.xray;
  if (sh.amb) {
    const bongkar = r(t, 43.5, 44.9);
    return (<group>
      <Blok p={[0, -0.1, -4]} s={[80, 0.2, 30]} map={b.rumput} rep={[24, 10]} bump={0.6} />
      <Blok p={[0, 0.1, 4.5]} s={[80, 0.24, 2.4]} map={x.beton} rep={[30, 1]} c="#cbc6bb" />
      <Blok p={[0, 0.13, 5.74]} s={[80, 0.3, 0.16]} c="#e8e3d6" r={0.8} />
      <Blok p={[0, -0.04, 9.0]} s={[80, 0.14, 6.4]} map={b.jalan} rep={[16, 1.5]} bump={0.4} />
      {[-24, -16, -8, 0, 8, 16, 24].map((xx) => <Blok key={xx} p={[xx, 0.045, 9.0]} s={[3, 0.02, 0.12]} c="#e8e3d6" r={0.8} bayang={false} />)}
      {[-12.4, -6.2, 0, 6.2, 12.4].map((xx, i) => <RumahPolos key={xx} x0={xx} c={WARNA[i]} x={x} b={b} />)}
      <GarasiTrotoar c={bongkar} />
      <group position={[0.2, 0.235, 4.5]} rotation={[0, Math.PI / 2, 0]}><Mobil03 hi={0} /></group>
    </group>);
  }
  const kiri = !sh.kiriSembunyi;
  return (<group>
    <Blok p={[0, -0.1, 0]} s={[80, 0.2, 60]} map={b.rumput} rep={[24, 16]} bump={0.6} o={go} />
    {k.xray > 0.01 && <Blok p={[0.2, -0.82, -1.6]} s={[6.0, 1.6, 9.6]} map={b.lempung} rep={[3, 1]} o={0.5 * k.xray} bayang={false} />}
    <Blok p={[0, -0.04, 6.3]} s={[80, 0.14, 5.4]} map={b.jalan} rep={[16, 1.5]} bump={0.4} c="#8f8c86" o={k.xray > 0.01 ? 1 - 0.85 * k.xray : 1} />
    <Blok p={[0, -0.03, 3.35]} s={[80, 0.1, 0.5]} c="#6e6a62" r={0.9} />
    {[-24, -16, -8, 0, 8, 16, 24].map((xx) => <Blok key={xx} p={[xx, 0.045, 6.3]} s={[3, 0.02, 0.12]} c="#e8e3d6" r={0.8} bayang={false} />)}
    {ROW.filter((rx) => kiri || rx >= 0).map((rx, i) => <group key={rx} position={[rx, 0, 0]}><Rumah07 k={k} b={b} x={x} c={WARNA[ROW.indexOf(rx)]} utama={rx === 0} /></group>)}
    {/* mobil tetangga di carport masing-masing (tetangga kanan) */}
    {[6, 12].map((rx) => <group key={rx} position={[rx - 1.52, 0.2, 0.95]}><Mobil03 hi={0} /></group>)}
    <Blok p={[0, 0.9, ZBLK - 0.08]} s={[60, 1.8, 0.14]} map={b.plester} rep={[30, 1]} c="#d8cdb9" />
    <PondasiRumah o={k.xray} b={b} x={x} />
    <Kamar k={k} b={b} x={x} c={WARNA[2]} t={t} />
    <PondasiBaru k={k.pondasiBaru} x={x} />
    {k.warung > 0.5 && <Warung lipat={k.lipat} b={b} />}
    {pm.ada && <group position={[pm.x, pm.z < 2.9 ? 0.2 : 0.06, pm.z]} rotation={[0, pm.yaw, 0]}><Mobil03 hi={di(t, 29.2, 31.4) ? r(t, 29.2, 29.6) : 0} /></group>}
    {k.mobilLewat > 0.001 && <group position={[lerp(-24, -4.4, k.mobilLewat), 0.06, 5.35]} rotation={[0, -Math.PI / 2, 0]}><Mobil03 hi={0} /></group>}
    {/* area sempadan: pita biru dari muka bangunan ke pagar + garis putus-putus */}
    {k.gsb > 0.01 && <>
      <Blok p={[0, 0.3, (ZF + ZPAGAR) / 2]} s={[34, 0.02, ZPAGAR - ZF]} c="#3e9ad6" o={0.42 * k.gsb} bayang={false} />
      {Array.from({length: 34}, (_, i) => -16.5 + i).map((xx) => <Blok key={xx} p={[xx, 0.33, ZF + 0.02]} s={[0.55 * k.gsb, 0.04, 0.12]} c="#1f6fb0" bayang={false} />)}
    </>}
  </group>);
};

// ---------- overlay 2D ----------
const mobilAt = (t: number): V3 => { const p = poseMobil(t); return [p.x, 1.7, p.z]; };
const LABELS: Lb[] = [
  {a: 0.6, b: 2.3, text: 'Carport', at: [CXC, 2.95, 1.6], side: 'R'},
  {a: 2.5, b: 3.9, text: 'Mobilnya?', at: mobilAt, side: 'L'},
  {a: 6.6, b: 9.9, text: 'Kamar baru', at: [CXC, TOP + 0.3, 1.4], side: 'R'},
  {a: 11.5, b: 18.8, text: 'Lantai cor tipis', at: [CX0, 0.12, 1.0], side: 'R', dy: 70},
  {a: 13.3, b: 14.8, text: 'Miring ke jalan', at: [CX0, 0.15, 2.8], side: 'R', dy: -60},
  {a: 12.3, b: 18.8, text: 'Pondasi rumah', at: [CX0, -0.5, FZ], side: 'L', dy: 40},
  {a: 12.0, b: 15.4, text: 'Sloof bertulang', at: [-SX, 0.2, -2.2], side: 'L', dy: -90},
  {a: 15.7, b: 18.8, text: 'Beban tembok baru', at: [CX0 - 0.45, LT + 1.1, 1.3], side: 'L', merah: true, dy: -40},
  {a: 17.6, b: 18.8, text: 'Retak', at: [CX0, LT + 1.6, 1.9], side: 'R', merah: true, dy: -90},
  {a: 20.1, b: 23.6, text: 'Garis sempadan bangunan', at: [-3.4, 0.3, ZF], side: 'L', dy: -40},
  {a: 24.0, b: 28.0, text: 'Bangunan permanen', at: [CXC, TOP + 0.3, 1.2], side: 'R', merah: true},
  {a: 29.4, b: 31.3, text: 'Mobil di jalan', at: mobilAt, side: 'R', merah: true},
  {a: 38.6, b: 45.3, text: 'Trotoar', at: [-4.2, 0.24, 5.2], side: 'L'},
  {a: 41.3, b: 43.4, text: 'Garasi di trotoar', at: [1.6, 2.5, 4.5], side: 'R', merah: true},
  {a: 46.3, b: 52.3, text: 'Warung', at: [CXC, 2.7, 2.3], side: 'R'},
  {a: 55.6, b: 58.4, text: 'Pondasi sendiri', at: [CX0 + 0.2, -1.0, KZ - 0.1], side: 'L', dy: 40},
  {a: 59.9, b: 61.8, text: 'Lapak lipat', at: [CXC + 0.8, 0.9, 2.3], side: 'R'},
];
const DOMINO = ['Lantai', 'Sempadan', 'Mobil'];
const Domino: React.FC<{t: number}> = ({t}) => {
  const p = r(t, 8.1, 8.6, back) * (1 - r(t, 37.2, 37.6)); if (p <= 0.01) return null;
  const nyala = [10.4, 19.3, 28.6];
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', justifyContent: 'center', gap: 18, opacity: Math.min(1, p), transform: `scale(${0.85 + 0.15 * Math.min(1, p)})`}}>
    {DOMINO.map((d, i) => { const on = r(t, nyala[i], nyala[i] + 0.35, back), aktif = on > 0.5 && (i === 2 || t < nyala[i + 1]);
      return <div key={d} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px 12px 14px', borderRadius: 20, fontFamily: 'Inter', fontWeight: 800, fontSize: 34,
        background: on > 0.5 ? (aktif ? '#ef6a4c' : '#2a2a2e') : 'rgba(251,248,241,0.92)', color: on > 0.5 ? '#fff' : '#9a968c', boxShadow: '0 8px 22px rgba(30,30,30,0.18)', transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, on))})`}}>
        <span style={{display: 'inline-flex', width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', background: on > 0.5 ? 'rgba(255,255,255,0.22)' : '#e8e2d4', fontWeight: 900}}>{i + 1}</span>{d}
      </div>; })}
  </div>);
};
const KartuPerda: React.FC<{t: number}> = ({t}) => {
  const i = r(t, 31.5, 32.0, back), o = 1 - r(t, 37.1, 37.5); if (i * o <= 0.01) return null;
  const p2 = r(t, 33.3, 33.7, back), p3 = r(t, 35.4, 35.8, back);
  return (<div style={{position: 'absolute', left: 90, right: 90, top: 400, padding: '26px 34px 30px', borderRadius: 26, background: 'rgba(251,248,241,0.97)', boxShadow: '0 12px 34px rgba(30,30,30,0.22)', fontFamily: 'Inter', opacity: Math.min(1, i) * o, textAlign: 'center'}}>
    <div style={{fontWeight: 700, fontSize: 34, color: '#5a5a5e'}}>Perda DKI 5/2014, Pasal 140</div>
    <div style={{fontWeight: 900, fontSize: 46, color: '#e0442e', marginTop: 10, opacity: Math.min(1, p2), transform: `translateY(${(1 - Math.min(1, p2)) * 16}px)`}}>Dilarang simpan kendaraan di jalan</div>
    <div style={{fontWeight: 900, fontSize: 50, color: '#2a2a2e', marginTop: 8, opacity: Math.min(1, p3), transform: `translateY(${(1 - Math.min(1, p3)) * 16}px)`}}>Wajib punya garasi</div>
  </div>);
};
const SUMBER: [number, number, string][] = [
  [20.0, 28.0, 'Sumber: detikProperti, 3 Okt 2024 (garis sempadan bangunan)'],
  [31.6, 37.4, 'Sumber: Perda DKI Jakarta No. 5 Tahun 2014'],
  [38.0, 45.3, 'Ilustrasi. Sumber: kumparan, detikOto, Juni 2026'],
  [47.8, 52.3, 'Sumber: UU 1/2011 Ps. 49; perizinan usaha mikro via OSS'],
];
const Sumber: React.FC<{t: number}> = ({t}) => <>{SUMBER.map(([a, b, s]) => { const p = r(t, a, a + 0.4) * (1 - r(t, b - 0.4, b)); if (p <= 0.01) return null;
  return <div key={s} style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 28, color: '#3a3a3e', opacity: p, textShadow: '0 1px 0 rgba(255,255,255,0.85)'}}>{s}</div>; })}</>;

export const Carport07Lama: React.FC<{nudge?: number}> = ({nudge = 0}) => {
  const f = useCurrentFrame(), t = f / FPS, ms = t * 1000, words = (wordsJson as {words: {word: string; start: number; end: number}[]}).words;
  const sh = shotAt(t);
  const c0 = nudgeKey(camAt(sh.keys, t), nudge), dr = drift(t, 0.06);
  const cam: Kam = sh.tele ? tele(camAt(sh.keys, t)) : {...c0, pos: [c0.pos[0] + dr[0], c0.pos[1] + dr[1], c0.pos[2] + dr[2]], fov: 34};
  const dip = Math.max(0, ...SHOTS.slice(1).map((s) => r(t, s.a - 0.3, s.a) * (1 - r(t, s.a, s.a + 0.3))));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#bcd8ee 0%,#e6eef0 55%,#f3e9d6 100%)'}}>
      <Audio src={staticFile('e1-07/vo.wav')} />
      <Langit t={t} />
      <AbsoluteFill style={{filter: 'contrast(1.07) saturate(1.1)'}}>
        <ThreeCanvas width={1080} height={1920} camera={{position: cam.pos, fov: 34}} gl={{alpha: true, antialias: true}} shadows>
          <Env intensity={0.8} /><Rig2 k={cam} /><Cahaya /><Kabut tele={cam.fov < 10} /><Dunia t={t} sh={sh} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,24,34,0.3) 100%)', pointerEvents: 'none'}} />
      {LABELS.map((l) => <Label2 key={l.text} l={l} t={t} cam={cam} />)}
      <Domino t={t} />
      <Chip t={t} a={25.7} b={28.0} text="Teguran" x={540} y={470} c="#2a2a2e" />
      <Chip t={t} a={27.0} b={28.0} text="Perintah bongkar" x={540} y={590} />
      <KartuPerda t={t} />
      <Chip t={t} a={43.6} b={45.3} text="Dibongkar paksa Satpol PP" x={540} y={500} />
      <Chip t={t} a={47.8} b={52.3} text="Usaha kecil di rumah: boleh" x={540} y={420} c="#3f8a5c" />
      <Chip t={t} a={49.4} b={52.3} text="Cukup daftar NIB" kecil="asal nggak mengganggu fungsi rumah" x={540} y={560} c="#2a2a2e" />
      <Chip t={t} a={52.8} b={54.7} text="Cek ke pemda dulu" kecil="jarak sempadan beda tiap daerah" x={540} y={460} c="#3e9ad6" />
      <Chip t={t} a={57.5} b={58.4} text="+ Urus PBG" x={540} y={460} c="#3f8a5c" />
      {(t < 10.2 || t >= 61.9) && <>
        <Chip t={t} a={62.4} b={68.6} text="KAMAR?" x={760} y={540} />
        <Chip t={t} a={62.7} b={68.6} text="WARUNG?" x={330} y={660} c="#3f8a5c" />
        <Chip t={t} a={63.0} b={68.6} text="TETAP CARPORT?" x={560} y={790} c="#3e9ad6" />
      </>}
      <Sumber t={t} />
      <Kicker t={t} a={0.3} b={4.1} text="Carport jadi kamar?" />
      <Kicker t={t} a={4.3} b={8.0} text="Kita coba" />
      <Kicker t={t} a={8.1} b={37.4} text="Efek domino" />
      <Kicker t={t} a={37.8} b={45.3} text="Bandung, Juni 2026" />
      <Kicker t={t} a={45.7} b={52.4} text="Kalau jadi warung" />
      <Kicker t={t} a={52.7} b={61.8} text="Yang aman" />
      <Kicker t={t} a={62.2} b={66.0} text="Carport kamu jadi apa?" />
      <Kicker t={t} a={66.1} b={68.6} text="Fakta Rumah" />
      <AbsoluteFill style={{background: '#fbf8f1', opacity: dip, pointerEvents: 'none'}} />
      <Captions ms={ms} words={words} />
    </AbsoluteFill>
  );
};
