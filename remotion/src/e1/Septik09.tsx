// E1 #09 "Bangun dari Nol #2: septic tank" (10 langkah). RUMUS 2 (rumus2.tsx), satu rumah tunggal (keputusan user 1 Des).
// Tepi depan kavling = bidang potong (z = ZC): septic tank, resapan, sumur, dan rembesan limbah terlihat di potongan tanah.
// 100% kode (Remotion + three.js), tanpa API AI. Waktu = VO final public/e1-09 (65,9 dtk). Rencana: e1/e09-septic-tank.md.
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
import {Blob, Cahaya2, clamp01, easeIO, kameraJalur, PAL, pegas, RB, seg, squash, type Jalur} from './rumus2';
import wordsJson from '../../public/e1-09/words.json';

export const R09_FRAMES = Math.round(66.3 * FPS);
const MERAH = '#e0442e', COKLAT = '#7a5a36', TANAH = '#b89b78';

// ---------- tata letak (meter) ----------
const ZC = 3.0;                       // bidang potong (tepi depan kavling)
const XL = -10, XR = 10, ZBK = -9.5;  // batas kavling
const TX = 1.15, TD = 1.75, TZ = ZC - 0.7; // setengah panjang tangki (x), dalam tangki, muka belakang tangki
const SEKAT = 0.35;                   // posisi sekat (x): ruang 1 kiri lebih besar
const SX = -6, RX = 4.6;              // sumur, resapan
const YW = -2.3;                      // muka air tanah/sumur

// ---------- adegan ----------
const MULAI = [7.0, 12.9, 14.9, 17.0, 19.4, 23.8, 26.9, 32.2, 36.5, 40.3];
const LANGKAH = ['Pilih lokasi', 'Gali lubang', 'Cor dasar', 'Dinding bata', 'Sekat', 'Plester kedap', 'Pipa masuk', 'Pipa keluar', 'Ventilasi', 'Tutup'];
const tanpaDasar = (t: number) => t >= 42.5 && t < 58.6;

// ---------- objek ----------
const Rumah: React.FC = () => {
  const RISE = 1.7, ang = Math.atan(RISE / 3.4), Ls = 3.4 / Math.cos(ang) + 0.3, z0 = -5.0;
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
    {[-1.4, -0.1].map((x, i) => <group key={i} position={[x - 0.3 * i, 1.85, z0 + 3.04]}><RB s={[1.1, 1.0, 0.1]} c={PAL.kusen} rad={0.03} /><RB p={[0, 0, 0.03]} s={[0.95, 0.85, 0.08]} c={PAL.kaca} rad={0.02} rough={0.15} emis={0.12} /></group>).slice(0, 1)}
  </group>);
};

/** tanah + rumput, dengan lubang tangki di bidang potong. gali 0..1 = kedalaman galian; tembus = rumput tembus pandang (lihat pipa) */
const Tanah: React.FC<{gali: number; tembus: number}> = ({gali, tembus}) => {
  const yB = -10, xa = -TX - 0.15, xb = TX + 0.15, ytop = -0.12, yHole = -TD - 0.15;
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, o = 1, k?: string) =>
    <RB key={k ?? `${x0}${y0}${z0}${c}`} p={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} s={[x1 - x0, y1 - y0, z1 - z0]} c={c} rad={0.03} o={o} />;
  const og = 1 - 0.5 * tembus;
  return (<group>
    
    {box(XL, XR, yB, ytop, ZBK, TZ, TANAH)}
    {box(XL, xa, yB, ytop, TZ, ZC, TANAH)}
    {box(xb, XR, yB, ytop, TZ, ZC, TANAH)}
    {box(xa, xb, yB, yHole, TZ, ZC, TANAH)}
    {gali < 1 && box(xa, xb, yHole + (ytop - yHole) * gali, ytop, TZ, ZC, TANAH, 1, 'isi')}
    {box(XL, XR, ytop, 0.0, ZBK, TZ, PAL.rumput, og)}
    {box(XL, xa, ytop, 0.0, TZ, ZC, PAL.rumput, og)}
    {box(xb, XR, ytop, 0.0, TZ, ZC, PAL.rumput, og)}
    {gali < 1 && box(xa, xb, ytop, 0.0, TZ, ZC, PAL.rumput, 1, 'rumputIsi')}
    {/* lapisan tanah di muka potongan */}
    <RB p={[0, -1.2, ZC + 0.006]} s={[20, 0.04, 0.01]} c="#a88c6a" rad={0.002} bayang={false} />
    <RB p={[0, (YW - 10) / 2, ZC + 0.004]} s={[20, 10 + YW, 0.006]} c="#a5c4d4" o={0.35} rad={0.002} bayang={false} />
    <RB p={[0, YW, ZC + 0.006]} s={[20, 0.03, 0.01]} c="#6fa6d0" rad={0.002} o={0.6} bayang={false} />
  </group>);
};

/** tangki: dasar cor, dinding bata lapis demi lapis, sekat, plester, isi */
const Tangki: React.FC<{t: number}> = ({t}) => {
  const tanpa = tanpaDasar(t);
  const kd = pegas(t, 15.7, {damping: 12, stiffness: 140}), dasarHilang = tanpa ? clamp01(seg(t, 43.4, 44.2)) : 0;
  const plester = clamp01(seg(t, 24.5, 26.0));
  const warnaD = (x: number) => (x < -TX + 2 * TX * plester ? '#b9b7b0' : '#c97b52');
  const NCT = 7, CH = TD / NCT;
  const lapis: React.ReactNode[] = [];
  for (let i = 0; i < NCT; i++) {
    const k = pegas(t, 17.8 + i * 0.13, {damping: 10, stiffness: 180, mass: 0.6}); if (k <= 0.001) continue;
    const y = -TD + CH * i + CH / 2 + (1 - k) * 0.8, o = clamp01(k * 3);
    lapis.push(<group key={i} position={[0, y, 0]} scale={squash(k)}>
      <RB p={[0, 0, TZ - 0.07]} s={[2 * TX + 0.3, CH - 0.012, 0.14]} c={warnaD(i % 2 ? 0.5 : -0.5)} rad={0.02} o={o} />
      {[-1, 1].map((s) => <RB key={s} p={[s * (TX + 0.07), 0, (TZ + ZC) / 2 - 0.035]} s={[0.14, CH - 0.012, ZC - TZ - 0.07]} c={warnaD(s)} rad={0.02} o={o} />)}
    </group>);
  }
  const ks = pegas(t, 20.1, {damping: 10, stiffness: 170});
  // isi: lumpur (ruang 1) + cairan; level naik saat dialiri
  const isi = clamp01(seg(t, 34.4, 36.2)) * (tanpa ? 1 - 0.75 * clamp01(seg(t, 44.9, 46.2)) : 1);
  const lumpur = clamp01(seg(t, 21.3, 22.4));
  return (<group>
    {kd > 0.001 && dasarHilang < 1 && <RB p={[-TX + TX * Math.min(1, kd), -TD - 0.07 - dasarHilang * 0.6, (TZ + ZC) / 2 - 0.07]} s={[2 * TX * Math.min(1, kd) + 0.3, 0.14, ZC - TZ]} c={plester > 0.5 ? '#b9b7b0' : '#a7a39a'} rad={0.02} o={1 - dasarHilang} />}
    {lapis}
    {ks > 0.001 && <RB p={[SEKAT, -TD / 2 - 0.15 + (1 - ks) * 0.8, (TZ + ZC) / 2 - 0.05]} s={[0.12, TD - 0.35, ZC - TZ - 0.1]} c={plester > 0.6 ? '#b9b7b0' : '#c97b52'} rad={0.02} scale={squash(ks)} />}
    {lumpur > 0.01 && <RB p={[(-TX + SEKAT) / 2, -TD + 0.12 * lumpur, (TZ + ZC) / 2]} s={[SEKAT + TX - 0.08, 0.24 * lumpur, ZC - TZ - 0.12]} c={COKLAT} rad={0.04} />}
    {isi > 0.01 && <>
      <RB p={[(-TX + SEKAT) / 2, -TD + 0.24 + (TD - 0.75) * isi / 2, (TZ + ZC) / 2]} s={[SEKAT + TX - 0.1, (TD - 0.75) * isi, ZC - TZ - 0.14]} c="#8a7a52" o={0.6} rad={0.02} bayang={false} />
      <RB p={[(SEKAT + TX) / 2, -TD + (TD - 0.55) * isi / 2, (TZ + ZC) / 2]} s={[TX - SEKAT - 0.1, (TD - 0.55) * isi, ZC - TZ - 0.14]} c="#8fa3a0" o={0.55} rad={0.02} bayang={false} />
    </>}
    {/* butiran kotoran turun mengendap di ruang 1 */}
    {t > 21.2 && t < 23.6 && Array.from({length: 12}, (_, i) => { const u = ((t - 21.2) * 0.9 + i * 0.13) % 1; return <RB key={i} p={[-TX + 0.2 + (i % 4) * 0.33, -0.4 - u * (TD - 0.6), ZC - 0.15]} s={[0.08, 0.08, 0.08]} c={COKLAT} rad={0.04} bayang={false} />; })}
  </group>);
};

/** pipa: tumbuh sepanjang titik; r = jari-jari */
const Pipa: React.FC<{pts: V3[]; k: number; r?: number; c?: string}> = ({pts, k, r = 0.07, c = '#e8ecef'}) => {
  if (k <= 0.001) return null;
  const L = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);
  let sisa = L * k; const out: React.ReactNode[] = [];
  for (let i = 0; i < pts.length - 1 && sisa > 0; i++) {
    const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]), d = b.clone().sub(a), len = d.length(), l = Math.min(len, sisa); sisa -= l;
    const mid = a.clone().add(d.clone().setLength(l / 2)), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    out.push(<mesh key={i} position={mid} quaternion={q} castShadow><cylinderGeometry args={[r, r, l, 16]} /><meshStandardMaterial color={c} roughness={0.4} /></mesh>);
  }
  return <group>{out}</group>;
};
const PIPA_MASUK: V3[] = [[-0.7, 0.25, -1.9], [-0.7, -0.06, -1.2], [-0.7, -0.09, TZ - 0.4], [-0.7, -0.35, TZ + 0.1]];
const PIPA_KELUAR: V3[] = [[TX - 0.05, -0.5, ZC - 0.25], [TX + 0.6, -0.52, ZC + 0.05], [RX - 0.6, -0.62, ZC + 0.05], [RX - 0.1, -0.66, ZC + 0.05]];

const Resapan: React.FC<{t: number}> = ({t}) => {
  const k = pegas(t, 33.4, {damping: 11, stiffness: 160}); if (k <= 0.001) return null;
  return (<group scale={squash(k)} position={[RX + 0.5, 0, ZC]}>
    <RB p={[0, -0.8, 0.008]} s={[1.6, 1.2, 0.012]} c="#8d8576" rad={0.01} bayang={false} />
    {Array.from({length: 22}, (_, i) => <RB key={i} p={[-0.65 + (i % 6) * 0.26, -0.3 - Math.floor(i / 6) * 0.28, 0.03]} s={[0.18, 0.15, 0.04]} c={['#9a9ea5', '#7f838a', '#b0aca2'][i % 3]} rad={0.05} bayang={false} />)}
  </group>);
};

const Sumur: React.FC<{t: number}> = ({t}) => {
  const k = pegas(t, 9.0, {damping: 10, stiffness: 170}); if (k <= 0.001) return null;
  const kotor = tanpaDasar(t) ? clamp01(seg(t, 48.2, 49.4)) : 0;
  const air = `#${new THREE.Color('#5ea6d6').lerp(new THREE.Color('#8a6a3e'), kotor).getHexString()}`;
  return (<group position={[SX, 0, ZC - 0.5]} scale={squash(k)}>
    <Blob p={[0, 0.012, 0]} w={2.2} d={2.2} o={0.5} />
    <mesh position={[0, 0.4, 0]} castShadow><cylinderGeometry args={[0.6, 0.62, 0.8, 24, 1, true]} /><meshStandardMaterial color="#cfc9bd" roughness={0.8} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.61, 0.06, 8, 28]} /><meshStandardMaterial color="#e2ddd2" roughness={0.7} /></mesh>
    {[-0.55, 0.55].map((x) => <RB key={x} p={[x, 1.25, 0]} s={[0.08, 1.0, 0.08]} c="#a8784a" rad={0.02} />)}
    <RB p={[0, 1.75, 0]} s={[1.3, 0.08, 0.08]} c="#a8784a" rad={0.02} />
    {/* poros & air di muka potongan */}
    <RB p={[0, -2.1, 0.508]} s={[1.0, 4.2, 0.012]} c="#cfc9bd" rad={0.01} bayang={false} />
    <RB p={[0, (YW - 4.2) / 2, 0.515]} s={[0.84, 4.2 + YW, 0.012]} c={air} rad={0.01} bayang={false} />
  </group>);
};

/** rembesan limbah: gumpalan cokelat menyebar dari dasar tangki ke sumur di muka potongan */
const Rembes: React.FC<{t: number}> = ({t}) => {
  if (!tanpaDasar(t)) return null;
  const k = seg(t, 46.4, 48.9);
  return (<group>{Array.from({length: 26}, (_, i) => { const f = i / 25, muncul = clamp01((k - f * 0.9) / 0.1); if (muncul <= 0.001) return null;
    const x = 0 + (SX + 0.3 - 0) * f, y = -TD - 0.1 + (YW + 0.1 - (-TD - 0.1)) * f + Math.sin(i * 1.7) * 0.15, s = (0.55 - 0.2 * f) * muncul;
    return <mesh key={i} position={[x, y, ZC + 0.03]} scale={[s * 1.4, s, 0.02]}><sphereGeometry args={[1, 16, 10]} /><meshBasicMaterial color="#7a5a2e" transparent opacity={0.55} depthWrite={false} /></mesh>; })}</group>);
};

const Dunia: React.FC<{t: number}> = ({t}) => {
  const gali = t < 7.0 ? clamp01(seg(t, 1.0, 1.8)) * (1 - clamp01(seg(t, 5.6, 6.4))) : clamp01(seg(t, 13.5, 14.8));
  const tembus = t >= 26.9 && t < 36.5 ? clamp01(seg(t, 27.0, 27.6)) * (1 - clamp01(seg(t, 35.8, 36.4))) : 0;
  const tutup = pegas(t, 41.2, {damping: 9, stiffness: 160, mass: 0.7}), tutupO = tanpaDasar(t) ? 1 - 0.75 * clamp01(seg(t, 42.6, 43.2)) : 1;
  const tetes = t > 34.6 && t < 44 && !tanpaDasar(t);
  return (<group>
    <Tanah gali={gali} tembus={tembus} />
    <Rumah />
    {/* hook: lubang tanpa dasar (anggapan) */}
    {t >= 7.0 && <Tangki t={t} />}
    <Pipa pts={PIPA_MASUK} k={easeIO(seg(t, 27.7, 29.4))} />
    {t > 29.8 && t < 42.4 && [0.3, 0.55, 0.8].map((f) => { const p = PIPA_MASUK[2], q = PIPA_MASUK[3]; const u = (f + (t - 29.8) * 0.6) % 1; return <RB key={f} p={[p[0], p[1] + (q[1] - p[1]) * u + 0.0, p[2] + (q[2] - p[2]) * u]} s={[0.05, 0.05, 0.05]} c={COKLAT} rad={0.02} bayang={false} />; })}
    <Pipa pts={PIPA_KELUAR} k={easeIO(seg(t, 33.0, 34.4))} />
    {tetes && Array.from({length: 6}, (_, i) => { const u = ((t - 34.6) * 0.5 + i / 6) % 1; return <RB key={i} p={[TX + 0.6 + (RX - 0.6 - TX - 0.6) * u, -0.57 - 0.1 * u, ZC + 0.13]} s={[0.08, 0.08, 0.08]} c="#6fa6d0" rad={0.04} bayang={false} />; })}
    <Resapan t={t} />
    <Sumur t={t} />
    <Rembes t={t} />
    {/* ventilasi + gas */}
    {(() => { const k = pegas(t, 37.4, {damping: 10, stiffness: 170}); if (k <= 0.001) return null; const h = 1.6; return <group position={[TX - 0.35, 0, ZC - 0.35]}>
      <RB p={[0, -0.2 + (h + 0.2) * Math.min(1, k) / 2, 0]} s={[0.1, (h + 0.2) * Math.min(1, k), 0.1]} c="#e8ecef" rad={0.04} />
      {k > 0.9 && <RB p={[0, h + 0.02, 0]} s={[0.24, 0.08, 0.24]} c="#e8ecef" rad={0.03} />}
      {t > 38.6 && Array.from({length: 5}, (_, i) => { const u = ((t - 38.6) * 0.5 + i / 5) % 1; return <mesh key={i} position={[Math.sin(i * 2 + u * 4) * 0.15, h + 0.2 + u * 1.3, 0]} scale={[0.1 + 0.15 * u, 0.1 + 0.15 * u, 0.1 + 0.15 * u]}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#c9c6be" transparent opacity={0.6 * (1 - u)} depthWrite={false} /></mesh>; })}
    </group>; })()}
    {/* tutup cor */}
    {tutup > 0.001 && <group position={[0, 0.06 + (1 - tutup) * 1.8, (TZ + ZC) / 2 - 0.05]} scale={squash(tutup)}>
      <RB s={[2 * TX + 0.4, 0.12, ZC - TZ + 0.05]} c="#b9b7b0" rad={0.03} o={tutupO} />
      <RB p={[-0.5, 0.08, 0]} s={[0.55, 0.06, 0.45]} c="#9a978f" rad={0.03} o={tutupO} />
    </group>}
    {/* patok lokasi */}
    {t >= 7.6 && t < 13.6 && [[-TX - 0.15, TZ], [TX + 0.15, TZ], [-TX - 0.15, ZC], [TX + 0.15, ZC]].map(([x, z], i) => { const k = pegas(t, 7.7 + i * 0.08, {damping: 9, stiffness: 200, mass: 0.5}); return k > 0.001 ? <RB key={i} p={[x, 0.3 + (1 - k), z]} s={[0.08, 0.6, 0.08]} c="#a8784a" rad={0.02} /> : null; })}
    {/* garis jarak resapan -> sumur */}
    {t >= 10.3 && t < 13.0 && (() => { const k = easeIO(seg(t, 10.4, 11.6)), x0 = RX + 0.5, x1 = SX, L = (x0 - x1) * k; return <group>
      <RB p={[x0 - L / 2, 0.08, ZC - 0.2]} s={[L, 0.05, 0.08]} c={PAL.biru} rad={0.02} bayang={false} />
      {[x0, x0 - L].map((x, i) => <RB key={i} p={[x, 0.2, ZC - 0.2]} s={[0.06, 0.3, 0.25]} c={PAL.biru} rad={0.02} bayang={false} />)}
    </group>; })()}
    {/* gundukan galian */}
    {(() => { const k = t < 7 ? pegas(t, 1.2, {damping: 10, stiffness: 150}) * (1 - seg(t, 5.6, 6.4)) : pegas(t, 13.8, {damping: 10, stiffness: 150}) * (1 - seg(t, 25.0, 26.0)); return k > 0.001 ? <RB p={[-2.6, 0.3, ZC - 1.6]} s={[1.4, 0.6, 1.0]} c="#9b7a58" rad={0.28} scale={squash(k)} /> : null; })()}
  </group>);
};

// ---------- kamera ----------
const O = (az: number, el: number, d: number, look: V3) => orb(0, az, el, d, look).pos;
const J = (a: number, b: number, pts: [number, number, number, V3][]): Jalur => ({a, b, pos: pts.map(([az, el, d, l]) => O(az, el, d, l)), look: pts.map((p) => p[3])});
const JALUR: Jalur[] = [
  J(0, 7.0, [[22, 22, 30, [0, 0.4, 0.5]], [14, 16, 22, [0, -0.6, 1.5]], [8, 18, 26, [0, -0.2, 1.0]]]),
  J(7.0, 12.9, [[8, 18, 26, [0, -0.2, 1.0]], [4, 24, 36, [-1.5, 0, 0.5]], [0, 26, 38, [-1.5, 0, 0.5]]]),
  J(12.9, 23.8, [[0, 26, 38, [-1.5, 0, 0.5]], [12, 14, 17, [0, -0.9, 2.0]], [18, 12, 15, [0, -0.9, 2.2]]]),
  J(23.8, 32.2, [[18, 12, 15, [0, -0.9, 2.2]], [24, 30, 20, [-0.4, -0.2, 0.8]], [30, 34, 22, [-0.4, -0.2, 0.2]]]),
  J(32.2, 42.5, [[30, 34, 22, [-0.4, -0.2, 0.2]], [12, 16, 21, [1.8, -0.5, 2.0]], [6, 14, 19, [0.5, 0, 2.0]]]),
  J(42.5, 49.0, [[6, 14, 19, [0.5, 0, 2.0]], [2, 10, 28, [-3.6, -1.2, 2.0]], [0, 10, 30, [-3.8, -1.3, 2.0]]]),
  J(49.0, 58.8, [[0, 10, 30, [-3.8, -1.3, 2.0]], [6, 16, 34, [-3.0, -0.6, 1.0]]]),
  J(58.8, 66.3, [[6, 16, 34, [-3.0, -0.6, 1.0]], [20, 24, 38, [-1.5, 0.6, -1.0]]]),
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
  {a: 1.4, b: 4.3, at: [0, -1.9, ZC], text: 'Dasar nggak dicor?', c: MERAH},
  {a: 9.1, b: 12.8, at: [SX, 2.0, ZC - 0.5], text: 'Sumur'},
  {a: 10.9, b: 12.8, at: [(RX + SX) / 2, 0.3, ZC - 0.2], text: 'Minimal 10 m', c: PAL.biru},
  {a: 15.9, b: 16.9, at: [0, -TD, ZC], text: 'Dasar dicor', c: PAL.hijau},
  {a: 20.3, b: 23.7, at: [SEKAT, -0.2, ZC], text: 'Sekat'},
  {a: 21.6, b: 23.7, at: [(-TX + SEKAT) / 2, -TD + 0.3, ZC], text: 'Lumpur mengendap', c: COKLAT},
  {a: 25.9, b: 26.8, at: [0, -0.9, ZC], text: 'Kedap', c: PAL.hijau},
  {a: 28.3, b: 32.0, at: [-0.7, 0.2, -0.5], text: 'Ø 4 inci'},
  {a: 29.9, b: 32.0, at: [-0.7, 0.4, 1.2], text: 'Miring', c: PAL.biru},
  {a: 33.8, b: 34.8, at: [RX + 0.5, -0.1, ZC], text: 'Resapan'},
  {a: 34.9, b: 36.4, at: [2.8, -0.45, ZC], text: 'Cairannya saja', c: PAL.biru},
  {a: 38.7, b: 40.2, at: [TX - 0.35, 2.2, ZC - 0.35], text: 'Gas keluar'},
  {a: 43.5, b: 46.3, at: [0, -TD - 0.3, ZC], text: 'Tanpa cor dasar', c: MERAH},
  {a: 45.0, b: 46.3, at: [-0.4, -0.3, ZC], text: 'Lama penuh', c: PAL.gelap},
  {a: 47.2, b: 48.9, at: [-4, -2.1, ZC], text: 'Merembes', c: MERAH},
  {a: 48.9, b: 58.6, at: [SX, 2.2, ZC - 0.5], text: 'Sumur tercemar', c: MERAH},
];
const Langkah: React.FC<{t: number}> = ({t}) => {
  if (t < 7.0 || t >= 42.5) return null;
  const i = MULAI.filter((m) => t >= m).length - 1, k = pegas(t, MULAI[i], {damping: 10, stiffness: 200, mass: 0.5});
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'Inter'}}>
    <div style={{fontWeight: 800, fontSize: 36, color: '#5a5a5e', letterSpacing: 1}}>LANGKAH {i + 1}/10</div>
    <div style={{fontWeight: 900, fontSize: 76, letterSpacing: -2, color: '#25252a', transform: `scale(${k})`, textShadow: '0 2px 0 rgba(255,255,255,0.7)'}}>{LANGKAH[i]}</div>
    <div style={{display: 'flex', gap: 10, marginTop: 10}}>{LANGKAH.map((_, j) => <div key={j} style={{width: j === i ? 40 : 16, height: 16, borderRadius: 8, background: j < i ? '#2a2a2e' : j === i ? PAL.aksen : 'rgba(255,255,255,0.85)', boxShadow: '0 3px 8px rgba(0,0,0,0.15)'}} />)}</div>
  </div>);
};
const KartuBPS: React.FC<{t: number}> = ({t}) => {
  const k = pegas(t, 49.2, {damping: 12, stiffness: 160}), o = 1 - seg(t, 58.3, 58.7); if (k <= 0.01 || t > 58.7) return null;
  const n = 27.07 * easeIO(seg(t, 50.0, 51.4)), k2 = pegas(t, 52.2, {damping: 11, stiffness: 170});
  return (<div style={{position: 'absolute', left: 80, right: 80, top: 330, padding: '24px 34px 30px', borderRadius: 32, background: 'rgba(253,250,244,0.97)', boxShadow: '0 16px 40px rgba(30,30,30,0.22)', fontFamily: 'Inter', opacity: o, transform: `scale(${k})`, textAlign: 'center'}}>
    <div style={{fontWeight: 700, fontSize: 32, color: '#6a6a6e'}}>BPS, Indikator Perumahan & Kesehatan Lingkungan 2024</div>
    <div style={{fontWeight: 900, fontSize: 120, color: MERAH, letterSpacing: -4, lineHeight: 1.1}}>{n.toFixed(2).replace('.', ',')}%</div>
    <div style={{fontWeight: 800, fontSize: 38, color: PAL.gelap, opacity: clamp01(k2), transform: `scale(${Math.max(0.01, k2)})`}}>rumah tangga minum dari sumur/pompa/mata air yang jaraknya &lt; 10 m dari penampungan tinja</div>
  </div>);
};
const PILIHAN = ['Belum pernah', '1-2 tahun', '3-5 tahun', 'Lebih dari 5 tahun'];
const Pilihan: React.FC<{t: number}> = ({t}) => {
  if (t < 59.6) return null;
  return (<div style={{position: 'absolute', left: 70, right: 70, top: 330, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16}}>
    {PILIHAN.map((s, i) => { const k = pegas(t, 59.8 + i * 0.12, {damping: 9, stiffness: 190, mass: 0.5});
      return <div key={s} style={{transform: `scale(${k})`, padding: '12px 26px 14px', borderRadius: 999, background: 'rgba(253,250,244,0.96)', boxShadow: '0 8px 22px rgba(30,30,30,0.2)', fontFamily: 'Inter', fontWeight: 800, fontSize: 38, color: '#2a2a2e'}}>{s}</div>; })}
  </div>);
};
const SUMBER: [number, number, string][] = [
  [9.2, 12.8, 'SNI 2398:2017, via detikProperti 22 Okt 2025'],
  [37.0, 40.2, 'Sumber: detikProperti 25 Agu 2025 (LIPI)'],
  [46.5, 48.9, 'Ilustrasi rembesan; arah aliran tergantung tanah'],
  [49.3, 58.6, 'Via detikProperti, 2 Jan 2025'],
];
const Sumber: React.FC<{t: number}> = ({t}) => <>{SUMBER.map(([a, b, s]) => { const p = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.4, b)); if (p <= 0.01) return null;
  return <div key={s} style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 28, color: '#3a3a3e', opacity: p, textShadow: '0 1px 0 rgba(255,255,255,0.85)'}}>{s}</div>; })}</>;

export const Septik09: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, words = (wordsJson as {words: {word: string; start: number; end: number}[]}).words;
  const cam = kamera(t);
  return (<AbsoluteFill style={{background: 'linear-gradient(180deg,#a9d2f0 0%,#dcecf3 55%,#f4ead8 100%)'}}>
    <Audio src={staticFile('e1-09/vo.wav')} />
    <Langit t={t} />
    <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.15)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{position: cam.pos, fov: 32}} gl={{alpha: true, antialias: true}} shadows={{type: THREE.PCFSoftShadowMap}}>
        <Env intensity={0.3} /><Rig2 k={cam} /><Cahaya2 /><Dunia t={t} />
      </ThreeCanvas>
    </AbsoluteFill>
    {PILS.map((d) => <Pil key={d.text + d.a} d={d} t={t} cam={cam} />)}
    <Langkah t={t} />
    <KartuBPS t={t} />
    <Pilihan t={t} />
    <Sumber t={t} />
    <Kicker t={t} a={0.3} b={6.9} text="Bangun dari Nol" />
    <Kicker t={t} a={42.6} b={48.9} text="Dasar nggak dicor" />
    <Kicker t={t} a={58.8} b={63.2} text="Terakhir disedot?" />
    <Kicker t={t} a={63.3} b={66.3} text="Fakta Rumah" />
    <Captions ms={t * 1000} words={words} />
  </AbsoluteFill>);
};
