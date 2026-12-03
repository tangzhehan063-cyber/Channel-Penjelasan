// Demo 8 dtk "rumus 3" (rumus3.tsx) untuk ditinjau user: bangunan kecil disusun dengan jatuh-gravitasi, debu, bayangan reaktif,
// kamera kontinu (Hermite), guncangan saat atap mendarat, label bergaris penunjuk. Tanpa audio. 100% kode.
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '@fontsource/inter/800.css'; import '@fontsource/inter/900.css';
import * as THREE from 'three';
import {Env} from '../pengetahuan/Scene';
import {FPS, type V3} from '../kit/waktu';
import {Kicker} from './AnatomiRumah';
import {Langit, orb, Rig2} from './Tiang03';
import {Blob, Cahaya2, PAL, RB} from './rumus2';
import {BayangTinggi, Debu, guncang, jatuhkan, kameraKunci, PilGaris, type Kunci} from './rumus3';

export const R3D_FRAMES = 8 * FPS;
const A = 1.6, CO = 0.24, NC = 9;

const BATU = Array.from({length: 28}, (_, i) => { const s = Math.floor(i / 7), u = -A + (i % 7) * (2 * A / 6); const [x, z] = s === 0 ? [u, A] : s === 1 ? [u, -A] : s === 2 ? [-A, u] : [A, u]; return {x, z, i}; });
const ATAP_T = [5.2, 5.45, 5.7, 5.95];
const ATAP_H = 2.2;
const tAtap = ATAP_T.map((t0) => jatuhkan(t0 + 10, t0, ATAP_H).tDarat);

const KUNCI: Kunci[] = [
  {t: 0, pos: orb(0, 40, 30, 24, [0, 0.4, 0]).pos, look: [0, 0.3, 0]},
  {t: 2.4, pos: orb(0, 18, 24, 21, [0, 0.6, 0]).pos, look: [0, 0.6, 0]},
  {t: 4.6, pos: orb(0, -14, 20, 21, [0, 1.3, 0]).pos, look: [0, 1.3, 0]},
  {t: 6.4, pos: orb(0, -36, 22, 23, [0, 1.8, 0]).pos, look: [0, 1.8, 0]},
  {t: 8, pos: orb(0, -52, 26, 25, [0, 1.6, 0]).pos, look: [0, 1.5, 0]},
];

const Dunia: React.FC<{t: number}> = ({t}) => {
  const nodes: React.ReactNode[] = [];
  BATU.forEach((b) => { const j = jatuhkan(t, 0.4 + b.i * 0.045, 1.0); if (!j.ada) return;
    nodes.push(<group key={`b${b.i}`}><BayangTinggi p={[b.x, 0.012, b.z]} w={0.7} d={0.7} tinggi={j.dy} o={0.5} />
      <RB p={[b.x, 0.14 + j.dy, b.z]} s={[0.42, 0.28, 0.42]} c={['#8b8f96', '#9a9ea5', '#7f838a'][b.i % 3]} rad={0.09} scale={j.s} />
      {b.i % 3 === 0 && <Debu p={[b.x, 0.02, b.z]} t={t} t0={j.tDarat} n={6} besar={0.6} />}</group>); });
  for (let i = 0; i < NC; i++) [[0, A, 0], [0, -A, 0], [-A, 0, Math.PI / 2], [A, 0, Math.PI / 2]].forEach(([x, z, r], w) => {
    const j = jatuhkan(t, 2.3 + i * 0.16 + w * 0.03, 0.9); if (!j.ada) return;
    nodes.push(<group key={`d${i}${w}`}><RB p={[x, 0.3 + i * CO + CO / 2 + j.dy, z]} s={[2 * A + 0.15, CO - 0.012, 0.16]} c={i % 2 ? PAL.dinding : PAL.dinding2} rad={0.03} rot={[0, r, 0]} scale={j.s} />
      {i === 0 && <Debu p={[x, 0.3, z]} t={t} t0={j.tDarat} n={10} besar={1.1} />}</group>);
  });
  const yAtas = 0.3 + NC * CO, ang = 0.55;
  ATAP_T.forEach((t0, i) => { const j = jatuhkan(t, t0, ATAP_H, 0.12); if (!j.ada) return; const s = i < 2 ? -1 : 1, z = i % 2 ? 0.95 : -0.95;
    nodes.push(<group key={`a${i}`}><RB p={[s * 0.92, yAtas + 0.55 + j.dy, z]} s={[2.15, 0.12, 1.95]} c={i % 2 ? PAL.atap : '#e8835f'} rad={0.05} rot={[0, 0, -s * ang]} scale={j.s} />
      <Debu p={[s * 1.9, yAtas, z]} t={t} t0={j.tDarat} n={8} besar={0.8} c="#f2e6d0" /></group>); });
  return (<group>
    <Blob p={[0, -0.8, 0]} w={11} d={11} o={0.35} />
    <RB p={[0, -0.4, 0]} s={[8, 0.7, 8]} c="#b89b78" rad={0.15} />
    <RB p={[0, -0.04, 0]} s={[8.1, 0.12, 8.1]} c={PAL.rumput} rad={0.08} />
    {[[-3, 2.8], [2.9, -3]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Blob p={[0, 0.01, 0]} w={1.3} d={1.3} o={0.5} /><RB p={[0, 0.35, 0]} s={[0.7, 0.7, 0.7]} c={PAL.rumputGelap} rad={0.35} /></group>)}
    {nodes}
  </group>);
};

export const Rumus3Demo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cam = kameraKunci(KUNCI, t, 32, guncang(t, tAtap, 0.1));
  return (<AbsoluteFill style={{background: 'linear-gradient(180deg,#a9d2f0 0%,#dcecf3 55%,#f4ead8 100%)'}}>
    <Langit t={t} />
    <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.15)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{position: cam.pos, fov: 32}} gl={{alpha: true, antialias: true}} shadows={{type: THREE.PCFSoftShadowMap}}>
        <Env intensity={0.3} /><Rig2 k={cam} /><Cahaya2 /><Dunia t={t} />
      </ThreeCanvas>
    </AbsoluteFill>
    <PilGaris t={t} a={1.5} b={2.6} at={[A, 0.25, A] as V3} cam={cam} text="Pondasi" dx={140} dy={160} c="#2a2a2e" />
    <PilGaris t={t} a={3.6} b={5.0} at={[-A, 1.4, A] as V3} cam={cam} text="Dinding" dx={140} dy={-170} c={PAL.aksen} />
    <PilGaris t={t} a={6.4} b={8.0} at={[0.9, 3.2, 0.9] as V3} cam={cam} text="Atap" dx={-150} dy={-170} c={PAL.biru} />
    <Kicker t={t} a={0.2} b={7.9} text="Rumus 3 (demo)" />
  </AbsoluteFill>);
};
