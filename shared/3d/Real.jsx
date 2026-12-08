import React, {useEffect, useMemo, useState} from 'react';
import {useCurrentFrame, delayRender, continueRender, cancelRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader.js';
import {clone as skClone} from 'three/examples/jsm/utils/SkeletonUtils.js';

/* ---------- carga de modelos (una vez por archivo, bloqueando el render hasta tenerlos) ---------- */
const cache = {};
export const loadGLB = (name) => {
  if (!cache[name]) cache[name] = new Promise((res, rej) => { const l = new GLTFLoader(); const d = new DRACOLoader(); d.setDecoderPath(staticFile('models/draco/')); d.setDecoderConfig({type: 'js'}); l.setDRACOLoader(d); l.load(staticFile('models/' + name), res, undefined, rej); });
  return cache[name];
};
export const useGLB = (name) => {
  const [g, setG] = useState(null);
  const [h] = useState(() => delayRender('modelo ' + name, {timeoutInMilliseconds: 120000}));
  useEffect(() => { loadGLB(name).then((x) => { setG(x); continueRender(h); }).catch((e) => cancelRender(e)); }, [name, h]);
  return g;
};

/* ---------- animaciones de captura de movimiento, adaptadas a todos los esqueletos (nombres sin prefijo) ---------- */
const strip = (n) => n.replace(/^mixamorig:?/, '');
const clipCache = new Map();
const clipsOf = (gltf) => {
  if (clipCache.has(gltf)) return clipCache.get(gltf);
  const out = {};
  gltf.animations.forEach((c) => {
    const tracks = c.tracks.filter((t) => t.name.endsWith('.quaternion')).map((t) => { const n = t.clone(); n.name = strip(n.name); return n; });
    out[c.name] = new THREE.AnimationClip(c.name, c.duration, tracks);
  });
  clipCache.set(gltf, out);
  return out;
};

/* ---------- reparto: modelo y tinte de ropa ---------- */
const MODELS = {
  hombre: {file: 'rpm_b.glb'},
  mujer: {file: 'rpm_f.glb'},
  senor: {file: 'readyplayer.me.glb'},
  mujer2: {file: 'Michelle.glb'},
};
export const REAL_CAST = {
  alex: {m: 'hombre'},
  cliente: {m: 'hombre', top: '#7FA8D8'},
  empleado: {m: 'hombre', top: '#E07070'},
  explorador: {m: 'hombre', top: '#D8C49A'},
  cuidador: {m: 'hombre', top: '#A8B88A'},
  nino: {m: 'hombre', top: '#FFE07A', s: 0.72},
  profe: {m: 'hombre', top: '#F4F4F4', hair: '#E8E8E8'},
  marta: {m: 'mujer', hair: '#8A5A3A'},
  lucia: {m: 'mujer', hair: '#C08050', top: '#D9507A'},
  arqueologa: {m: 'mujer', hair: '#6A4028', top: '#4A78B8'},
  padre: {m: 'hombre', top: '#7A4E36', hair: '#2E2018', pants: '#2F3A55', shoes: '#3A2A20', toon: true},
  padreViejo: {m: 'hombre', top: '#6A6658', hair: '#9A968E', flatHair: true, pants: '#4A4A50', shoes: '#3A2A20', toon: true},
  leoNino: {m: 'hombre', hair: '#4A3020', top: '#F2A23A', s: 0.6, beard: false, pants: '#3A5A9A', shoes: '#E04A4A', toon: true},
  leoTeen: {m: 'hombre', hair: '#4A3020', top: '#3E8E5A', s: 0.86, beard: false, pants: '#2F3A55', shoes: '#F4F4F4', toon: true},
  leoJoven: {m: 'hombre', hair: '#4A3020', top: '#3A6EA5', pants: '#2F3A55', shoes: '#F4F4F4', toon: true},
  leoRico: {m: 'hombre', hair: '#4A3020', top: '#22222A', pants: '#3A3A46', shoes: '#18181C', toon: true},
  madre: {m: 'mujer', hair: '#4A2E22', top: '#C0607E', toon: true},
};
/* ---------- modo caricatura: sombreado por bandas y contorno negro ---------- */
let _grad;
const toonGrad = () => { if (_grad) return _grad; _grad = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat); _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true; return _grad; };
const outlineMat = (w) => { const m = new THREE.MeshBasicMaterial({color: '#1B1420', side: THREE.BackSide}); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n transformed += normalize(objectNormal) * ' + w.toFixed(4) + ';'); }; m.customProgramCacheKey = () => 'ol' + w; return m; };
const toonify = (o, cast) => {
  const old = o.material; const eye = /Eye|Teeth/.test(o.name);
  const m = new THREE.MeshToonMaterial({color: old.color, map: old.map, gradientMap: toonGrad(), side: THREE.DoubleSide});
  if (/Head|Body/.test(o.name)) m.color = new THREE.Color(cast.skinTint || '#FFE2CC').multiply(old.color);
  if (/Outfit_Bottom/.test(o.name) && cast.pants) { m.map = null; m.color = new THREE.Color(cast.pants); }
  if (/Footwear/.test(o.name) && cast.shoes) { m.map = null; m.color = new THREE.Color(cast.shoes); }
  if (eye) { o.material = old; return; }
  o.material = m;
  if (!o.isSkinnedMesh) return;
  const ol = new THREE.SkinnedMesh(o.geometry, outlineMat(/Hair/.test(o.name) ? 0.006 : 0.0045));
  ol.bind(o.skeleton, o.bindMatrix); ol.morphTargetInfluences = o.morphTargetInfluences; ol.morphTargetDictionary = o.morphTargetDictionary;
  ol.frustumCulled = false; ol.castShadow = false; o.parent.add(ol);
};
/* anim → [archivo, clip] */
const ANIMS = {
  idle: ['rpm_anims.glb', 'Idle'], talk: ['rpm_anims.glb', 'Talking_0'], talk1: ['rpm_anims.glb', 'Talking_1'], talk2: ['rpm_anims.glb', 'Talking_2'],
  laugh: ['rpm_anims.glb', 'Laughing'], angry: ['rpm_anims.glb', 'Angry'], scared: ['rpm_anims.glb', 'Terrified'], cry: ['rpm_anims.glb', 'Crying'], dance: ['rpm_anims.glb', 'Rumba'],
};

const V = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), PQ = new THREE.Quaternion();
/** Gira un hueso alrededor de un eje expresado en coordenadas del personaje. */
const rotBone = (bone, root, axis, ang) => {
  if (!bone || !ang) return;
  bone.parent.getWorldQuaternion(PQ);
  root.getWorldQuaternion(Q2);
  V.copy(axis).applyQuaternion(Q2);          // eje en mundo
  V.applyQuaternion(PQ.clone().invert());    // eje en espacio del padre
  Q.setFromAxisAngle(V.normalize(), ang);
  bone.quaternion.premultiply(Q);
  bone.updateMatrixWorld(true);
};
const AX = {x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1)};
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);

/**
 * Persona realista (malla escaneada con texturas, esqueleto y captura de movimiento).
 * Misma interfaz que el personaje anterior: mouth 0–1, eyes open|wide|happy|closed, arms [izq, der] en grados
 * (0 abajo, 180 arriba), look (giro de cabeza), tilt, bounce, phone, lying, s.
 * Extra: anim = idle|walk|run|agree|headShake|sad, talk (gesticula al hablar; por defecto si mouth > 0).
 * Altura ≈ 2,7 unidades como el anterior (cabeza en y ≈ 2,4).
 */
export const Real = ({who = 'alex', pos = [0, 0, 0], rotY = 0, s = 1, mouth = 0, eyes = 'open', brows = 0, arms = [10, 10], look = 0, tilt = 0, bounce = 0, phone = false, lying = 0, anim, talk, speed = 1, xray = false, headphones = false}) => {
  const f = useCurrentFrame();
  const cast = REAL_CAST[who] || REAL_CAST.alex;
  const M = MODELS[cast.m];
  const g = useGLB(M.file);
  const A1 = useGLB('rpm_anims.glb');
  const rig = useMemo(() => {
    if (!g || !A1) return null;
    const root = skClone(g.scene);
    const bones = {}; const morphs = []; const toonMeshes = [];
    root.traverse((o) => {
      if (o.isBone) { o.name = strip(o.name); bones[o.name] = o; }
      if (o.isMesh) {
        o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
        o.material = xray ? new THREE.MeshPhysicalMaterial({color: '#BFE6FF', emissive: '#4A90C8', emissiveIntensity: 0.25, roughness: 0.2, transparent: true, opacity: /Eye|Teeth/.test(o.name) ? 0 : 0.17, depthWrite: false, side: THREE.FrontSide}) : o.material.clone();
        if (xray) { o.castShadow = false; o.renderOrder = 5; } else o.material.side = THREE.DoubleSide; // permite reflejos con escala negativa
        o.material.envMapIntensity = 0.9;
        if (o.material.map) o.material.map.anisotropy = 8;
        if (!xray && cast.m === 'hombre' && /Outfit_Top/.test(o.name)) { o.material.map = null; o.material.color.set(cast.top || '#26324F'); o.material.roughness = 0.9; }
        else if (!xray && cast.m === 'mujer' && /Outfit_Top/.test(o.name)) { o.material.map = null; o.material.color.set(cast.top || '#2F8F88'); o.material.roughness = 0.85; o.material.metalness = 0; }
        else if (!xray && cast.m === 'mujer' && /Outfit_Bottom/.test(o.name)) { o.material.map = null; o.material.color.set('#2E3A55'); o.material.roughness = 0.9; o.material.metalness = 0; }
        else if (!xray && cast.top && /Outfit_Top/.test(o.name)) o.material.color.set(cast.top);
        if (cast.hair && /Hair|Beard/.test(o.name)) { if (cast.flatHair) o.material.map = null; o.material.color.set(cast.hair); }
        if (cast.beard === false && /Beard/.test(o.name)) o.visible = false;
        if (o.morphTargetDictionary) morphs.push(o);
        if (cast.toon && !xray) toonMeshes.push(o);
      }
    });
    toonMeshes.forEach((o) => toonify(o, cast));
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root); const hgt = box.max.y - box.min.y;
    const k = 2.7 / (hgt > 0.5 ? hgt : 1.75);
    const mixer = new THREE.AnimationMixer(root);
    const acts = {};
    Object.entries(ANIMS).forEach(([n, [file, clip]]) => { const c = clipsOf(A1)[clip]; if (c) { acts[n] = mixer.clipAction(c); acts[n].play(); acts[n].setEffectiveWeight(0); } });
    return {root, bones, morphs, mixer, acts, k};
  }, [g, A1, who, xray]);

  if (!rig) return null;
  const {root, bones, morphs, mixer, acts, k} = rig;
  const off = hash(who + pos.join()) * 0.37;
  const t = f / 30 * speed + off;
  const speaking = talk ?? mouth > 0.05;
  const walking = anim === 'walk' || anim === 'run';
  const cur = walking ? 'idle' : anim || (speaking ? ['talk', 'talk1', 'talk2'][Math.floor((t + off) / 6) % 3] : 'idle');
  Object.entries(acts).forEach(([n, ac]) => { ac.setEffectiveWeight(n === cur ? 1 : 0); ac.time = t % ac.getClip().duration; });
  mixer.update(0);
  root.updateMatrixWorld(true);

  // brazos levantados (0 abajo, 180 arriba) por encima de la animación
  [[-1, 'Left', arms[0]], [1, 'Right', arms[1]]].forEach(([sd, side, deg]) => {
    const up = Math.max(0, deg - 15) * Math.PI / 180;
    if (up > 0) {
      rotBone(bones[side + 'Arm'], root, AX.z, -sd * up * 0.95);
      rotBone(bones[side + 'Arm'], root, AX.x, -up * 0.2);
      rotBone(bones[side + 'ForeArm'], root, AX.z, -sd * Math.min(0.5, up * 0.2));
    }
  });
  if (walking) { // paso procedural sobre la postura de reposo
    const run = anim === 'run' ? 1.7 : 1; const ph = t * (anim === 'run' ? 9 : 6.2);
    [['Left', 1], ['Right', -1]].forEach(([sd, k2]) => {
      const sw = Math.sin(ph) * k2;
      rotBone(bones[sd + 'UpLeg'], root, AX.x, -sw * 0.45 * run);
      rotBone(bones[sd + 'Leg'], root, AX.x, Math.max(0, -Math.cos(ph) * k2) * 0.9 * run);
      rotBone(bones[sd + 'Arm'], root, AX.x, sw * 0.35 * run);
      rotBone(bones[sd + 'ForeArm'], root, AX.x, -0.25 * run);
    });
    rotBone(bones.Spine, root, AX.y, Math.sin(ph) * 0.06);
    root.updateMatrixWorld(true);
  }
  rotBone(bones.Neck, root, AX.y, look * 0.5);
  rotBone(bones.Head, root, AX.y, look * 0.5);
  if (eyes === 'wide') rotBone(bones.Head, root, AX.x, -0.06);

  // cara: vocalización sincronizada con la voz, parpadeo, expresiones
  const blinkP = (f + hash(who) * 13) % 97; const blink = blinkP < 3 ? 1 - Math.abs(blinkP - 1.5) / 1.5 : 0;
  const open = Math.min(1, mouth * 1.1);
  const vow = Math.floor(f / 3 + off) % 4; // variación de vocales para que la boca no sea un simple abre/cierra
  const V_ = {viseme_aa: open * (vow === 0 ? 1 : 0.55), viseme_O: open * (vow === 1 ? 0.8 : 0), viseme_E: open * (vow === 2 ? 0.8 : 0.1), viseme_I: open * (vow === 3 ? 0.6 : 0)};
  const happy = eyes === 'happy', wide = eyes === 'wide', closed = eyes === 'closed';
  const set = {
    ...V_, mouthOpen: open, jawOpen: open * 0.35,
    mouthSmile: happy ? 0.8 : 0.12, mouthSmileLeft: happy ? 0.75 : 0.1, mouthSmileRight: happy ? 0.75 : 0.1,
    eyeBlinkLeft: closed ? 1 : happy ? 0.35 : blink, eyeBlinkRight: closed ? 1 : happy ? 0.35 : blink,
    eyeWideLeft: wide ? 0.9 : 0, eyeWideRight: wide ? 0.9 : 0,
    browInnerUp: wide ? 0.9 : brows < -0.3 ? 0.7 : speaking ? 0.2 + 0.2 * Math.max(0, Math.sin(t * 3)) : 0,
    browOuterUpLeft: wide ? 0.7 : 0, browOuterUpRight: wide ? 0.7 : 0,
    browDownLeft: brows > 0.3 ? brows : 0, browDownRight: brows > 0.3 ? brows : 0,
    mouthFrownLeft: brows < -0.3 ? 0.6 : 0, mouthFrownRight: brows < -0.3 ? 0.6 : 0,
    cheekSquintLeft: happy ? 0.5 : 0, cheekSquintRight: happy ? 0.5 : 0,
  };
  morphs.forEach((o) => { const d = o.morphTargetDictionary, inf = o.morphTargetInfluences; for (const n in set) if (d[n] !== undefined) inf[d[n]] = set[n]; });

  return (
    <group position={pos} rotation={[lying, rotY, 0]} scale={s * (cast.s || 1)}>
      <group position={[0, bounce, 0]} rotation={[0, 0, tilt]}>
        <group scale={k}><primitive object={root} /></group>
        {phone && bones.RightHand && <Phone hand={bones.RightHand} />}
        {headphones && bones.Head && <Cans head={bones.Head} />}
      </group>
    </group>
  );
};

const Cans = ({head}) => {
  const m = useMemo(() => {
    const g = new THREE.Group(); const dark = new THREE.MeshStandardMaterial({color: '#18181C', roughness: 0.35, metalness: 0.5}); const red = new THREE.MeshStandardMaterial({color: '#D8262E', roughness: 0.4});
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.009, 10, 40, Math.PI), dark); band.position.y = 0.1; g.add(band);
    [-1, 1].forEach((sd) => { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 28), red); cup.rotation.z = Math.PI / 2; cup.position.set(sd * 0.092, 0.085, 0.0); g.add(cup); const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 24), dark); pad.rotation.z = Math.PI / 2; pad.position.set(sd * 0.075, 0.085, 0); g.add(pad); });
    return g;
  }, []);
  useEffect(() => { head.add(m); return () => { head.remove(m); }; }, [head, m]);
  return null;
};

const Phone = ({hand}) => {
  const m = useMemo(() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.01), new THREE.MeshStandardMaterial({color: '#1A1A20', roughness: 0.3, metalness: 0.4})); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.138), new THREE.MeshBasicMaterial({color: '#3A6EA5'})); sc.position.z = 0.0055; g.add(b, sc); g.position.set(0, 0.1, 0.03); return g; }, []);
  useEffect(() => { hand.add(m); return () => { hand.remove(m); }; }, [hand, m]);
  return null;
};

/* ---------- fondo fotográfico (HDRI): ilumina y rodea la escena como un lugar real ---------- */
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {useThree} from '@react-three/fiber';
const hdrCache = {};
const loadHDR = (name) => { if (!hdrCache[name]) hdrCache[name] = new Promise((res, rej) => new RGBELoader().load(staticFile('models/' + name), (t) => { t.mapping = THREE.EquirectangularReflectionMapping; res(t); }, undefined, rej)); return hdrCache[name]; };
/** Lugar real de fondo. blur 0–1 (desenfoque tipo cámara), rot giro del fondo, light intensidad de su luz. */
export const Place = ({hdr = 'venice_sunset_1k.hdr', blur = 0.06, rot = 0, light = 1, bg = 1}) => {
  const {scene} = useThree();
  const [t, setT] = useState(null);
  const [h] = useState(() => delayRender('hdr ' + hdr, {timeoutInMilliseconds: 120000}));
  useEffect(() => { loadHDR(hdr).then((x) => { setT(x); continueRender(h); }).catch((e) => cancelRender(e)); }, [hdr, h]);
  scene.userData.place = true;
  if (t) {
    scene.background = t; scene.environment = t;
    scene.backgroundBlurriness = blur; scene.backgroundIntensity = bg; scene.environmentIntensity = light;
    scene.backgroundRotation = new THREE.Euler(0, rot, 0); scene.environmentRotation = new THREE.Euler(0, rot, 0);
  }
  return null;
};
/** Suelo invisible que solo recibe la sombra (para integrar personajes en el fondo fotográfico). */
export const ShadowFloor = ({y = 0, op = 0.35, size = 40}) => <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow><planeGeometry args={[size, size]} /><shadowMaterial opacity={op} /></mesh>;

/** Piso real (salón luminoso) como decorado completo: fondo, luz y sombra. */
export const Apartment = ({rot = 0.6, bg = 0.8, light = 0.85}) => (
  <group>
    <Place hdr="lebombo_1k.hdr" rot={rot} blur={0.07} bg={bg} light={light} />
    <ShadowFloor op={0.4} />
    <directionalLight position={[3, 7, 5]} intensity={1.1} color="#FFEBD6" />
  </group>
);
