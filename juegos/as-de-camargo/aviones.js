'use strict';
// Modelos (morro hacia -Z) y efectos
function loft(sec, n = 18) {
  const P = [], I = [];
  for (const [z, x, y, w, h, p = 2] of sec) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2 / p;
    P.push(x + Math.sign(c) * Math.pow(Math.abs(c), e) * w, y + Math.sign(s) * Math.pow(Math.abs(s), e) * h, z); }
  for (let j = 0; j < sec.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function placa(pts, t = .14) { // contorno en planta [x,z]
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), { depth: t, bevelEnabled: true, bevelThickness: t * .5, bevelSize: t * .6, bevelSegments: 1 });
  g.translate(0, 0, -t / 2); g.rotateX(Math.PI / 2); return g;
}
const espejo = pts => pts.map(p => [-p[0], p[1]]).reverse();
let TEX_SUAVE;
function texSuave() { if (TEX_SUAVE) return TEX_SUAVE; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return TEX_SUAVE = new THREE.CanvasTexture(c); }
function brillo(color, s) { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: texSuave(), color, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); o.scale.setScalar(s); return o; }
function llama(r, l) {
  const g = new THREE.CylinderGeometry(r * .15, r, l, 14, 6, true); g.rotateX(Math.PI / 2); g.translate(0, 0, l / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, t: Mundo.tiempo, l: { value: l } },
    vertexShader: 'varying float z;uniform float l;void main(){z=position.z/l;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float z;uniform float k,t;void main(){float d=.6+.4*cos(z*38.);float a=pow(1.-z,1.7)*k;gl_FragColor=vec4(mix(vec3(.55,.6,1.3),vec3(1.6,.6,.18),smoothstep(0.,.45,z))*a*d*(.85+.15*sin(t*90.)),1.);}' })); return m;
}
function crearCaza() {
  const g = new THREE.Group(), M = (c, r = .42, m = .35) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: Mundo.entorno, envMapIntensity: 1.1, side: THREE.DoubleSide });
  const gris = M(0x9fa8b4), osc = M(0x6d7682), azul = M(0x14284a, .35), nar = M(0xf0702a), metal = M(0x3a3835, .35, .9), vidrio = M(0x2a2414, .06, .95), blanco = M(0xe9e7e2);
  const a = (geo, mat, p = g) => { const o = new THREE.Mesh(geo, mat); p.add(o); return o; };
  a(loft([[-10, 0, .1, .03, .03], [-9.2, 0, .13, .24, .24], [-8, 0, .2, .47, .48], [-6.4, 0, .28, .68, .74], [-4.6, 0, .34, .8, .95], [-2.4, 0, .36, .88, 1.02, 2.3], [0, 0, .36, 1.05, .86, 2.4], [3, 0, .32, 1.15, .55, 2.4], [6.5, 0, .3, .95, .24, 2.4], [9, 0, .3, .7, .06, 2.4]]), gris);
  a(loft([[-10.02, 0, .1, .02, .02], [-9.2, 0, .13, .246, .246], [-8.3, 0, .185, .425, .43]]), osc); // radomo
  a(loft([[-6.9, 0, .8, .05, .05], [-6.1, 0, .98, .42, .42], [-5, 0, 1.12, .54, .58], [-3.7, 0, 1.12, .54, .56], [-2.3, 0, 1.02, .4, .36], [-1.2, 0, .95, .1, .1]]), vidrio);
  for (const z of [-5.6, -4.2]) a(loft([[z - .05, 0, 1.12, .55, .585], [z + .05, 0, 1.12, .55, .585]]), osc);
  for (const s of [-1, 1]) {
    a(loft([[-2.6, s * 1.75, -.12, .55, .72, 8], [-1.6, s * 1.75, -.12, .6, .76, 8], [2, s * 1.75, -.1, .72, .74, 5], [5.5, s * 1.75, 0, .74, .72, 3], [8, s * 1.75, .05, .66, .66]]), gris);
    const bo = a(new THREE.PlaneGeometry(1.0, 1.32), new THREE.MeshBasicMaterial({ color: 0x08090c, side: THREE.DoubleSide })); bo.position.set(s * 1.75, -.12, -2.61);
    a(loft([[8, s * 1.75, .05, .67, .67], [9.3, s * 1.75, .05, .52, .52]]), metal);
    const di = a(new THREE.CircleGeometry(.5, 18), new THREE.MeshBasicMaterial({ color: 0xff7a30, side: THREE.DoubleSide, fog: false })); di.position.set(s * 1.75, .05, 9.0);
    const f = llama(.5, 7); f.position.set(s * 1.75, .05, 9.1); g.add(f); const b = brillo(0xff8a40, 4); b.position.set(s * 1.75, .05, 9.8); g.add(b);
    (g.fuego = g.fuego || []).push([f, b]);
    const X = q => s > 0 ? q : espejo(q);
    a(placa(X([[.7, -4.6], [2.5, -1.0], [3.1, 1.2], [3.0, 3.4], [.7, 4.2]]), .26), gris).position.y = .42;
    const piv = new THREE.Group(); piv.position.set(s * 2.55, .44, .9); g.add(piv);
    a(placa(X([[-.3, -1.35], [1, -1.25], [7.3, 1.15], [7.35, 2.05], [1, 1.95], [-.3, 1.7]]), .16), gris, piv); a(placa(X([[5.9, .68], [7.32, 1.2], [7.36, 2.08], [5.9, 2.04]]), .19), azul, piv);
    (g.alas = g.alas || []).push([piv, s]); const pt = new THREE.Object3D(); pt.position.set(s * 7.3, 0, 1.9); piv.add(pt); (g.puntas = g.puntas || []).push(pt);
    a(placa(X([[2.1, 5.6], [4.9, 7.9], [4.95, 9.0], [2.3, 8.7]]), .12), gris).position.y = .1;
    const der = new THREE.Group(); der.position.set(s * 1.8, .55, 0); der.rotation.z = s * (Math.PI / 2 - .09) + (s > 0 ? 0 : Math.PI); g.add(der);
    const D = s > 0 ? [[0, 4.7], [3.0, 7.2], [3.0, 8.6], [0, 8.5]] : [[0, 4.7], [3.0, 7.2], [3.0, 8.6], [0, 8.5]];
    a(placa(D, .12), azul, der); a(placa([[1.7, 6.1], [2.2, 6.52], [2.2, 8.58], [1.7, 8.56]], .17), nar, der);
    const mi = a(loft([[-2.2, 0, 0, .02, .02], [-1.8, 0, 0, .13, .13], [1.6, 0, 0, .13, .13]], 10), blanco); mi.position.set(s * 2.75, -.35, 1.2);
    const lu = brillo(s > 0 ? 0x40ff70 : 0xff3020, 1.3); lu.position.copy(pt.position); piv.add(lu);
  }
  g.tren = new THREE.Group(); for (const [x, z] of [[0, -5.5], [-1.8, 2.5], [1.8, 2.5]]) { const p = a(new THREE.CylinderGeometry(.1, .1, 1.9), blanco, g.tren); p.position.set(x, -1.2, z); const r = a(new THREE.CylinderGeometry(.45, .45, .35, 14), metal, g.tren); r.rotation.z = Math.PI / 2; r.position.set(x, -1.95, z); } g.add(g.tren);
  g.postura = (vel, post, tren, dt) => {
    const fl = clamp((vel - 190) / 150, 0, 1); g.flecha = lerp(g.flecha || 0, fl, 1 - Math.exp(-dt * 2)); for (const [p, s] of g.alas) p.rotation.y = -s * g.flecha * .82;
    g.k = lerp(g.k || 0, post ? 1 : .16, 1 - Math.exp(-dt * 7)); for (const [f, b] of g.fuego) { f.material.uniforms.k.value = g.k * 1.5; f.scale.set(1, 1, .35 + g.k * azar(.9, 1.1)); b.material.opacity = .2 + g.k * .7; b.scale.setScalar(2 + g.k * 3.4); } g.tren.visible = tren;
  }; g.postura(200, 0, false, 1); return g;
}
function crearBandido(as) {
  const g = new THREE.Group(), M = (c, r = .4, m = .4) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: Mundo.entorno, side: THREE.DoubleSide });
  const cue = M(as ? 0x5a1512 : 0x2b2f36), roj = M(as ? 0xf2c230 : 0xc22a1c), vid = M(0x0c1014, .05, .95), a = (geo, mat) => { const o = new THREE.Mesh(geo, mat); g.add(o); return o; };
  a(loft([[-9, 0, 0, .03, .03], [-7, 0, .08, .4, .4], [-4.5, 0, .2, .66, .78], [-1, 0, .2, .82, .85], [4, 0, .15, .8, .8], [7.5, 0, .15, .6, .6]]), cue); a(loft([[-5.6, 0, .75, .05, .05], [-4.4, 0, .95, .42, .42], [-2.8, 0, .95, .4, .36], [-1, 0, .9, .08, .08]]), vid);
  for (const s of [-1, 1]) { const X = q => s > 0 ? q : espejo(q); a(loft([[-2.4, s * 1, 0, .35, .6, 6], [3, s * .9, .05, .4, .6, 4], [6, s * .5, .1, .3, .4]]), cue);
    a(placa(X([[.7, -2.2], [5.4, 4.0], [5.4, 5.0], [.7, 5.2]]), .16), cue); a(placa(X([[4.5, 2.85], [5.45, 4.05], [5.45, 5.02], [4.5, 5.05]]), .2), roj); a(placa(X([[.6, -5.0], [2.3, -3.6], [2.3, -3.1], [.6, -3.4]]), .1), cue); }
  const d = a(placa([[0, 2.8], [3.1, 6.4], [3.1, 7.6], [0, 7.2]], .14), roj); d.rotation.z = Math.PI / 2; d.position.y = .8;
  const f = llama(.5, 6); f.position.set(0, .15, 7.5); f.material.uniforms.k.value = .9; g.add(f); const b = brillo(0xff6a30, 5); b.position.set(0, .15, 8); g.add(b); g.scale.setScalar(1.15); return g;
}
function crearMisil() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xe8e6e0, roughness: .5 }); g.add(new THREE.Mesh(loft([[-2, 0, 0, .02, .02], [-1.5, 0, 0, .16, .16], [1.7, 0, 0, .16, .16]], 10), m)); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(placa([[0, 1], [.6, 1.4], [.6, 1.7], [0, 1.7]], .04), m); p.rotation.z = i * Math.PI / 2; g.add(p); } const b = brillo(0xffc070, 7); b.position.z = 2.2; g.add(b); return g; }

// ---------- partículas en GPU ----------
const Humo = { N: 5000, i: 0,
  crear(esc) {
    const g = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(this.N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.p = at('position', 3); this.v = at('v', 3); this.c = at('c', 4); this.t = at('q', 4); this.t.array.fill(-99);
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { t: Mundo.tiempo, alto: this.alto = { value: 800 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 v;attribute vec4 c,q;uniform float t,alto;varying vec4 k;varying float vd;varying vec3 vFogW;
        void main(){float e=t-q.x,f=e/q.y;if(f<0.||f>=1.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;return;}
        vec3 p=position+v*(1.-exp(-e*1.6))/1.6;vFogW=p-cameraPosition;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;
        gl_PointSize=min(mix(q.z,q.w,sqrt(f))*alto/max(-m.z,1.),alto*.5);k=vec4(c.rgb,c.a);float a=(1.-f)*(1.-f);k.rgb*=a;vd=c.a*a;}`,
      fragmentShader: GL_CIELO + `varying vec4 k;varying float vd;varying vec3 vFogW;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r);
        float dn=length(vFogW)*${NIEBLA};gl_FragColor=vec4(k.rgb*a*exp(-dn*dn),vd*a);${FIN}}` })); m.frustumCulled = false; m.renderOrder = 8; esc.add(m);
  },
  // aditivo cuando opacidad = 0
  echar(p, vx, vy, vz, r, g, b, op, vida, s0, s1) { const i = this.i = (this.i + 1) % this.N; this.p.setXYZ(i, p.x, p.y, p.z); this.v.setXYZ(i, vx, vy, vz); this.c.setXYZW(i, r, g, b, op); this.t.setXYZW(i, Mundo.tiempo.value, vida, s0, s1); this.sucio = true; },
  subir() { if (this.sucio) { for (const a of [this.p, this.v, this.c, this.t]) a.needsUpdate = true; this.sucio = false; } },
  estela(p, k = 1) { this.echar(p, azar(-2, 2), azar(-1, 2), azar(-2, 2), .30 * k, .25 * k, .26 * k, .55 * k, 2.2, 2.5, 13); },
  explosion(p, e = 1) {
    for (let i = 0; i < 26 * e; i++) { const a = azar(6.28), b = azar(-1, 1), v = azar(10, 55) * e, c = Math.sqrt(1 - b * b); this.echar(p, Math.cos(a) * c * v, b * v + 8, Math.sin(a) * c * v, 2.4, azar(.7, 1.2), .2, 0, azar(.5, 1.2), 10 * e, 34 * e); }
    for (let i = 0; i < 22 * e; i++) { const a = azar(6.28), v = azar(5, 32) * e; this.echar(p, Math.cos(a) * v, azar(-6, 26), Math.sin(a) * v, .07, .055, .06, .85, azar(2, 4.5), 9 * e, 48 * e); }
    for (let i = 0; i < 30; i++) this.echar(p, azar(-150, 150), azar(-60, 150), azar(-150, 150), 3, 1.5, .5, 0, azar(.5, 1.5), 3, 1); this.echar(p, 0, 0, 0, 4, 2.6, 1.4, 0, .28, 90 * e, 160 * e);
  },
  salpicon(p) { for (let i = 0; i < 70; i++) this.echar(p, azar(-25, 25), azar(20, 90), azar(-25, 25), .7, .62, .6, .5, azar(1, 2.4), 5, 24); }
};
// ---------- cinta (vapor en puntas de ala) ----------
class Cinta {
  constructor(esc, n = 46, ancho = .35, color = 0xfff0e4) {
    this.n = n; this.w = ancho; this.q = []; const g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(new Float32Array(n * 6), 3); this.a = new THREE.BufferAttribute(new Float32Array(n * 2), 1); g.setAttribute('position', this.p); g.setAttribute('a', this.a);
    const I = []; for (let i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I); const c = new THREE.Color(color);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float a;varying float k;void main(){k=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `varying float k;void main(){gl_FragColor=vec4(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)},k);${FIN}}` })); this.m.frustumCulled = false; this.m.renderOrder = 7; esc.add(this.m); this.esc = esc;
  }
  anadir(p, fuerza, cam) {
    this.q.unshift([p.clone(), fuerza]); if (this.q.length > this.n) this.q.pop(); const d = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < this.n; i++) { const e = this.q[Math.min(i, this.q.length - 1)], f = this.q[Math.min(i + 1, this.q.length - 1)]; d.subVectors(e[0], f[0]); v.subVectors(cam.position, e[0]).cross(d).normalize().multiplyScalar(this.w * (1 + i * .06)); this.p.setXYZ(i * 2, e[0].x + v.x, e[0].y + v.y, e[0].z + v.z); this.p.setXYZ(i * 2 + 1, e[0].x - v.x, e[0].y - v.y, e[0].z - v.z); const a = e[1] * Math.pow(1 - i / this.n, 1.5); this.a.setX(i * 2, a); this.a.setX(i * 2 + 1, a); }
    this.p.needsUpdate = this.a.needsUpdate = true;
  }
  limpiar() { this.q = []; } quitar() { this.esc.remove(this.m); }
}
