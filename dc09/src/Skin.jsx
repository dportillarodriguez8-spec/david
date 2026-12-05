import React, {useMemo, useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const M = ({c, r = 0.7, e = '#000000', ei = 0, m = 0}) => <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e} emissiveIntensity={ei} />;
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const UP = new THREE.Vector3(0, 1, 0);

/** Cilindro entre dos puntos. */
export const Seg = ({a, b, r = 0.05, children}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const d = B.clone().sub(A); const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q}><cylinderGeometry args={[r, r, len, 10]} />{children}</mesh>;
};

/** Muchos filamentos (pelo, plumas, púas). items: [{p, dir, len, c}] — se recalcula cada fotograma. */
const Strands = ({items, r0 = 0.012, r1 = 0.02, seg = 3, rough = 0.8}) => {
  const ref = useRef();
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), v = new THREE.Vector3();
    items.forEach((it, i) => {
      v.set(...it.dir).normalize(); q.setFromUnitVectors(UP, v);
      m.compose(new THREE.Vector3(it.p[0] + v.x * it.len / 2, it.p[1] + v.y * it.len / 2, it.p[2] + v.z * it.len / 2), q, new THREE.Vector3(1, it.len, 1));
      ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, col.set(it.c));
    });
    ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[null, null, items.length]}><cylinderGeometry args={[r0, r1, 1, seg]} /><meshStandardMaterial roughness={rough} /></instancedMesh>;
};

/** Puntos sobre un elipsoide: [{p, n}] (posición y normal). */
const ellPts = (n, c, s, seed, filter = () => true) => {
  const R = rnd(seed); const out = [];
  while (out.length < n) {
    const u = R() * 2 - 1, th = R() * Math.PI * 2; const k = Math.sqrt(1 - u * u);
    const d = [k * Math.cos(th), u, k * Math.sin(th)];
    if (!filter(d)) continue;
    const p = [c[0] + d[0] * s[0], c[1] + d[1] * s[1], c[2] + d[2] * s[2]];
    const nn = new THREE.Vector3(d[0] / s[0], d[1] / s[1], d[2] / s[2]).normalize();
    out.push({p, n: [nn.x, nn.y, nn.z], d, r: R()});
  }
  return out;
};
/** Dirección «peinada» hacia atrás (-x) mezclada con la normal según fluff. */
const comb = (n, fluff, back = [-1, -0.25, 0]) => {
  const N = new THREE.Vector3(...n), B = new THREE.Vector3(...back).normalize();
  const t = B.clone().sub(N.clone().multiplyScalar(B.dot(N))).normalize().multiplyScalar(0.92).add(N.clone().multiplyScalar(0.18));
  const d = t.lerp(N, fluff).normalize(); return [d.x, d.y, d.z];
};

/** Textura de piel con poros. */
const useSkinTex = (base = '#E2A684') => useMemo(() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512); const R = rnd(7);
  for (let i = 0; i < 9000; i++) { const a = R(); g.fillStyle = a < 0.5 ? 'rgba(150,80,60,0.10)' : 'rgba(255,230,210,0.10)'; g.beginPath(); g.arc(R() * 512, R() * 512, 1 + R() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 70; i++) { g.strokeStyle = 'rgba(140,80,60,0.12)'; g.lineWidth = 1; g.beginPath(); const x = R() * 512, y = R() * 512; g.moveTo(x, y); g.quadraticCurveTo(x + 40, y + R() * 30 - 15, x + 90, y + R() * 20 - 10); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace; return t;
}, [base]);

/** Primer plano de piel (antebrazo): bultitos (bump 0..1) y vello que se levanta (up 0..1). */
export const SkinPatch = ({bump = 0, up = 0, n = 200, hairLen = 0.9, hair = '#7A5A42'}) => {
  const tex = useSkinTex();
  const fol = useMemo(() => { const R = rnd(11); const a = []; const g = Math.ceil(Math.sqrt(n)); for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) a.push([(i + R() * 0.8) / g * 9 - 4.5, (j + R() * 0.8) / g * 9 - 4.5, R()]); return a.slice(0, n); }, [n]);
  const bref = useRef();
  useLayoutEffect(() => { const m = new THREE.Matrix4(); fol.forEach(([x, z, r], i) => { m.compose(new THREE.Vector3(x + 0.05, 0, z), new THREE.Quaternion(), new THREE.Vector3(0.13, 0.002 + bump * (0.06 + r * 0.03), 0.13)); bref.current.setMatrixAt(i, m); }); bref.current.instanceMatrix.needsUpdate = true; });
  const items = fol.map(([x, z, r]) => { const a = 1.25 - up * (0.95 + r * 0.2); return {p: [x, 0.005, z], dir: [Math.sin(a), Math.cos(a), (r - 0.5) * 0.3], len: hairLen * (0.6 + r * 0.6), c: r > 0.5 ? hair : '#9A7A5E'}; });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial map={tex} roughness={0.55} /></mesh>
      <instancedMesh ref={bref} args={[null, null, fol.length]}><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial map={tex} roughness={0.55} /></instancedMesh>
      <Strands items={items} r0={0.004} r1={0.009} />
    </group>
  );
};

/**
 * Corte de la piel: capas, folículos con su pelo y músculo erector.
 * contract 0..1, glow 0..1 (resalta el músculo), nerve 0..1 (señal nerviosa), adr 0..1 (adrenalina).
 */
export const Section = ({contract = 0, glow = 0, nerve = 0, adr = 0}) => {
  const f = useCurrentFrame(); const tex = useSkinTex('#E8B090');
  const X = [-1.7, 0, 1.7]; const th = 0.75 - contract * 0.63;
  // punto local (lx,ly) del folículo girado th alrededor de su salida
  const P = (x, lx, ly) => [x + lx * Math.cos(th) - ly * Math.sin(th), lx * Math.sin(th) + ly * Math.cos(th)];
  return (
    <group>
      <hemisphereLight args={['#FFF0E8', '#40283A', 1.0]} /><directionalLight position={[2, 5, 6]} intensity={1.5} /><pointLight position={[0, -1, 3]} intensity={4} color="#FFC8B0" />
      <mesh position={[0, -0.15, -1]}><boxGeometry args={[7.5, 0.3, 2]} /><meshStandardMaterial map={tex} roughness={0.55} /></mesh>
      <mesh position={[0, -1.15, -1]}><boxGeometry args={[7.5, 1.7, 2]} /><M c="#F2B9A6" r={0.6} /></mesh>
      <mesh position={[0, -2.5, -1]}><boxGeometry args={[7.5, 1.0, 2]} /><M c="#F2D58E" r={0.5} /></mesh>
      {Array.from({length: 14}).map((_, i) => <mesh key={i} position={[-3.4 + i * 0.52, -2.5 + (i % 2) * 0.2, 0.0]} scale={[0.24, 0.2, 0.05]}><sphereGeometry args={[1, 12, 8]} /><M c="#F7E2A6" r={0.4} /></mesh>)}
      <Seg a={[-3.75, -1.95, 0.04]} b={[3.75, -1.95, 0.04]} r={0.09}><M c="#B3202A" r={0.4} /></Seg>
      {X.map((x, i) => { const top = P(x, 0, 1.9), bot = P(x, 0, -1.35), mid = P(x, 0.1, -0.85); const anc = [x + 0.85, -0.4];
        return (<group key={i}>
          <group position={[x, 0, 0.02]} rotation={[0, 0, th]}>
            <mesh position={[0, -0.7, 0]}><cylinderGeometry args={[0.13, 0.16, 1.4, 14]} /><M c="#D98C76" r={0.5} /></mesh>
            <mesh position={[0, -1.42, 0]}><sphereGeometry args={[0.2, 16, 12]} /><M c="#C8705E" r={0.5} /></mesh>
            <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.028, 0.045, 3.3, 8]} /><M c="#3A2418" r={0.6} /></mesh>
            <mesh position={[0.17, -0.45, 0.05]} scale={[0.08, 0.2, 0.06]}><sphereGeometry args={[1, 10, 8]} /><M c="#F2D58E" r={0.4} /></mesh>
          </group>
          <Seg a={[mid[0], mid[1], 0.1]} b={[anc[0], anc[1], 0.1]} r={0.07 + contract * 0.03}><M c="#C2303A" r={0.45} e="#FF3040" ei={glow * 0.9} /></Seg>
          <mesh position={[x + 0.3, 0, -0.25]} scale={[0.55, 0.004 + contract * 0.2, 0.5]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial map={tex} roughness={0.55} /></mesh>
          {nerve > 0 && <Seg a={[x + 0.5, -1.75, 0.12]} b={[(mid[0] + anc[0]) / 2, (mid[1] + anc[1]) / 2, 0.12]} r={0.025}><meshBasicMaterial color="#FFD43B" transparent opacity={nerve} /></Seg>}
        </group>);
      })}
      {nerve > 0 && <group>
        <Seg a={[-3.75, -1.75, 0.12]} b={[3.75, -1.75, 0.12]} r={0.035}><meshBasicMaterial color="#FFD43B" transparent opacity={nerve} /></Seg>
        {[0, 1, 2].map((j) => { const t = ((f / 22 + j / 3) % 1); return <mesh key={j} position={[-3.7 + t * 7.4, -1.75, 0.15]}><sphereGeometry args={[0.09, 12, 8]} /><meshBasicMaterial color="#FFFFFF" /></mesh>; })}
      </group>}
      {adr > 0 && Array.from({length: 26}).map((_, i) => { const R = rnd(i + 3); const x0 = R() * 7 - 3.5; const t = ((f / 60 + R()) % 1); return <mesh key={i} position={[x0 + Math.sin(f / 10 + i) * 0.1, -1.95 + t * 1.5 * adr, 0.2]} scale={adr * (1 - t * 0.6)}><icosahedronGeometry args={[0.07, 0]} /><meshStandardMaterial color="#FF9A2A" emissive="#FF7A10" emissiveIntensity={0.6} /></mesh>; })}
    </group>
  );
};

/** Parque nevado con árboles sin hojas, farola, banco y copos cayendo. */
export const ColdPark = ({snow = true}) => {
  const f = useCurrentFrame();
  const flakes = useMemo(() => { const R = rnd(5); return Array.from({length: 160}).map(() => [R() * 16 - 8, R() * 7, R() * 10 - 6, R()]); }, []);
  return (
    <group>
      <fog attach="fog" args={['#C9D3DE', 9, 32]} />
      <hemisphereLight args={['#DDE8F5', '#8090A8', 1.1]} /><directionalLight position={[-4, 7, 5]} intensity={1.0} color="#E6EEFF" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 80]} /><M c="#EEF2F6" r={0.85} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1]}><planeGeometry args={[2.2, 40]} /><M c="#B9BCC2" r={0.9} /></mesh>
      {[[-3.2, -3], [3.4, -5], [-5, -9], [5, -12], [-1.5, -14], [1.8, -8]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Seg a={[0, 0, 0]} b={[0.1, 3.4, 0]} r={0.16}><M c="#3E3028" r={0.95} /></Seg>
          {[[0.9, 4.4, 0.3], [-0.9, 4.2, -0.2], [0.3, 4.9, -0.6], [-0.4, 4.6, 0.7], [1.2, 3.4, -0.5]].map((b, j) => <Seg key={j} a={[0.05, 2.4 + j * 0.2, 0]} b={b} r={0.06}><M c="#3E3028" r={0.95} /></Seg>)}
        </group>))}
      <group position={[2.3, 0, -1.6]}>
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[2.2, 0.08, 0.6]} /><M c="#7A5232" r={0.8} /></mesh>
        <mesh position={[0, 0.9, -0.28]}><boxGeometry args={[2.2, 0.5, 0.06]} /><M c="#7A5232" r={0.8} /></mesh>
        <mesh position={[0, 0.56, 0]}><boxGeometry args={[2.1, 0.06, 0.5]} /><M c="#FFFFFF" r={0.9} /></mesh>
        {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 0.25, 0]}><boxGeometry args={[0.08, 0.5, 0.55]} /><M c="#2A2A30" m={0.6} r={0.4} /></mesh>)}
      </group>
      <group position={[-2.0, 0, -2.4]}>
        <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.06, 0.09, 4, 10]} /><M c="#2A2E36" m={0.6} r={0.4} /></mesh>
        <mesh position={[0, 4.05, 0]}><sphereGeometry args={[0.22, 16, 12]} /><meshStandardMaterial color="#FFF2C8" emissive="#FFD890" emissiveIntensity={1.2} /></mesh>
      </group>
      {snow && flakes.map(([x, y, z, r], i) => <mesh key={i} position={[x + Math.sin(f / 30 + i) * 0.2, ((y - f * (0.025 + r * 0.02)) % 7 + 7) % 7, z]}><sphereGeometry args={[0.03 + r * 0.02, 6, 4]} /><meshBasicMaterial color="#FFFFFF" /></mesh>)}
    </group>
  );
};

/** Gato atigrado con pelo de verdad: fluff 0..1 (erizado), arch 0..1 (lomo arqueado), scared (pupilas). */
export const Cat = ({pos = [0, 0, 0], rotY = 0, fluff = 0, arch = 0, warm = 0, scared = false}) => {
  const f = useCurrentFrame();
  const bodyC = [0, 1.05 + arch * 0.35, 0], bodyS = [1.0, 0.5 + arch * 0.12, 0.46];
  const headC = [1.15, 1.5 + arch * 0.15, 0];
  const body = useMemo(() => ellPts(2600, [0, 0, 0], [1, 1, 1], 21), []);
  const head = useMemo(() => ellPts(900, [0, 0, 0], [1, 1, 1], 23, (d) => d[0] < 0.75), []);
  const col = (x, r) => (Math.sin(x * 9) > 0.35 ? '#8A4E1E' : r > 0.5 ? '#D98A3E' : '#E6A35A');
  const items = [];
  const L = 0.1 + fluff * 0.13;
  body.forEach(({d, r}) => { const n = new THREE.Vector3(d[0] / bodyS[0], (d[1] + (arch * 0.6 * Math.max(0, 1 - d[0] * d[0]) * (d[1] > 0 ? 1 : 0))) / bodyS[1], d[2] / bodyS[2]).normalize(); const p = [bodyC[0] + d[0] * bodyS[0], bodyC[1] + d[1] * bodyS[1] + arch * 0.25 * (1 - d[0] * d[0]) * (d[1] > 0 ? 1 : 0), bodyC[2] + d[2] * bodyS[2]]; items.push({p, dir: comb([n.x, n.y, n.z], fluff), len: L * (0.7 + r * 0.6), c: d[1] < -0.5 ? '#F2E2C8' : col(p[0], r)}); });
  head.forEach(({d, r}) => { const s = [0.4, 0.36, 0.38]; const p = [headC[0] + d[0] * s[0], headC[1] + d[1] * s[1], headC[2] + d[2] * s[2]]; items.push({p, dir: comb(d, fluff * 0.7, [-1, -0.1, 0]), len: (0.05 + fluff * 0.06) * (0.7 + r * 0.6), c: d[1] < -0.3 && d[0] > 0.2 ? '#F2E2C8' : col(p[1] * 1.3, r)}); });
  const tailPts = []; for (let i = 0; i < 260; i++) { const t = i / 260; const R = rnd(i + 99); const a = R() * Math.PI * 2; const cx = -1.0 - t * 0.6, cy = 1.2 + t * (0.6 + fluff * 0.6) + Math.sin(t * 3 + f / 20) * 0.1; const nn = [0.2, Math.cos(a), Math.sin(a)]; tailPts.push({p: [cx, cy + Math.cos(a) * 0.07, Math.sin(a) * 0.07], dir: comb(nn, fluff, [-0.6, 1, 0]), len: (0.1 + fluff * 0.16) * (0.7 + R() * 0.6), c: col(t * 2, R())}); }
  const eye = scared ? 0.075 : 0.03;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={bodyC} scale={bodyS}><sphereGeometry args={[1, 32, 24]} /><M c="#B8702E" r={0.9} /></mesh>
      <mesh position={headC} scale={[0.4, 0.36, 0.38]}><sphereGeometry args={[1, 28, 20]} /><M c="#C47A34" r={0.9} /></mesh>
      <mesh position={[headC[0] + 0.33, headC[1] - 0.1, 0]} scale={[0.14, 0.12, 0.2]}><sphereGeometry args={[1, 16, 12]} /><M c="#F2E2C8" r={0.9} /></mesh>
      <mesh position={[headC[0] + 0.45, headC[1] - 0.05, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.045, 0.06, 3]} /><M c="#D9787E" r={0.5} /></mesh>
      {[-1, 1].map((sd) => <group key={sd}>
        <mesh position={[headC[0] - 0.02, headC[1] + 0.33, sd * 0.2]} rotation={[sd * -0.2 - (scared ? sd * 0.5 : 0), 0, scared ? 0.6 : 0.05]}><coneGeometry args={[0.13, 0.3, 4]} /><M c="#B8702E" r={0.9} /></mesh>
        <group position={[headC[0] + 0.3, headC[1] + 0.07, sd * 0.16]} rotation={[0, sd * -0.55 + Math.PI / 2, 0]}>
          <mesh scale={[0.075, 0.065, 0.04]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#9AC23A" roughness={0.15} emissive="#4A6A10" emissiveIntensity={0.25} /></mesh>
          <mesh position={[0, 0, 0.036]} scale={[eye / 0.075 * 0.075, 0.06, 0.01]}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#050505" /></mesh>
          <mesh position={[0.02, 0.02, 0.042]}><sphereGeometry args={[0.012, 6, 4]} /><meshBasicMaterial color="#FFFFFF" /></mesh>
        </group>
        {[-0.03, 0, 0.03].map((y, j) => <Seg key={j} a={[headC[0] + 0.42, headC[1] - 0.1 + y, sd * 0.08]} b={[headC[0] + 0.5, headC[1] - 0.06 + y * 3, sd * 0.55]} r={0.004}><M c="#F4F4F4" r={0.5} /></Seg>)}
      </group>)}
      {[[0.65, 0.25], [0.65, -0.25], [-0.65, 0.25], [-0.65, -0.25]].map(([x, z], i) => <group key={i}>
        <Seg a={[x, 0.07, z]} b={[x * 0.95, bodyC[1] - 0.15, z * 0.8]} r={0.13}><M c={i < 2 ? '#C47A34' : '#B8702E'} r={0.9} /></Seg>
        <mesh position={[x + 0.05, 0.06, z]} scale={[0.14, 0.07, 0.11]}><sphereGeometry args={[1, 12, 8]} /><M c="#F2E2C8" r={0.9} /></mesh>
      </group>)}
      <Strands items={items.concat(tailPts)} r0={0.006} r1={0.02} />
      {warm > 0 && <mesh position={bodyC} scale={[bodyS[0] + 0.32, bodyS[1] + 0.32, bodyS[2] + 0.32]}><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#FF9A3A" transparent opacity={warm * (0.16 + Math.sin(f / 6) * 0.04)} depthWrite={false} /></mesh>}
    </group>
  );
};

/** Puercoespín: up 0..1 púas levantadas. */
export const Porcupine = ({pos = [0, 0, 0], rotY = 0, up = 0}) => {
  const C = [0, 0.75, 0], S = [1.0, 0.62, 0.62];
  const pts = useMemo(() => ellPts(900, [0, 0, 0], [1, 1, 1], 31, (d) => d[1] > -0.15 && d[0] < 0.7), []);
  const items = pts.map(({d, r}) => { const n = new THREE.Vector3(d[0] / S[0], d[1] / S[1], d[2] / S[2]).normalize(); return {p: [C[0] + d[0] * S[0], C[1] + d[1] * S[1], C[2] + d[2] * S[2]], dir: comb([n.x, n.y, n.z], up, [-1, 0.1, 0]), len: (0.55 + r * 0.55) * (0.85 + up * 0.15), c: r > 0.6 ? '#2A2018' : r > 0.25 ? '#EDE4D0' : '#C9B89A'}; });
  const fur = useMemo(() => ellPts(500, [0, 0, 0], [1, 1, 1], 33, (d) => d[1] < 0.1), []).map(({d, r}) => ({p: [C[0] + d[0] * S[0], C[1] + d[1] * S[1], C[2] + d[2] * S[2]], dir: comb(d, 0.2), len: 0.12, c: r > 0.5 ? '#3A2A1E' : '#4A3626'}));
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={C} scale={S}><sphereGeometry args={[1, 32, 24]} /><M c="#3E2E22" r={0.9} /></mesh>
      <mesh position={[0.95, 0.55, 0]} scale={[0.4, 0.3, 0.3]}><sphereGeometry args={[1, 24, 16]} /><M c="#4A3828" r={0.85} /></mesh>
      <mesh position={[1.32, 0.5, 0]} scale={[0.1, 0.08, 0.09]}><sphereGeometry args={[1, 12, 8]} /><M c="#1A1210" r={0.3} /></mesh>
      {[-1, 1].map((sd) => <group key={sd}><mesh position={[1.12, 0.66, sd * 0.17]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color="#050505" roughness={0.1} /></mesh><mesh position={[0.82, 0.8, sd * 0.2]}><sphereGeometry args={[0.06, 10, 8]} /><M c="#4A3828" /></mesh></group>)}
      {[[0.55, 0.3], [0.55, -0.3], [-0.5, 0.3], [-0.5, -0.3]].map(([x, z], i) => <Seg key={i} a={[x, 0.05, z]} b={[x, 0.5, z * 0.8]} r={0.09}><M c="#2E2218" r={0.9} /></Seg>)}
      <Strands items={items} r0={0.004} r1={0.024} seg={4} rough={0.45} />
      <Strands items={fur} r0={0.01} r1={0.02} />
    </group>
  );
};

/** Gallina con plumas. */
export const Hen = ({pos = [0, 0, 0], rotY = 0, peck = 0}) => {
  const C = [0, 1.0, 0], S = [0.72, 0.56, 0.5];
  const pts = useMemo(() => ellPts(1100, [0, 0, 0], [1, 1, 1], 41), []);
  const items = pts.map(({d, r}) => { const n = new THREE.Vector3(d[0] / S[0], d[1] / S[1], d[2] / S[2]).normalize(); return {p: [C[0] + d[0] * S[0], C[1] + d[1] * S[1], C[2] + d[2] * S[2]], dir: comb([n.x, n.y, n.z], 0.0, [-1, -0.45, 0]), len: 0.11 + r * 0.05, c: r > 0.6 ? '#8A3E18' : r > 0.3 ? '#B0561E' : '#C86E2E'}; });
  const H = [0.62, 1.62 - peck * 0.5, 0];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={C} scale={S}><sphereGeometry args={[1, 28, 20]} /><M c="#A04E1E" r={0.9} /></mesh>
      <Strands items={items} r0={0.02} r1={0.07} seg={5} rough={0.6} />
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-0.68, 1.35 + i * 0.03, (i - 2) * 0.09]} rotation={[0, 0, 0.9 + i * 0.12]} scale={[0.4, 0.09, 0.03]}><sphereGeometry args={[1, 12, 8]} /><M c={i % 2 ? '#2A2A22' : '#5A3A1A'} r={0.5} /></mesh>)}
      <Seg a={[0.35, 1.25, 0]} b={H} r={0.13}><M c="#B0561E" r={0.9} /></Seg>
      <mesh position={H}><sphereGeometry args={[0.19, 20, 14]} /><M c="#B8601E" r={0.9} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[H[0] - 0.08 + i * 0.07, H[1] + 0.2 - Math.abs(i - 1) * 0.03, 0]}><sphereGeometry args={[0.065, 10, 8]} /><M c="#D8202A" r={0.5} /></mesh>)}
      <mesh position={[H[0] + 0.2, H[1] - 0.02, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.05, 0.16, 8]} /><M c="#E8B030" r={0.4} /></mesh>
      <mesh position={[H[0] + 0.13, H[1] - 0.14, 0]} scale={[0.05, 0.08, 0.04]}><sphereGeometry args={[1, 10, 8]} /><M c="#D8202A" r={0.5} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[H[0] + 0.1, H[1] + 0.04, sd * 0.14]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#1A1208" roughness={0.1} /></mesh>)}
      {[-1, 1].map((sd) => <group key={sd}><Seg a={[0.05, 0.5, sd * 0.15]} b={[0.08, 0.02, sd * 0.17]} r={0.035}><M c="#E8B030" r={0.6} /></Seg>{[-0.4, 0, 0.4].map((a) => <Seg key={a} a={[0.08, 0.02, sd * 0.17]} b={[0.08 + Math.cos(a) * 0.18, 0.02, sd * 0.17 + Math.sin(a) * 0.18]} r={0.018}><M c="#E8B030" r={0.6} /></Seg>)}</group>)}
    </group>
  );
};

/** Corral: suelo de tierra y hierba, valla de madera y granero. */
export const Farm = () => (
  <group>
    <fog attach="fog" args={['#CFE0EE', 12, 40]} />
    <hemisphereLight args={['#FFF6E0', '#6A5A3A', 1.1]} /><directionalLight position={[5, 8, 4]} intensity={1.6} color="#FFF0D8" />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 80]} /><M c="#8A7A4E" r={0.95} /></mesh>
    {Array.from({length: 120}).map((_, i) => { const R = rnd(i + 7); return <mesh key={i} position={[R() * 14 - 7, 0.08, R() * 10 - 8]} rotation={[0, R() * 3, 0]}><coneGeometry args={[0.05, 0.2 + R() * 0.15, 3]} /><M c={R() > 0.5 ? '#6A8A3A' : '#7A9A4A'} r={0.9} /></mesh>; })}
    {Array.from({length: 9}).map((_, i) => <mesh key={i} position={[-6 + i * 1.5, 0.6, -2.5]}><boxGeometry args={[0.14, 1.2, 0.14]} /><M c="#8A6440" r={0.95} /></mesh>)}
    {[0.45, 0.95].map((y) => <mesh key={y} position={[0, y, -2.45]}><boxGeometry args={[13, 0.14, 0.06]} /><M c="#9A7450" r={0.95} /></mesh>)}
    <group position={[2.5, 0, -9]}><mesh position={[0, 2.2, 0]}><boxGeometry args={[6, 4.4, 4]} /><M c="#9A2E26" r={0.9} /></mesh><mesh position={[0, 5.0, 0]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 1]}><boxGeometry args={[3.0, 3.0, 4.1]} /><M c="#5A4A40" r={0.9} /></mesh><mesh position={[0, 1.4, 2.01]}><planeGeometry args={[1.8, 2.8]} /><M c="#6A2018" r={0.9} /></mesh></group>
  </group>
);

/** Salón de noche: sofá, lámpara cálida, estantería y ventana. */
export const LivingRoom = () => (
  <group>
    <hemisphereLight args={['#FFE8CC', '#3A3040', 0.7]} /><directionalLight position={[3, 6, 5]} intensity={0.9} color="#FFE6C8" />
    <pointLight position={[-2.2, 2.4, -1]} intensity={14} distance={9} color="#FFB868" />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><M c="#8A5E3A" r={0.55} /></mesh>
    <mesh position={[0, 3, -3]}><planeGeometry args={[20, 6]} /><M c="#C9B8A0" r={0.9} /></mesh>
    <mesh position={[1.9, 2.4, -2.97]}><planeGeometry args={[1.8, 1.6]} /><meshStandardMaterial color="#1A2A4A" emissive="#18284A" emissiveIntensity={0.6} /></mesh>
    <mesh position={[1.9, 2.4, -2.96]}><planeGeometry args={[0.06, 1.6]} /><M c="#EEE6DA" /></mesh>
    <group position={[0, 0, -2.1]}>
      <mesh position={[0, 0.45, 0]}><boxGeometry args={[3.2, 0.5, 1.0]} /><M c="#3E4E6A" r={0.95} /></mesh>
      <mesh position={[0, 1.0, -0.4]}><boxGeometry args={[3.2, 0.8, 0.25]} /><M c="#3E4E6A" r={0.95} /></mesh>
      {[-1.65, 1.65].map((x) => <mesh key={x} position={[x, 0.7, 0]}><boxGeometry args={[0.25, 0.7, 1.0]} /><M c="#36445E" r={0.95} /></mesh>)}
      <mesh position={[-0.9, 0.85, -0.15]} rotation={[0.2, 0.3, 0.1]}><boxGeometry args={[0.6, 0.5, 0.18]} /><M c="#D9A23A" r={0.95} /></mesh>
    </group>
    <group position={[-2.2, 0, -1.2]}><mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.03, 0.05, 2.2, 8]} /><M c="#2A2A2A" m={0.5} r={0.4} /></mesh><mesh position={[0, 2.35, 0]}><cylinderGeometry args={[0.25, 0.4, 0.45, 20, 1, true]} /><meshStandardMaterial color="#F6E2C0" emissive="#FFB060" emissiveIntensity={0.9} side={THREE.DoubleSide} /></mesh></group>
    <group position={[-3.6, 0, -2.6]}>{[0.6, 1.4, 2.2].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.6, 0.06, 0.4]} /><M c="#6A4A30" /></mesh>)}{Array.from({length: 15}).map((_, i) => <mesh key={i} position={[-0.7 + (i % 5) * 0.3, 0.83 + Math.floor(i / 5) * 0.8, 0]}><boxGeometry args={[0.12 + (i % 3) * 0.03, 0.4 + (i % 2) * 0.08, 0.3]} /><M c={['#8A2E2A', '#2E5A8A', '#D9A23A', '#3A6A4A', '#EEE6DA'][i % 5]} r={0.8} /></mesh>)}</group>
  </group>
);

/** Cascos con cinta (colocados sobre la cabeza del personaje en pos). */
export const Headphones = ({pos = [0, 0, 0], rotY = 0, s = 1}) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={s}>
    <mesh position={[0, 2.36, 0]}><torusGeometry args={[0.27, 0.028, 10, 30, Math.PI]} /><M c="#1A1A20" r={0.3} m={0.4} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.265, 2.3, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.08, 20]} /><M c="#E0262E" r={0.35} /></mesh>)}
  </group>
);

/** Notas musicales flotando. */
export const Notes = ({pos = [0, 2.6, 0], n = 6}) => {
  const f = useCurrentFrame();
  return <group position={pos}>{Array.from({length: n}).map((_, i) => { const t = ((f / 70 + i / n) % 1); const x = Math.sin(i * 2.1) * 1.2 + Math.sin(f / 20 + i) * 0.15; return <group key={i} position={[x, t * 2.2, Math.cos(i * 1.7) * 0.4]} rotation={[0, 0, Math.sin(f / 15 + i) * 0.3]} scale={Math.sin(t * Math.PI) * 1.2}>
    <mesh scale={[1.25, 1, 0.5]} rotation={[0, 0, 0.4]}><sphereGeometry args={[0.09, 14, 10]} /><meshStandardMaterial color="#FFD43B" emissive="#FFB000" emissiveIntensity={0.5} /></mesh>
    <mesh position={[0.1, 0.25, 0]}><boxGeometry args={[0.025, 0.5, 0.025]} /><meshStandardMaterial color="#FFD43B" emissive="#FFB000" emissiveIntensity={0.5} /></mesh>
    {i % 2 === 0 && <mesh position={[0.17, 0.45, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.16, 0.05, 0.025]} /><meshStandardMaterial color="#FFD43B" emissive="#FFB000" emissiveIntensity={0.5} /></mesh>}
  </group>; })}</group>;
};
