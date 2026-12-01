// E1 #08 "Bangun dari Nol #1: rumah tipe 36" (seri Bangun dari Nol). RUMUS 2 (rumus2.tsx): kotak membulat warna solid,
// bayangan kontak, pegas + stagger + squash, kamera spline. SATU rumah tunggal di kavling-pulau (keputusan user 1 Des).
// 100% kode (Remotion + three.js), tanpa API AI. Waktu = VO final public/e1-08 (59,5 dtk). Rencana: e1/e08-bangun-dari-nol.md.
// Trik waktu: semua bagian bangunan memakai "jam bangun" tb (bukan t). Rewind = tb mundur; bangun ulang cepat = tb dipercepat.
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
import {Sloof as KerangkaSloof} from './kit3d';
import {Blob, Cahaya2, clamp01, easeIO, kameraJalur, PAL, pegas, RB, seg, squash, type Jalur} from './rumus2';
import wordsJson from '../../public/e1-08/words.json';

export const R08_FRAMES = Math.round(59.9 * FPS);

// ---------- ukuran (meter): rumah 6 x 6, sumbu dinding di x/z = ±3 ----------
const A = 3, TB = 0.15;                      // setengah bentang, tebal dinding
const PT = 0.35;                             // puncak pondasi
const SL = 0.2;                              // tinggi sloof
const COURSE = 0.25, NC = 12;                // lapis bata
const RB_H = 0.2;                            // tinggi ring balok
const MERAH = '#e0442e';

// ---------- jam bangun ----------
/** tb: waktu "bangun". Normal = t. 36,1-37,1 mundur ke 6,8; 37,4-39,2 bangun ulang cepat 6,8 -> 36 (tanpa sloof); sesudahnya tetap 36. */
const jamBangun = (t: number) => {
  if (t < 36.1) return t;
  if (t < 37.1) return 36 - (36 - 6.5) * easeIO(seg(t, 36.1, 37.1));
  if (t < 37.4) return 6.5;
  if (t < 39.2) return 6.5 + (36 - 6.5) * easeIO(seg(t, 37.4, 39.2));
  return 36;
};
/** pegas di jam bangun; saat bangun ulang cepat, pegas dipercepat supaya tetap rapi */
const P = (tb: number, t0: number, cfg?: {damping?: number; stiffness?: number; mass?: number}) => pegas(tb, t0, cfg);

// ---------- dinding: potongan per lapis (lubang pintu/jendela + celah kolom praktis) ----------
type Lubang = [number, number, number, number]; // u0, u1, y0, y1 (u = posisi sepanjang dinding dari -A..A)
const KOLOM_U = [-A, 0, A];
const DINDING: {id: string; lubang: Lubang[]; pos: (u: number) => [number, number]; rotY: number}[] = [
  {id: 'depan', lubang: [[0.75, 1.65, 0, 2.1], [-2.1, -0.7, 0.9, 2.0]], pos: (u) => [u, A], rotY: 0},
  {id: 'belakang', lubang: [[-0.6, 0.6, 0.9, 2.0]], pos: (u) => [u, -A], rotY: 0},
  {id: 'kiri', lubang: [[-0.6, 0.6, 0.9, 2.0]], pos: (u) => [-A, u], rotY: Math.PI / 2},
  {id: 'kanan', lubang: [[-0.6, 0.6, 0.9, 2.0]], pos: (u) => [A, u], rotY: Math.PI / 2},
];
const potongLapis = (lubang: Lubang[], y0: number, y1: number): [number, number][] => {
  let seg2: [number, number][] = [[-A + 0.08, A - 0.08]];
  const cut = (a: number, b: number) => { seg2 = seg2.flatMap(([s, e]) => (b <= s || a >= e ? [[s, e]] : [[s, a], [b, e]].filter(([x, y]) => y - x > 0.05)) as [number, number][]); };
  KOLOM_U.forEach((u) => cut(u - 0.1, u + 0.1));
  lubang.forEach(([u0, u1, ly0, ly1]) => { if (y1 > ly0 + 0.01 && y0 < ly1 - 0.01) cut(u0, u1); });
  return seg2;
};

// ---------- objek bangunan ----------
const Bowplank: React.FC<{tb: number}> = ({tb}) => {
  const D = A + 1.1, sudut: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const hilang = 1 - clamp01(seg(tb, 20.5, 21.5));
  if (hilang <= 0.01) return null;
  return (<group>
    {sudut.flatMap(([sx, sz], i) => [[sx * D, sz * (A - 0.3)], [sx * (A - 0.3), sz * D], [sx * D, sz * D]].map(([x, z], j) => {
      const k = P(tb, 7.8 + (i * 3 + j) * 0.05, {damping: 9, stiffness: 200, mass: 0.5}); if (k <= 0.001) return null;
      return <RB key={`${i}${j}`} p={[x, 0.45 + (1 - k) * 1.2, z]} s={[0.1, 0.9, 0.1]} c="#a8784a" rad={0.02} scale={[hilang, hilang, hilang]} />; }))}
    {sudut.flatMap(([sx, sz], i) => [0, 1].map((j) => { const k = P(tb, 8.4 + i * 0.08 + j * 0.04, {damping: 10, stiffness: 180}); if (k <= 0.001) return null;
      const p: V3 = j ? [sx * D, 0.75, sz * (D + A - 0.3) / 2] : [sx * (D + A - 0.3) / 2, 0.75, sz * D];
      const s: V3 = j ? [0.05, 0.16, D - A + 0.5] : [D - A + 0.5, 0.16, 0.05];
      return <RB key={`p${i}${j}`} p={p} s={s} c="#d4a66a" rad={0.02} scale={[clamp01(k) * hilang, hilang, hilang]} />; }))}
    {/* benang as dinding */}
    {[0, 1, 2, 3].map((i) => { const k = clamp01(seg(tb, 9.3 + i * 0.15, 10.0 + i * 0.15)); if (k <= 0.001) return null; const L = 2 * D * k;
      const horiz = i < 2, s = i % 2 ? 1 : -1;
      return <mesh key={`b${i}`} position={horiz ? [-D + L / 2, 0.83, s * A] : [s * A, 0.83, -D + L / 2]}><boxGeometry args={horiz ? [L, 0.018, 0.018] : [0.018, 0.018, L]} /><meshBasicMaterial color={MERAH} transparent opacity={hilang} /></mesh>; })}
  </group>);
};

/** galian + batu kali (batu tersusun stagger). turun: penurunan sisi kanan (tanpa sloof). */
const BATU = (() => { const out: {x: number; z: number; y: number; s: V3; i: number}[] = []; let i = 0;
  for (const lap of [0, 1, 2]) for (let u = -A - 0.25; u <= A + 0.25; u += 0.42) for (const sisi of [0, 1, 2, 3]) {
    const w = lap === 2 ? 0.32 : 0.4, j = Math.sin(i * 12.9898) * 0.05;
    const [x, z] = sisi === 0 ? [u, A] : sisi === 1 ? [u, -A] : sisi === 2 ? [-A, u] : [A, u];
    if ((sisi >= 2) && Math.abs(u) > A - 0.2) continue;
    out.push({x: x + (sisi >= 2 ? j : 0), z: z + (sisi < 2 ? j : 0), y: -0.38 + lap * 0.25, s: [w, 0.24, w], i: i++}); }
  return out; })();
const Pondasi: React.FC<{tb: number; turun: number}> = ({tb, turun}) => {
  const g = clamp01(seg(tb, 13.0, 13.8));
  return (<group>
    {g > 0.001 && [[0, A, 2 * A + 1.0, 0.8], [0, -A, 2 * A + 1.0, 0.8], [-A, 0, 0.8, 2 * A - 0.8], [A, 0, 0.8, 2 * A - 0.8]].map(([x, z, w, d], i) =>
      <RB key={i} p={[x, 0.012, z]} s={[w * (i < 2 ? g : 1), 0.02, d * (i < 2 ? 1 : g)]} c="#6e5640" rad={0.01} bayang={false} />)}
    {g > 0.001 && [[-A - 1.2, A + 1.3], [A + 1.3, -A - 1.1]].map(([x, z], i) => { const k = P(tb, 13.2 + i * 0.2, {damping: 10, stiffness: 150}); return k > 0.001 ? <RB key={`t${i}`} p={[x, 0.2, z]} s={[1.0, 0.4, 0.8]} c="#9b7a58" rad={0.2} scale={squash(k)} /> : null; })}
    {BATU.map((b) => { const k = P(tb, 14.3 + b.i * 0.008, {damping: 9, stiffness: 220, mass: 0.4}); if (k <= 0.001) return null;
      const dy = -turun * 0.3 * clamp01((b.x + A) / (2 * A));
      return <RB key={b.i} p={[b.x, b.y + dy + (1 - k) * 1.4, b.z]} s={b.s} c={['#8b8f96', '#9a9ea5', '#7f838a'][b.i % 3]} rad={0.08} scale={squash(k)} />; })}
  </group>);
};

/** sloof: kerangka besi muncul, lalu beton dicor menyusur keliling. glow = sorotan. */
const SloofRumah: React.FC<{tb: number; ada: boolean; glow: number}> = ({tb, ada, glow}) => {
  if (!ada) return null;
  const besi = clamp01(seg(tb, 17.2, 17.8)), cor = easeIO(seg(tb, 18.1, 19.6));
  const col = `#${new THREE.Color('#b9b6ae').lerp(new THREE.Color(PAL.aksen), glow).getHexString()}`;
  const sisi: [V3, number, number][] = [[[0, 0, A], 2 * A + 0.15, 0], [[0, 0, -A], 2 * A + 0.15, 0], [[-A, 0, 0], 2 * A - 0.15, Math.PI / 2], [[A, 0, 0], 2 * A - 0.15, Math.PI / 2]];
  return (<group>{sisi.map(([p, L, r], i) => <group key={i}>
    {besi > 0.01 && cor < 0.99 && <KerangkaSloof p={[p[0], PT + SL / 2, p[2]]} L={L} h={SL} d={0.15} o={besi} rotY={r} />}
    {cor > 0.01 && <group position={[p[0], PT + SL / 2, p[2]]} rotation={[0, r, 0]}><RB p={[-L / 2 + (L * cor) / 2, 0, 0]} s={[L * cor, SL, 0.17]} c={col} rad={0.03} emis={0.25 * glow} /></group>}
  </group>)}</group>);
};

/** dinding bata lapis demi lapis + kolom praktis dicor + ring balok + rangka + genteng. tanpaSloof: dinding turun SL. */
const Badan: React.FC<{tb: number; t: number; dasar: number; tembus: number; glow: number}> = ({tb, t, dasar, tembus, glow}) => {
  const lapis: React.ReactNode[] = [];
  const col = PAL.dinding, o = tembus;
  for (let i = 0; i < NC; i++) {
    const y0 = i * COURSE, y1 = y0 + COURSE;
    DINDING.forEach((d, di) => {
      const k = P(tb, 22.4 + i * 0.12 + di * 0.03, {damping: 10, stiffness: 170, mass: 0.6}); if (k <= 0.001) return;
      potongLapis(d.lubang, y0, y1).forEach(([s, e], si) => { const um = (s + e) / 2, [x, z] = d.pos(um);
        lapis.push(<RB key={`${d.id}${i}${si}`} p={[x, dasar + y0 + COURSE / 2 + (1 - k) * 0.8, z]} s={[e - s - 0.01, COURSE - 0.015, TB]} c={i % 2 ? col : PAL.dinding2} rad={0.025} rot={[0, d.rotY, 0]} o={clamp01(k * 3) * o} scale={squash(k)} />); });
    });
  }
  const Hk = NC * COURSE, kc = (i: number) => clamp01(pegas(tb, 23.6 + i * 0.12, {damping: 14, stiffness: 90}));
  const kolomPos: [number, number][] = [[-A, -A], [0, -A], [A, -A], [-A, 0], [A, 0], [-A, A], [0, A], [A, A]];
  const colK = `#${new THREE.Color('#c8c3b8').lerp(new THREE.Color(PAL.aksen), Math.max(0.55 * (1 - clamp01(seg(tb, 27.8, 28.4))), glow)).getHexString()}`;
  const kr = P(tb, 29.3, {damping: 10, stiffness: 140});
  const colR = `#${new THREE.Color('#c8c3b8').lerp(new THREE.Color(PAL.aksen), Math.max(0.55 * (1 - clamp01(seg(tb, 31.4, 31.9))), glow)).getHexString()}`;
  // atap pelana (bubungan sejajar x), kemiringan ~30°
  const RISE = 1.75, ang = Math.atan(RISE / (A + 0.4)), Ls = (A + 0.4) / Math.cos(ang) + 0.3, ytop = dasar + Hk + RB_H;
  return (<group>
    {lapis}
    {kolomPos.map(([x, z], i) => { const k = kc(i); if (k <= 0.001) return null; return <RB key={`k${i}`} p={[x, dasar + (Hk * k) / 2, z]} s={[0.2, Hk * k, 0.2]} c={colK} rad={0.03} o={Math.max(o, 0.9 * glow + 0.1)} emis={0.2 * glow} />; })}
    {kr > 0.001 && <group position={[0, ytop - RB_H / 2 + (1 - kr) * 1.5, 0]} scale={squash(kr)}>
      {[[0, A, 2 * A + 0.2, 0.2], [0, -A, 2 * A + 0.2, 0.2], [-A, 0, 0.2, 2 * A - 0.2], [A, 0, 0.2, 2 * A - 0.2]].map(([x, z, w, d], i) => <RB key={i} p={[x, 0, z]} s={[w, RB_H, d]} c={colR} rad={0.03} emis={0.2 * glow} />)}
    </group>}
    {/* kuda-kuda: 4 rangka segitiga */}
    {[-A, -1, 1, A].map((z, i) => { const k = P(tb, 32.8 + i * 0.12, {damping: 10, stiffness: 170}); if (k <= 0.001) return null;
      const Lr = (A + 0.2) / Math.cos(ang);
      return <group key={`kk${i}`} position={[0, ytop + (1 - k) * 2, z]} scale={squash(k)}>
        <RB p={[0, 0.04, 0]} s={[2 * A + 0.5, 0.08, 0.08]} c={PAL.besi} rad={0.02} />
        {[-1, 1].map((s) => <RB key={s} p={[s * (A + 0.2) / 2, RISE * (A + 0.2) / (A + 0.4) / 2, 0]} s={[Lr, 0.08, 0.08]} c={PAL.besi} rad={0.02} rot={[0, 0, -s * ang]} />)}
        <RB p={[0, RISE * 0.47, 0]} s={[0.07, RISE * 0.94, 0.07]} c={PAL.besi} rad={0.02} />
      </group>; })}
    {/* genteng: baris jatuh memantul, kiri lalu kanan */}
    {[-1, 1].flatMap((s) => Array.from({length: 4}, (_, r) => { const k = P(tb, 34.0 + r * 0.08 + (s > 0 ? 0.3 : 0), {damping: 9, stiffness: 160, mass: 0.7}); if (k <= 0.001) return null;
      const f = (r + 0.5) / 4, x = s * (A + 0.4) * (1 - f), y = ytop + RISE * f + 0.12;
      return <RB key={`g${s}${r}`} p={[x, y + (1 - k) * 2, 0]} s={[Ls / 4 + 0.12, 0.1, 2 * A + 0.9]} c={r % 2 ? PAL.atap : '#e8835f'} rad={0.04} rot={[0, 0, -s * ang]} scale={squash(k)} />; }))}
    {(() => { const k = P(tb, 34.7, {damping: 10, stiffness: 160}); return k > 0.001 ? <RB p={[0, ytop + RISE + 0.22, 0]} s={[0.32, 0.16, 2 * A + 0.95]} c={PAL.atapGelap} rad={0.06} scale={squash(k)} /> : null; })()}
    {/* segitiga gevel depan-belakang (bubungan sejajar z) */}
    {[-1, 1].map((s) => { const k = P(tb, 33.4 + (s > 0 ? 0.1 : 0), {damping: 11, stiffness: 160}); if (k <= 0.001) return null; return <Gevel key={s} z={s * A} y={ytop} rise={RISE} k={k} o={o} />; })}
    {/* pintu + jendela */}
    {(() => { const k = P(tb, 35.0, {damping: 8, stiffness: 200, mass: 0.5}); if (k <= 0.001) return null; const goyang = t > 46.6 && t < 48.6 ? Math.sin((t - 46.6) * 30) * 0.05 * (1 - seg(t, 47.8, 48.6)) : 0;
      return <group>
        <group position={[1.2, dasar + 1.05, A + 0.04]} rotation={[0, goyang, 0]} scale={[k, k, k]}><RB s={[0.88, 2.08, 0.07]} c={PAL.pintu} rad={0.03} /><RB p={[0.3, 0, 0.06]} s={[0.06, 0.06, 0.06]} c="#f2d16b" rad={0.02} /></group>
        {[[-1.4, A, 0], [0, -A, 0], [-A, 0, Math.PI / 2], [A, 0, Math.PI / 2]].map(([x, z, r], i) => <group key={i} position={[x, dasar + 1.45, z]} rotation={[0, r, 0]} scale={[k, k, k]}>
          <RB s={[i === 0 ? 1.5 : 1.3, 1.2, 0.08]} c={PAL.kusen} rad={0.03} o={o} /><RB p={[0, 0, 0.02]} s={[i === 0 ? 1.32 : 1.12, 1.02, 0.07]} c={PAL.kaca} rad={0.02} rough={0.15} emis={0.12} o={o} /></group>)}
      </group>; })()}
  </group>);
};
const Gevel: React.FC<{z: number; y: number; rise: number; k: number; o: number}> = ({z, y, rise, k, o}) => {
  const g = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-A - 0.1, 0); s.lineTo(A + 0.1, 0); s.lineTo(0, rise - 0.05); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, {depth: 0.15, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2}); e.translate(0, 0, -0.075); return e; }, [rise]);
  return <mesh geometry={g} position={[0, y, z]} scale={[1, Math.max(0.001, k), 1]} castShadow receiveShadow><meshStandardMaterial color={PAL.dinding} roughness={0.8} transparent={o < 1} opacity={o} depthWrite={o > 0.99} /></mesh>;
};

/** retak di muka depan dinding */
const RETAK: [number, number][][] = [
  [[1.65, 2.1], [1.9, 2.45], [1.82, 2.75], [2.15, 3.0]],
  [[-0.7, 2.0], [-0.4, 2.35], [-0.5, 2.6], [-0.1, 2.95]],
  [[-0.7, 0.9], [-0.35, 0.6], [-0.45, 0.3], [-0.1, 0.05]],
];
const Retak: React.FC<{k: number; dasar: number}> = ({k, dasar}) => {
  if (k < 0.01) return null;
  return (<group position={[0, dasar, A + 0.085]}>{RETAK.flatMap((g, gi) => { const n = (g.length - 1) * clamp01(k * 1.3 - gi * 0.15);
    return g.slice(0, -1).map(([x0, y0], i) => { if (i > n) return null; const [x1, y1] = g[i + 1], f = Math.min(1, n - i); const xe = x0 + (x1 - x0) * f, ye = y0 + (y1 - y0) * f, L = Math.hypot(xe - x0, ye - y0); if (L < 0.01) return null;
      return <mesh key={`${gi}${i}`} position={[(x0 + xe) / 2, (y0 + ye) / 2, 0]} rotation={[0, 0, Math.atan2(ye - y0, xe - x0) - Math.PI / 2]}><boxGeometry args={[0.05, L + 0.04, 0.02]} /><meshBasicMaterial color="#9c2a1c" /></mesh>; }); })}</group>);
};

/** rumah naif hook: cor, tiang, atap, lalu runtuh */
const Naif: React.FC<{t: number}> = ({t}) => {
  if (t > 6.6) return null;
  const ks = pegas(t, 2.2, {damping: 10, stiffness: 170}), kt = (i: number) => pegas(t, 2.85 + i * 0.07, {damping: 9, stiffness: 190, mass: 0.5}), ka = pegas(t, 3.8, {damping: 8, stiffness: 160, mass: 0.7});
  const ambruk = easeIO(seg(t, 5.0, 5.9)), hilang = 1 - seg(t, 5.9, 6.5);
  const goyah = t > 4.2 && t < 5.0 ? Math.sin((t - 4.2) * 26) * 0.05 * (t - 4.2) : 0;
  return (<group scale={[hilang, hilang, hilang]}>
    {ks > 0.001 && <RB p={[0, 0.1, 0]} s={[6.4, 0.2, 6.4]} c={PAL.cor} rad={0.04} scale={squash(ks)} />}
    <group rotation={[0, 0, goyah + 0.5 * ambruk]} position={[2.5 * ambruk, -0.8 * ambruk, 0]}>
      {[[-2.9, -2.9], [2.9, -2.9], [-2.9, 2.9], [2.9, 2.9]].map(([x, z], i) => { const k = kt(i); if (k <= 0.001) return null; return <RB key={i} p={[x, 0.2 + 1.5 + (1 - k) * 2, z]} s={[0.18, 3.0, 0.18]} c="#c8c3b8" rad={0.04} scale={squash(k)} />; })}
      {ka > 0.001 && <RB p={[0, 3.35 + (1 - ka) * 2.5, 0]} s={[6.8, 0.16, 6.8]} c={PAL.atap} rad={0.05} rot={[0, 0, 0.4 * ambruk]} scale={squash(ka)} />}
    </group>
  </group>);
};

const Dunia: React.FC<{t: number}> = ({t}) => {
  const tb = jamBangun(t);
  const tanpaSloof = t >= 37.1 && t < 48.8;
  const turun = tanpaSloof ? easeIO(seg(t, 40.4, 43.6)) : 0;
  const miring = tanpaSloof ? easeIO(seg(t, 45.5, 46.4)) * 0.6 + turun * 0.4 : 0;
  const tembus = t >= 48.8 && t < 52.6 ? 1 - 0.65 * clamp01(seg(t, 48.8, 49.4)) : 1;
  const glow = t >= 48.8 && t < 52.6 ? clamp01(seg(t, 49.0, 49.6)) * (0.75 + 0.25 * Math.sin(t * 6)) : 0;
  const dasar = tanpaSloof ? PT : PT + SL;
  const sudut = -0.045 * miring;   // rumah miring ke kanan (sisi yang turun)
  return (<group>
    {/* kavling-pulau: rumput + tanah, satu rumah saja */}
    <Blob p={[0, -0.95, 0]} w={15} d={18} o={0.35} />
    <RB p={[0, -0.45, 0]} s={[11, 0.8, 13.5]} c="#b89b78" rad={0.18} />
    <RB p={[0, -0.04, 0]} s={[11.1, 0.12, 13.6]} c={PAL.rumput} rad={0.08} />
    {tanpaSloof && turun > 0.01 && <RB p={[A + 0.2, -0.02, 0]} s={[2.4, 0.06, 7.4]} c="#9b7a58" o={0.8 * turun} rad={0.05} bayang={false} />}
    {/* jalan setapak + semak kecil (tanpa rumah lain) */}
    <RB p={[1.2, 0.03, 5.3]} s={[1.1, 0.06, 3.4]} c={PAL.trotoar} rad={0.04} />
    {[[-4.4, 5.2], [-4.6, -5.4], [4.5, 5.6]].map(([x, z], i) => { const k = pegas(t, 0.2 + i * 0.1, {damping: 10, stiffness: 150}); return <group key={i} position={[x, 0, z]} scale={squash(k)}><Blob p={[0, 0.01, 0]} w={1.6} d={1.6} o={0.5} /><RB p={[0, 0.4, 0]} s={[0.9, 0.8, 0.9]} c={PAL.rumputGelap} rad={0.4} /></group>; })}
    <Naif t={t} />
    {t >= 6.5 && <>
      <Bowplank tb={tb} />
      <Pondasi tb={tb} turun={turun} />
      <group rotation={[0, 0, sudut]} position={[0, -0.3 * turun * 0.5, 0]}>
        <Blob p={[0, 0.02, 0]} w={9} d={9} o={0.4 * clamp01(seg(tb, 22.4, 24))} />
        <SloofRumah tb={tb} ada={!tanpaSloof} glow={glow} />
        <Badan tb={tb} t={t} dasar={dasar} tembus={tembus} glow={glow} />
        <Retak k={tanpaSloof ? clamp01(seg(t, 44.4, 45.6)) : 0} dasar={dasar} />
      </group>
    </>}
  </group>);
};

// ---------- kamera ----------
const O = (az: number, el: number, d: number, look: V3) => orb(0, az, el, d, look).pos;
const J = (a: number, b: number, pts: [number, number, number, V3][]): Jalur => ({a, b, pos: pts.map(([az, el, d, l]) => O(az, el, d, l)), look: pts.map((p) => p[3])});
const JALUR: Jalur[] = [
  J(0, 6.8, [[35, 28, 34, [0, 1.6, 0]], [25, 26, 31, [0, 1.6, 0]], [15, 32, 33, [0, 1.0, 0]]]),
  J(6.8, 12.1, [[15, 32, 33, [0, 1.0, 0]], [0, 42, 36, [0, 0.6, 0.6]], [-15, 44, 35, [0, 0.6, 0.6]]]),
  J(12.1, 16.3, [[-15, 44, 35, [0, 0.6, 0.6]], [-30, 32, 23, [0.4, 0.3, 0.8]], [-40, 28, 22, [0.4, 0.3, 0.8]]]),
  J(16.3, 21.4, [[-40, 28, 22, [0.4, 0.3, 0.8]], [-50, 25, 21, [0.4, 0.5, 0.8]], [-58, 27, 23, [0, 0.6, 0]]]),
  J(21.4, 28.4, [[-58, 27, 23, [0, 0.6, 0]], [-40, 22, 27, [0, 1.8, 0]], [-20, 20, 29, [0, 2.2, 0]]]),
  J(28.4, 31.9, [[-20, 20, 29, [0, 2.2, 0]], [-5, 28, 29, [0, 2.8, 0]]]),
  J(31.9, 36.1, [[-5, 28, 29, [0, 2.8, 0]], [15, 24, 31, [0, 3.0, 0]], [30, 20, 33, [0, 2.8, 0]]]),
  J(36.1, 39.4, [[30, 20, 33, [0, 2.8, 0]], [35, 24, 35, [0, 2.4, 0]]]),
  J(39.4, 48.8, [[35, 24, 35, [0, 2.4, 0]], [18, 12, 29, [0, 2.2, 0.5]], [8, 9, 25, [0.5, 2.0, 1]]]),
  J(48.8, 52.8, [[8, 9, 25, [0.5, 2.0, 1]], [-20, 22, 27, [0, 1.6, 0]], [-35, 24, 27, [0, 1.4, 0]]]),
  J(52.8, 59.9, [[-35, 24, 27, [0, 1.4, 0]], [0, 26, 35, [0, 1.8, 0]], [25, 26, 37, [0, 2.0, 0]]]),
];
const kamera = (t: number): Kam => { const j = JALUR.find((x) => t < x.b) ?? JALUR[JALUR.length - 1]; const k = kameraJalur(j, t); return {t, pos: k.pos, look: k.look, fov: k.fov}; };

// ---------- overlay ----------
type PilD = {a: number; b: number; at: V3; text: string; c?: string};
const Pil: React.FC<{d: PilD; t: number; cam: Kam}> = ({d, t, cam}) => {
  const k = pegas(t, d.a, {damping: 10, stiffness: 190, mass: 0.5}), o = 1 - seg(t, d.b - 0.25, d.b); if (t >= d.b || k <= 0.01) return null;
  const [x, y] = proj2(cam, d.at);
  return <div style={{position: 'absolute', left: Math.max(180, Math.min(900, x)), top: Math.max(420, y), transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: '50% 100%', opacity: o, padding: '12px 26px 14px', borderRadius: 999, background: d.c ?? PAL.gelap, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 42, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(30,30,30,0.25)'}}>{d.text}</div>;
};
const PILS: PilD[] = [
  {a: 2.3, b: 2.9, at: [0, 0.4, 3.2], text: 'Cor'},
  {a: 2.9, b: 3.7, at: [2.9, 3.3, 2.9], text: 'Tiang'},
  {a: 3.85, b: 4.3, at: [0, 3.8, 0], text: 'Atap'},
  {a: 4.35, b: 5.2, at: [0, 5.2, 0], text: 'Beres?', c: MERAH},
  {a: 8.2, b: 11.9, at: [-A - 1.1, 1.0, -A - 1.1], text: 'Bowplank', c: '#a8784a'},
  {a: 9.5, b: 11.9, at: [0, 0.9, A], text: 'Benang patokan', c: MERAH},
  {a: 13.1, b: 14.3, at: [0, 0.1, A + 0.4], text: 'Galian'},
  {a: 14.6, b: 16.2, at: [A, 0.4, 0], text: 'Pondasi batu kali'},
  {a: 17.3, b: 21.3, at: [0, PT + 0.3, A], text: 'Sloof', c: PAL.aksen},
  {a: 18.4, b: 21.3, at: [-A, PT + 0.3, 0], text: 'Besi + beton'},
  {a: 22.6, b: 23.5, at: [0, 1.3, A], text: 'Bata'},
  {a: 23.8, b: 28.3, at: [-A, 2.8, A], text: 'Kolom praktis', c: PAL.aksen},
  {a: 26.6, b: 28.3, at: [-1.5, 3.4, A], text: 'tiap ±3 m'},
  {a: 29.4, b: 31.8, at: [0, 3.9, A], text: 'Ring balok', c: PAL.aksen},
  {a: 32.9, b: 33.9, at: [0, 5.3, A], text: 'Rangka atap'},
  {a: 34.1, b: 34.9, at: [0, 5.6, A], text: 'Genteng'},
  {a: 35.0, b: 36.0, at: [0, 6.0, 0], text: 'Rumah jadi', c: PAL.hijau},
  {a: 37.6, b: 39.3, at: [0, 0.6, A + 0.3], text: 'Tanpa sloof', c: MERAH},
  {a: 40.6, b: 44.3, at: [A + 0.3, 0.2, 1], text: 'Tanah turun', c: MERAH},
  {a: 44.6, b: 46.4, at: [1.9, 3.4, A], text: 'Retak', c: MERAH},
  {a: 45.8, b: 48.7, at: [A, 4.6, 0], text: 'Miring', c: MERAH},
  {a: 46.8, b: 48.7, at: [1.2, 2.6, A], text: 'Pintu macet', c: MERAH},
  {a: 49.1, b: 52.6, at: [0, PT + 0.3, A], text: 'Sloof', c: PAL.aksen},
  {a: 50.8, b: 52.6, at: [-A, 2.2, A], text: 'Mengikat dinding', c: PAL.gelap},
];
const LANGKAH = ['Bowplank', 'Galian & pondasi', 'Sloof', 'Bata & kolom', 'Ring balok', 'Atap'];
const MULAI = [6.8, 12.1, 16.3, 21.4, 28.4, 31.9];
const Langkah: React.FC<{t: number}> = ({t}) => {
  if (t < 6.8 || t >= 36.1) return null;
  const i = MULAI.filter((m) => t >= m).length - 1;
  const k = pegas(t, MULAI[i], {damping: 10, stiffness: 200, mass: 0.5});
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'Inter'}}>
    <div style={{fontWeight: 800, fontSize: 36, color: '#5a5a5e', letterSpacing: 1}}>LANGKAH {i + 1}/6</div>
    <div style={{fontWeight: 900, fontSize: 76, letterSpacing: -2, color: '#25252a', transform: `scale(${k})`, textShadow: '0 2px 0 rgba(255,255,255,0.7)'}}>{LANGKAH[i]}</div>
    <div style={{display: 'flex', gap: 12, marginTop: 10}}>{LANGKAH.map((_, j) => <div key={j} style={{width: j === i ? 44 : 18, height: 18, borderRadius: 9, background: j < i ? '#2a2a2e' : j === i ? PAL.aksen : 'rgba(255,255,255,0.85)', boxShadow: '0 3px 8px rgba(0,0,0,0.15)'}} />)}</div>
  </div>);
};
const Pilihan: React.FC<{t: number}> = ({t}) => {
  if (t < 53.4) return null;
  return (<div style={{position: 'absolute', left: 70, right: 70, top: 330, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16}}>
    {LANGKAH.map((s, i) => { const k = pegas(t, 53.6 + i * 0.1, {damping: 9, stiffness: 190, mass: 0.5});
      return <div key={s} style={{transform: `scale(${k})`, padding: '12px 24px 14px', borderRadius: 999, background: 'rgba(253,250,244,0.96)', boxShadow: '0 8px 22px rgba(30,30,30,0.2)', fontFamily: 'Inter', fontWeight: 800, fontSize: 36, color: '#2a2a2e'}}><span style={{color: PAL.aksen, fontWeight: 900}}>{i + 1}</span> {s}</div>; })}
  </div>);
};
const SUMBER: [number, number, string][] = [
  [17.4, 21.3, 'Sumber: Pinhome, "Fungsi Sloof"'],
  [23.8, 28.3, 'Praktik umum di lapangan; tiap proyek bisa beda'],
  [44.4, 48.7, 'Sumber: Pinhome; jurnal teknik sipil (core.ac.uk)'],
];
const Sumber: React.FC<{t: number}> = ({t}) => <>{SUMBER.map(([a, b, s]) => { const p = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.4, b)); if (p <= 0.01) return null;
  return <div key={s} style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 28, color: '#3a3a3e', opacity: p, textShadow: '0 1px 0 rgba(255,255,255,0.85)'}}>{s}</div>; })}</>;

export const Bangun08: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, words = (wordsJson as {words: {word: string; start: number; end: number}[]}).words;
  const cam = kamera(t);
  return (<AbsoluteFill style={{background: 'linear-gradient(180deg,#a9d2f0 0%,#dcecf3 55%,#f4ead8 100%)'}}>
    <Audio src={staticFile('e1-08/vo.wav')} />
    <Langit t={t} />
    <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.15)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{position: cam.pos, fov: 32}} gl={{alpha: true, antialias: true}} shadows={{type: THREE.PCFSoftShadowMap}}>
        <Env intensity={0.3} /><Rig2 k={cam} /><Cahaya2 /><Dunia t={t} />
      </ThreeCanvas>
    </AbsoluteFill>
    {PILS.map((d) => <Pil key={d.text + d.a} d={d} t={t} cam={cam} />)}
    <Langkah t={t} />
    <Pilihan t={t} />
    <Sumber t={t} />
    <Kicker t={t} a={0.3} b={6.6} text="Bangun dari Nol" />
    <Kicker t={t} a={36.2} b={39.3} text="Ulang, tanpa sloof" />
    <Kicker t={t} a={39.5} b={48.7} text="Lama-lama..." />
    <Kicker t={t} a={48.9} b={52.6} text="Satu langkah" />
    <Kicker t={t} a={52.8} b={57.0} text="Paling sering dihemat?" />
    <Kicker t={t} a={57.1} b={59.9} text="Fakta Rumah" />
    <Captions ms={t * 1000} words={words} />
  </AbsoluteFill>);
};
