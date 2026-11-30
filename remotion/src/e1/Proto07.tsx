// Prototipe "rumus 2" (rumus2.tsx) untuk E1 #07: hook 0-10,2 dtk. Untuk dibandingkan user dengan versi lama (Carport07).
import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter/700.css'; import '@fontsource/inter/800.css'; import '@fontsource/inter/900.css';
import * as THREE from 'three';
import {Env} from '../pengetahuan/Scene';
import {Captions} from '../kit/teks';
import {FPS, type V3} from '../kit/waktu';
import {Kicker} from './AnatomiRumah';
import {Langit, Mobil03, orb, proj2, Rig2, type Kam} from './Tiang03';
import {Blob, Cahaya2, clamp01, easeIO, kameraJalur, PAL, pegas, RB, seg, squash, type Jalur} from './rumus2';
import wordsJson from '../../public/e1-07/words.json';

export const P07_FRAMES = Math.round(10.2 * FPS);

// ---------- tata letak (meter) ----------
const ZF = -1.2, ZB = -6.0, ZP = 3.0, H = 3.0, Y0 = 0.3, TOP = Y0 + H;
const CX0 = -2.9, CX1 = -0.15, CXC = (CX0 + CX1) / 2, CW = CX1 - CX0, KZ = 2.5;
const LT = 0.18, COURSE = 0.26, NC = Math.ceil((TOP - LT) / COURSE);
const WARNA = ['#efdcbf', '#dfe8d6', '#f1d7bd', '#e3dbe9', '#ece0c6'];

// ---------- kamera: 3 jalur bersambung ----------
const O = (az: number, el: number, d: number, look: V3) => orb(0, az, el, d, look).pos;
const JALUR: Jalur[] = [
  {a: 0, b: 3.4, pos: [O(32, 26, 29.2, [-0.6, 2.7, -0.5]), O(26, 20, 23.2, [-1, 2.5, 0.4]), O(22, 16, 17.2, [-1.4, 2.3, 1])], look: [[-0.6, 2.7, -0.5], [-1.0, 2.5, 0.4], [-1.4, 2.3, 1.0]]},
  {a: 3.4, b: 7.7, pos: [O(22, 16, 17.2, [-1.4, 2.3, 1]), O(8, 20, 21.5, [-1.2, 2.8, 1.2]), O(-20, 24, 23.2, [-1.2, 3.0, 0.8])], look: [[-1.4, 2.3, 1.0], [-1.2, 2.8, 1.2], [-1.2, 3.0, 0.8]]},
  {a: 7.7, b: 10.2, pos: [O(-20, 24, 23.2, [-1.2, 3.0, 0.8]), O(-6, 18, 21.5, [-0.6, 2.5, 2.8]), O(10, 14, 18.1, [-0.6, 2.2, 4.2])], look: [[-1.2, 3.0, 0.8], [-0.6, 2.5, 2.8], [-0.6, 2.2, 4.2]]},
];
const kamera = (t: number): Kam => { const j = JALUR.find((x) => t < x.b) ?? JALUR[JALUR.length - 1]; const k = kameraJalur(j, t); return {t, pos: k.pos, look: k.look, fov: k.fov}; };

// ---------- mobil: mundur keluar, mengangguk saat berhenti ----------
const mobil = (t: number) => {
  const a = easeIO(seg(t, 3.6, 4.7)), b = easeIO(seg(t, 4.5, 5.5));
  const x = -1.52 + 5.6 * b, z = 0.95 + 4.0 * a + 0.4 * b, yaw = (Math.PI / 2) * b;
  const rem = t > 5.5 ? Math.exp(-(t - 5.5) * 5) * Math.sin((t - 5.5) * 18) * 0.035 : 0; // anggukan setelah berhenti
  const mundur = a > 0 && a < 1 ? Math.sin(a * Math.PI) * 0.02 : 0;
  return {x, z, yaw, pitch: rem - mundur};
};

// ---------- objek ----------
const SEGI = (() => { const s = new THREE.Shape(); s.moveTo(-3.05, 0); s.lineTo(3.05, 0); s.lineTo(0, 1.6); s.closePath(); return s; })();
const Gevel: React.FC<{z: number; c: string}> = ({z, c}) => {
  const g = useMemo(() => { const e = new THREE.ExtrudeGeometry(SEGI, {depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2}); e.translate(0, 0, -0.07); return e; }, []);
  return <mesh geometry={g} position={[0, TOP, z]} castShadow receiveShadow><meshStandardMaterial color={c} roughness={0.8} /></mesh>;
};
const Jendela: React.FC<{p: V3; w: number; h: number; s?: number}> = ({p, w, h, s = 1}) => (<group position={p} scale={[s, s, s]}>
  <RB s={[w + 0.16, h + 0.16, 0.1]} c={PAL.kusen} rad={0.04} />
  <RB p={[0, 0, 0.03]} s={[w, h, 0.08]} c={PAL.kaca} rad={0.02} rough={0.15} emis={0.12} />
  <RB p={[0, 0, 0.08]} s={[0.05, h, 0.04]} c={PAL.kusen} rad={0.015} />
</group>);

/** rumah tipe 36 membulat: badan, atap pelana, teras kanan, carport kiri, pagar */
const Rumah: React.FC<{c: string; utama: boolean; kamar: boolean}> = ({c, utama, kamar}) => {
  const RISE = 1.6, ang = Math.atan(RISE / 3.05), Ls = 3.05 / Math.cos(ang) + 0.3;
  return (<group>
    <Blob p={[0, 0.012, -3.4]} w={8.2} d={7.6} o={0.7} />
    <RB p={[0, Y0 / 2, (ZF + ZB) / 2]} s={[6.1, Y0, ZF - ZB + 0.1]} c={PAL.cor} rad={0.04} />
    <RB p={[0, Y0 + H / 2, (ZF + ZB) / 2]} s={[6, H, ZF - ZB]} c={c} rad={0.06} />
    <Gevel z={ZF + 0.02} c={c} /><Gevel z={ZB - 0.02} c={c} />
    {[-1, 1].map((sd) => <RB key={sd} p={[sd * 1.52, TOP + RISE / 2 + 0.08, (ZF + ZB) / 2]} s={[Ls, 0.14, ZF - ZB + 0.8]} c={PAL.atap} rad={0.05} rot={[0, 0, -sd * ang]} />)}
    <RB p={[0, TOP + RISE + 0.12, (ZF + ZB) / 2]} s={[0.3, 0.16, ZF - ZB + 0.84]} c={PAL.atapGelap} rad={0.06} />
    {/* fasad: pintu kanan, jendela kiri */}
    <RB p={[1.5, Y0 + 1.05, ZF + 0.03]} s={[0.92, 2.1, 0.1]} c={PAL.pintu} rad={0.04} />
    <RB p={[1.82, Y0 + 1.05, ZF + 0.1]} s={[0.06, 0.06, 0.06]} c="#f2d16b" rad={0.02} />
    <Jendela p={[-1.3, Y0 + 1.55, ZF + 0.04]} w={1.4} h={1.1} />
    {/* teras kanan */}
    <RB p={[1.5, 0.11, (ZF + 0.7) / 2]} s={[2.9, 0.22, 0.7 - ZF]} c={PAL.cor} rad={0.04} />
    {[0.2, 2.8].map((x) => <RB key={x} p={[x, 1.65, 0.5]} s={[0.2, 3.0, 0.2]} c="#ffffff" rad={0.05} />)}
    <RB p={[1.5, 3.2, (ZF + 0.7) / 2]} s={[3.0, 0.14, 0.7 - ZF + 0.12]} c="#ffffff" rad={0.05} />
    {/* halaman kanan berumput */}
    <RB p={[1.5, 0.04, (0.7 + ZP) / 2]} s={[2.9, 0.08, ZP - 0.7 - 0.05]} c={PAL.rumputGelap} rad={0.03} />
    {/* carport kiri: lantai cor + atap polikarbonat (hilang jadi kamar) */}
    <RB p={[CXC, LT / 2, (ZF + ZP) / 2]} s={[CW, LT, ZP - ZF - 0.08]} c={PAL.cor} rad={0.03} />
    {!kamar && <group>
      <RB p={[CXC, 2.85, (ZF + ZP) / 2]} s={[CW + 0.15, 0.04, ZP - ZF]} c="#d9eef6" rad={0.015} o={0.55} rough={0.2} rot={[-0.05, 0, 0]} bayang={false} />
      {[CX0 + 0.1, CX1 - 0.1].map((x) => <RB key={x} p={[x, 1.42, ZP - 0.25]} s={[0.09, 2.84, 0.09]} c={PAL.besi} rad={0.03} />)}
      <RB p={[CXC, 2.72, ZP - 0.25]} s={[CW, 0.09, 0.09]} c={PAL.besi} rad={0.03} />
    </group>}
    {/* pagar: dinding rendah + jeruji kanan, gerbang kiri terbuka */}
    <RB p={[1.55, 0.45, ZP]} s={[2.75, 0.9, 0.16]} c={c} rad={0.05} />
    {Array.from({length: 9}, (_, i) => 0.4 + i * 0.29).map((x) => <RB key={x} p={[x, 1.2, ZP]} s={[0.05, 0.6, 0.05]} c={PAL.besi} rad={0.02} />)}
    <RB p={[1.55, 1.52, ZP]} s={[2.75, 0.06, 0.07]} c={PAL.besi} rad={0.02} />
    {[-2.92, 0.15, 2.92].map((x) => <RB key={x} p={[x, 0.7, ZP]} s={[0.26, 1.4, 0.26]} c={PAL.dinding2} rad={0.06} />)}
    {utama && <group position={[-2.8, 0, ZP + 0.05]} rotation={[0, -1.35, 0]}>{[0.3, 0.7, 1.1].map((u) => <RB key={u} p={[u, 0.75, 0]} s={[0.04, 1.2, 0.04]} c={PAL.besi} rad={0.015} />)}<RB p={[0.7, 1.33, 0]} s={[1.3, 0.05, 0.05]} c={PAL.besi} rad={0.02} /></group>}
  </group>);
};

/** kamar baru: dinding disusun lapis demi lapis (pegas + squash), atap jatuh memantul, jendela muncul */
const Kamar: React.FC<{t: number}> = ({t}) => {
  if (t < 4.25) return null;
  const lapis: React.ReactNode[] = [];
  for (let i = 0; i < NC; i++) {
    const t0 = 4.3 + i * 0.075, k = pegas(t, t0, {damping: 10, stiffness: 170, mass: 0.6});
    if (k <= 0.001) continue;
    const y = LT + COURSE * i + COURSE / 2 + (1 - k) * 0.9, sq = squash(k), o = clamp01(k * 3);
    const lubang = i >= 3 && i <= 7; // baris jendela
    const zc = (ZF + KZ) / 2, dz = KZ - ZF;
    lapis.push(<group key={i} position={[0, y, 0]} scale={sq}>
      <RB p={[CX0 + 0.08, 0, zc]} s={[0.16, COURSE - 0.015, dz]} c={PAL.dinding} rad={0.03} o={o} />
      <RB p={[CX1 - 0.08, 0, zc]} s={[0.16, COURSE - 0.015, dz]} c={PAL.dinding} rad={0.03} o={o} />
      {lubang ? <>
        <RB p={[CX0 + 0.35, 0, KZ]} s={[0.7, COURSE - 0.015, 0.16]} c={PAL.dinding} rad={0.03} o={o} />
        <RB p={[CX1 - 0.35, 0, KZ]} s={[0.7, COURSE - 0.015, 0.16]} c={PAL.dinding} rad={0.03} o={o} />
      </> : <RB p={[CXC, 0, KZ]} s={[CW, COURSE - 0.015, 0.16]} c={PAL.dinding} rad={0.03} o={o} />}
    </group>);
  }
  const genteng = Array.from({length: 6}, (_, i) => { const k = pegas(t, 5.25 + i * 0.09, {damping: 9, stiffness: 160, mass: 0.7}); if (k <= 0.001) return null;
    const z = ZF + 0.1 + i * ((KZ - ZF + 0.5) / 6) + 0.33, y = TOP + 0.22 - (z - ZF) * 0.09 + (1 - k) * 2.2;
    return <RB key={i} p={[CXC, y, z]} s={[CW + 0.35, 0.09, 0.72]} c={i % 2 ? PAL.atap : '#e8835f'} rad={0.035} rot={[0.09, 0, 0]} scale={squash(k)} />; });
  const kj = pegas(t, 6.45, {damping: 8, stiffness: 200, mass: 0.5});
  return (<group>
    <Blob p={[CXC, LT + 0.01, (ZF + KZ) / 2]} w={CW + 1.2} d={KZ - ZF + 1.2} o={clamp01(seg(t, 4.3, 5.2)) * 0.6} />
    {lapis}{genteng}
    {kj > 0.001 && <Jendela p={[CXC, LT + COURSE * 5.5, KZ + 0.08]} w={1.25} h={1.15} s={Math.max(0.001, kj)} />}
  </group>);
};

/** 3 domino berdiri di depan rumah; yang pertama mulai jatuh di akhir hook */
const useAngkaTex = (n: number, c: string) => useMemo(() => {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const g = cv.getContext('2d')!;
  g.fillStyle = c; g.fillRect(0, 0, 256, 512); g.fillStyle = '#ffffff'; g.font = '900 230px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 128, 270);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}, [n, c]);
const Domino: React.FC<{n: number; x: number; t: number; t0: number; jatuh: number}> = ({n, x, t, t0, jatuh}) => {
  const c = n === 1 ? PAL.aksen : PAL.gelap, tx = useAngkaTex(n, c), k = pegas(t, t0, {damping: 9, stiffness: 180, mass: 0.6});
  if (k <= 0.001) return null;
  const W = 0.7, Hd = 1.4, D = 0.24, rotX = -jatuh * 1.25;
  return (<group position={[x, 0.07, 4.9]}>
    <Blob p={[0, 0.005, 0]} w={1.3} d={0.9} o={0.6 * clamp01(k)} />
    <group rotation={[rotX, 0, 0]} scale={squash(k)}>
      <group position={[0, Hd / 2 + (1 - k) * 1.2, 0]}>
        <RB s={[W, Hd, D]} c={c} rad={0.08} />
        <mesh position={[0, 0, D / 2 + 0.002]}><planeGeometry args={[W * 0.86, Hd * 0.86]} /><meshStandardMaterial map={tx} roughness={0.6} /></mesh>
      </group>
    </group>
  </group>);
};

const Dunia: React.FC<{t: number}> = ({t}) => {
  const m = mobil(t), kamar = t > 4.25;
  return (<group>
    <RB p={[0, -0.15, -2]} s={[90, 0.3, 50]} c={PAL.rumput} rad={0.1} />
    <RB p={[0, -0.02, 6.4]} s={[90, 0.1, 5.6]} c={PAL.jalan} rad={0.04} />
    {[-24, -16, -8, 0, 8, 16, 24].map((x) => <RB key={x} p={[x, 0.04, 6.4]} s={[3, 0.02, 0.14]} c="#f4f1ea" rad={0.01} bayang={false} />)}
    <RB p={[0, 0.03, 3.42]} s={[90, 0.12, 0.5]} c={PAL.trotoar} rad={0.04} />
    {[-12, -6, 0, 6, 12].map((x, i) => <group key={x} position={[x, 0, 0]}><Rumah c={WARNA[i]} utama={x === 0} kamar={x === 0 && kamar} /></group>)}
    {[6, -6].map((x) => <group key={x} position={[x - 1.52, LT, 0.95]}><Blob p={[0, 0.01, 0]} w={2.4} d={4.6} o={0.55} /><Mobil03 hi={0} /></group>)}
    <Kamar t={t} />
    <group position={[m.x, m.z > 3.1 ? 0.04 : LT, m.z]} rotation={[0, m.yaw, 0]}>
      <Blob p={[0, 0.01, 0]} w={2.4} d={4.6} o={0.55} />
      <group rotation={[m.pitch, 0, 0]}><Mobil03 hi={0} /></group>
    </group>
    <Domino n={1} x={-2.4} t={t} t0={8.95} jatuh={easeIO(seg(t, 9.85, 10.2))} />
    <Domino n={2} x={-0.8} t={t} t0={9.15} jatuh={0} />
    <Domino n={3} x={0.8} t={t} t0={9.35} jatuh={0} />
  </group>);
};

/** label kecil di dunia: pil yang mengikuti titik 3D, muncul dengan pegas */
const Pil: React.FC<{t: number; a: number; b: number; at: V3; cam: Kam; text: string; c?: string}> = ({t, a, b, at, cam, text, c = PAL.gelap}) => {
  const k = pegas(t, a, {damping: 10, stiffness: 190, mass: 0.5}), o = 1 - seg(t, b - 0.25, b); if (k <= 0.01 || o <= 0) return null;
  const [x, y] = proj2(cam, at);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: '50% 100%', opacity: o, padding: '12px 26px 14px', borderRadius: 999, background: c, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 44, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(30,30,30,0.25)'}}>{text}</div>;
};

export const Proto07: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, words = (wordsJson as {words: {word: string; start: number; end: number}[]}).words;
  const cam = kamera(t), m = mobil(t);
  return (<AbsoluteFill style={{background: 'linear-gradient(180deg,#a9d2f0 0%,#dcecf3 50%,#f4ead8 100%)'}}>
    <Audio src={staticFile('e1-07/vo.wav')} />
    <Langit t={t} />
    <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.15)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{position: cam.pos, fov: 32}} gl={{alpha: true, antialias: true}} shadows={{type: THREE.PCFSoftShadowMap}}>
        <Env intensity={0.3} /><Rig2 k={cam} /><Cahaya2 /><Dunia t={t} />
      </ThreeCanvas>
    </AbsoluteFill>
    <Pil t={t} a={2.5} b={3.7} at={[m.x, 1.75, m.z]} cam={cam} text="Mobilnya?" c={PAL.aksen} />
    <Pil t={t} a={6.7} b={8.2} at={[CXC, TOP + 0.6, 1.0]} cam={cam} text="Kamar baru" />
    <Kicker t={t} a={0.3} b={4.1} text="Carport jadi kamar?" />
    <Kicker t={t} a={8.1} b={10.2} text="Efek domino" />
    <Captions ms={t * 1000} words={words} />
  </AbsoluteFill>);
};
