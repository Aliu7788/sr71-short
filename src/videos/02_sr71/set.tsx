// SR-71 short: runway + hangar + SR-71 + tanker. Everything is a pure function of the frame. The jet never moves:
// the world scrolls (runway markings, clouds, speed lines) and the ground drops away (fly 0 -> 1).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import type {Tod} from '../../engine/look/look';
import {shotAt, W, cl, ease} from '../../engine/core/clock';
import {getInputProps} from 'remotion';
const DBG: string = String((getInputProps() as any)?.dbg ?? '');
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sr71_voice.wav', bed: null};
export const useSetData = () => null as any;

const w = (shot: string, word: string, d = 0) => { try { return W(shot, word); } catch { return d; } };
const H = 2.3;   // jet centre height on the ground

export type Sc = {fly: number; heat: number; leak: number; gap: number; puddle: number; stretch: number; speed: number; scroll: number;
  tanker: number; tankerX: number; boom: number; foil: number; melt: number; match: number; ruler: number};
const BASE: Sc = {fly: 0, heat: 0, leak: 0, gap: 0.12, puddle: 0.35, stretch: 1, speed: 0, scroll: 0, tanker: 0, tankerX: 0, boom: 0, foil: 0, melt: 0, match: -1, ruler: 0};
export function scene(f: number): Sc {
  const s = shotAt(f), lf = s.lf, o = {...BASE};
  const sc = (k: number) => k;
  switch (s.name) {
    case 'hook': o.leak = 1; o.puddle = 0.35 + 0.65 * ease(lf / 120); break;
    case 'puddle': o.leak = 1; o.puddle = 1 + 0.8 * ease(lf / 110); break;
    case 'generals': o.leak = 1; o.puddle = 1.8; break;
    case 'heat': { o.fly = 1; o.speed = 1; o.heat = ease((lf - w('heat', 'heats', 60)) / 70); o.gap = 0.3;
      const a = w('heat', 'aluminum', 200); o.foil = ease((lf - a + 10) / 10); o.melt = ease((lf - a - 20) / 40); break; }
    case 'grow': o.fly = 1; o.speed = 0.7; o.heat = 1; o.gap = 0.3; o.ruler = ease((lf - 5) / 15); o.stretch = 1 + 0.07 * ease((lf - w('grow', 'stretched', 60)) / 45); break;
    case 'loose': o.leak = 1; o.gap = 0.12 + 0.23 * ease((lf - w('loose', 'gaps', 100)) / 20); o.puddle = 2.0; break;
    case 'takeoff': {
      const t0 = w('takeoff', 'took', 5), t1 = w('takeoff', 'swelled', 120), t2 = w('takeoff', 'closed', 160), t3 = w('takeoff', 'stopped', 200);
      o.fly = ease((lf - t0 - 30) / 50); o.speed = ease((lf - t0) / 60); o.heat = ease((lf - w('takeoff', 'faster', 50)) / 90);
      o.gap = 0.3 * (1 - ease((lf - t2) / 25)); o.leak = cl(o.gap / 0.25); o.puddle = 2.0; o.stretch = 1 + 0.07 * ease((lf - t1) / 30);
      void t3; break; }
    case 'safe': o.leak = 1; o.gap = 0.3; o.puddle = 2.0; o.match = (lf - w('safe', 'lit', 120)) / 36; break;
    case 'tanker': { o.fly = 1; o.speed = 0.8; o.heat = 1; o.gap = 0; o.stretch = 1.07; o.tanker = 1; o.boom = ease((lf - w('tanker', 'filled', 150) + 40) / 40); break; }
    case 'end': { o.fly = 1; o.speed = 0.8; o.heat = 1 - 0.3 * ease(lf / 150); o.gap = 0; o.stretch = 1.07; o.tanker = 1; o.boom = 1 - ease((lf - 5) / 25); o.tankerX = 60 * ease((lf - 30) / 90); break; }
  }
  o.scroll = (f * (0.1 + 1.3 * o.speed)) ;
  void sc; return o;
}

// ---------- materials / geometry (built once) ----------
let CACHE: any = null;
const C = () => {
  if (CACHE) return CACHE;
  const mk = (color: string, g = 0, x: any = {}) => lookToon({color, ...x}, g);
  const M = {body: mk('#141922', 1), body2: mk('#232b39', 0.5), glass: mk('#0b1017', 1), gap: mk('#05070a'), amber: mk('#e3a21a', 0.5, {emissive: new THREE.Color('#5a3a00'), emissiveIntensity: 0.35}),
    asphalt: mk('#4d515b'), stripe: mk('#ece6cb'), hangar: mk('#a7b0bd'), door: mk('#4a5361'), roof: mk('#6e7885'), tw: mk('#dfe3e9', 0.5), tg: mk('#8a95a4'), tdark: mk('#3b4350'),
    flame: mk('#ff9a2a', 0, {emissive: new THREE.Color('#ff7a10'), emissiveIntensity: 1.4}), stick: mk('#d9b77a'), silver: mk('#cfd4dc', 1.5), titan: mk('#566070', 1), red: mk('#d4362a', 0, {emissive: new THREE.Color('#d4362a'), emissiveIntensity: 0.3}),
    cloud: mk('#f4f8fd'), line: mk('#ffffff', 0, {transparent: true, opacity: 0.55}), tire: mk('#14161b'), chrome: mk('#b9c0cb', 1.5), cone: mk('#f06a1a'), smoke: mk('#9aa1ab', 0, {transparent: true, opacity: 0.6}), blob: mk('#000000', 0, {transparent: true, opacity: 0.25})};
  const lathe = new THREE.LatheGeometry([[0.0, -9.6], [0.5, -9.5], [0.58, -8], [0.7, -3], [0.74, 2], [0.64, 5.5], [0.4, 8], [0.13, 9.7], [0, 10.25]].map(([r, y]) => new THREE.Vector2(r, y)), 28); lathe.rotateZ(-Math.PI / 2);
  const slab = (pts: number[][], depth: number) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(sh, {depth, bevelEnabled: false}); return g; };
  const wing = slab([[9.2, 0], [4, 0.9], [-6, 5.5], [-8.2, 5.5], [-8.6, 1.2], [-9.4, 0.8], [-9.4, -0.8], [-8.6, -1.2], [-8.2, -5.5], [-6, -5.5], [4, -0.9]], 0.16); wing.rotateX(Math.PI / 2); wing.translate(0, 0.08, 0);
  const fin = slab([[-4.8, 0], [-8.4, 0], [-9.3, 2.5], [-7.2, 2.5]], 0.1); fin.translate(0, 0, -0.05);
  const tw = slab([[-3, 0], [-12.5, 0], [-14, 4.2], [-11.6, 4.2]], 0.18); tw.translate(0, 0, -0.09);
  const twing = slab([[4, 0], [-4, 0], [-7.5, 13.5], [-10.6, 13.5], [-10.3, 1], [-6, -1.0]], 0.0); // placeholder (unused)
  void twing;
  const tailwing = slab([[-9.5, 0], [-14.5, 0], [-16, 4.5], [-12.5, 4.5]], 0.15); tailwing.rotateX(Math.PI / 2);
  const swing = slab([[5, 1.2], [-5, 13.5], [-8.4, 13.5], [-7, 1.2], [-7, -1.2], [-8.4, -13.5], [-5, -13.5], [5, -1.2]], 0.28); swing.rotateX(Math.PI / 2); swing.translate(0, 0.14, 0);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 18), box = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 18, 14), cone = new THREE.ConeGeometry(1, 1, 16);
  const circ = new THREE.CircleGeometry(1, 40), plane = new THREE.PlaneGeometry(1, 1);
  CACHE = {M, lathe, wing, fin, tw, tailwing, swing, cyl, box, sph, cone, circ, plane}; return CACHE;
};
const nac = (() => { const g = new THREE.CylinderGeometry(0.62, 0.56, 7, 18); g.rotateZ(-Math.PI / 2); return g; })();
const inlet = (() => { const g = new THREE.ConeGeometry(0.6, 1.8, 18); g.rotateZ(-Math.PI / 2); return g; })();

const heatCol = (h: number) => new THREE.Color('#000000').lerp(new THREE.Color('#ff6a12'), h);

// ---------- the SR-71 ----------
const Jet: React.FC<{s: Sc; f: number}> = ({s, f}) => {
  const {M, lathe, wing, fin, cyl, box, sph} = C();
  M.body.color.set('#141922').lerp(new THREE.Color('#4a1a0a'), s.heat); M.body.emissive.set('#ff7a1e'); M.body.emissiveIntensity = 0.1 * s.heat;
  M.body2.color.set('#232b39').lerp(new THREE.Color('#5a2410'), s.heat); M.body2.emissive.set('#ff7a1e'); M.body2.emissiveIntensity = 0.12 * s.heat;
  const g = Math.max(s.gap, 0.004), r = (x: number) => (x < -3 ? 0.58 + (x + 8) * 0.024 : x < 2 ? 0.7 : 0.7 - (x - 2) * 0.05) * 0.995;
  const xs = [-6.5, -4.5, -2.5, -0.5, 1.5, 3.5, 5.5];
  const gear = s.fly < 0.5;
  return (
    <group position={[0, H, 0]} scale={[s.stretch, 1, 1]}>
      <mesh geometry={lathe} material={M.body} castShadow />
      <mesh geometry={wing} material={M.body2} castShadow />
      {[-1.95, 1.95].map((z) => <group key={z} position={[0, -0.05, z]}>
        <mesh geometry={nac} material={M.body} position={[-6, 0, 0]} castShadow />
        <mesh geometry={inlet} material={M.chrome} position={[-1.6, 0, 0]} />
        <mesh geometry={cyl} material={M.tdark} position={[-9.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.5, 0.1, 0.5]} />
        <mesh geometry={fin} material={M.body} position={[0, 0.5, 0]} rotation={[z > 0 ? 0.28 : -0.28, 0, 0]} castShadow />
      </group>)}
      <mesh geometry={sph} material={M.glass} position={[6.1, 0.52, 0]} scale={[1.1, 0.26, 0.42]} />
      {xs.map((x) => <React.Fragment key={x}>
        <mesh geometry={box} material={M.gap} position={[x, 0.08, r(x)]} scale={[g, 0.95, 0.05]} />
        <mesh geometry={box} material={M.gap} position={[x, 0.08, -r(x)]} scale={[g, 0.95, 0.05]} />
      </React.Fragment>)}
      {[-3.2, 3.2].map((z) => [-4, -6.5].map((x) => <mesh key={x + '_' + z} geometry={box} material={M.gap} position={[x, 0.01, z]} scale={[g, 0.04, 1.3]} />))}
      {gear && <group>
        <mesh geometry={cyl} material={M.chrome} position={[6.5, -1.15, 0]} scale={[0.07, 1.3, 0.07]} />
        <mesh geometry={cyl} material={M.tire} position={[6.5, -1.8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.5, 0.3, 0.5]} />
        {[-1.8, 1.8].map((z) => <group key={z}><mesh geometry={cyl} material={M.chrome} position={[-3, -1.15, z]} scale={[0.09, 1.3, 0.09]} />
          <mesh geometry={cyl} material={M.tire} position={[-3, -1.8, z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.5, 0.4, 0.5]} /></group>)}
      </group>}
    </group>
  );
};

// ---------- fuel: drips + puddle ----------
const Fuel: React.FC<{s: Sc; f: number}> = ({s, f}) => {
  const {M, sph, circ} = C();
  const drops = useMemo(() => [-6, -4.2, -2.4, -0.6, 1.2, 3, 4.8].map((x, i) => ({x, z: (i % 3 - 1) * 0.35, ph: (i * 0.37) % 1})), []);
  const air = s.fly > 0.3;
  return (<group>
    {!air && s.puddle > 0.01 && <mesh geometry={circ} material={M.amber} rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.025, 0.4]} scale={[3.2 * s.puddle, 1.7 * s.puddle, 1]} receiveShadow />}
    {s.leak > 0.05 && drops.map((d, i) => { const t = (f * 0.045 * (0.8 + 0.2 * (i % 2)) + d.ph) % 1, top = H - 0.8, y = top * (1 - t * t) + 0.06 * t * t;
      const sz = 0.06 + 0.05 * s.leak; return <mesh key={i} geometry={sph} material={M.amber} position={[d.x * s.stretch, air ? top - t * 2.2 : y, d.z]} scale={[sz, sz * 1.5, sz]} />; })}
  </group>);
};

// ---------- ground / hangar / clouds / speed lines ----------
const Ground: React.FC<{s: Sc}> = ({s}) => {
  if (DBG.includes('nogr')) return null;
  const {M, box, sph} = C();
  const dy = -s.fly * 90, sc = s.scroll % 12;
  const dashes = Array.from({length: 13}, (_, i) => -36 + i * 12 - sc + (sc > 6 ? 0 : 0));
  const clouds = useMemo(() => Array.from({length: 14}, (_, i) => ({x: (i * 23.3) % 90 - 45, y: -14 - (i % 4) * 4, z: -8 + (i * 9.7) % 40 - 10, s: 4 + (i % 3) * 2})), []);
  return (<>
    {s.fly < 0.55 && <group position={[0, dy, 0]}>
      <mesh geometry={box} material={M.asphalt} position={[0, -0.05, -150]} scale={[900, 0.1, 700]} receiveShadow />
      {dashes.map((x, i) => <React.Fragment key={i}><mesh geometry={box} material={M.stripe} position={[x, 0.01, 0]} scale={[4, 0.02, 0.22]} /><mesh geometry={box} material={M.stripe} position={[x - 2, 0.01, 9.5]} scale={[7, 0.02, 0.3]} /></React.Fragment>)}
      <mesh geometry={box} material={M.hangar} position={[-6, 4.5, -17]} scale={[70, 9, 6]} castShadow receiveShadow />
      <mesh geometry={box} material={M.roof} position={[-6, 9.2, -17]} scale={[70, 0.5, 6.6]} />
      <mesh geometry={box} material={M.door} position={[-6, 3.4, -13.95]} scale={[26, 6.8, 0.2]} />
      {[-18, -12, -6, 0, 6].map((x) => <mesh key={x} geometry={box} material={M.hangar} position={[x, 3.4, -13.8]} scale={[0.25, 6.8, 0.2]} />)}
    </group>}
    {s.fly > 0.3 && !DBG.includes('nocl') && clouds.map((c, i) => { const x = ((c.x - s.scroll * 0.9 + 90 * 10) % 90) - 45; return <mesh key={i} geometry={sph} material={M.cloud} position={[x, c.y, c.z]} scale={[c.s * 1.8, c.s * 0.45, c.s]} />; })}
  </>);
};
const Streaks: React.FC<{s: Sc}> = ({s}) => {
  const {M, box} = C();
  if (s.fly < 0.5 || s.speed < 0.05 || DBG.includes('nostr')) return null;
  return (<>{Array.from({length: 9}, (_, i) => { const y = H - 2 + (i * 1.7) % 6, z = 3.5 + (i * 2.3) % 4, x = (((i * 17) - s.scroll * 2.6) % 60 + 60) % 60 - 30;
    return <mesh key={i} geometry={box} material={M.line} position={[x, y, z]} scale={[7 + (i % 3) * 3, 0.05, 0.05]} />; })}</>);
};

// ---------- tanker + boom ----------
const Tanker: React.FC<{s: Sc; f: number}> = ({s, f}) => {
  const {M, cyl, box, sph, cone, swing, tailwing} = C();
  if (!s.tanker || DBG.includes('notk')) return null;
  const A = new THREE.Vector3(5.2, H + 7.0, 0), B = new THREE.Vector3(1.6, H + 0.9, 0), dir = B.clone().sub(A), len = dir.length() * s.boom, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const mid = A.clone().addScaledVector(dir.clone().normalize(), len / 2);
  return (<group>
    <group position={[17 + s.tankerX, H + 7.9, 0]} scale={0.8}>
      <mesh geometry={cyl} material={M.tw} rotation={[0, 0, Math.PI / 2]} scale={[1.45, 26, 1.45]} castShadow />
      <mesh geometry={cone} material={M.tw} position={[14.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1.45, 3, 1.45]} />
      <mesh geometry={sph} material={M.glass} position={[11, 0.95, 0]} scale={[1.6, 0.55, 0.9]} />
      <mesh geometry={swing} material={M.tg} position={[1.5, -0.5, 0]} castShadow />
      <mesh geometry={tailwing} material={M.tg} position={[-11.5, 0.2, 0]} scale={[1, 1, 1]} />
      <mesh geometry={box} material={M.tg} position={[-11.5, 2.2, 0]} rotation={[0, 0, 0.4]} scale={[3.4, 3.6, 0.2]} />
      {[-9, -4.5, 4.5, 9].map((z) => <mesh key={z} geometry={cyl} material={M.tdark} position={[-2.2, -1.1, z]} rotation={[0, 0, Math.PI / 2]} scale={[0.6, 2.4, 0.6]} />)}
      <mesh geometry={box} material={M.tdark} position={[0, -0.2, 0]} scale={[26, 0.28, 2.2]} />
    </group>
    {s.boom > 0.01 && <mesh geometry={cyl} material={M.tdark} position={mid.toArray()} quaternion={q} scale={[0.14, len, 0.14]} />}
    {s.boom > 0.95 && [0, 1, 2, 3].map((i) => { const t = (f * 0.04 + i / 4) % 1, p = A.clone().lerp(B, t); return <mesh key={i} geometry={sph} material={M.amber} position={p.toArray()} scale={0.11} />; })}
  </group>);
};

// ---------- small story props ----------
const Props: React.FC<{s: Sc; f: number}> = ({s, f}) => {
  const {M, box, sph, cone, cyl} = C();
  const t = s.match;
  const out: React.ReactNode[] = [];
  if (s.foil > 0.01) {
    const m = s.melt;
    out.push(<group key="foil" position={[2.8, H + 3.4, 3.6]} scale={s.foil}>
      <mesh geometry={box} material={M.silver} position={[0, -0.35 * m, 0]} scale={[1.6 + 0.9 * m, 0.12 * (1 - 0.7 * m), 1.2 + 0.9 * m]} rotation={[0, 0, -0.5 * m]} />
      {m > 0.1 && [0, 1, 2].map((i) => <mesh key={i} geometry={sph} material={M.cone} position={[-0.6 + i * 0.6, -0.9 - ((f * 0.05 + i * 0.3) % 1) * 1.2, 0]} scale={0.1} />)}
    </group>);
    out.push(<mesh key="tit" geometry={box} material={M.titan} position={[6.2, H + 3.4, 3.6]} scale={[1.6 * s.foil, 0.14 * s.foil, 1.2 * s.foil]} />);
  }
  if (s.ruler > 0.01) {
    out.push(<mesh key="r1" geometry={box} material={M.red} position={[10.25, H, 1.2]} scale={[0.07, 1.8 * s.ruler, 0.07]} />);
    const tip = 10.25 * s.stretch, wd = Math.max(0.001, tip - 10.25);
    out.push(<mesh key="r2" geometry={box} material={M.red} position={[10.25 + wd / 2, H - 0.95, 1.2]} scale={[wd + 0.05, 0.07, 0.07]} />);
    out.push(<mesh key="r3" geometry={box} material={M.red} position={[tip, H - 0.95, 1.2]} scale={[0.07, 0.4, 0.07]} />);
  }
  if (t >= 0) {
    const fall = ease(Math.min(1, t * 1.6)), y = 1.5 * (1 - fall * fall) + 0.12 * fall * fall, flame = t < 0.62 ? 1 : Math.max(0, 1 - (t - 0.62) * 6);
    out.push(<group key="match" position={[1.5, y, 3.3]} rotation={[0.2 * (1 - fall), 0, 0.15]} scale={2.2}>
      <mesh geometry={box} material={M.stick} scale={[0.05, 0.4, 0.05]} />
      <mesh geometry={sph} material={M.red} position={[0, 0.22, 0]} scale={0.07} />
      {flame > 0.02 && <mesh geometry={cone} material={M.flame} position={[0, 0.4, 0]} scale={[0.13 * flame, 0.34 * flame, 0.13 * flame]} />}
      {t > 0.62 && t < 1.8 && <mesh geometry={sph} material={M.smoke} position={[0, 0.2 + (t - 0.62) * 0.9, 0]} scale={0.11 + (t - 0.62) * 0.1} />}
    </group>);
  }
  return <>{out}</>;
};

type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f}) => {
  const s = scene(f);
  return (<>
    <Ground s={s} /><Streaks s={s} />
    <Jet s={s} f={f} /><Fuel s={s} f={f} />
    <Tanker s={s} f={f} /><Props s={s} f={f} />
  </>);
};
export const SetAfter: React.FC<P> = () => null;
