import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
let _rock;
/** Textura de toba volcánica (piedra blanda y porosa de Capadocia). */
const rockTex = () => {
  if (_rock) return _rock;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = rng(4);
  g.fillStyle = '#B9946A'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '90,62,36' : '226,196,150'},${0.08 + R() * 0.18})`; g.beginPath(); g.arc(R() * 256, R() * 256, 1 + R() * 7, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(80,55,30,0.25)'; g.lineWidth = 1 + R() * 2; g.beginPath(); const y = R() * 256; g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + (R() - 0.5) * 10); g.stroke(); }
  _rock = new THREE.CanvasTexture(c); _rock.wrapS = _rock.wrapT = THREE.RepeatWrapping; _rock.colorSpace = THREE.SRGBColorSpace; return _rock;
};
export const Rock = ({rep = [2, 2], color = '#ffffff', side = THREE.FrontSide}) => { const t = useMemo(() => { const x = rockTex().clone(); x.repeat.set(...rep); x.needsUpdate = true; return x; }, [rep[0], rep[1]]); return <meshStandardMaterial map={t} color={color} roughness={1} side={side} />; };

/** Sala excavada (caja vista por dentro). */
export const Room = ({pos = [0, 0, 0], size = [6, 3, 6], rot = 0}) => (
  <mesh position={[pos[0], pos[1] + size[1] / 2, pos[2]]} rotation={[0, rot, 0]}><boxGeometry args={size} /><Rock rep={[size[0] / 3, size[1] / 3]} side={THREE.BackSide} /></mesh>
);
/** Sala con un agujero en el techo (para el pozo de ventilación). */
export const OpenRoom = ({w = 10, h = 4.2, hole = 0.45}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, w]} /><Rock rep={[w / 3, w / 3]} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[0, i * Math.PI / 2, 0]} position={[Math.sin(i * Math.PI / 2) * -w / 2, h / 2, Math.cos(i * Math.PI / 2) * -w / 2]}><planeGeometry args={[w, h]} /><Rock rep={[w / 3, h / 3]} /></mesh>)}
    <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[hole, w * 0.75, 40]} /><Rock rep={[w / 3, w / 3]} side={THREE.DoubleSide} fog={false} /></mesh>
  </group>
);
/** Abertura en arco hacia la oscuridad (pasadizo). */
export const Arch = ({pos, rot = 0, w = 1.3, h = 2.0}) => (
  <group position={pos} rotation={[0, rot, 0]}>
    <mesh position={[0, h / 2 - w / 4, 0]}><planeGeometry args={[w, h - w / 2]} /><meshBasicMaterial color="#0A0604" /></mesh>
    <mesh position={[0, h - w / 2, 0]}><circleGeometry args={[w / 2, 24, 0, Math.PI]} /><meshBasicMaterial color="#0A0604" /></mesh>
  </group>
);
/** Antorcha con llama parpadeante y luz. */
export const Torch = ({pos, light = true, k = 0}) => {
  const f = useCurrentFrame(); const fl = 1 + Math.sin(f * 0.9 + k) * 0.12 + Math.sin(f * 2.3 + k * 2) * 0.08;
  return (
    <group position={pos}>
      <mesh rotation={[0.3, 0, 0]}><cylinderGeometry args={[0.04, 0.05, 0.6, 6]} /><meshStandardMaterial color="#5A3A1E" /></mesh>
      <mesh position={[0, 0.38, 0.1]} scale={[1, fl * 1.4, 1]}><coneGeometry args={[0.09, 0.3, 8]} /><meshBasicMaterial color="#FFB43A" /></mesh>
      <mesh position={[0, 0.34, 0.1]} scale={[0.6, fl, 0.6]}><coneGeometry args={[0.07, 0.2, 8]} /><meshBasicMaterial color="#FFF2B0" /></mesh>
      {light && <pointLight position={[0, 0.5, 0.3]} intensity={7 * fl} distance={9} decay={1.6} color="#FF9A40" />}
    </group>
  );
};
/** Polvo en suspensión. */
export const Dust = ({center = [0, 1.5, 0], size = [8, 3, 8], n = 160}) => {
  const f = useCurrentFrame();
  const base = useMemo(() => { const R = rng(13); return Array.from({length: n}).map(() => [R(), R(), R(), R() * 6.28]); }, [n]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  base.forEach(([a, b, c, ph], i) => { pos[i * 3] = center[0] + (a - 0.5) * size[0] + Math.sin(f / 60 + ph) * 0.2; pos[i * 3 + 1] = center[1] + (((b + f / 900) % 1) - 0.5) * size[1]; pos[i * 3 + 2] = center[2] + (c - 0.5) * size[2] + Math.cos(f / 70 + ph) * 0.2; });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return <points geometry={geo}><pointsMaterial color="#FFE2B0" size={2.0} sizeAttenuation={false} transparent opacity={0.55} /></points>;
};
/** Escalera tallada que baja hacia -z. */
export const Stairs = ({pos = [0, 0, 0], n = 14, w = 1.4, rot = 0}) => (
  <group position={pos} rotation={[0, rot, 0]}>
    {Array.from({length: n}).map((_, i) => <mesh key={i} position={[0, -i * 0.22 - 0.11, -i * 0.32]}><boxGeometry args={[w, 0.22, 0.34]} /><Rock rep={[0.5, 0.2]} color="#D8B888" /></mesh>)}
  </group>
);
/** Puerta de piedra circular (rueda de molino) que rueda para cerrar el pasillo. */
export const StoneDoor = ({pos, roll = 0, r = 0.8}) => (
  <group position={[pos[0] + roll * 1.4, pos[1] + r, pos[2]]} rotation={[0, 0, -roll * 1.75]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r, r, 0.34, 32]} /><Rock rep={[1, 1]} color="#CFB28A" /></mesh>
    <mesh position={[0, 0, 0.18]}><circleGeometry args={[0.13, 16]} /><meshBasicMaterial color="#1A120A" /></mesh>
  </group>
);
/** Ánfora / tinaja de almacén. */
export const Jar = ({pos, s = 1}) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 0.45, 0]} scale={[1, 1.3, 1]}><sphereGeometry args={[0.35, 16, 12]} /><meshStandardMaterial color="#B5653A" roughness={0.9} /></mesh>
    <mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.13, 0.17, 0.25, 12]} /><meshStandardMaterial color="#A85A30" /></mesh>
  </group>
);
/** Haz de luz que baja por un pozo de ventilación. */
export const Shaft = ({pos, h = 8, f = 0}) => (
  <group position={pos}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.45, 0.45, h, 16, 1, true]} /><meshBasicMaterial color="#6A5238" side={THREE.BackSide} /></mesh>
    <mesh position={[0, h / 2 - 1.5, 0]}><cylinderGeometry args={[0.4, 1.0, h + 3, 16, 1, true]} /><meshBasicMaterial color="#FFF1C8" transparent opacity={0.3 + Math.sin(f / 20) * 0.04} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, h - 0.05, 0]}><circleGeometry args={[0.45, 24]} /><meshBasicMaterial color="#FFF8E0" fog={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><circleGeometry args={[1.0, 24]} /><meshBasicMaterial color="#FFE9B0" transparent opacity={0.3} /></mesh>
  </group>
);

/** Paisaje de Capadocia (chimeneas de hada) con la entrada al suelo. */
export const Surface = ({hole = 1}) => {
  const ch = useMemo(() => { const R = rng(31); return Array.from({length: 26}).map(() => [(R() - 0.5) * 120, -20 - R() * 90, 4 + R() * 10, 1.5 + R() * 2.5]); }, []);
  return (
    <group>
      <hemisphereLight args={['#FFF0D6', '#B08A5A', 1.1]} />
      <directionalLight position={[20, 30, 10]} intensity={1.8} color="#FFE2B8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[600, 600]} /><Rock rep={[80, 80]} color="#E8D2A8" /></mesh>
      {ch.map(([x, z, h, r], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, h / 2, 0]}><coneGeometry args={[r, h, 16]} /><Rock rep={[1, 1]} color="#F0DAB0" /></mesh><mesh position={[0, h, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[r * 0.6, 14, 10]} /><Rock rep={[1, 1]} color="#8A6A4A" /></mesh></group>)}
      <group scale={hole}>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 24]} /><meshBasicMaterial color="#0A0604" /></mesh>
        {Array.from({length: 10}).map((_, i) => { const a = (i / 10) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.05, 0.1, Math.sin(a) * 1.05]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.28, 8, 6]} /><Rock rep={[0.3, 0.3]} color="#C9A87A" /></mesh>; })}
      </group>
    </group>
  );
};

/** Corte transversal de toda la ciudad: plantas, túneles, pozos y escaleras. */
export const Section = ({reveal = 1}) => {
  const f = useCurrentFrame();
  const levels = 8;
  const rooms = useMemo(() => { const R = rng(17); const a = []; for (let l = 0; l < levels; l++) { const n = 3 + Math.floor(R() * 3); for (let i = 0; i < n; i++) a.push({l, x: -9 + R() * 18, w: 2 + R() * 3.5, h: 1.4 + R() * 0.8}); } return a; }, []);
  const shafts = [-6.5, -1, 4.5, 8];
  return (
    <group>
      <ambientLight intensity={0.5} color="#FFD8A8" />
      <directionalLight position={[5, 20, 30]} intensity={0.9} />
      <mesh position={[0, -14, -1.2]}><boxGeometry args={[26, 32, 0.5]} /><Rock rep={[6, 7]} color="#7A5A3A" /></mesh>
      <mesh position={[0, 0.25, 0]}><boxGeometry args={[26, 0.5, 3]} /><Rock rep={[6, 1]} color="#E8D2A8" /></mesh>
      {rooms.map((r, i) => { const y = -2.5 - r.l * 3.4; const on = reveal * levels > r.l; return on ? <group key={i}><mesh position={[r.x, y, -0.6]}><boxGeometry args={[r.w, r.h, 0.6]} /><meshStandardMaterial color="#2A1A0E" emissive="#FF8A2A" emissiveIntensity={0.25 + 0.15 * Math.sin(f / 9 + i)} /></mesh></group> : null; })}
      {Array.from({length: levels}).map((_, l) => reveal * levels > l && <mesh key={l} position={[0, -2.5 - l * 3.4 - 0.55, -0.55]}><boxGeometry args={[20, 0.35, 0.5]} /><meshStandardMaterial color="#3A2414" emissive="#C86A20" emissiveIntensity={0.15} /></mesh>)}
      {shafts.map((x, i) => <mesh key={i} position={[x, -12.5 * reveal + 0.3, -0.5]}><boxGeometry args={[0.35, 25 * reveal, 0.4]} /><meshStandardMaterial color="#FFF0C8" emissive="#FFE0A0" emissiveIntensity={0.6} /></mesh>)}
      {Array.from({length: levels - 1}).map((_, l) => reveal * levels > l + 1 && <mesh key={l} position={[(l % 2 ? 6 : -4), -2.5 - l * 3.4 - 1.7, -0.5]} rotation={[0, 0, l % 2 ? 0.9 : -0.9]}><boxGeometry args={[0.4, 4.2, 0.4]} /><meshStandardMaterial color="#5A3A20" emissive="#FF9A40" emissiveIntensity={0.3} /></mesh>)}
    </group>
  );
};
