import React from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

/** Material con aspecto realista (PBR). */
const M = ({c, r = 0.7, e = '#000000', side}) => <meshStandardMaterial color={c} roughness={r} metalness={0} emissive={e} side={side} />;
const SKIN = (c) => <meshPhysicalMaterial color={c} roughness={0.55} sheen={0.4} sheenColor="#FFD0C0" clearcoat={0.05} />;

/**
 * Persona 3D de proporciones realistas (≈ 2,7 de alto, cabeza en y ≈ 2,32).
 * Misma interfaz que el personaje anterior: mouth 0–1, eyes open|wide|happy|closed, brows -1…1,
 * arms [izquierdo, derecho] en grados (0 abajo, 180 arriba), look, tilt, bounce, phone, lying, skin.
 */
export const Human = ({c, who, pos = [0, 0, 0], rotY = 0, s = 1, mouth = 0, eyes = 'open', brows = 0, arms = [10, 10], look = 0, tilt = 0, bounce = 0, phone = false, lying = 0}) => {
  const f = useCurrentFrame();
  const blink = f % 120 < 4 && (eyes === 'open' || eyes === 'wide');
  const lid = blink || eyes === 'closed' ? 1 : eyes === 'happy' ? 0.6 : eyes === 'wide' ? -0.25 : 0.2;
  const breathe = Math.sin(f / 18) * 0.012;
  const sway = Math.sin(f / 31) * 0.015;
  const top = c.coat ? '#F2F2F0' : c.shirt;
  const iris = c.iris || (c.hair === '#3A2418' ? '#5A3A22' : '#4A6A3A');
  const Arm = ({side, a}) => {
    const bend = 0.25 + Math.min(1, a / 160) * 0.2;
    return (
      <group position={[side * 0.3, 1.9, 0]} rotation={[0, 0, side * (a * Math.PI / 180 + 0.06)]}>
        <mesh position={[0, -0.02, 0]}><sphereGeometry args={[0.075, 16, 12]} /><M c={top} r={0.85} /></mesh>
        <mesh position={[0, -0.2, 0]}><capsuleGeometry args={[0.068, 0.28, 6, 12]} /><M c={top} r={0.85} /></mesh>
        <group position={[0, -0.38, 0]} rotation={[-bend, 0, 0]}>
          <mesh position={[0, -0.17, 0]}><capsuleGeometry args={[0.055, 0.28, 6, 12]} />{c.short_sleeve ? SKIN(c.skin) : <M c={top} r={0.85} />}</mesh>
          <group position={[0, -0.38, 0.01]}>
            <mesh scale={[0.7, 1, 0.42]}><sphereGeometry args={[0.07, 14, 10]} />{SKIN(c.skin)}</mesh>
            <mesh position={[side * -0.045, 0.01, 0.03]} rotation={[0.4, 0, side * 0.5]}><capsuleGeometry args={[0.018, 0.05, 4, 8]} />{SKIN(c.skin)}</mesh>
            {[0, 1, 2, 3].map((i) => <mesh key={i} position={[(i - 1.5) * 0.022, -0.075, 0.005]}><capsuleGeometry args={[0.011, 0.045, 4, 6]} />{SKIN(c.skin)}</mesh>)}
            {phone && side === 1 && <mesh position={[0, -0.06, 0.05]}><boxGeometry args={[0.09, 0.17, 0.012]} /><M c="#18181E" r={0.2} /></mesh>}
          </group>
        </group>
      </group>
    );
  };
  return (
    <group position={pos} rotation={[lying, rotY, 0]} scale={s}>
      <group position={[0, bounce, 0]} rotation={[0, 0, tilt + sway]}>
        {/* piernas y zapatos */}
        {[-1, 1].map((sd) => <group key={sd}>
          <mesh position={[sd * 0.12, 0.88, 0]}><capsuleGeometry args={[0.088, 0.42, 6, 12]} /><M c={c.pants} r={0.9} /></mesh>
          <mesh position={[sd * 0.12, 0.4, 0]}><capsuleGeometry args={[0.072, 0.42, 6, 12]} /><M c={c.pants} r={0.9} /></mesh>
          <mesh position={[sd * 0.12, 0.07, 0.06]} scale={[0.95, 0.6, 1.6]}><sphereGeometry args={[0.09, 16, 10]} /><M c={c.shoes || '#26262C'} r={0.5} /></mesh>
          <mesh position={[sd * 0.12, 0.02, 0.06]}><boxGeometry args={[0.17, 0.035, 0.3]} /><M c="#EDEDED" r={0.6} /></mesh>
        </group>)}
        {/* cadera y torso */}
        <mesh position={[0, 1.16, 0]} scale={[0.25, 0.15, 0.17]}><sphereGeometry args={[1, 24, 16]} /><M c={c.pants} r={0.9} /></mesh>
        <mesh position={[0, 1.23, 0]} scale={[1, 1, 0.68]}><cylinderGeometry args={[0.245, 0.245, 0.05, 24]} /><M c="#2A2420" r={0.5} /></mesh>
        <mesh position={[0, 1.57, 0]} scale={[1.22, 1 + breathe, 0.78]}><capsuleGeometry args={[0.2, 0.46, 8, 24]} /><M c={top} r={0.85} /></mesh>
        <mesh position={[0, 1.86, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.75]}><capsuleGeometry args={[0.09, 0.4, 8, 16]} /><M c={top} r={0.85} /></mesh>
        {c.coat && <mesh position={[0, 1.35, 0]}><cylinderGeometry args={[0.26, 0.32, 0.9, 20, 1, true]} /><M c="#F2F2F0" r={0.85} side={THREE.DoubleSide} /></mesh>}
        {c.pack && <mesh position={[0, 1.6, -0.27]}><boxGeometry args={[0.38, 0.5, 0.18]} /><M c="#7A4E28" r={0.8} /></mesh>}
        <Arm side={-1} a={arms[0]} /><Arm side={1} a={arms[1]} />
        {/* cuello y cabeza */}
        <mesh position={[0, 2.02, 0]}><cylinderGeometry args={[0.065, 0.075, 0.18, 14]} />{SKIN(c.skin)}</mesh>
        <group position={[0, 2.32, 0]} rotation={[0, look, 0]}>
          <mesh scale={[0.25, 0.31, 0.28]}><sphereGeometry args={[1, 40, 32]} />{SKIN(c.skin)}</mesh>
          <mesh position={[0, -0.13, 0.08]} scale={[0.18, 0.12, 0.18]}><sphereGeometry args={[1, 24, 16]} />{SKIN(c.skin)}</mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.25, 0, -0.01]} scale={[0.35, 0.7, 0.45]}><sphereGeometry args={[0.1, 14, 10]} />{SKIN(c.skin)}</mesh>)}
          {/* ojos con iris, pupila, brillo y párpado */}
          {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.09, 0.04, 0.225]} scale={1.15}>
            <mesh><sphereGeometry args={[0.042, 20, 14]} /><meshStandardMaterial color="#F6F4F0" roughness={0.15} /></mesh>
            <mesh position={[Math.sin(look) * 0.004, 0, 0.033]}><sphereGeometry args={[0.022, 16, 12]} /><meshStandardMaterial color={iris} roughness={0.2} /></mesh>
            <mesh position={[0, 0, 0.044]}><sphereGeometry args={[0.011, 10, 8]} /><meshBasicMaterial color="#0A0A0C" /></mesh>
            <mesh position={[-0.008, 0.009, 0.05]}><sphereGeometry args={[0.004, 6, 4]} /><meshBasicMaterial color="#FFFFFF" /></mesh>
            <mesh rotation={[-Math.PI / 2 + lid * 1.3, 0, 0]}><sphereGeometry args={[0.046, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />{SKIN(c.skin)}</mesh>
          </group>)}
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.09, 0.1 + (eyes === 'wide' ? 0.02 : 0), 0.245]} rotation={[0, 0, sd * -brows * 0.3]}><boxGeometry args={[0.085, 0.014, 0.02]} /><M c={who === 'profe' ? '#C9C9C9' : c.hair} r={0.9} /></mesh>)}
          <mesh position={[0, -0.02, 0.275]} rotation={[0.35, 0, 0]}><coneGeometry args={[0.03, 0.08, 12]} />{SKIN(c.skin)}</mesh>
          <mesh position={[0, -0.055, 0.268]} scale={[1.2, 0.6, 0.8]}><sphereGeometry args={[0.025, 12, 8]} />{SKIN(c.skin)}</mesh>
          {/* boca */}
          <mesh position={[0, -0.12, 0.25]} scale={[eyes === 'happy' ? 1.3 : 1, 0.12 + mouth * 0.9, 0.4]}><sphereGeometry args={[0.05, 16, 10]} /><meshStandardMaterial color="#5A1E26" roughness={0.5} /></mesh>
          <mesh position={[0, -0.095 + (eyes === 'happy' ? -0.005 : 0), 0.262]} rotation={[0, 0, Math.PI]} scale={[1, eyes === 'happy' ? 1.4 : 0.5, 1]}><torusGeometry args={[0.042, 0.008, 6, 16, Math.PI]} /><M c="#B8606A" r={0.4} /></mesh>
          {/* pelo y complementos */}
          {(c.short || c.ponytail || c.cap) && <mesh position={[0, 0.07, -0.025]} scale={[0.265, 0.3, 0.3]}><sphereGeometry args={[1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><M c={c.hair} r={0.75} /></mesh>}
          {(c.short || c.ponytail) && <mesh position={[0, 0.15, 0.13]} rotation={[0.55, 0, 0]} scale={[0.255, 0.07, 0.17]}><sphereGeometry args={[1, 24, 12]} /><M c={c.hair} r={0.75} /></mesh>}
          {c.ponytail && <><mesh position={[0, 0.04, -0.26]}><sphereGeometry args={[0.07, 14, 10]} /><M c={c.hair} r={0.75} /></mesh><mesh position={[0, -0.12, -0.31]} rotation={[0.35 + Math.sin(f / 9) * 0.07, 0, 0]}><capsuleGeometry args={[0.055, 0.22, 6, 10]} /><M c={c.hair} r={0.75} /></mesh>{[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.22, -0.05, -0.02]} scale={[0.35, 0.9, 0.7]}><sphereGeometry args={[0.13, 12, 10]} /><M c={c.hair} r={0.75} /></mesh>)}</>}
          {c.cap && <><mesh position={[0, 0.11, -0.01]} scale={[0.275, 0.24, 0.3]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#D02030" r={0.8} /></mesh><mesh position={[0, 0.12, 0.28]} rotation={[-0.15, 0, 0]} scale={[1, 0.12, 1]}><cylinderGeometry args={[0.16, 0.16, 0.12, 20, 1, false, -Math.PI / 2, Math.PI]} /><M c="#A01822" r={0.8} /></mesh></>}
          {c.hat && <><mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.42, 0.42, 0.02, 32]} /><M c="#C9A86A" r={0.85} /></mesh><mesh position={[0, 0.25, 0]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.25, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#C9A86A" r={0.85} /></mesh><mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.255, 0.255, 0.05, 24]} /><M c="#6B4A2E" r={0.7} /></mesh></>}
          {who === 'profe' && <>{[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.21, 0.06, -0.06]} scale={[0.5, 0.8, 1]}><sphereGeometry args={[0.11, 14, 10]} /><M c="#E6E6E6" r={0.9} /></mesh>)}</>}
          {c.glasses && [-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.09, 0.04, 0.27]}><torusGeometry args={[0.052, 0.008, 8, 24]} /><M c="#1E1E24" r={0.3} /></mesh>)}
          {c.mustache && <mesh position={[0, -0.075, 0.262]} scale={[2.2, 0.5, 0.6]}><sphereGeometry args={[0.03, 12, 8]} /><M c="#DADADA" r={0.9} /></mesh>}
        </group>
      </group>
    </group>
  );
};
