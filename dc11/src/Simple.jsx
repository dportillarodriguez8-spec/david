import React from 'react';
import {useCurrentFrame} from 'remotion';

/* Personajes simples tipo muñeco: cabeza grande, ojos de punto, ropa de colores. */
const SKIN = '#F2C7A0';
export const SIMPLE = {
  padre: {top: '#7A4E36', pants: '#2F3A55', shoes: '#3A2A20', hair: '#2E2018', stubble: true},
  padreViejo: {top: '#6A6658', pants: '#4A4A50', shoes: '#3A2A20', hair: '#B4B0A8', bald: true, mustache: true},
  leoNino: {top: '#F2A23A', pants: '#3A5A9A', shoes: '#E04A4A', hair: '#4A3020', s: 0.62, kid: true},
  leoTeen: {top: '#3E8E5A', pants: '#2F3A55', shoes: '#F4F4F4', hair: '#4A3020', s: 0.88},
  leoJoven: {top: '#3A6EA5', pants: '#2F3A55', shoes: '#F4F4F4', hair: '#4A3020'},
  leoRico: {top: '#22222A', pants: '#3A3A46', shoes: '#18181C', hair: '#4A3020', watch: true},
  madre: {top: '#C0607E', pants: '#C0607E', shoes: '#5A2E3A', hair: '#4A2E22', dress: true, long: true},
};
const M = ({c}) => <meshStandardMaterial color={c} />;
const F = {noOl: true};
const Dot = ({p, s, c = '#1B1420'}) => <mesh position={p} scale={s} userData={F}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color={c} /></mesh>;
/** Media luna (sonrisa / ojo feliz / boca triste). up=true → ∩ */
const Arc = ({p, r = 0.07, w = 0.016, up = false, c = '#1B1420'}) => <mesh position={p} rotation={[0, 0, up ? 0 : Math.PI]} userData={F}><torusGeometry args={[r, w, 6, 18, Math.PI]} /><meshBasicMaterial color={c} /></mesh>;

export const Simple = ({who = 'leoJoven', pos = [0, 0, 0], rotY = 0, s = 1, mouth = 0, eyes = 'open', brows = 0, arms = [10, 10], look = 0, tilt = 0, phone = false, anim, speed = 1}) => {
  const f = useCurrentFrame(); const c = SIMPLE[who] || SIMPLE.leoJoven; const t = f * speed;
  const walk = anim === 'walk'; const cry = anim === 'cry'; const laugh = anim === 'laugh'; const scared = anim === 'scared';
  const ph = t * 0.32; const sw = walk ? Math.sin(ph) : 0;
  const bounce = walk ? Math.abs(Math.cos(ph)) * 0.06 : laugh ? Math.abs(Math.sin(t * 0.45)) * 0.08 : Math.sin(t / 20) * 0.012;
  const shake = cry ? Math.sin(t * 0.9) * 0.025 : scared ? Math.sin(t * 2.1) * 0.02 : 0;
  const blink = (f % 110) < 4 && (eyes === 'open' || eyes === 'wide');
  const ey = cry ? 'closed' : laugh ? 'happy' : scared ? 'wide' : blink ? 'closed' : eyes;
  const mo = Math.max(mouth, laugh ? 0.5 + 0.3 * Math.abs(Math.sin(t * 0.45)) : scared ? 0.45 : 0);
  const sad = brows < -0.4 || cry;
  const arm = (side, a) => {
    let rz = side * ((a * Math.PI) / 180 + 0.12), rx = 0;
    if (walk && a < 40) rx = -sw * side * 0.6;
    if (cry) { rx = -2.35; rz = side * -0.45; }
    if (scared) { rx = -1.6; rz = side * 0.5; }
    const holdPhone = phone && side === 1 && !cry;
    if (holdPhone) { rx = -1.15; rz = 0.25; }
    return (
      <group key={side} position={[side * 0.38, 1.7, 0]} rotation={[rx, 0, rz]}>
        <mesh position={[0, -0.28, 0]}><capsuleGeometry args={[0.1, 0.38, 6, 12]} /><M c={c.top} /></mesh>
        <mesh position={[0, -0.6, 0]}><sphereGeometry args={[0.105, 14, 10]} /><M c={SKIN} /></mesh>
        {c.watch && side === -1 && <mesh position={[0, -0.5, 0]}><cylinderGeometry args={[0.105, 0.105, 0.05, 14]} /><meshStandardMaterial color="#E8B830" emissive="#3A2A00" /></mesh>}
        {holdPhone && <mesh position={[0, -0.66, 0.1]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.16, 0.28, 0.03]} /><M c="#18181E" /></mesh>}
      </group>
    );
  };
  const leg = (side) => (
    <group key={side} position={[side * 0.16, 0.86, 0]} rotation={[sw * side * 0.55, 0, 0]}>
      <mesh position={[0, -0.36, 0]}><capsuleGeometry args={[0.13, 0.46, 6, 12]} /><M c={c.dress ? SKIN : c.pants} /></mesh>
      <mesh position={[0, -0.76, 0.07]}><boxGeometry args={[0.25, 0.16, 0.4]} /><M c={c.shoes} /></mesh>
    </group>
  );
  // ojos
  const eye = (sd) => {
    const x = sd * 0.155, y = 0.05, z = 0.415;
    if (ey === 'closed') return <Arc key={sd} p={[x, y - 0.01, z]} r={0.055} w={0.014} up={!sad} />;
    if (ey === 'happy') return <Arc key={sd} p={[x, y - 0.03, z]} r={0.06} w={0.016} up />;
    if (ey === 'wide') return <group key={sd}><Dot p={[x, y, z - 0.01]} s={[0.085, 0.1, 0.04]} c="#FFFFFF" /><Dot p={[x, y, z + 0.025]} s={[0.04, 0.05, 0.02]} /></group>;
    return <group key={sd}><Dot p={[x, y, z]} s={[0.055, 0.075, 0.035]} /><Dot p={[x - 0.018, y + 0.025, z + 0.03]} s={[0.016, 0.016, 0.01]} c="#FFFFFF" /></group>;
  };
  const tearY = cry ? -((t * 0.03) % 0.3) : 0;
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s * (c.s || 1) * 1.07}>
      <group position={[shake, bounce, 0]} rotation={[cry ? 0.15 : 0, 0, tilt]}>
        {leg(-1)}{leg(1)}
        {/* cuerpo */}
        <mesh position={[0, 0.94, 0]} scale={[1, 0.55, 0.8]}><sphereGeometry args={[0.3, 18, 12]} /><M c={c.pants} /></mesh>
        <mesh position={[0, 1.38, 0]} scale={[1.05, 1, 0.78]}><capsuleGeometry args={[0.33, 0.5, 8, 18]} /><M c={c.top} /></mesh>
        {c.dress && <mesh position={[0, 0.82, 0]}><cylinderGeometry args={[0.32, 0.5, 0.5, 20]} /><M c={c.top} /></mesh>}
        {arm(-1, arms[0])}{arm(1, arms[1])}
        {/* cabeza */}
        <mesh position={[0, 2.02, 0]}><cylinderGeometry args={[0.11, 0.13, 0.14, 14]} /><M c={SKIN} /></mesh>
        <group position={[0, 2.305, 0]} rotation={[cry ? 0.25 : 0, look, 0]} scale={0.62}>
          <mesh scale={[1, 0.97, 0.95]}><sphereGeometry args={[0.46, 32, 24]} /><M c={SKIN} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.45, -0.02, 0]} scale={[0.5, 1, 0.8]}><sphereGeometry args={[0.1, 12, 10]} /><M c={SKIN} /></mesh>)}
          <mesh position={[0, -0.05, 0.44]} userData={F}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color="#E8AE88" /></mesh>
          {eye(-1)}{eye(1)}
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.155, 0.19 + (ey === 'wide' ? 0.03 : 0), 0.41]} rotation={[0, 0, sd * -brows * 0.45]} userData={F}><boxGeometry args={[0.12, 0.028, 0.02]} /><meshBasicMaterial color={c.bald ? '#8A867E' : '#2A1C14'} /></mesh>)}
          {/* boca */}
          {mo > 0.06
            ? <Dot p={[0, -0.18, 0.41]} s={[0.075, 0.02 + mo * 0.075, 0.03]} c="#5A1E26" />
            : <Arc p={[0, sad ? -0.21 : -0.15, 0.415]} r={0.06} w={0.013} up={sad} />}
          {(ey === 'happy' || laugh) && [-1, 1].map((sd) => <Dot key={sd} p={[sd * 0.25, -0.08, 0.37]} s={[0.06, 0.035, 0.02]} c="#F28A9A" />)}
          {cry && [-1, 1].map((sd) => <Dot key={sd} p={[sd * 0.17, -0.02 + tearY, 0.42]} s={[0.022, 0.034, 0.02]} c="#6EC6FF" />)}
          {c.stubble && <mesh position={[0, -0.2, 0.08]} rotation={[0.35, 0, 0]} scale={[1, 0.75, 1]}><sphereGeometry args={[0.42, 24, 12, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.62, Math.PI * 0.3]} /><meshStandardMaterial color="#5A4A40" side={2} /></mesh>}
          {c.mustache && <Dot p={[0, -0.1, 0.43]} s={[0.1, 0.03, 0.025]} c={c.hair} />}
          {/* pelo */}
          {c.bald
            ? [-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.36, 0.08, -0.12]} scale={[0.45, 0.8, 0.9]}><sphereGeometry args={[0.2, 12, 10]} /><M c={c.hair} /></mesh>)
            : <mesh position={[0, 0.04, -0.02]} rotation={[-0.42, 0, 0]}><sphereGeometry args={[0.49, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><M c={c.hair} /></mesh>}
          {!c.bald && <mesh position={[0.08, 0.3, 0.3]} rotation={[0.9, 0, -0.3]} scale={[1, 0.45, 0.7]}><sphereGeometry args={[0.2, 14, 10]} /><M c={c.hair} /></mesh>}
          {c.long && <mesh position={[0, -0.28, -0.22]} scale={[1.05, 1, 0.6]}><capsuleGeometry args={[0.36, 0.45, 8, 16]} /><M c={c.hair} /></mesh>}
        </group>
      </group>
    </group>
  );
};
