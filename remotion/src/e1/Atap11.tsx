// E1 #11 "Bangun dari Nol #4: atap baja ringan" (10 langkah). RUMUS 3 (rumus3.tsx di atas rumus2.tsx), satu rumah tunggal.
// 100% kode (Remotion + three.js), tanpa API AI. Waktu = VO final public/e1-11 (62,1 dtk). Rencana: e1/e11-atap-baja-ringan.md.
// Jam bangun tb (rewind + bangun ulang versi hemat), seperti #08/#10. Atap terbang & kasus Maros = ilustrasi.
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter/600.css'; import '@fontsource/inter/700.css'; import '@fontsource/inter/800.css'; import '@fontsource/inter/900.css';
import * as THREE from 'three';
import {Env} from '../pengetahuan/Scene';
import {Captions} from '../kit/teks';
import {FPS, type V3} from '../kit/waktu';
import {Kicker} from './AnatomiRumah';
import {Langit, orb, Rig2, type Kam} from './Tiang03';
import {Blob, Cahaya2, clamp01, easeIO, PAL, pegas, RB, seg} from './rumus2';
import {Debu, guncang, jatuhkan, kameraKunci, PilGaris, type Kunci} from './rumus3';
import wordsJson from '../../public/e1-11/words.json';

export const R11_FRAMES = Math.round(62.5 * FPS);
const MERAH = '#e0442e', BAJA = '#b7bec6', BAJA2 = '#9aa3ac';

// ---------- ukuran ----------
const A = 3, H = 3.0, Y0 = 0.3, RB_H = 0.22, TOP = Y0 + H + RB_H;   // puncak ring balok
const RISE = 1.9, EAVE = 3.45, ANG = Math.atan(RISE / EAVE), LRAF = Math.hypot(RISE, EAVE);
const ZK = [-3, -1.8, -0.6, 0.6, 1.8, 3];                             // kuda-kuda tiap 1,2 m

// ---------- jam bangun ----------
const hematT = (t: number) => t >= 36.4 && t < 55.4;
const jam = (t: number) => {
  if (t < 35.6) return t;
  if (t < 36.4) return 35.5 - (35.5 - 11.7) * easeIO(seg(t, 35.6, 36.4));
  if (t < 36.7) return 11.7;
  if (t < 40.0) return 11.7 + (35.5 - 11.7) * easeIO(seg(t, 36.7, 40.0));
  if (t < 55.4) return 35.5;
  return 35.5;
};

/** batang 3D dari a ke b */
const Batang: React.FC<{a: V3; b: V3; th?: number; c?: string; o?: number}> = ({a, b, th = 0.07, c = BAJA, o = 1}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), m = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={m} quaternion={q} castShadow><boxGeometry args={[th, L, th * 1.2]} /><meshStandardMaterial color={c} roughness={0.35} metalness={0.55} transparent={o < 1} opacity={o} /></mesh>;
};
/** titik di kasau sisi s (−1 kiri, +1 kanan), f 0 = tepi bawah, 1 = puncak */
const kasau = (s: number, f: number, naik = 0): [number, number] => [s * EAVE * (1 - f) + s * naik * Math.sin(ANG), TOP + RISE * f + naik * Math.cos(ANG)];

const Rumah: React.FC<{tb: number; hemat: boolean}> = ({tb, hemat}) => {
  const ratakan = clamp01(seg(tb, 6.0, 7.8));
  const rb = hemat ? '#a8a091' : `#${new THREE.Color('#c8c3b8').lerp(new THREE.Color('#e4e0d6'), ratakan).getHexString()}`;
  return (<group>
    <Blob p={[0, 0.012, 0]} w={9.5} d={9.5} o={0.6} />
    <RB p={[0, Y0 / 2, 0]} s={[6.3, Y0, 6.3]} c={PAL.cor} rad={0.04} />
    <RB p={[0, Y0 + H / 2, 0]} s={[6, H, 6]} c={PAL.dinding} rad={0.05} />
    <RB p={[1.2, Y0 + 1.05, A + 0.03]} s={[0.9, 2.1, 0.1]} c={PAL.pintu} rad={0.04} />
    <group position={[-1.4, Y0 + 1.55, A + 0.04]}><RB s={[1.3, 1.0, 0.1]} c={PAL.kusen} rad={0.03} /><RB p={[0, 0, 0.03]} s={[1.15, 0.85, 0.08]} c={PAL.kaca} rad={0.02} rough={0.15} emis={0.12} /></group>
    {[-1, 1].map((s) => <RB key={s} p={[s * (A - 0.06), Y0 + H + RB_H / 2, 0]} s={[0.24, RB_H, 2 * A + 0.1]} c={rb} rad={0.03} />)}
    {[-1, 1].map((s) => <RB key={`z${s}`} p={[0, Y0 + H + RB_H / 2, s * (A - 0.06)]} s={[2 * A - 0.4, RB_H, 0.24]} c={rb} rad={0.03} />)}
    {hemat && [0.3, -1.1, 1.7].map((z, i) => <RB key={i} p={[A + 0.065, Y0 + H + 0.11, z]} s={[0.01, 0.03, 0.5]} c="#6d655a" rad={0.004} bayang={false} />)}
  </group>);
};

/** tanda posisi kuda-kuda di ring balok */
const Tanda: React.FC<{tb: number}> = ({tb}) => <>{ZK.flatMap((z, i) => [-1, 1].map((s) => { const k = pegas(tb, 9.4 + i * 0.09, {damping: 10, stiffness: 220, mass: 0.4}); if (k <= 0.01 || tb > 16.5) return null;
  return <RB key={`${i}${s}`} p={[s * (A - 0.06), TOP + 0.012, z]} s={[0.26, 0.02, 0.06 * Math.min(1, k)]} c={MERAH} rad={0.01} bayang={false} />; }))}</>;

/** sepatu rangka + dynabolt (hemat: 1 baut, normal: 2) */
const Sepatu: React.FC<{tb: number; t: number; hemat: boolean; lepas: number}> = ({tb, t, hemat, lepas}) => <>{ZK.flatMap((z, i) => [-1, 1].map((s) => {
  const j = jatuhkan(tb, 12.4 + i * 0.1 + (s > 0 ? 0.05 : 0), 0.8); if (!j.ada) return null;
  const nb = hemat ? 1 : 2, x = s * (A - 0.06);
  return <group key={`${i}${s}`} position={[x, TOP + j.dy + lepas * (2 + i * 0.3), z]} rotation={[0, 0, lepas * s * 0.8]}>
    <RB p={[0, 0.02, 0]} s={[0.2, 0.04, 0.16]} c={BAJA2} rad={0.01} scale={j.s} />
    <RB p={[-s * 0.08, 0.14, 0]} s={[0.04, 0.24, 0.16]} c={BAJA2} rad={0.01} scale={j.s} />
    {Array.from({length: nb}, (_, b) => { const kb = pegas(tb, 14.6 + i * 0.08 + b * 0.05, {damping: 9, stiffness: 220, mass: 0.4}); if (kb <= 0.01) return null;
      return <mesh key={b} position={[0.03, 0.05, (b - (nb - 1) / 2) * 0.08]} rotation={[0, (1 - kb) * 6, 0]} scale={[kb, kb, kb]}><cylinderGeometry args={[0.025, 0.025, 0.06, 8]} /><meshStandardMaterial color="#e8c43a" metalness={0.6} roughness={0.3} /></mesh>; })}
    <Debu p={[0, 0, 0]} t={tb} t0={j.tDarat} n={5} besar={0.35} />
  </group>; }))}</>;

/** atap: kuda-kuda (+penopang, batang pembagi), ikatan angin, reng, genteng, nok. Satu grup agar bisa terbang bersama. */
const Atap: React.FC<{tb: number; t: number}> = ({tb, t}) => {
  const out: React.ReactNode[] = [];
  ZK.forEach((z, i) => {
    const j = jatuhkan(tb, 16.6 + i * 0.16, 2.2, 0.15); if (!j.ada) return;
    const web = clamp01(seg(tb, 20.4 + i * 0.1, 20.8 + i * 0.1)), pen = tb > 17.0 && tb < 24.0 ? pegas(tb, 17.4 + i * 0.1, {damping: 10, stiffness: 180}) * (1 - seg(tb, 23.4, 24.0)) : 0;
    out.push(<group key={`k${i}`} position={[0, j.dy, z]} scale={j.s}>
      <Batang a={[-EAVE, TOP + 0.05, 0]} b={[EAVE, TOP + 0.05, 0]} />
      <Batang a={[-EAVE, TOP + 0.05, 0]} b={[0, TOP + RISE, 0]} />
      <Batang a={[EAVE, TOP + 0.05, 0]} b={[0, TOP + RISE, 0]} />
      {web > 0.01 && <>
        <Batang a={[0, TOP + 0.05, 0]} b={[0, TOP + 0.05 + (RISE - 0.05) * web, 0]} th={0.05} c={BAJA2} />
        {[-1, 1].map((s) => <Batang key={s} a={[s * EAVE * 0.5, TOP + 0.05, 0]} b={[s * EAVE * 0.5 * (1 - web * 0.5) , TOP + 0.05 + RISE * 0.5 * web, 0]} th={0.05} c={BAJA2} />)}
      </>}
      {pen > 0.01 && <Batang a={[1.2, Y0 + 0.02, 0.4]} b={[1.2, TOP + 0.05, 0.4]} th={0.08} c="#a8784a" o={Math.min(1, pen)} />}
    </group>);
  });
  // ikatan angin: diagonal di bidang atap, digambar menyusur
  [-1, 1].forEach((s) => { const k = easeIO(seg(tb, 22.6 + (s > 0 ? 0.4 : 0), 23.4 + (s > 0 ? 0.4 : 0))); if (k <= 0.01) return;
    const [x0, y0] = kasau(s, 0.05, 0.08), [x1, y1] = kasau(s, 0.95, 0.08);
    [[-3, 3], [3, -3]].forEach(([za, zb], d) => out.push(<Batang key={`ia${s}${d}`} a={[x0, y0, za]} b={[x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, za + (zb - za) * k]} th={0.045} c="#7f8a94" />)); });
  // reng
  for (let r = 0; r < 7; r++) [-1, 1].forEach((s) => { const j = jatuhkan(tb, 24.8 + r * 0.09 + (s > 0 ? 0.05 : 0), 0.7); if (!j.ada) return; const [x, y] = kasau(s, (r + 0.5) / 7, 0.1);
    out.push(<RB key={`r${r}${s}`} p={[x, y + j.dy, 0]} s={[0.06, 0.05, 7.0]} c={BAJA} rad={0.015} scale={j.s} />); });
  // genteng: baris bawah ke atas
  for (let r = 0; r < 5; r++) [-1, 1].forEach((s) => { const j = jatuhkan(tb, 28.4 + r * 0.22 + (s > 0 ? 0.11 : 0), 1.0); if (!j.ada) return; const f = (r + 0.5) / 5, [x, y] = kasau(s, f * 0.97, 0.2);
    out.push(<group key={`g${r}${s}`}><RB p={[x, y + j.dy, 0]} s={[LRAF / 5 + 0.1, 0.1, 7.4]} c={r % 2 ? PAL.atap : '#e8835f'} rad={0.04} rot={[0, 0, -s * ANG]} scale={j.s} /></group>); });
  // nok
  for (let n = 0; n < 6; n++) { const j = jatuhkan(tb, 31.3 + n * 0.1, 0.8); if (!j.ada) continue; out.push(<RB key={`n${n}`} p={[0, TOP + RISE + 0.35 + j.dy, -3.1 + n * 1.24]} s={[0.42, 0.2, 1.22]} c={PAL.atapGelap} rad={0.08} scale={j.s} />); }
  return <group>{out}</group>;
};

/** garis angin */
const Angin: React.FC<{t: number; k: number; x0?: number}> = ({t, k, x0 = -12}) => {
  if (k < 0.01) return null;
  return <>{Array.from({length: 18}, (_, i) => { const u = (t * 0.9 + i * 0.131) % 1; return <RB key={i} p={[x0 + u * 24, 1.5 + (i % 6) * 0.9, -3.5 + (i % 5) * 1.8]} s={[1.6, 0.05, 0.05]} c="#ffffff" o={0.75 * k * Math.sin(u * Math.PI)} rad={0.02} bayang={false} />; })}</>;
};

/** ilustrasi kasus Maros: gedung 3 lantai, lembar atap terangkat dan terbang */
const Maros: React.FC<{t: number}> = ({t}) => {
  const lantai = 3, Hh = 3.2;
  return (<group>
    <RB p={[0, -0.15, 0]} s={[50, 0.3, 40]} c={PAL.rumput} rad={0.1} />
    <RB p={[0, 0.0, 7]} s={[50, 0.1, 6]} c={PAL.jalan} rad={0.04} />
    <Blob p={[0, 0.01, 0]} w={12} d={10} o={0.5} />
    <RB p={[0, (lantai * Hh) / 2, 0]} s={[9, lantai * Hh, 7]} c="#efe6d4" rad={0.06} />
    {[0, 1, 2].flatMap((l) => [-3, -1, 1, 3].map((x) => <group key={`${l}${x}`} position={[x, l * Hh + 1.7, 3.54]}><RB s={[1.4, 1.4, 0.08]} c={PAL.kusen} rad={0.03} /><RB p={[0, 0, 0.03]} s={[1.24, 1.24, 0.06]} c={PAL.kaca} rad={0.02} rough={0.15} emis={0.12} /></group>))}
    <RB p={[0, 1.4, 4.0]} s={[9.4, 0.12, 1.2]} c={MERAH} rad={0.04} />
    {Array.from({length: 8}, (_, i) => { const t0 = 50.8 + i * 0.28, u = Math.max(0, t - t0); const zR = -3 + (i % 4) * 2, xR = i < 4 ? -2.2 : 2.2;
      const goyang = t > 49.8 && u === 0 ? Math.sin(t * 40 + i) * 0.03 : 0;
      return <RB key={i} p={[xR + u * u * 4 + u * 2, lantai * Hh + 0.3 + u * 2.4 + u * u * 1.5, zR + u * 0.8]} s={[4.4, 0.06, 2]} c={BAJA} rad={0.02} rot={[u * 1.4 + goyang, u * 0.6, (i < 4 ? 0.25 : -0.25) + u * 2.2]} />; })}
    <Angin t={t} k={clamp01(seg(t, 49.8, 50.4))} x0={-14} />
  </group>);
};

const Dunia: React.FC<{t: number}> = ({t}) => {
  if (t >= 48.4 && t < 55.4) return <Maros t={t} />;
  const tb = jam(t), hemat = hematT(t);
  const terbang = hemat ? Math.max(0, t - 46.2) : 0, getar = hemat && t > 43.8 && t < 46.2 ? Math.sin(t * 38) * 0.04 * seg(t, 43.8, 46.2) : 0;
  const naik = 0.5 * terbang + 2.6 * terbang * terbang, geser = 3.2 * terbang * terbang;
  return (<group>
    <Blob p={[0, -1.0, 0]} w={18} d={18} o={0.35} />
    <RB p={[0, -0.5, 0]} s={[14, 0.9, 14]} c="#b89b78" rad={0.18} />
    <RB p={[0, -0.04, 0]} s={[14.1, 0.12, 14.1]} c={PAL.rumput} rad={0.08} />
    <RB p={[1.2, 0.03, 5.2]} s={[1.1, 0.06, 3.4]} c={PAL.trotoar} rad={0.04} />
    {[[-5, 4.6], [5, -4.8], [4.8, 4.4]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Blob p={[0, 0.01, 0]} w={1.6} d={1.6} o={0.5} /><RB p={[0, 0.45, 0]} s={[1, 0.9, 1]} c={PAL.rumputGelap} rad={0.45} /></group>)}
    <Rumah tb={tb} hemat={hemat} />
    <Tanda tb={tb} />
    {/* waterpass meluncur di ring balok */}
    {t > 6.0 && t < 8.6 && <RB p={[A - 0.06, TOP + 0.08, -2.6 + 5.2 * easeIO(seg(t, 6.2, 8.2))]} s={[0.1, 0.12, 1.0]} c="#e8c43a" rad={0.03} />}
    <Sepatu tb={tb} t={t} hemat={hemat} lepas={terbang > 0 ? clamp01(terbang * 1.5) : 0} />
    <group position={[geser, naik, 0]} rotation={[terbang * 0.5 + getar, 0, -terbang * 1.1 - getar]}>
      <group position={[0, 0, 0]}><Atap tb={tb} t={t} /></group>
    </group>
    <Angin t={t} k={hemat ? clamp01(seg(t, 40.8, 41.4)) : 0} />
  </group>);
};

// ---------- kamera (Hermite kontinu + guncang) ----------
const K = (t: number, az: number, el: number, d: number, look: V3): Kunci => ({t, pos: orb(0, az, el, d, look).pos, look});
const KUNCI: Kunci[] = [
  K(0, 32, 26, 30, [0, 2.6, 0]), K(5.7, 22, 40, 24, [0.5, 3.4, 0.6]), K(11.8, 14, 32, 18, [2.4, 3.6, 1.2]),
  K(15.9, 26, 24, 31, [0, 4.4, 0]), K(22.0, 40, 30, 31, [0, 4.6, 0]), K(27.7, 22, 28, 30, [0, 4.4, 0]),
  K(32.9, 4, 24, 29, [0, 4.0, 0]), K(35.6, -22, 20, 31, [0, 3.6, 0]), K(41.0, -38, 12, 29, [0, 4.0, 0]),
  K(46.2, -30, 14, 34, [1.5, 5.0, 0]), K(48.4, -22, 18, 40, [4, 7, 0]),
];
const KUNCI_M: Kunci[] = [K(48.4, 28, 12, 36, [0, 5.5, 0]), K(51.5, 16, 14, 40, [1, 7.5, 0]), K(55.4, 6, 16, 44, [3, 9, 0])];
const KUNCI_T: Kunci[] = [K(55.4, 32, 26, 30, [0, 2.8, 0]), K(62.5, 16, 28, 35, [0, 3.0, 0])];
const TANDA_JATUH = ZK.map((_, i) => jatuhkan(99, 16.6 + i * 0.16, 2.2).tDarat);
const kamera = (t: number): Kam => {
  const g = guncang(t, [...TANDA_JATUH, 46.3, 46.6], 0.09);
  if (t >= 48.4 && t < 55.4) return kameraKunci(KUNCI_M, t, 32, guncang(t, [50.9, 51.5], 0.08));
  if (t >= 55.4) return kameraKunci(KUNCI_T, t, 32);
  return kameraKunci(KUNCI, t, 32, g);
};

// ---------- overlay ----------
const LANGKAH = ['Cek ring balok', 'Tandai kuda-kuda', 'Sepatu + dynabolt', 'Kuda-kuda', 'Batang pembagi', 'Ikatan angin', 'Reng', 'Genteng', 'Nok', 'Kencangkan baut'];
const MULAI = [5.7, 8.7, 11.8, 15.9, 19.7, 22.0, 24.1, 27.7, 30.5, 32.9];
const Langkah: React.FC<{t: number}> = ({t}) => {
  if (t < 5.7 || t >= 35.6) return null;
  const i = MULAI.filter((m) => t >= m).length - 1, k = pegas(t, MULAI[i], {damping: 10, stiffness: 200, mass: 0.5});
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'Inter'}}>
    <div style={{fontWeight: 800, fontSize: 36, color: '#5a5a5e', letterSpacing: 1}}>LANGKAH {i + 1}/10</div>
    <div style={{fontWeight: 900, fontSize: 76, letterSpacing: -2, color: '#25252a', transform: `scale(${k})`, textShadow: '0 2px 0 rgba(255,255,255,0.7)'}}>{LANGKAH[i]}</div>
    <div style={{display: 'flex', gap: 10, marginTop: 10}}>{LANGKAH.map((_, j) => <div key={j} style={{width: j === i ? 40 : 16, height: 16, borderRadius: 8, background: j < i ? '#2a2a2e' : j === i ? PAL.aksen : 'rgba(255,255,255,0.85)', boxShadow: '0 3px 8px rgba(0,0,0,0.15)'}} />)}</div>
  </div>);
};
const SUMBER: [number, number, string][] = [
  [41.0, 48.3, 'Wildan (kontraktor), detikProperti 8 Okt 2025'],
  [48.6, 55.3, 'Ilustrasi. Sumber: iNews, 27 Feb 2026'],
];
const Sumber: React.FC<{t: number}> = ({t}) => <>{SUMBER.map(([a, b, s]) => { const p = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.4, b)); if (p <= 0.01) return null;
  return <div key={s} style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 28, color: '#3a3a3e', opacity: p, textShadow: '0 1px 0 rgba(255,255,255,0.85)'}}>{s}</div>; })}</>;
const Tanya: React.FC<{t: number}> = ({t}) => { if (t < 55.7) return null; const k = pegas(t, 55.8, {damping: 9, stiffness: 180, mass: 0.6});
  return <div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center'}}><div style={{transform: `scale(${k})`, padding: '14px 32px 16px', borderRadius: 999, background: PAL.biru, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 46, boxShadow: '0 12px 30px rgba(30,30,30,0.25)'}}>Pernah bergeser kena angin?</div></div>; };

export const Atap11: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, words = (wordsJson as {words: {word: string; start: number; end: number}[]}).words;
  const cam = kamera(t);
  const sx = A - 0.06;
  return (<AbsoluteFill style={{background: 'linear-gradient(180deg,#a9d2f0 0%,#dcecf3 55%,#f4ead8 100%)'}}>
    <Audio src={staticFile('e1-11/vo.wav')} />
    <Langit t={t} />
    <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.15)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{position: cam.pos, fov: 32}} gl={{alpha: true, antialias: true}} shadows={{type: THREE.PCFSoftShadowMap}}>
        <Env intensity={0.3} /><Rig2 k={cam} /><Cahaya2 /><Dunia t={t} />
      </ThreeCanvas>
    </AbsoluteFill>
    <PilGaris t={t} a={1.0} b={4.2} at={[0, TOP + 0.1, 0]} cam={cam} text="Belum ada atap" dx={150} dy={-170} />
    <PilGaris t={t} a={6.6} b={8.6} at={[sx, TOP + 0.1, 0]} cam={cam} text="Ring balok rata" dx={-160} dy={-150} c={PAL.hijau} />
    <PilGaris t={t} a={9.8} b={11.7} at={[sx, TOP + 0.02, 0.6]} cam={cam} text="Tiap ±1,2 m" dx={-170} dy={150} c={MERAH} />
    <PilGaris t={t} a={13.0} b={15.8} at={[sx, TOP + 0.15, 1.8]} cam={cam} text="Sepatu rangka" dx={-180} dy={-170} />
    <PilGaris t={t} a={14.8} b={15.8} at={[sx, TOP + 0.05, 0.6]} cam={cam} text="Dynabolt" dx={150} dy={160} c={'#c99a1a'} />
    <PilGaris t={t} a={17.6} b={19.6} at={[1.2, 2.4, 0.4]} cam={cam} text="Penopang sementara" dx={170} dy={120} c={'#a8784a'} />
    <PilGaris t={t} a={20.6} b={21.9} at={[EAVE * 0.35, TOP + RISE * 0.3, 3]} cam={cam} text="Batang pembagi" dx={170} dy={-150} />
    <PilGaris t={t} a={23.0} b={24.0} at={[-EAVE * 0.5, TOP + RISE * 0.55, 0]} cam={cam} text="Ikatan angin" dx={-170} dy={-160} c={PAL.biru} />
    <PilGaris t={t} a={25.8} b={27.6} at={[EAVE * 0.5, TOP + RISE * 0.55, 3.3]} cam={cam} text="Jarak ikut genteng" dx={150} dy={-160} />
    <PilGaris t={t} a={31.6} b={32.8} at={[0, TOP + RISE + 0.5, 0]} cam={cam} text="Nok" dx={150} dy={-150} c={PAL.atapGelap} />
    <PilGaris t={t} a={33.6} b={35.5} at={[sx, TOP + 0.1, 3]} cam={cam} text="Kencangkan" dx={-170} dy={150} c={PAL.hijau} />
    <PilGaris t={t} a={37.4} b={40.7} at={[sx, TOP + 0.05, 0.6]} cam={cam} text="Dynabolt dikurangi" dx={-170} dy={160} c={MERAH} />
    <PilGaris t={t} a={38.7} b={40.7} at={[sx, TOP - 0.1, -1.1]} cam={cam} text="Cor seadanya" dx={-170} dy={-170} c={MERAH} />
    <PilGaris t={t} a={46.3} b={48.3} at={[0, TOP + 0.1, 0]} cam={cam} text="Terbawa angin" dx={150} dy={-190} c={MERAH} />
    <Langkah t={t} />
    <Tanya t={t} />
    <Sumber t={t} />
    <Kicker t={t} a={0.2} b={5.5} text="Bangun dari Nol" />
    <Kicker t={t} a={35.7} b={48.3} text="Versi asal cepat" />
    <Kicker t={t} a={48.5} b={55.3} text="Maros, Feb 2026" />
    <Kicker t={t} a={59.8} b={62.5} text="Fakta Rumah" />
    <Captions ms={t * 1000} words={words} />
  </AbsoluteFill>);
};
