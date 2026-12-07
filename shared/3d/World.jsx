import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Human} from './Human';
import {Real} from './Real';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ---------- utilidades ---------- */
const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const noiseTex = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let _toon;
const toonGrad = () => { if (_toon) return _toon; const d = new Uint8Array([70, 140, 210, 255]); _toon = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); _toon.minFilter = _toon.magFilter = THREE.NearestFilter; _toon.needsUpdate = true; return _toon; };
const Toon = ({color, emissive = '#000000', rough = 0.7}) => <meshStandardMaterial color={color} emissive={emissive} roughness={rough} metalness={0} />;

/** Cámara: posición y punto al que mira, fijados cada fotograma (con ligero movimiento de cámara en mano). */
const CamRig = ({pos, look, fov = 45}) => { const {camera} = useThree(); const fr = useCurrentFrame(); const {durationInFrames: dur} = useVideoConfig(); if (dur > 75 && dur < 600 && fr > dur * 0.52) fov = fov * 0.8; // corte a plano más cerrado a mitad de escena (más ritmo)
  const k = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]) * 0.009; camera.position.set(pos[0] + Math.sin(fr / 23) * k * 2, pos[1] + Math.sin(fr / 17) * k, pos[2] + Math.sin(fr / 29) * k); camera.fov = fov; camera.near = 0.05; camera.far = 4000; camera.updateProjectionMatrix(); camera.lookAt(...look); camera.rotation.z += Math.sin(fr / 37) * 0.006; return null; };
let _env;
/** Sombras suaves en todo lo que hay en escena + mapa de entorno para materiales realistas. */
const Realism = () => {
  const {gl, scene} = useThree();
  if (!_env || _env.gl !== gl) { const pm = new THREE.PMREMGenerator(gl); _env = {gl, tex: pm.fromScene(new RoomEnvironment(), 0.04).texture}; }
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMappingExposure = 1.05;
  if (!scene.userData.place) { scene.environment = _env.tex; scene.environmentIntensity = 0.45; }
  let first = true;
  scene.traverse((o) => {
    if (o.isMesh && !o.material.transparent && !o.isSkinnedMesh) { o.castShadow = true; o.receiveShadow = true; }
    if (o.isDirectionalLight && first) { first = false; o.castShadow = true; o.shadow.mapSize.set(1536, 1536); o.shadow.bias = -0.0004; o.shadow.radius = 4; const c = o.shadow.camera; c.left = -12; c.right = 12; c.top = 12; c.bottom = -12; c.near = 0.5; c.far = 200; c.updateProjectionMatrix(); }
  });
  return null;
};

/** Lienzo 3D (810 × 1440 ampliado a 1080 × 1920). */
export const Stage = ({cam, look, fov, bg = '#050816', children}) => (
  <ThreeCanvas width={810} height={1440} style={{position: 'absolute', left: 0, top: 0, transform: 'scale(1.3333)', transformOrigin: '0 0', background: bg}} gl={{antialias: true}} shadows>
    <CamRig pos={cam} look={look} fov={fov} />
    {children}
    <Realism />
  </ThreeCanvas>
);

/* ---------- cielo y Luna ---------- */
export const Stars = ({n = 1400, r = 900, op = 1}) => {
  const geo = useMemo(() => { const R = rng(7); const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = R() * 2 - 1, th = R() * Math.PI * 2, s = Math.sqrt(1 - u * u); p.set([r * s * Math.cos(th), r * Math.abs(u) * 0.95 + 20, r * s * Math.sin(th)], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g; }, [n, r]);
  return <points geometry={geo}><pointsMaterial color="#ffffff" size={2.2} sizeAttenuation={false} transparent opacity={op} /></points>;
};
const moonTex = () => noiseTex(512, 256, (g, w, h) => { const R = rng(3); g.fillStyle = '#cfcfc8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(120,120,115,${0.25 + R() * 0.3})`; g.beginPath(); g.ellipse(R() * w, R() * h, 20 + R() * 50, 14 + R() * 30, 0, 0, 7); g.fill(); } for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, rr = 2 + R() * 9; g.strokeStyle = 'rgba(90,90,85,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke(); g.fillStyle = 'rgba(235,235,228,0.35)'; g.beginPath(); g.arc(x - 1, y - 1, rr * 0.7, 0, 7); g.fill(); } });
const glowTex = (col) => noiseTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
/** Luna con brillo; `s` permite hacerla desaparecer (0) o volver (1). */
export const Moon = ({pos = [0, 60, -200], r = 14, s = 1, spin = 0}) => {
  const t = useMemo(moonTex, []); const gl = useMemo(() => glowTex('rgba(200,220,255,0.55)'), []);
  if (s <= 0.001) return null;
  return (
    <group position={pos} scale={s}>
      <mesh rotation={[0, spin, 0]}><sphereGeometry args={[r, 48, 32]} /><meshBasicMaterial map={t} /></mesh>
      <sprite scale={[r * 5, r * 5, 1]}><spriteMaterial map={gl} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    </group>
  );
};
/** Destello de partículas cuando la Luna desaparece/vuelve. */
export const Burst = ({pos, p = 0, r = 14}) => {
  const geo = useMemo(() => { const R = rng(11); const a = []; for (let i = 0; i < 80; i++) { const v = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); a.push(v); } return a; }, []);
  if (p <= 0 || p >= 1) return null;
  return <group position={pos}>{geo.map((v, i) => <mesh key={i} position={v.clone().multiplyScalar(r * (1 + p * 3))}><sphereGeometry args={[r * 0.08 * (1 - p), 6, 4]} /><meshBasicMaterial color="#dfe8ff" transparent opacity={1 - p} /></mesh>)}</group>;
};
/** Cúpula del cielo nocturno con degradado. */
export const SkyDome = ({top = '#071030', hor = '#1D2A55'}) => {
  const u = useMemo(() => ({uTop: {value: new THREE.Color(top)}, uHor: {value: new THREE.Color(hor)}}), [top, hor]);
  return <mesh scale={1500}><sphereGeometry args={[1, 32, 16]} /><shaderMaterial side={THREE.BackSide} depthWrite={false} uniforms={u} vertexShader={'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }'} fragmentShader={'uniform vec3 uTop; uniform vec3 uHor; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y, 0., 1.); gl_FragColor = vec4(mix(uHor, uTop, pow(h, .5)), 1.); }'} /></mesh>;
};

/* ---------- jardín ---------- */
export const Garden = ({light = 1}) => {
  const f = useCurrentFrame();
  return (
    <group>
      <ambientLight intensity={0.25 + 0.35 * light} color="#8aa0ff" />
      <directionalLight position={[20, 40, -60]} intensity={1.6 * light} color="#c8d6ff" />
      <pointLight position={[-6.2, 3, -5]} intensity={18} distance={14} color="#ffb860" />
      <directionalLight position={[2, 5, 12]} intensity={0.35 + 0.65 * light} color="#e8ecff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[60, 48]} /><Toon color="#2F6A3C" /></mesh>
      {Array.from({length: 22}).map((_, i) => <group key={i} position={[-11 + i * 1.05, 0, -7]}><mesh position={[0, 0.7, 0]}><boxGeometry args={[0.18, 1.4, 0.12]} /><Toon color="#C9B48A" /></mesh></group>)}
      <mesh position={[0, 1.0, -7]}><boxGeometry args={[24, 0.14, 0.1]} /><Toon color="#B8A27A" /></mesh>
      <mesh position={[0, 0.4, -7]}><boxGeometry args={[24, 0.14, 0.1]} /><Toon color="#B8A27A" /></mesh>
      <group position={[-8, 0, -10]}><mesh position={[0, 2.6, 0]}><boxGeometry args={[7, 5.2, 5]} /><Toon color="#E9D8B8" /></mesh><mesh position={[0, 5.9, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[5.2, 5.2, 5.4]} /><Toon color="#A8453A" /></mesh><mesh position={[1.8, 2.8, 2.51]}><planeGeometry args={[1.4, 1.4]} /><meshBasicMaterial color="#FFCE7A" /></mesh><mesh position={[-1.4, 1.3, 2.51]}><planeGeometry args={[1.2, 2.4]} /><Toon color="#6B4A2E" /></mesh></group>
      <group position={[6.5, 0, -4]}><mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.25, 0.35, 3, 10]} /><Toon color="#6B4A2E" /></mesh>{[[0, 3.6, 0, 1.6], [-0.9, 3.0, 0.3, 1.1], [0.9, 3.1, -0.2, 1.2]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y + Math.sin(f / 40 + i) * 0.03, z]}><sphereGeometry args={[r, 16, 12]} /><Toon color="#2E7A44" /></mesh>)}</group>
      {Array.from({length: 7}).map((_, i) => <mesh key={i} position={[-3 + i * 0.9, 0.12, 2.5 + (i % 2) * 0.4]}><sphereGeometry args={[0.14, 8, 6]} /><Toon color={['#F0457A', '#FFD43B', '#B98BFF'][i % 3]} /></mesh>)}
      <group position={[3.2, 0, 0.6]}><mesh position={[0, 0.45, 0]}><boxGeometry args={[1.4, 0.12, 0.7]} /><Toon color="#7A5232" /></mesh><mesh position={[0, 0.85, -0.3]}><boxGeometry args={[1.4, 0.7, 0.1]} /><Toon color="#7A5232" /></mesh></group>
    </group>
  );
};

/* ---------- personajes 3D (cabeza grande) ---------- */
export const CAST = {
  alex: {skin: '#EDBE95', shirt: '#F2A23A', pants: '#2F3A4F', hair: '#3A2418', short: true},
  marta: {skin: '#E9B88E', shirt: '#2FA39A', pants: '#3A3A48', hair: '#2A1C14', ponytail: true, glasses: true},
  lucia: {skin: '#F2C29A', shirt: '#F0457A', pants: '#3E5C8A', hair: '#5A2E1A', ponytail: true},
  cliente: {skin: '#EDBE95', shirt: '#3F7FC2', pants: '#5A5560', hair: '#4A3020', short: true},
  empleado: {skin: '#E6B48C', shirt: '#E0262E', pants: '#2A2A33', hair: '#2B2018', cap: true},
  nino: {skin: '#F2C29A', shirt: '#FFD43B', pants: '#3E5C8A', hair: '#D9622B', short: true},
  explorador: {skin: '#E9B88E', shirt: '#C9A86A', pants: '#6B5A3A', hair: '#3A2414', hat: true, pack: true},
  arqueologa: {skin: '#D9A27A', shirt: '#3F7FC2', pants: '#B79B6B', hair: '#2A1C14', ponytail: true, glasses: true},
  cuidador: {skin: '#D9A27A', shirt: '#7C8C5A', pants: '#6B5A3A', hair: '#3A2414', hat: true, mustache: false},
  profe: {skin: '#E9B88E', shirt: '#F4F4F4', pants: '#4A4A58', hair: '#E8E8E8', coat: true, glasses: true, mustache: true},
};
/**
 * Personaje 3D. mouth 0–1 (abertura), eyes: open|wide|happy|closed, brows: -1 (triste) … 1 (enfado),
 * arms [izq, der] en grados (0 abajo, 180 arriba), look: giro de cabeza, phone: móvil en la mano derecha.
 */
export const ToonyOld = ({who = 'lucia', pos = [0, 0, 0], rotY = 0, s = 1, mouth = 0, eyes = 'open', brows = 0, arms = [10, 10], look = 0, tilt = 0, bounce = 0, phone = false, lying = 0, skin}) => {
  const f = useCurrentFrame(); const c = skin ? {...CAST[who], skin} : CAST[who];
  const blink = f % 110 < 3 && eyes === 'open';
  const ey = blink || eyes === 'closed' ? 0.12 : eyes === 'happy' ? 0.35 : eyes === 'wide' ? 1.35 : 1;
  const ex = eyes === 'wide' ? 1.25 : 1;
  const breathe = Math.sin(f / 16) * 0.015;
  const Arm = ({side, a}) => (
    <group position={[side * 0.42, 1.42, 0]} rotation={[0, 0, side * (a * Math.PI / 180)]}>
      <mesh position={[0, -0.3, 0]}><capsuleGeometry args={[0.1, 0.42, 4, 8]} /><Toon color={c.coat ? '#F4F4F4' : c.shirt} /></mesh>
      <mesh position={[0, -0.62, 0]}><sphereGeometry args={[0.12, 12, 8]} /><Toon color={c.skin} /></mesh>
      {phone && side === 1 && <mesh position={[0, -0.78, 0.08]}><boxGeometry args={[0.2, 0.36, 0.04]} /><Toon color="#22222A" /></mesh>}
    </group>
  );
  return (
    <group position={pos} rotation={[lying, rotY, 0]} scale={s}>
      <group position={[0, bounce, 0]} rotation={[0, 0, tilt]}>
        {[-1, 1].map((sd) => <group key={sd}><mesh position={[sd * 0.16, 0.42, 0]}><capsuleGeometry args={[0.12, 0.5, 4, 8]} /><Toon color={c.pants} /></mesh><mesh position={[sd * 0.16, 0.08, 0.08]}><boxGeometry args={[0.22, 0.14, 0.36]} /><Toon color="#2A2A30" /></mesh></group>)}
        <mesh position={[0, 1.15, 0]} scale={[1, 1 + breathe, 1]}><capsuleGeometry args={[0.36, 0.5, 6, 14]} /><Toon color={c.shirt} /></mesh>
        {c.coat && <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.4, 0.5, 1.0, 16, 1, true]} /><meshStandardMaterial color="#F4F4F4" side={THREE.DoubleSide} /></mesh>}
        {c.pack && <mesh position={[0, 1.25, -0.42]}><boxGeometry args={[0.55, 0.7, 0.3]} /><Toon color="#8A5A2E" /></mesh>}
        {c.coat && <mesh position={[0, 1.2, 0.37]}><boxGeometry args={[0.16, 0.5, 0.02]} /><Toon color="#3F7FC2" /></mesh>}
        <Arm side={-1} a={arms[0]} /><Arm side={1} a={arms[1]} />
        <group position={[0, 2.08, 0]} rotation={[0, look, 0]}>
          <mesh><sphereGeometry args={[0.6, 32, 24]} /><Toon color={c.skin} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.6, 0, 0]}><sphereGeometry args={[0.12, 10, 8]} /><Toon color={c.skin} /></mesh>)}
          {c.ponytail && <><mesh position={[0, 0.1, -0.04]} rotation={[-0.25, 0, 0]}><sphereGeometry args={[0.64, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><Toon color={c.hair} /></mesh><mesh position={[0, 0.25, -0.72]}><sphereGeometry args={[0.26, 16, 12]} /><Toon color={c.hair} /></mesh><mesh position={[0, -0.12, -0.86]} rotation={[0.4 + Math.sin(f / 9) * 0.08, 0, 0]}><capsuleGeometry args={[0.15, 0.45, 4, 8]} /><Toon color={c.hair} /></mesh></>}
          {c.short && <mesh position={[0, 0.1, -0.03]} rotation={[-0.3, 0, 0]}><sphereGeometry args={[0.63, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} /><Toon color={c.hair} /></mesh>}
          {c.cap && <><mesh position={[0, 0.12, -0.02]} rotation={[-0.2, 0, 0]}><sphereGeometry args={[0.64, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45]} /><Toon color="#E0262E" /></mesh><mesh position={[0, 0.3, 0.55]} rotation={[0.25, 0, 0]} scale={[1, 0.15, 1]}><cylinderGeometry args={[0.38, 0.38, 0.2, 24, 1, false, -Math.PI / 2, Math.PI]} /><Toon color="#B01E24" /></mesh></>}
          {c.hat && <><mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.95, 0.95, 0.05, 32]} /><Toon color="#C9A86A" /></mesh><mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.52, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><Toon color="#C9A86A" /></mesh><mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.53, 0.53, 0.1, 24]} /><Toon color="#6B4A2E" /></mesh></>}
          {who === 'profe' && <>{[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.5, 0.25, -0.1]}><sphereGeometry args={[0.26, 14, 10]} /><Toon color={c.hair} /></mesh>)}<mesh position={[0, 0.48, -0.15]}><sphereGeometry args={[0.2, 12, 8]} /><Toon color={c.hair} /></mesh></>}
          {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.21, 0.08, 0.5]} scale={[ex, ey, 1]}><mesh><sphereGeometry args={[0.15, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh><mesh position={[0, 0, 0.11]}><sphereGeometry args={[0.075, 12, 8]} /><meshBasicMaterial color="#15151A" /></mesh><mesh position={[-0.03, 0.03, 0.17]}><sphereGeometry args={[0.022, 6, 4]} /><meshBasicMaterial color="#ffffff" /></mesh></group>)}
          {c.glasses && [-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.21, 0.08, 0.6]}><torusGeometry args={[0.19, 0.025, 6, 24]} /><meshBasicMaterial color="#1E1E24" /></mesh>)}
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.21, 0.32 + (eyes === 'wide' ? 0.06 : 0), 0.52]} rotation={[0, 0, sd * -brows * 0.35]}><boxGeometry args={[0.22, 0.05, 0.05]} /><meshBasicMaterial color={who === 'profe' ? '#BDBDBD' : '#3A1E10'} /></mesh>)}
          {c.mustache && <mesh position={[0, -0.14, 0.56]} scale={[1.6, 0.5, 0.6]}><sphereGeometry args={[0.1, 12, 8]} /><Toon color="#DADADA" /></mesh>}
          <mesh position={[0, -0.25, 0.55]} scale={[eyes === 'happy' ? 1.4 : 1, 0.25 + mouth * 1.3, 0.5]}><sphereGeometry args={[0.1, 14, 10]} /><meshBasicMaterial color="#5A1E26" /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.36, -0.12, 0.46]} scale={[1, 0.6, 0.4]}><sphereGeometry args={[0.1, 10, 8]} /><meshBasicMaterial color="#F08A9A" transparent opacity={0.6} /></mesh>)}
        </group>
      </group>
    </group>
  );
};

/** Personaje realista (Human) con el reparto de la serie. */
export const Toony = ({who = 'lucia', skin, ...p}) => <Real who={who} {...p} />;
export const ToonyHuman = ({who = 'lucia', skin, ...p}) => { const c = skin ? {...CAST[who], skin} : CAST[who]; return <Human c={c} who={who} {...p} />; };

/* ---------- espacio: Tierra ---------- */
const earthTex = () => noiseTex(1024, 512, (g, w, h) => {
  const R = rng(5); g.fillStyle = '#1B5FA8'; g.fillRect(0, 0, w, h);
  const blobs = [[0.18, 0.35, 0.12], [0.25, 0.62, 0.08], [0.52, 0.32, 0.1], [0.55, 0.6, 0.09], [0.72, 0.35, 0.16], [0.82, 0.7, 0.06], [0.42, 0.45, 0.05]];
  blobs.forEach(([x, y, r]) => { for (let i = 0; i < 60; i++) { g.fillStyle = ['#3E8E41', '#5A9A3E', '#C9B26A', '#2F7A3A'][Math.floor(R() * 4)]; g.beginPath(); g.ellipse((x + (R() - 0.5) * r * 1.6) * w, (y + (R() - 0.5) * r * 1.4) * h, r * w * (0.15 + R() * 0.3), r * h * (0.2 + R() * 0.35), R() * 3, 0, 7); g.fill(); } });
  g.fillStyle = '#F4F7FA'; g.fillRect(0, 0, w, h * 0.06); g.fillRect(0, h * 0.94, w, h * 0.06);
  for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(R() * w, R() * h, 20 + R() * 60, 4 + R() * 8, R() * 0.5, 0, 7); g.fill(); }
});
export const Earth = ({pos = [0, 0, 0], r = 10, spin = 0, tilt = 0.41, axis = false, bulge = 0, bulgeDir = 0}) => {
  const t = useMemo(earthTex, []); const gl = useMemo(() => glowTex('rgba(110,170,255,0.6)'), []);
  return (
    <group position={pos}>
      <sprite scale={[r * 3, r * 3, 1]}><spriteMaterial map={gl} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <group rotation={[0, 0, tilt]}>
        <mesh rotation={[0, spin, 0]}><sphereGeometry args={[r, 64, 48]} /><meshStandardMaterial map={t} roughness={0.8} /></mesh>
        {axis && <mesh><cylinderGeometry args={[r * 0.03, r * 0.03, r * 3, 8]} /><meshBasicMaterial color="#FFD43B" /></mesh>}
      </group>
      {bulge > 0 && <group rotation={[0, bulgeDir, 0]}><mesh scale={[1 + bulge, 1 - bulge * 0.3, 1 - bulge * 0.3]}><sphereGeometry args={[r * 1.02, 48, 32]} /><meshStandardMaterial color="#5EC8F2" emissive="#1E6FB0" emissiveIntensity={0.6} transparent opacity={0.6} roughness={0.2} /></mesh></group>}
    </group>
  );
};

/* ---------- playa nocturna con crías de tortuga ---------- */
export const Beach = ({light = 1, lost = 0}) => {
  const f = useCurrentFrame();
  const turtles = useMemo(() => { const R = rng(21); return Array.from({length: 14}).map(() => ({x: (R() - 0.5) * 8, z: 0.6 + R() * 2.4, a: R() * 6.28, sp: 0.6 + R() * 0.5})); }, []);
  return (
    <group>
      <ambientLight intensity={0.35 + 0.4 * light} color="#8aa0ff" />
      <directionalLight position={[0, 30, -80]} intensity={1.4 * light} color="#d0dcff" />
      <directionalLight position={[2, 6, 10]} intensity={0.5} color="#e8ecff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]}><planeGeometry args={[60, 14]} /><Toon color="#C9B48A" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -200]}><planeGeometry args={[900, 400]} /><meshStandardMaterial color="#0E2E50" emissive="#061A30" roughness={0.35} /></mesh>
      {light > 0.5 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -100]}><planeGeometry args={[4, 200]} /><meshBasicMaterial color="#c8d8ff" transparent opacity={0.22 * light} /></mesh>}
      {turtles.map((t, i) => { const tt = f / 30; const dir = lost > 0.5 ? t.a + Math.sin(tt * 2 + i) * 1.5 : Math.PI; const x = t.x + Math.sin(dir) * tt * 0.25 * t.sp * (lost > 0.5 ? 1 : 0.3); const z = t.z + Math.cos(dir) * tt * 0.6 * t.sp;
        return <group key={i} position={[x, 0.1, Math.max(-0.5, z)]} rotation={[0, dir, 0]}><mesh scale={[1, 0.45, 1.2]}><sphereGeometry args={[0.18, 12, 8]} /><Toon color="#3F6B3A" /></mesh><mesh position={[0, 0.02, 0.24]}><sphereGeometry args={[0.07, 8, 6]} /><Toon color="#6E9E5A" /></mesh>{[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.17, -0.02, 0.08 + Math.sin(f / 3 + i) * 0.04]} scale={[1.6, 0.3, 0.7]}><sphereGeometry args={[0.06, 6, 4]} /><Toon color="#6E9E5A" /></mesh>)}</group>; })}
    </group>
  );
};
