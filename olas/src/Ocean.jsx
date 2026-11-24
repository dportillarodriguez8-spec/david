import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

/* Océano 3D: suma de ondas de Gerstner en el vertex shader (las partículas giran en círculos, como en el mar real),
   reflejo del cielo por Fresnel, brillo del sol, espuma en las crestas y una «ola gigante» opcional que avanza. */
const VS = `
uniform float uTime; uniform float uAmp; uniform float uBig; uniform float uBigZ; uniform float uShoal;
varying vec3 vPos; varying vec3 vN; varying float vFoam; varying float vBig;
vec3 gerstner(vec2 p, vec2 d, float A, float L, float Q, inout vec3 T, inout vec3 B){
  float k = 6.2831853 / L; float c = sqrt(9.8 / k); float f = k * (dot(d, p) - c * uTime);
  T += vec3(-d.x*d.x*Q*sin(f), d.x*A*k*cos(f), -d.x*d.y*Q*sin(f));
  B += vec3(-d.x*d.y*Q*sin(f), d.y*A*k*cos(f), -d.y*d.y*Q*sin(f));
  return vec3(d.x * Q / k * cos(f), A * sin(f), d.y * Q / k * cos(f));
}
void main(){
  vec3 p = position.xzy; p.z = -p.z; vec2 xz = vec2(p.x, p.z);
  vec3 T = vec3(1.,0.,0.); vec3 B = vec3(0.,0.,1.);
  vec3 o = vec3(0.);
  o += gerstner(xz, normalize(vec2(0.2, 1.0)), 0.55*uAmp, 22., 0.55, T, B);
  o += gerstner(xz, normalize(vec2(-0.4, 1.0)), 0.30*uAmp, 11., 0.5, T, B);
  o += gerstner(xz, normalize(vec2(0.7, 0.8)), 0.16*uAmp, 6.5, 0.45, T, B);
  o += gerstner(xz, normalize(vec2(-0.9, 0.5)), 0.08*uAmp, 3.4, 0.4, T, B);
  // ola gigante: perfil asimétrico (frente empinado hacia +z, espalda larga) que avanza hacia la cámara
  float dz = p.z - uBigZ; float w = dz > 0.0 ? 9.0 + 6.0*uShoal : 34.0;
  float g = exp(-(dz*dz)/(w*w)); float big = uBig * g * (1.0 + 0.12*sin(p.x*0.07 + uTime*0.3));
  float dh = uBig * g * (-2.0*dz/(w*w));
  float r = big / max(uBig, 0.01);
  p += o; p.y += big; p.z += uBig * 0.28 * smoothstep(0.75, 1.0, r);
  vec3 n = normalize(cross(B, T));
  n = normalize(vec3(n.x, n.y, n.z - dh));
  vBig = r * step(0.01, uBig);
  vFoam = smoothstep(0.6, 1.25, o.y / max(uAmp, 0.01)) + smoothstep(0.86, 0.98, r) * step(0.01, uBig);
  vPos = p; vN = n;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FS = `
uniform vec3 uSun; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSkyTop; uniform vec3 uSkyHor; uniform vec3 uCam; uniform float uUnder;
varying vec3 vPos; varying vec3 vN; varying float vFoam; varying float vBig;
void main(){
  vec3 n = normalize(vN); vec3 v = normalize(uCam - vPos);
  if (uUnder > 0.5) { n = -n; }
  float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0) * 0.9 + 0.06;
  vec3 r = reflect(-v, n);
  vec3 sky = mix(uSkyHor, uSkyTop, clamp(r.y * 1.6, 0.0, 1.0));
  float sss = pow(max(dot(v, -uSun), 0.0), 3.0) * max(vPos.y, 0.0) * 0.25;
  vec3 water = mix(uDeep, uShallow, clamp((vPos.y - vBig * 10.0) * 0.18 + 0.3, 0.0, 1.0));
  water = mix(water, uShallow * 0.85 + vec3(0.0, 0.03, 0.02), smoothstep(0.35, 0.85, vBig) * 0.6) + uShallow * sss * 0.5;
  vec3 col = mix(water, sky, fres);
  float spec = pow(max(dot(r, uSun), 0.0), 220.0) * 3.0 + pow(max(dot(r, uSun), 0.0), 18.0) * 0.25;
  col += vec3(1.0, 0.9, 0.7) * spec;
  col = mix(col, vec3(0.95, 0.97, 1.0), clamp(vFoam, 0.0, 1.0) * 0.85);
  float d = length(uCam - vPos);
  vec3 fogc = uUnder > 0.5 ? vec3(0.02, 0.18, 0.26) : uSkyHor;
  col = mix(col, fogc, 1.0 - exp(-d * (uUnder > 0.5 ? 0.06 : 0.0045)));
  if (uUnder > 0.5) col = mix(col, vec3(0.55, 0.85, 0.95), pow(max(dot(-v, n), 0.0), 2.0) * 0.4);
  gl_FragColor = vec4(col, 1.0);
}`;

const SKY_VS = `varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position,1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
const SKY_FS = `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSun; uniform vec3 uCam; varying vec3 vW;
void main(){ vec3 d = normalize(vW - uCam); float h = clamp(d.y, -0.2, 1.0);
  vec3 c = mix(uHor, uTop, pow(max(h, 0.0), 0.55));
  float s = max(dot(d, uSun), 0.0); c += vec3(1.0, 0.75, 0.45) * pow(s, 8.0) * 0.6 + vec3(1.0, 0.95, 0.85) * pow(s, 600.0) * 4.0;
  float cl = smoothstep(0.55, 0.9, sin(d.x * 9.0 + d.z * 3.0) * sin(d.z * 7.0 - d.x * 2.0) * 0.5 + 0.5) * smoothstep(0.02, 0.25, h) * 0.35;
  c = mix(c, vec3(1.0, 0.92, 0.85), cl);
  gl_FragColor = vec4(c, 1.0); }`;

const V = (a) => new THREE.Vector3(...a);
const PRESET = {
  day: {top: [0.18, 0.42, 0.78], hor: [0.78, 0.86, 0.92], sun: [0.3, 0.35, -0.88], deep: [0.0, 0.12, 0.22], shallow: [0.05, 0.45, 0.52]},
  dusk: {top: [0.16, 0.22, 0.45], hor: [0.98, 0.62, 0.38], sun: [0.1, 0.12, -0.99], deep: [0.02, 0.08, 0.16], shallow: [0.1, 0.38, 0.45]},
  storm: {top: [0.22, 0.26, 0.32], hor: [0.55, 0.6, 0.65], sun: [0.2, 0.5, -0.84], deep: [0.01, 0.07, 0.12], shallow: [0.06, 0.3, 0.36]},
};

const Scene = ({cam, look, amp, big, bigZ, shoal, preset, under, fov}) => {
  const f = useCurrentFrame();
  const {camera} = useThree();
  const P = PRESET[preset];
  camera.position.set(...cam); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(...look);
  const geo = useMemo(() => new THREE.PlaneGeometry(260, 260, 260, 260), []);
  const sun = V(P.sun).normalize();
  const u = {
    uTime: {value: f / 30}, uAmp: {value: amp}, uBig: {value: big}, uBigZ: {value: bigZ}, uShoal: {value: shoal},
    uSun: {value: sun}, uDeep: {value: V(P.deep)}, uShallow: {value: V(P.shallow)}, uSkyTop: {value: V(P.top)}, uSkyHor: {value: V(P.hor)},
    uCam: {value: V(cam)}, uUnder: {value: under ? 1 : 0},
  };
  const su = {uTop: {value: V(P.top)}, uHor: {value: V(P.hor)}, uSun: {value: sun}, uCam: {value: V(cam)}};
  return (
    <>
      {!under && <mesh scale={600}><sphereGeometry args={[1, 32, 16]} /><shaderMaterial side={THREE.BackSide} vertexShader={SKY_VS} fragmentShader={SKY_FS} uniforms={su} /></mesh>}
      <mesh geometry={geo}><shaderMaterial vertexShader={VS} fragmentShader={FS} uniforms={u} side={THREE.DoubleSide} /></mesh>
    </>
  );
};

/** Plano de océano 3D. cam/look en metros; amp = altura del oleaje; big = altura de la ola gigante y bigZ su posición. */
export const Ocean = ({cam = [0, 3, 10], look = [0, 1, -40], amp = 1, big = 0, bigZ = -150, shoal = 0, preset = 'day', under = false, fov = 55, children}) => (
  <ThreeCanvas width={540} height={960} style={{position: 'absolute', left: 0, top: 0, transform: 'scale(2)', transformOrigin: '0 0', background: under ? '#04303F' : '#9cc'}} gl={{antialias: true}}>
    <Scene cam={cam} look={look} amp={amp} big={big} bigZ={bigZ} shoal={shoal} preset={preset} under={under} fov={fov} />
    {children}
  </ThreeCanvas>
);
