// E1 #10 "Bangun dari Nol #3: pagar tembok" (10 langkah). RUMUS 2 (rumus2.tsx), satu rumah tunggal (keputusan user 1 Des).
// 100% kode (Remotion + three.js), tanpa API AI. Waktu = VO final public/e1-10 (63,6 dtk). Rencana: e1/e10-pagar-tembok.md.
// Jam bangun tb: rewind + bangun ulang versi hemat (tanpa kolom & ring balok) memakai pemetaan waktu, seperti #08.
import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter/600.css'; import '@fontsource/inter/700.css'; import '@fontsource/inter/800.css'; import '@fontsource/inter/900.css';
import * as THREE from 'three';
import {Env} from '../pengetahuan/Scene';
import {Captions} from '../kit/teks';
import {FPS, type V3} from '../kit/waktu';
import {Kicker} from './AnatomiRumah';
import {Langit, orb, proj2, Rig2, type Kam} from './Tiang03';
import {Sloof as Kerangka} from './kit3d';
import {Blob, Cahaya2, clamp01, easeIO, kameraJalur, PAL, pegas, RB, seg, squash, type Jalur} from './rumus2';
import wordsJson from '../../public/e1-10/words.json';

export const R10_FRAMES = Math.round(64.0 * FPS);
const MERAH = '#e0442e', BATA = '#c97b52', BATA2 = '#b86c45', PLESTER = '#c9c6be', CAT = '#e9dcc0';

// ---------- ukuran ----------
const ZP = 3.5, XA = -6, XB = 6, TB = 0.15;      // garis pagar, ujung, tebal
const PT = 0.25, SL = 0.2, DASAR = PT + SL;        // puncak pondasi, tinggi sloof
const CO = 0.25, NC = 9, NCH = 12;                 // lapis bata: normal 9 (2,25 m), versi hemat 12 (3 m)
const KOL = [-6, -3, 0, 3, 6];

// ---------- jam bangun ----------
const tanpaKolom = (t: number) => t >= 35.1 && t < 57.3;
const jam = (t: number) => {
  if (t < 34.1) return t;
  if (t < 35.1) return 34 - (34 - 16.9) * easeIO(seg(t, 34.1, 35.1));
  if (t < 35.4) return 16.9;
  if (t < 37.6) return 21.7 + (24.0 - 21.7) * easeIO(seg(t, 35.4, 37.6));
  if (t < 57.3) return 24.0;
  return 34;
};

// ---------- pagar ----------
const Pagar: React.FC<{t: number; tb: number; tanpa: boolean; miring: number; turun: number}> = ({t, tb, tanpa, miring, turun}) => {
  const nc = tanpa ? NCH : NC;
  const plester = tanpa ? 0 : clamp01(seg(tb, 30.9, 32.2)), cat = tanpa ? 0 : clamp01(seg(tb, 33.2, 34.0));
  const warna = (x: number, i: number) => { const u = (x - XA) / (XB - XA);
    if (u < cat) return CAT; if (u < plester) return PLESTER; return i % 2 ? BATA : BATA2; };
  const out: React.ReactNode[] = [];
  for (let i = 0; i < nc; i++) {
    const k = pegas(tb, (tanpa ? 21.7 : 21.8) + i * (tanpa ? 0.15 : 0.11), {damping: 10, stiffness: 170, mass: 0.6}); if (k <= 0.001) continue;
    const y = DASAR + i * CO + CO / 2 + (1 - k) * 0.8, o = clamp01(k * 3);
    const segs: [number, number][] = tanpa ? [[XA, XB]] : KOL.slice(0, -1).map((x, j) => [x + 0.11, KOL[j + 1] - 0.11]);
    // offset setengah bata tiap lapis: dua potong per segmen
    segs.forEach(([a, b], j) => { const m = (a + b) / 2 + (i % 2 ? 0.25 : -0.25);
      [[a, m], [m, b]].forEach(([s, e], h) => { const cx = (s + e) / 2;
        out.push(<RB key={`${i}${j}${h}`} p={[cx, y, ZP]} s={[e - s - 0.012, CO - 0.014, TB]} c={warna(cx, i + h)} rad={0.02} o={o} scale={squash(k)} />); }); });
  }
  const tinggiK = NC * CO;
  return (<group position={[0, -turun, 0]} rotation={[miring, 0, 0]}>
    {out}
    {!tanpa && KOL.map((x, i) => {
      const kb = clamp01(seg(tb, 17.7 + i * 0.12, 18.4 + i * 0.12)), kc = clamp01(pegas(tb, 24.6 + i * 0.1, {damping: 14, stiffness: 90}));
      const col = cat > 0.01 && (x - XA) / (XB - XA) < cat ? CAT : plester > 0.01 && (x - XA) / (XB - XA) < plester ? PLESTER : '#b9b6ae';
      return <group key={x}>
        {kb > 0.01 && kc < 0.98 && <group position={[x, DASAR + (tinggiK + 0.25) * kb / 2, ZP]} rotation={[0, 0, Math.PI / 2]}><Kerangka p={[0, 0, 0]} L={(tinggiK + 0.25) * kb} h={0.17} d={0.17} o={1} sengkang={10} /></group>}
        {kc > 0.01 && <RB p={[x, DASAR + (tinggiK + 0.1) * kc / 2, ZP]} s={[0.22, (tinggiK + 0.1) * kc, 0.22]} c={col} rad={0.03} emis={0} />}
      </group>; })}
    {!tanpa && (() => { const k = pegas(tb, 27.1, {damping: 10, stiffness: 140}); if (k <= 0.001) return null; const u = (x: number) => (x - XA) / (XB - XA);
      return <group position={[0, DASAR + tinggiK + 0.1 + (1 - k) * 1.4, ZP]} scale={squash(k)}>
        {[-1, 1].map((s) => <RB key={s} p={[s * 3, 0, 0]} s={[6.1, 0.2, 0.22]} c={cat > 0.5 && u(s * 3) < cat ? CAT : plester > 0.5 && u(s * 3) < plester ? PLESTER : '#b9b6ae'} rad={0.03} />)}
      </group>; })()}
  </group>);
};

/** pondasi: galian, batu kali, sloof (kerangka -> cor). turun: sisi kiri ambles */
const Bawah: React.FC<{tb: number; turun: number}> = ({tb, turun}) => {
  const g = clamp01(seg(tb, 10.7, 11.5));
  const besi = clamp01(seg(tb, 15.0, 15.4)), cor = easeIO(seg(tb, 15.4, 16.6));
  return (<group>
    {g > 0.001 && <RB p={[XA - 0.4 + (XB - XA + 0.8) * g / 2, 0.012, ZP]} s={[(XB - XA + 0.8) * g, 0.02, 0.7]} c="#6e5640" rad={0.01} bayang={false} />}
    {Array.from({length: 2 * 31}, (_, i) => { const lap = i % 2, j = Math.floor(i / 2), x = XA - 0.3 + j * 0.42; const k = pegas(tb, 12.7 + j * 0.02 + lap * 0.3, {damping: 9, stiffness: 220, mass: 0.4}); if (k <= 0.001) return null;
      const dy = x < -2 ? -turun : 0;
      return <RB key={i} p={[x, -0.15 + lap * 0.22 + dy + (1 - k) * 1.2, ZP + Math.sin(i * 3.1) * 0.05]} s={[0.38, 0.22, lap ? 0.32 : 0.42]} c={['#8b8f96', '#9a9ea5', '#7f838a'][i % 3]} rad={0.07} scale={squash(k)} />; })}
    {besi > 0.01 && cor < 0.99 && <Kerangka p={[0, PT + SL / 2, ZP]} L={XB - XA + 0.3} h={SL} d={0.16} o={besi} />}
    {cor > 0.01 && <RB p={[XA - 0.15 + (XB - XA + 0.3) * cor / 2, PT + SL / 2, ZP]} s={[(XB - XA + 0.3) * cor, SL, 0.18]} c="#b9b6ae" rad={0.03} />}
  </group>);
};

const Patok: React.FC<{t: number}> = ({t}) => {
  if (t < 7.6 || t > 12.6) return null;
  const hilang = 1 - seg(t, 12.0, 12.6);
  return (<group scale={[1, hilang, 1]}>
    {[XA - 0.6, XB + 0.6].map((x, i) => { const k = pegas(t, 7.8 + i * 0.12, {damping: 9, stiffness: 200, mass: 0.5}); return k > 0.001 ? <RB key={x} p={[x, 0.45 + (1 - k), ZP]} s={[0.1, 0.9, 0.1]} c="#a8784a" rad={0.02} /> : null; })}
    {(() => { const k = easeIO(seg(t, 8.6, 9.4)), L = (XB - XA + 1.2) * k; return k > 0.001 ? <mesh position={[XA - 0.6 + L / 2, 0.8, ZP]}><boxGeometry args={[L, 0.02, 0.02]} /><meshBasicMaterial color={MERAH} /></mesh> : null; })()}
  </group>);
};

const Rumah: React.FC = () => {
  const RISE = 1.7, ang = Math.atan(RISE / 3.4), Ls = 3.4 / Math.cos(ang) + 0.3, z0 = -3.5;
  const g = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-3.1, 0); s.lineTo(3.1, 0); s.lineTo(0, RISE - 0.05); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, {depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2}); e.translate(0, 0, -0.07); return e; }, []);
  return (<group>
    <Blob p={[0, 0.012, z0]} w={9} d={9} o={0.6} />
    <RB p={[0, 0.15, z0]} s={[6.3, 0.3, 6.3]} c={PAL.cor} rad={0.04} />
    <RB p={[0, 1.8, z0]} s={[6, 3.0, 6]} c={PAL.dinding} rad={0.06} />
    {[-1, 1].map((s) => <mesh key={s} geometry={g} position={[0, 3.3, z0 + s * 3.0]} castShadow receiveShadow><meshStandardMaterial color={PAL.dinding} roughness={0.8} /></mesh>)}
    {[-1, 1].map((s) => <RB key={s} p={[s * 1.6, 3.3 + RISE / 2 + 0.08, z0]} s={[Ls, 0.14, 6.8]} c={PAL.atap} rad={0.05} rot={[0, 0, -s * ang]} />)}
    <RB p={[0, 3.3 + RISE + 0.12, z0]} s={[0.3, 0.16, 6.84]} c={PAL.atapGelap} rad={0.06} />
    <RB p={[1.2, 1.35, z0 + 3.03]} s={[0.9, 2.1, 0.1]} c={PAL.pintu} rad={0.04} />
    <group position={[-1.4, 1.85, z0 + 3.04]}><RB s={[1.3, 1.0, 0.1]} c={PAL.kusen} rad={0.03} /><RB p={[0, 0, 0.03]} s={[1.15, 0.85, 0.08]} c={PAL.kaca} rad={0.02} rough={0.15} emis={0.12} /></group>
  </group>);
};

/** angin: garis-garis putih bergerak ke arah pagar */
const Angin: React.FC<{t: number; k: number}> = ({t, k}) => {
  if (k < 0.01) return null;
  return (<group>{Array.from({length: 14}, (_, i) => { const u = ((t * 0.7 + i * 0.137) % 1); return <RB key={i} p={[XA + (i % 7) * 2 - 0.5, 0.8 + (i % 4) * 0.55, ZP + 6 - u * 5.5]} s={[0.05, 0.05, 1.2]} c="#ffffff" o={0.7 * k * Math.sin(u * Math.PI)} rad={0.02} bayang={false} />; })}</group>);
};

/** ilustrasi kasus Kalibata: tembok tinggi miring di samping bangunan sekolah, roboh menimpa pagar sekolah */
const Kasus: React.FC<{t: number}> = ({t}) => {
  const jatuh = t > 49.2 ? Math.min(1.0, 0.1 + 1.9 * Math.pow(t - 49.2, 2)) : 0.1;
  const pantul = t > 49.89 ? Math.exp(-(t - 49.95) * 6) * Math.sin((t - 49.95) * 24) * 0.04 : 0;
  const ang = jatuh + (jatuh >= 1.0 ? pantul : 0);
  return (<group>
    <RB p={[0, -0.15, 0]} s={[40, 0.3, 30]} c={PAL.rumput} rad={0.1} />
    {/* sekolah: gedung 2 lantai + pagar */}
    <Blob p={[7, 0.01, 0]} w={10} d={8} o={0.5} />
    <RB p={[7, 3.2, -0.5]} s={[8, 6.4, 5]} c="#eae6da" rad={0.06} />
    <RB p={[7, 6.55, -0.5]} s={[8.4, 0.3, 5.4]} c="#c9603f" rad={0.05} />
    <RB p={[2.2, 1.3, 0]} s={[1.6, 2.6, 2.6]} c="#e2ddd0" rad={0.05} />
    <RB p={[2.2, 2.68, 0]} s={[1.8, 0.16, 2.8]} c="#9aa3aa" rad={0.03} />
    <RB p={[1.0, 0.6, 0]} s={[0.16, 1.2, 8]} c="#d6d0c4" rad={0.04} />
    {[1.4, 4.4].flatMap((y) => [3.9, 5.5, 7.1, 8.7, 10.3].map((x) => <group key={`${y}${x}`} position={[x - 0.4, y + 0.6, 2.04]}><RB s={[1.0, 1.1, 0.08]} c={PAL.kusen} rad={0.03} /><RB p={[0, 0, 0.03]} s={[0.86, 0.96, 0.06]} c={PAL.kaca} rad={0.02} rough={0.15} emis={0.12} /></group>))}
    {/* tembok tinggi milik warga, miring ke arah sekolah (sumbu putar di kaki tembok) */}
    <group position={[-1.2, 0, 0.8]} rotation={[0, 0, -ang]}>
      {[0, 1, 2].map((sgm) => <RB key={sgm} p={[0, 2.5, -2.2 + sgm * 2.1 + (ang > 0.99 ? (sgm - 1) * 0.08 : 0)]} s={[0.25, 5, 2.06]} c={sgm === 1 ? '#bdb6a8' : '#c4bdae'} rad={0.04} rot={[ang > 0.99 ? (sgm - 1) * 0.05 : 0, 0, 0]} />)}
    </group>
    {t > 49.9 && Array.from({length: 10}, (_, i) => { const k = clamp01((t - 49.9) * 3); return <RB key={i} p={[0.8 + i * 0.35, 0.15 + Math.abs(Math.sin(i)) * 0.3 * (1 - k), 1 + Math.sin(i * 2.3) * 1.5]} s={[0.3, 0.2, 0.25]} c="#bdb6a8" rad={0.05} rot={[i, i * 2, 0]} />; })}
  </group>);
};

const Dunia: React.FC<{t: number}> = ({t}) => {
  if (t >= 44.5 && t < 53.7) return <Kasus t={t} />;
  const tb = jam(t), tanpa = tanpaKolom(t);
  const turun = tanpa ? 0.14 * easeIO(seg(t, 41.2, 43.0)) : 0;
  const miring = tanpa ? -0.11 * easeIO(seg(t, 43.3, 44.4)) * (t < 53.7 ? 1 : 0.8) : 0;
  const hook = t < 6.6;
  return (<group>
    <Blob p={[0, -1.0, 0]} w={20} d={16} o={0.35} />
    <RB p={[0, -0.5, 0]} s={[16, 0.9, 13]} c="#b89b78" rad={0.18} />
    <RB p={[0, -0.04, 0]} s={[16.1, 0.12, 13.1]} c={PAL.rumput} rad={0.08} />
    <RB p={[0, 0.03, 5.4]} s={[16.05, 0.08, 1.9]} c={PAL.trotoar} rad={0.04} />
    <Rumah />
    {[[-6.5, -5.5], [6.6, -5.0], [5.8, 1.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Blob p={[0, 0.01, 0]} w={1.6} d={1.6} o={0.5} /><RB p={[0, 0.45, 0]} s={[1, 0.9, 1]} c={PAL.rumputGelap} rad={0.45} /></group>)}
    {hook ? (() => { // pagar bata tinggi tanpa tiang, muncul cepat lalu goyah dan hilang
      const goyah = t > 4.4 && t < 5.6 ? Math.sin((t - 4.4) * 20) * 0.03 * (t - 4.4) : 0, hl = 1 - seg(t, 5.6, 6.4);
      return <group scale={[1, hl, 1]} rotation={[goyah, 0, 0]}>{Array.from({length: NCH}, (_, i) => { const k = pegas(t, 1.9 + i * 0.07, {damping: 10, stiffness: 190, mass: 0.5}); if (k <= 0.001) return null;
        return <RB key={i} p={[0, 0.2 + i * CO + CO / 2 + (1 - k) * 0.8, ZP]} s={[XB - XA, CO - 0.014, TB]} c={i % 2 ? BATA : BATA2} rad={0.02} scale={squash(k)} />; })}</group>; })() : <>
      <Patok t={t} />
      <Bawah tb={tb} turun={turun} />
      <Pagar t={t} tb={tb} tanpa={tanpa} miring={miring} turun={0} />
      <Angin t={t} k={tanpa ? clamp01(seg(t, 40.0, 40.6)) * (1 - seg(t, 44.0, 44.5)) : 0} />
    </>}
  </group>);
};

// ---------- kamera ----------
const O = (az: number, el: number, d: number, look: V3) => orb(0, az, el, d, look).pos;
const J = (a: number, b: number, pts: [number, number, number, V3][]): Jalur => ({a, b, pos: pts.map(([az, el, d, l]) => O(az, el, d, l)), look: pts.map((p) => p[3])});
const JALUR: Jalur[] = [
  J(0, 6.9, [[30, 20, 38, [0, 1.8, 1.5]], [18, 16, 34, [0, 1.6, 2.0]], [10, 22, 36, [0, 1.2, 1.5]]]),
  J(6.9, 14.5, [[10, 22, 36, [0, 1.2, 1.5]], [-10, 30, 30, [0, 0.4, 3.0]], [-24, 26, 24, [-1.5, 0.3, 3.4]]]),
  J(14.5, 26.3, [[-24, 26, 24, [-1.5, 0.3, 3.4]], [-32, 18, 22, [-1.5, 1.0, 3.4]], [-18, 16, 30, [0, 1.4, 3.0]]]),
  J(26.3, 34.1, [[-18, 16, 30, [0, 1.4, 3.0]], [8, 18, 32, [0, 1.6, 2.5]], [24, 18, 34, [0, 1.6, 2.0]]]),
  J(34.1, 44.5, [[24, 18, 34, [0, 1.6, 2.0]], [60, 10, 24, [-1, 1.6, 3.4]], [78, 6, 22, [-1, 1.6, 3.4]]]),
  J(44.5, 53.7, [[-32, 14, 28, [1.5, 2.6, 0.5]], [-22, 12, 26, [1.5, 2.4, 0.5]], [-14, 12, 26, [1.5, 2.0, 0.5]]]),
  J(53.7, 57.3, [[78, 6, 22, [-1, 1.6, 3.4]], [70, 8, 24, [-1, 1.6, 3.4]]]),
  J(57.3, 64.0, [[30, 20, 38, [0, 1.8, 1.5]], [14, 22, 42, [0, 2.0, 1.0]]]),
];
const kamera = (t: number): Kam => { const j = JALUR.find((x) => t < x.b) ?? JALUR[JALUR.length - 1]; const k = kameraJalur(j, t); return {t, pos: k.pos, look: k.look, fov: k.fov}; };

// ---------- overlay ----------
type PilD = {a: number; b: number; at: V3; text: string; c?: string};
const Pil: React.FC<{d: PilD; t: number; cam: Kam}> = ({d, t, cam}) => {
  const k = pegas(t, d.a, {damping: 10, stiffness: 190, mass: 0.5}), o = 1 - seg(t, d.b - 0.25, d.b); if (t >= d.b || k <= 0.01) return null;
  const [x, y] = proj2(cam, d.at);
  return <div style={{position: 'absolute', left: Math.max(180, Math.min(900, x)), top: Math.max(420, Math.min(1280, y)), transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: '50% 100%', opacity: o, padding: '12px 26px 14px', borderRadius: 999, background: d.c ?? PAL.gelap, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 42, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(30,30,30,0.25)'}}>{d.text}</div>;
};
const PILS: PilD[] = [
  {a: 3.4, b: 5.4, at: [0, 3.6, ZP], text: 'Tanpa tiang?', c: MERAH},
  {a: 8.7, b: 9.9, at: [0, 1.0, ZP], text: 'Benang lurus', c: MERAH},
  {a: 12.9, b: 14.4, at: [3, 0.4, ZP], text: 'Pondasi batu kali'},
  {a: 15.6, b: 16.9, at: [-2, 0.8, ZP], text: 'Sloof', c: PAL.aksen},
  {a: 18.4, b: 21.0, at: [-3, 2.9, ZP], text: 'Besi kolom'},
  {a: 19.7, b: 21.0, at: [-1.5, 0.9, ZP], text: '±3 m', c: PAL.biru},
  {a: 25.0, b: 26.2, at: [3, 2.9, ZP], text: 'Kolom praktis', c: PAL.aksen},
  {a: 28.4, b: 30.0, at: [0, 3.1, ZP], text: 'Ring balok', c: PAL.aksen},
  {a: 35.7, b: 40.0, at: [0, 3.8, ZP], text: 'Tanpa kolom & ring balok', c: MERAH},
  {a: 40.4, b: 42.0, at: [-4, 2.4, ZP + 2], text: 'Angin', c: PAL.biru},
  {a: 42.1, b: 44.4, at: [-5, 0.2, ZP], text: 'Tanah bergerak', c: MERAH},
  {a: 49.0, b: 53.6, at: [7, 6.9, -0.5], text: 'Sekolah'},
  {a: 46.9, b: 49.1, at: [1.2, 5.6, 0.8], text: 'Tembok ±5 m, sudah miring', c: MERAH},
  {a: 54.0, b: 57.2, at: [0, 3.4, ZP], text: 'Miring = tanda bahaya', c: MERAH},
];
const LANGKAH = ['Patok & benang', 'Gali', 'Pondasi batu kali', 'Sloof', 'Besi kolom', 'Pasang bata', 'Cor kolom', 'Ring balok', 'Plester & aci', 'Cat'];
const MULAI = [6.9, 10.0, 11.9, 14.5, 17.0, 21.1, 23.9, 26.3, 30.1, 32.4];
const Langkah: React.FC<{t: number}> = ({t}) => {
  if (t < 6.9 || t >= 34.1) return null;
  const i = MULAI.filter((m) => t >= m).length - 1, k = pegas(t, MULAI[i], {damping: 10, stiffness: 200, mass: 0.5});
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'Inter'}}>
    <div style={{fontWeight: 800, fontSize: 36, color: '#5a5a5e', letterSpacing: 1}}>LANGKAH {i + 1}/10</div>
    <div style={{fontWeight: 900, fontSize: 76, letterSpacing: -2, color: '#25252a', transform: `scale(${k})`, textShadow: '0 2px 0 rgba(255,255,255,0.7)'}}>{LANGKAH[i]}</div>
    <div style={{display: 'flex', gap: 10, marginTop: 10}}>{LANGKAH.map((_, j) => <div key={j} style={{width: j === i ? 40 : 16, height: 16, borderRadius: 8, background: j < i ? '#2a2a2e' : j === i ? PAL.aksen : 'rgba(255,255,255,0.85)', boxShadow: '0 3px 8px rgba(0,0,0,0.15)'}} />)}</div>
  </div>);
};
const SUMBER: [number, number, string][] = [
  [45.0, 53.6, 'Ilustrasi. Sumber: MetroTV, RRI (Februari 2026)'],
];
const Sumber: React.FC<{t: number}> = ({t}) => <>{SUMBER.map(([a, b, s]) => { const p = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.4, b)); if (p <= 0.01) return null;
  return <div key={s} style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 28, color: '#3a3a3e', opacity: p, textShadow: '0 1px 0 rgba(255,255,255,0.85)'}}>{s}</div>; })}</>;
const Tanya: React.FC<{t: number}> = ({t}) => { if (t < 57.6) return null; const k = pegas(t, 57.7, {damping: 9, stiffness: 180, mass: 0.6});
  return <div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center'}}><div style={{transform: `scale(${k})`, padding: '14px 32px 16px', borderRadius: 999, background: MERAH, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 46, boxShadow: '0 12px 30px rgba(30,30,30,0.25)'}}>Ada yang mulai miring?</div></div>; };

export const Pagar10: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, words = (wordsJson as {words: {word: string; start: number; end: number}[]}).words;
  const cam = kamera(t);
  return (<AbsoluteFill style={{background: 'linear-gradient(180deg,#a9d2f0 0%,#dcecf3 55%,#f4ead8 100%)'}}>
    <Audio src={staticFile('e1-10/vo.wav')} />
    <Langit t={t} />
    <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.15)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{position: cam.pos, fov: 32}} gl={{alpha: true, antialias: true}} shadows={{type: THREE.PCFSoftShadowMap}}>
        <Env intensity={0.3} /><Rig2 k={cam} /><Cahaya2 /><Dunia t={t} />
      </ThreeCanvas>
    </AbsoluteFill>
    {PILS.map((d) => <Pil key={d.text + d.a} d={d} t={t} cam={cam} />)}
    <Langkah t={t} />
    <Tanya t={t} />
    <Sumber t={t} />
    <Kicker t={t} a={0.3} b={6.8} text="Bangun dari Nol" />
    <Kicker t={t} a={34.2} b={44.4} text="Versi hemat" />
    <Kicker t={t} a={44.6} b={53.6} text="Kalibata, Feb 2026" />
    <Kicker t={t} a={53.8} b={57.2} text="Tanda bahaya" />
    <Kicker t={t} a={60.8} b={64.0} text="Fakta Rumah" />
    <Captions ms={t * 1000} words={words} />
  </AbsoluteFill>);
};
