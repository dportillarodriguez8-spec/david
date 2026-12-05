import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;

/** Probador con espejo en z = 0. Lo que va dentro de <Reflect> se dibuja también reflejado (escala z = -1). */
export const Room = () => (
  <group>
    <hemisphereLight args={['#FFF4E6', '#5A5060', 1.15]} /><directionalLight position={[3, 6, 6]} intensity={1.1} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]}><planeGeometry args={[14, 8]} /><T c="#B08A62" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]}><planeGeometry args={[14, 8]} /><T c="#A07E58" /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 1.9, 1.8, 0]}><boxGeometry args={[0.2, 3.8, 0.2]} /><T c="#C9A23A" /></mesh>)}
    <mesh position={[0, 3.7, 0]}><boxGeometry args={[4, 0.2, 0.2]} /><T c="#C9A23A" /></mesh>
    <mesh position={[0, 1.8, 0]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial color="#DDF2FF" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 6.5, 2, 0]}><boxGeometry args={[9, 4, 0.1]} /><T c="#6C7BC4" /></mesh>)}
  </group>
);
export const Reflect = ({children}) => <><group>{children}</group><group scale={[1, 1, -1]}>{children}</group></>;

/** Ejes con flechas: X (izq-dcha), Y (arriba-abajo) y Z (delante-detrás, resaltado si hl). */
export const Axes = ({hl = 0, pos = [0, 1.8, 0.6]}) => {
  const A = ({dir, col, len = 1.2, glow = 0}) => { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()); return <group quaternion={q}><mesh position={[0, len / 2, 0]}><cylinderGeometry args={[0.04 + glow * 0.03, 0.04 + glow * 0.03, len, 8]} /><meshBasicMaterial color={col} /></mesh><mesh position={[0, len, 0]}><coneGeometry args={[0.12 + glow * 0.05, 0.25, 12]} /><meshBasicMaterial color={col} /></mesh></group>; };
  return <group position={pos}><A dir={[1, 0, 0]} col="#5EC8F2" /><A dir={[-1, 0, 0]} col="#5EC8F2" /><A dir={[0, 1, 0]} col="#5BE35B" /><A dir={[0, -1, 0]} col="#5BE35B" /><A dir={[0, 0, 1]} col="#FF5A5A" glow={hl} len={1.2 + hl * 0.4} /><A dir={[0, 0, -1]} col="#FF5A5A" glow={hl} len={1.2 + hl * 0.4} /></group>;
};

/** Rayo de luz de un punto al espejo y vuelta (rebote perpendicular). */
export const Ray = ({from, p = 1}) => {
  const f = useCurrentFrame();
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(from[0], from[1], 0);
  const len = a.distanceTo(b);
  const t = (f / 20) % 1;
  return (
    <group>
      <mesh position={[(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2]} rotation={[Math.PI / 2, 0, 0]} scale={[1, p, 1]}><cylinderGeometry args={[0.025, 0.025, len, 8]} /><meshBasicMaterial color="#FFD43B" /></mesh>
      <mesh position={[a.x, a.y, a.z * (1 - t)]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#FFFFFF" /></mesh>
    </group>
  );
};

/** Manopla que «se da la vuelta» (escala z de 1 a -1). */
export const Mitten = ({flip = 0}) => (
  <group scale={[1, 1, 1 - 2 * flip]}>
    <ambientLight intensity={0.7} /><directionalLight position={[2, 3, 4]} intensity={1.2} />
    <mesh scale={[0.8, 1.1, 0.4]}><sphereGeometry args={[1, 24, 18]} /><T c="#E0262E" /></mesh>
    <mesh position={[0.85, -0.1, 0.25]} rotation={[0, 0, -0.6]} scale={[0.25, 0.5, 0.22]}><sphereGeometry args={[1, 16, 12]} /><T c="#E0262E" /></mesh>
    <mesh position={[0, -1.15, 0]}><cylinderGeometry args={[0.7, 0.75, 0.4, 20]} /><T c="#F4F0E6" /></mesh>
    <mesh position={[0, 0.2, 0.42]}><sphereGeometry args={[0.18, 12, 8]} /><T c="#FFD43B" /></mesh>
  </group>
);

/** Ambulancia con el rótulo escrito al revés. */
export const Ambulance = ({pos = [0, 0, 0], rotY = 0}) => {
  const tex = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 128); g.translate(512, 0); g.scale(-1, 1); g.fillStyle = '#E0262E'; g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AMBULANCIA', 256, 66); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <hemisphereLight args={['#FFFFFF', '#5A6070', 1.1]} /><directionalLight position={[3, 6, 6]} intensity={1.2} />
      <mesh position={[0, 1.3, 0]}><boxGeometry args={[2.4, 2.0, 4.2]} /><T c="#F4F4F0" /></mesh>
      <mesh position={[0, 0.9, 2.12]}><planeGeometry args={[2.2, 0.55]} /><meshBasicMaterial map={tex} /></mesh>
      <mesh position={[0, 1.75, 2.12]}><planeGeometry args={[2.0, 0.7]} /><meshBasicMaterial color="#9ADFFF" /></mesh>
      <mesh position={[0, 0.55, 0]}><boxGeometry args={[2.42, 0.2, 4.22]} /><T c="#E0262E" /></mesh>
      {[[-1.1, 1.4], [1.1, 1.4], [-1.1, -1.4], [1.1, -1.4]].map(([x, z], i) => <mesh key={i} position={[x, 0.35, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.35, 0.35, 0.25, 16]} /><T c="#22222A" /></mesh>)}
      <mesh position={[0, 2.4, 1.2]}><boxGeometry args={[0.9, 0.2, 0.3]} /><meshBasicMaterial color="#3F7FFF" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><T c="#6A6A72" /></mesh>
    </group>
  );
};
