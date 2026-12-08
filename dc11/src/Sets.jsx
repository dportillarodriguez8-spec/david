import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {Stage, SkyDome} from '../../shared/3d/World';

/* ---------- estilo caricatura: sombreado por bandas + contorno en todo el decorado ---------- */
let _g;
export const grad = () => { if (_g) return _g; _g = new THREE.DataTexture(new Uint8Array([110, 110, 110, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat); _g.minFilter = _g.magFilter = THREE.NearestFilter; _g.needsUpdate = true; return _g; };
const OL = new THREE.MeshBasicMaterial({color: '#1B1420', side: THREE.BackSide});
OL.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * 0.018;'); };
OL.customProgramCacheKey = () => 'olstatic';
const swap = new WeakMap();
/** Convierte cada material estándar en material de caricatura y añade contorno a los objetos. */
const Toonify = () => {
  const {scene} = useThree();
  const list = [];
  scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.userData.ol) list.push(o); });
  list.forEach((o) => {
    const m = o.material;
    if (m && m.isMeshStandardMaterial) {
      let t = swap.get(m);
      if (!t) { t = new THREE.MeshToonMaterial({gradientMap: grad()}); swap.set(m, t); }
      t.color.copy(m.color); t.map = m.map; t.emissive.copy(m.emissive); t.side = m.side; t.transparent = m.transparent; t.opacity = m.opacity;
      o.userData.src = m; o.material = t;
    } else if (o.userData.src) { const t = swap.get(o.userData.src); if (t) t.color.copy(o.userData.src.color); }
    const g = o.geometry;
    if (!o.userData.olDone && g && !o.userData.noOl && !(o.material && (o.material.transparent || o.material.side === THREE.BackSide)) && !g.type.startsWith('Plane') && !g.type.startsWith('Circle')) {
      o.userData.olDone = true; const e = new THREE.Mesh(g, OL); e.userData.ol = true; e.castShadow = false; e.raycast = () => null; o.add(e);
    }
  });
  return null;
};
/** Escenario 3D en estilo dibujo animado. */
export const TStage = ({children, ...p}) => <Stage {...p}>{children}<Toonify /></Stage>;

const T = ({c, e}) => <meshStandardMaterial color={c} emissive={e || '#000000'} />;
const B = ({p, s, c, r, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><T c={c} e={e} /></mesh>;

/* ---------- luces ---------- */
export const DayLight = ({k = 1}) => (<>
  <hemisphereLight args={['#DDEBFF', '#6A5A48', 1.1 * k]} />
  <directionalLight position={[4, 9, 6]} intensity={2.2 * k} color="#FFF3DE" />
</>);
export const NightLight = ({k = 1}) => (<>
  <hemisphereLight args={['#6C7CC8', '#241C30', 0.9 * k]} />
  <directionalLight position={[-3, 7, 4]} intensity={1.0 * k} color="#A9B8FF" />
</>);

/* ---------- interior (pared del fondo con ventana, suelo de madera, cuadros) ---------- */
const Window = ({p, night, city}) => {
  const f = useCurrentFrame();
  return (
    <group position={p}>
      <mesh position={[0, 0, -0.04]}><planeGeometry args={[1.5, 1.3]} /><meshBasicMaterial color={night ? '#1E2A5A' : '#9FD4FF'} /></mesh>
      {night && <mesh position={[0.4, 0.3, -0.03]}><circleGeometry args={[0.13, 24]} /><meshBasicMaterial color="#FFF4C8" /></mesh>}
      {night && [[-0.5, 0.4], [-0.2, 0.15], [0.1, 0.45], [-0.45, -0.1]].map(([x, y], i) => <mesh key={i} position={[x, y, -0.03]}><circleGeometry args={[0.018, 6]} /><meshBasicMaterial color="#fff" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 9 + i))} transparent /></mesh>)}
      {city && [-0.55, -0.25, 0.05, 0.35, 0.6].map((x, i) => <mesh key={i} position={[x, -0.65 + (0.25 + (i * 37 % 5) * 0.08), -0.035]}><planeGeometry args={[0.26, 0.5 + (i * 37 % 5) * 0.16]} /><meshBasicMaterial color={night ? '#121836' : '#7A8CB4'} /></mesh>)}
      {!night && !city && [[-0.4, 0.35], [0.3, 0.25]].map(([x, y], i) => <mesh key={i} position={[x + Math.sin(f / 60 + i) * 0.05, y, -0.03]} scale={[1.6, 0.7, 1]}><circleGeometry args={[0.12, 16]} /><meshBasicMaterial color="#fff" /></mesh>)}
      <B p={[0, 0.7, 0]} s={[1.7, 0.1, 0.12]} c="#F4EFE6" /><B p={[0, -0.7, 0.04]} s={[1.8, 0.1, 0.2]} c="#F4EFE6" />
      <B p={[-0.8, 0, 0]} s={[0.1, 1.5, 0.12]} c="#F4EFE6" /><B p={[0.8, 0, 0]} s={[0.1, 1.5, 0.12]} c="#F4EFE6" />
      <B p={[0, 0, 0]} s={[0.05, 1.3, 0.06]} c="#F4EFE6" />
      <B p={[-1.05, 0.05, 0.08]} s={[0.35, 1.6, 0.05]} c={night ? '#5A4C7A' : '#E8A74A'} /><B p={[1.05, 0.05, 0.08]} s={[0.35, 1.6, 0.05]} c={night ? '#5A4C7A' : '#E8A74A'} />
    </group>
  );
};
const Frame = ({p, c, s = [0.5, 0.65]}) => (<group position={p}><B p={[0, 0, 0]} s={[s[0] + 0.08, s[1] + 0.08, 0.05]} c="#3A2A20" /><mesh position={[0, 0, 0.03]}><planeGeometry args={s} /><meshStandardMaterial color={c} /></mesh></group>);
const Plant = ({p}) => (<group position={p}><B p={[0, 0.25, 0]} s={[0.4, 0.5, 0.4]} c="#C46A3C" />{[[0, 0.85, 0, 0.32], [-0.18, 0.7, 0.05, 0.22], [0.18, 0.72, -0.05, 0.24]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[r, 12, 10]} /><T c="#4FA35A" /></mesh>)}</group>);
const Shelf = ({p}) => (<group position={p}><B p={[0, 0, 0]} s={[1.3, 0.07, 0.3]} c="#8A5A3A" />{['#E04A4A', '#3A7AD0', '#F2C230', '#4FA35A', '#8A5AC8'].map((c, i) => <B key={i} p={[-0.5 + i * 0.2, 0.2, 0]} s={[0.13, 0.34 - (i % 2) * 0.06, 0.24]} c={c} />)}</group>);
const Bed = ({p}) => (<group position={p}><B p={[0, 0.3, 0]} s={[1.6, 0.4, 2.6]} c="#7A5236" /><B p={[0, 0.6, 0]} s={[1.5, 0.22, 2.5]} c="#3F6FC0" /><B p={[0, 0.78, -0.95]} s={[1.1, 0.2, 0.5]} c="#F4F4F4" /><B p={[0, 0.9, -1.3]} s={[1.6, 1.2, 0.12]} c="#7A5236" /></group>);
const Sofa = ({p, c = '#C0503A'}) => (<group position={p}><B p={[0, 0.35, 0]} s={[2.2, 0.5, 0.9]} c={c} /><B p={[0, 0.85, -0.35]} s={[2.2, 0.7, 0.25]} c={c} /><B p={[-1.05, 0.6, 0]} s={[0.2, 0.55, 0.9]} c={c} /><B p={[1.05, 0.6, 0]} s={[0.2, 0.55, 0.9]} c={c} /></group>);

/** Habitación caricatura. kind: salon | cuarto | estudio | oficina. */
export const Room = ({night = false, wall = '#F2D7B0', floor = '#B07A4E', kind = 'salon', back = -2.4}) => (
  <group>
    {night ? <NightLight /> : <DayLight k={0.85} />}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><T c={floor} /></mesh>
    {Array.from({length: 13}).map((_, i) => <mesh key={i} position={[-6 + i, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.03, 14]} /><meshBasicMaterial color="#000" transparent opacity={0.12} /></mesh>)}
    <mesh position={[0, 2.5, back]} receiveShadow><planeGeometry args={[14, 5]} /><T c={wall} /></mesh>
    <B p={[0, 0.08, back + 0.03]} s={[14, 0.16, 0.06]} c="#FFFFFF" />
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 3.4, 2.5, back + 3]} rotation={[0, -sd * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[8, 5]} /><T c={wall} /></mesh>)}
    <Window p={[1.45, 2.4, back + 0.02]} night={night} city={kind === 'oficina'} />
    {kind === 'salon' && <><Frame p={[-1.3, 2.7, back + 0.03]} c="#F2A23A" /><Frame p={[-0.55, 2.55, back + 0.03]} c="#5EC8F2" s={[0.4, 0.4]} /><Plant p={[-2.4, 0, back + 0.5]} /></>}
    {kind === 'cuarto' && <><Frame p={[-1.2, 2.8, back + 0.03]} c="#E04A4A" s={[0.6, 0.85]} /><Frame p={[-0.4, 2.9, back + 0.03]} c="#26C281" s={[0.45, 0.6]} /><Bed p={[-2.0, 0, back + 1.4]} /></>}
    {kind === 'estudio' && <><Shelf p={[-1.1, 2.6, back + 0.16]} /><Shelf p={[-1.1, 2.0, back + 0.16]} /><Plant p={[2.6, 0, back + 0.5]} /></>}
    {kind === 'oficina' && <><Frame p={[-1.2, 2.6, back + 0.03]} c="#26C281" s={[0.9, 0.6]} /><Plant p={[-2.4, 0, back + 0.5]} /><Plant p={[2.7, 0, back + 0.5]} /></>}
    {kind === 'salon' && <Sofa p={[-2.3, 0, back + 0.7]} />}
  </group>
);

/* ---------- calle de día ---------- */
const Facade = ({x, w, h, c, door}) => (
  <group position={[x, 0, -3]}>
    <B p={[0, h / 2, 0]} s={[w, h, 1]} c={c} />
    <B p={[0, h + 0.1, 0.05]} s={[w + 0.15, 0.2, 1.1]} c="#5A4A4A" />
    {Array.from({length: Math.floor(h / 1.3) - 1}).map((_, r) => [-1, 1].map((sd) => <group key={r + ' ' + sd} position={[sd * w * 0.25, 2.2 + r * 1.3, 0.51]}><mesh><planeGeometry args={[0.55, 0.75]} /><meshBasicMaterial color="#8EC9F0" /></mesh><B p={[0, -0.42, 0.04]} s={[0.7, 0.08, 0.12]} c="#F4EFE6" /></group>))}
    {door && <B p={[0, 0.75, 0.5]} s={[0.8, 1.5, 0.06]} c="#5A3A2A" />}
  </group>
);
const Tree = ({p, s = 1}) => (<group position={p} scale={s}><B p={[0, 0.8, 0]} s={[0.22, 1.6, 0.22]} c="#7A5236" />{[[0, 2.1, 0, 0.75], [-0.45, 1.8, 0.1, 0.5], [0.45, 1.85, -0.1, 0.55]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[r, 14, 12]} /><T c="#4E9E4A" /></mesh>)}</group>);
export const Street = () => (
  <group>
    <SkyDome top="#5FA8E8" hor="#CDE8FF" />
    <DayLight />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 4]}><planeGeometry args={[60, 6]} /><T c="#5A5A66" /></mesh>
    {Array.from({length: 12}).map((_, i) => <mesh key={i} position={[-15 + i * 2.6, -0.11, 4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 0.12]} /><meshBasicMaterial color="#F4F4F4" /></mesh>)}
    <B p={[0, -0.06, -0.6]} s={[60, 0.12, 5.6]} c="#CFC6B8" />
    <B p={[0, -0.05, 2.3]} s={[60, 0.14, 0.2]} c="#9A9488" />
    {[['#E8A0A0', 2.6, 5.2], ['#F2D27A', 2.4, 6.4], ['#9EC8E8', 2.8, 4.6], ['#B8E0A8', 2.4, 5.8], ['#E8B88A', 2.6, 6.8], ['#C8A8E0', 2.5, 5.0], ['#F2A8C8', 2.7, 6.0]].map(([c, w, h], i) => <Facade key={i} x={-8 + i * 2.75} w={w} h={h} c={c} door={i % 2 === 0} />)}
    {[-5, 0.5, 6].map((x) => <Tree key={x} p={[x, 0, 1.6]} s={0.9} />)}
  </group>
);

/* ---------- casa con porche (fuera) ---------- */
const Rail = ({x0, x1, z}) => (<group>{Array.from({length: Math.round((x1 - x0) / 0.25) + 1}).map((_, i) => <B key={i} p={[x0 + i * 0.25, 0.75, z]} s={[0.05, 0.6, 0.05]} c="#FFFFFF" />)}<B p={[(x0 + x1) / 2, 1.08, z]} s={[x1 - x0 + 0.1, 0.07, 0.1]} c="#FFFFFF" /></group>);
/** Casa de madera con porche. El suelo del porche está en y = 0,45 y la fachada en z = -1,6. */
export const House = ({night = false, doorOpen = 0}) => (
  <group>
    <SkyDome top={night ? '#141A40' : '#5FA8E8'} hor={night ? '#3A3060' : '#FFE0B8'} />
    {night ? <NightLight /> : <DayLight />}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><circleGeometry args={[40, 48]} /><T c="#6DBA5A" /></mesh>
    {/* camino */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 4.5]} receiveShadow><planeGeometry args={[1.3, 7]} /><T c="#D8C8A8" /></mesh>
    {/* fachada */}
    <B p={[0, 2.4, -2.1]} s={[7.5, 4.8, 1]} c="#F2E2C2" />
    {Array.from({length: 14}).map((_, i) => <mesh key={i} position={[0, 0.3 + i * 0.32, -1.595]}><planeGeometry args={[7.5, 0.02]} /><meshBasicMaterial color="#000" transparent opacity={0.13} /></mesh>)}
    {/* tejado */}
    <mesh position={[0, 5.6, -2.1]} rotation={[0, Math.PI / 4, 0]} scale={[1, 0.6, 1]} castShadow><coneGeometry args={[5.6, 3, 4]} /><T c="#B84A3A" /></mesh>
    <B p={[0, 3.55, -0.45]} s={[6.2, 0.14, 2.6]} c="#8A4A3A" r={[0.12, 0, 0]} />
    {/* puerta y ventanas */}
    <B p={[0, 2.0, -1.58]} s={[1.3, 2.7, 0.05]} c="#FFFFFF" />
    <group position={[-0.55, 0.45, -1.52]} rotation={[0, -doorOpen * 1.5, 0]}><B p={[0.55, 1.15, 0]} s={[1.1, 2.3, 0.08]} c="#3F6FC0" /><mesh position={[0.95, 1.1, 0.06]}><sphereGeometry args={[0.05, 12, 8]} /><T c="#F2C230" /></mesh></group>
    {doorOpen > 0 && <mesh position={[0, 1.6, -1.6]}><planeGeometry args={[1.1, 2.3]} /><meshBasicMaterial color="#FFD9A0" /></mesh>}
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 2.2, 2.1, -1.57]}><mesh><planeGeometry args={[1.1, 1.2]} /><meshBasicMaterial color={night ? '#FFD27A' : '#8EC9F0'} /></mesh><B p={[0, 0, 0.02]} s={[0.05, 1.2, 0.04]} c="#FFFFFF" /><B p={[0, 0.65, 0.02]} s={[1.25, 0.1, 0.06]} c="#FFFFFF" /><B p={[0, -0.65, 0.04]} s={[1.3, 0.1, 0.14]} c="#FFFFFF" />{[-1, 1].map((s2) => <B key={s2} p={[s2 * 0.72, 0, 0.03]} s={[0.3, 1.25, 0.05]} c="#3F6FC0" />)}</group>)}
    {/* porche */}
    <B p={[0, 0.22, -0.4]} s={[6, 0.45, 2.4]} c="#A8764E" />
    <B p={[0, 0.15, 0.95]} s={[1.6, 0.3, 0.32]} c="#B8865E" /><B p={[0, 0.075, 1.25]} s={[1.6, 0.15, 0.32]} c="#B8865E" />
    {[-2.9, -0.95, 0.95, 2.9].map((x) => <B key={x} p={[x, 2.0, 0.65]} s={[0.16, 3.1, 0.16]} c="#FFFFFF" />)}
    <Rail x0={-2.85} x1={-1.0} z={0.65} /><Rail x0={1.0} x1={2.85} z={0.65} />
    {/* lámpara del porche */}
    <mesh position={[0.95, 3.0, -1.5]}><boxGeometry args={[0.18, 0.28, 0.18]} /><meshBasicMaterial color="#FFE6A0" /></mesh>
    {night && <pointLight position={[0.9, 2.9, -1.0]} intensity={6} distance={6} color="#FFC870" />}
    {/* banco del porche */}
    <group position={[-2.0, 0.45, -1.15]}><B p={[0, 0.42, 0]} s={[1.3, 0.08, 0.5]} c="#7A5236" /><B p={[0, 0.75, -0.22]} s={[1.3, 0.5, 0.06]} c="#7A5236" />{[-0.55, 0.55].map((x) => <B key={x} p={[x, 0.2, 0]} s={[0.07, 0.4, 0.45]} c="#7A5236" />)}</group>
    {/* jardín */}
    {[-4.5, 4.8].map((x) => <Tree key={x} p={[x, 0, -1.2]} s={1.3} />)}
    {[-2.4, -1.4, 1.4, 2.4].map((x, i) => <mesh key={x} position={[x, 0.25, 1.3]} castShadow><sphereGeometry args={[0.38, 12, 10]} /><T c={i % 2 ? '#3F8F45' : '#58A84E'} /></mesh>)}
    {[-2.6, -2.2, 2.2, 2.6].map((x, i) => <mesh key={x} position={[x, 0.55, 1.45]}><sphereGeometry args={[0.08, 8, 6]} /><T c={['#F0457A', '#FFD43B'][i % 2]} /></mesh>)}
    {/* valla blanca */}
    {Array.from({length: 26}).map((_, i) => { const x = -7 + i * 0.55; return Math.abs(x) < 0.8 ? null : <B key={i} p={[x, 0.45, 8]} s={[0.12, 0.9, 0.06]} c="#FFFFFF" />; })}
    {[-1, 1].map((sd) => <B key={sd} p={[sd * 4, 0.6, 8]} s={[6.4, 0.08, 0.06]} c="#FFFFFF" />)}
    {[-11, 11].map((x) => <B key={x} p={[x, 2.2, -4]} s={[5, 4.4, 4]} c={x < 0 ? '#C8E0F0' : '#F0D8C8'} />)}
  </group>
);

/* ---------- puerta abierta desde dentro, con el porche y el jardín al otro lado ---------- */
export const Outside = ({night = false}) => (
  <group>
    <SkyDome top={night ? '#141A40' : '#5FA8E8'} hor={night ? '#3A3060' : '#FFE0B8'} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, -10]}><planeGeometry args={[40, 16]} /><T c={night ? '#2E4A3A' : '#6DBA5A'} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -3.2]}><planeGeometry args={[5, 2.4]} /><T c="#A8764E" /></mesh>
    {[-1.6, 1.6].map((x) => <B key={x} p={[x, 1.6, -4.3]} s={[0.14, 3.2, 0.14]} c="#FFFFFF" />)}
    <Tree p={[-3.2, -0.45, -9]} s={1.4} /><Tree p={[3.6, -0.45, -11]} s={1.6} />
    {Array.from({length: 22}).map((_, i) => <B key={i} p={[-6 + i * 0.55, -0.05, -8]} s={[0.12, 0.8, 0.06]} c="#FFFFFF" />)}
    <B p={[-8, 1.8, -15]} s={[5, 4.5, 3]} c="#C8E0F0" /><B p={[6, 1.8, -16]} s={[5, 4.5, 3]} c="#F0D8C8" />
  </group>
);
