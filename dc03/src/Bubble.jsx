import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;

const VS = `varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); vP = position; gl_Position = projectionMatrix * w; }`;
const FS = `uniform float uT; varying vec3 vN; varying vec3 vV; varying vec3 vP;
vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
void main(){ float fr = pow(1.0 - abs(dot(vN, vV)), 2.2);
  float h = fr * 1.3 + vP.y * 0.8 + sin(vP.x * 3.0 + uT * 1.5) * 0.25 + uT * 0.08;
  vec3 c = mix(vec3(1.0), hue(h), 0.85);
  gl_FragColor = vec4(c, 0.06 + fr * 0.75); }`;

/** Pompa iridiscente (borde de colores por interferencia, centro transparente). */
export const Bubble = ({pos = [0, 0, 0], r = 0.5, wob = 1, ph = 0, scale = [1, 1, 1]}) => {
  const f = useCurrentFrame() + ph * 17;
  const w = 1 + Math.sin(f / 6) * 0.03 * wob;
  return (
    <group position={pos} scale={[scale[0] * w, scale[1] / w, scale[2] * w]}>
      <mesh><sphereGeometry args={[r, 40, 28]} /><shaderMaterial transparent depthWrite={false} side={THREE.DoubleSide} uniforms={{uT: {value: f / 30}}} vertexShader={VS} fragmentShader={FS} /></mesh>
      <mesh position={[-r * 0.35, r * 0.4, r * 0.75]}><sphereGeometry args={[r * 0.12, 12, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85} /></mesh>
    </group>
  );
};

/** Parque: césped, árboles y cielo luminoso. */
export const Park = () => {
  const trees = useMemo(() => { const R = rng(3); return Array.from({length: 12}).map(() => [(R() - 0.5) * 40, -10 - R() * 25, 1.5 + R()]); }, []);
  return (
    <group>
      <hemisphereLight args={['#FFFFFF', '#7AA05A', 1.2]} />
      <directionalLight position={[6, 10, 8]} intensity={1.5} color="#FFF2D8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><T c="#79B94E" /></mesh>
      {trees.map(([x, z, s], i) => <group key={i} position={[x, 0, z]} scale={s}><mesh position={[0, 1, 0]}><cylinderGeometry args={[0.15, 0.2, 2, 8]} /><T c="#6B4A2E" /></mesh><mesh position={[0, 2.6, 0]}><sphereGeometry args={[1.2, 14, 10]} /><T c="#3E8E41" /></mesh></group>)}
    </group>
  );
};

/** Máquina de pompas con aro cuadrado. */
export const Machine = ({pos = [0, 0, 0]}) => (
  <group position={pos}>
    <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.9, 1.0, 0.7]} /><T c="#F0457A" /></mesh>
    <mesh position={[0, 1.05, 0]}><boxGeometry args={[1.0, 0.1, 0.8]} /><T c="#C9305E" /></mesh>
    <mesh position={[0, 0.6, 0.36]}><circleGeometry args={[0.18, 20]} /><T c="#FFD43B" /></mesh>
    <group position={[0, 1.6, 0]}>{[[0, 0.35, 0, 0.75, 0.05], [0, -0.35, 0, 0.75, 0.05], [0.35, 0, 0, 0.05, 0.75], [-0.35, 0, 0, 0.05, 0.75]].map(([x, y, z, w, h], i) => <mesh key={i} position={[x, y, z]}><boxGeometry args={[w, h, 0.05]} /><T c="#5EC8F2" /></mesh>)}</group>
    <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.03, 0.03, 0.3, 6]} /><T c="#5EC8F2" /></mesh>
  </group>
);

/** Corte de la película: jabón – agua – jabón (moléculas con cabeza y cola). */
export const Film = () => {
  const f = useCurrentFrame();
  const mols = useMemo(() => Array.from({length: 14}).map((_, i) => -2.6 + i * 0.4), []);
  return (
    <group>
      <hemisphereLight args={['#FFFFFF', '#30304A', 1.2]} /><directionalLight position={[2, 3, 4]} intensity={1.0} />
      <mesh><boxGeometry args={[6, 0.6, 1.6]} /><meshPhysicalMaterial color="#5EC8F2" transparent opacity={0.45} roughness={0.1} /></mesh>
      {[1, -1].map((sd) => mols.map((x, i) => <group key={`${sd}${i}`} position={[x, sd * (0.3 + Math.sin(f / 8 + i) * 0.02), (i % 2) * 0.5 - 0.25]}>
        <mesh position={[0, sd * 0.38, 0]}><cylinderGeometry args={[0.03, 0.03, 0.5, 6]} /><T c="#F2A23A" /></mesh>
        <mesh><sphereGeometry args={[0.1, 12, 8]} /><T c="#F0457A" /></mesh>
      </group>))}
    </group>
  );
};

/** Flechas: tensión (hacia dentro, rojas) y presión del aire (hacia fuera, azules). */
export const Forces = ({r = 1, inward = 1, outward = 0}) => {
  const dirs = useMemo(() => { const a = []; for (let i = 0; i < 10; i++) { const th = (i / 10) * Math.PI * 2; a.push(new THREE.Vector3(Math.cos(th), Math.sin(th), 0)); } return a; }, []);
  const Arrow = ({d, out, col}) => { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), out ? d : d.clone().negate()); const p = d.clone().multiplyScalar(out ? r * 1.05 : r * 1.35); return <group position={p} quaternion={q}><mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.03, 0.03, 0.24, 6]} /><meshBasicMaterial color={col} /></mesh><mesh position={[0, 0.3, 0]}><coneGeometry args={[0.08, 0.14, 8]} /><meshBasicMaterial color={col} /></mesh></group>; };
  return <group>{dirs.map((d, i) => <group key={i}>{inward > 0 && <group scale={inward}><Arrow d={d} out={false} col="#FF5A5A" /></group>}{outward > 0 && <group scale={outward}><Arrow d={d} out col="#5EC8F2" /></group>}</group>)}</group>;
};
