import React, {useMemo, useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import QRD from './qr.json';

const N = QRD.n;
/** ¿Está el módulo (x,y) en un patrón de localización (esquinas 7×7)? */
const finder = (x, y) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
const timing = (x, y) => (x === 6 || y === 6) && !finder(x, y);

/**
 * Código QR real en 3D (módulos en relieve).
 * rise 0..1 aparición; hlFinder / hlTiming / hlData 0..1 resaltados; zig 0..1 recorrido en zigzag; hole 0..1 zona dañada; logo 0..1.
 */
export const QR = ({size = 3, rise = 1, hlFinder = 0, hlTiming = 0, zig = 0, hole = 0, logo = 0}) => {
  const ref = useRef(); const f = useCurrentFrame();
  const mods = useMemo(() => { const a = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (QRD.d[y * N + x]) a.push([x, y]); return a; }, []);
  const cell = size / N;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(); const col = new THREE.Color();
    mods.forEach(([x, y], i) => {
      const order = (x + y) / (2 * N);
      const r = Math.max(0, Math.min(1, (rise - order * 0.6) / 0.4));
      const cx = (x - N / 2 + 0.5) * cell, cy = (N / 2 - y - 0.5) * cell;
      const inHole = hole > 0 && Math.hypot(x - N * 0.62, y - N * 0.62) < N * 0.2;
      const inLogo = logo > 0 && Math.abs(x - N / 2) < N * 0.14 && Math.abs(y - N / 2) < N * 0.14;
      const gone = (inHole ? hole : 0) + (inLogo ? logo : 0);
      const h = cell * (0.4 + (finder(x, y) ? hlFinder * 1.2 : 0) + (timing(x, y) ? hlTiming * 1.2 : 0));
      const fly = Math.min(1, gone);
      m.compose(new THREE.Vector3(cx + fly * (x - N / 2) * 0.05, cy + fly * (N / 2 - y) * 0.05, h / 2 + fly * 1.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(fly * 3, fly * 2, 0)), new THREE.Vector3(r * (1 - fly), r * (1 - fly), r * (1 - fly) * h / cell + 0.001));
      ref.current.setMatrixAt(i, m);
      let c = '#15151A';
      if (finder(x, y) && hlFinder > 0.1) c = '#E0262E';
      else if (timing(x, y) && hlTiming > 0.1) c = '#3FA9F5';
      else if (zig > 0) { const col2 = N - 1 - x, band = Math.floor(col2 / 2), t = (band + (band % 2 ? y : N - y) / N) / (N / 2); if (t < zig && !finder(x, y)) c = '#F2A23A'; }
      ref.current.setColorAt(i, col.set(c));
    });
    ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  });
  return (
    <group>
      <mesh position={[0, 0, -0.02]}><boxGeometry args={[size * 1.12, size * 1.12, 0.04]} /><meshStandardMaterial color="#FAFAF6" roughness={0.6} /></mesh>
      <instancedMesh ref={ref} args={[null, null, mods.length]}><boxGeometry args={[cell * 0.98, cell * 0.98, cell]} /><meshStandardMaterial roughness={0.5} /></instancedMesh>
      {logo > 0 && <group position={[0, 0, 0.05]} scale={logo}><mesh><boxGeometry args={[size * 0.26, size * 0.26, 0.05]} /><meshStandardMaterial color="#FFFFFF" /></mesh><mesh position={[0, 0, 0.04]}><circleGeometry args={[size * 0.1, 32]} /><meshStandardMaterial color="#F2A23A" /></mesh></group>}
    </group>
  );
};

/** Móvil escaneando: pantalla con el código y haz láser. */
export const Phone = ({pos = [0, 0, 0], rot = [0, 0, 0], scan = 0, ok = false}) => {
  const f = useCurrentFrame();
  return (
    <group position={pos} rotation={rot}>
      <mesh><boxGeometry args={[0.8, 1.6, 0.08]} /><meshStandardMaterial color="#18181E" roughness={0.3} metalness={0.4} /></mesh>
      <mesh position={[0, 0, 0.045]}><planeGeometry args={[0.72, 1.48]} /><meshBasicMaterial color={ok ? '#2FA35A' : '#20283A'} /></mesh>
      {scan > 0 && <mesh position={[0, -0.7 + ((f / 25) % 1) * 1.4, 0.05]}><planeGeometry args={[0.72, 0.02]} /><meshBasicMaterial color="#FF3B3B" /></mesh>}
      {ok && <mesh position={[0, 0, 0.05]}><torusGeometry args={[0.15, 0.03, 8, 24]} /><meshBasicMaterial color="#FFFFFF" /></mesh>}
    </group>
  );
};

/** Cinta transportadora con piezas etiquetadas. */
export const Factory = () => {
  const f = useCurrentFrame();
  return (
    <group>
      <hemisphereLight args={['#E6F0FF', '#4A4A52', 1.0]} /><directionalLight position={[4, 8, 6]} intensity={1.4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#6A6A72" roughness={0.9} /></mesh>
      <mesh position={[0, 0.8, 0]}><boxGeometry args={[12, 0.15, 1.4]} /><meshStandardMaterial color="#2A2A30" roughness={0.6} /></mesh>
      {[-5, -2.5, 0, 2.5, 5].map((x) => <mesh key={x} position={[x, 0.4, 0]}><boxGeometry args={[0.15, 0.8, 1.2]} /><meshStandardMaterial color="#F2A23A" /></mesh>)}
      {Array.from({length: 6}).map((_, i) => { const x = ((i * 2.2 + f * 0.03) % 13) - 6.5; return <group key={i} position={[x, 1.15, 0]}><mesh><boxGeometry args={[0.9, 0.55, 0.9]} /><meshStandardMaterial color="#B8BEC8" metalness={0.6} roughness={0.35} /></mesh><mesh position={[0, 0, 0.46]}><planeGeometry args={[0.35, 0.35]} /><meshBasicMaterial color="#FFFFFF" /></mesh>{[0, 1, 2].map((j) => <mesh key={j} position={[-0.1 + (j % 2) * 0.2, 0.1 - Math.floor(j / 2) * 0.2, 0.465]}><planeGeometry args={[0.09, 0.09]} /><meshBasicMaterial color="#15151A" /></mesh>)}</group>; })}
      <mesh position={[0, 3.5, -4]}><boxGeometry args={[16, 7, 0.2]} /><meshStandardMaterial color="#9AA4B2" /></mesh>
    </group>
  );
};
