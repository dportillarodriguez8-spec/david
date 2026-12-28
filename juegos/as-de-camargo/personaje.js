'use strict';
// Personaje: cuerpo humano con esqueleto de 52 huesos, morfos de complexión, ropa y pelo intercambiables,
// captura de movimiento mezclada por fases y cinemática inversa para volante, manillar y pies.
const Persona = {
  ROPA: [['casual02', 'Camiseta y vaqueros'], ['casual06', 'Camiseta estampada'], ['casual03', 'Camisa de rayas'], ['casual05', 'Chaleco y camisa'], ['casual01', 'Conjunto vaquero'], ['trabajo', 'Mono de trabajo'], ['traje', 'Traje'], ['fcasual01', 'Camiseta ajustada'], ['fcasual02', 'Camiseta y pantalón corto'], ['fdeporte', 'Deportiva'], ['ftraje', 'Falda y chaqueta'], ['fvestido', 'Vestido']],
  ZAPATOS: [['z1', 'Zapato marrón'], ['z4', 'Zapato negro'], ['z2', 'Bota'], ['z5', 'Zapatilla clara'], ['z6', 'Zapatilla azul']],
  PELO: [['', 'Rapado'], ['corto1', 'Corto denso'], ['corto2', 'Corto natural'], ['corto4', 'Despeinado'], ['corto3', 'Media melena corta'], ['afro', 'Afro'], ['bob', 'Melena corta'], ['bob2', 'Bob'], ['largo', 'Largo'], ['coleta', 'Coleta'], ['trenza', 'Trenza']],
  TINTE: [['Negro', 0x17130f], ['Castaño oscuro', 0x35221a], ['Castaño', 0x5e3c22], ['Rubio', 0xb8935a], ['Platino', 0xd9cdb4], ['Pelirrojo', 0x8a3a18], ['Cano', 0x9a9a98], ['Azul', 0x2a4f8c], ['Rosa', 0xb45680]],
  TELA: [['Original', -1], ['Blanco', 0xe8e6e0], ['Negro', 0x202124], ['Gris', 0x7c8086], ['Rojo', 0xa3262a], ['Verde', 0x2f6b45], ['Azul', 0x27508f], ['Amarillo', 0xd6a62c], ['Naranja', 0xc9602a], ['Morado', 0x5b3a80]],
  OJOS: [['darkbrown', 'Marrón'], ['brownlight', 'Miel'], ['green', 'Verde'], ['blue', 'Azul'], ['grey', 'Gris'], ['blackbrown', 'Negro']], CEJA: [['ceja1', 'Finas'], ['ceja3', 'Marcadas'], ['ceja8', 'Naturales'], ['ceja9', 'Pobladas']],
  GORRO: [['', 'Nada'], ['sombrero', 'Sombrero']], PIEL: ['Clara', 'Media', 'Asiática', 'Oscura', 'Madura', 'Mayor'],
  // zona de la tela que se tiñe (en coordenadas de textura) y luminancia de partida
  ZONA: { casual02: ['y<.43||u.x>.74', .10], casual06: ['y<.43', .6], casual03: ['y>.57', .05], casual05: ['!(y>.55&&u.x<.58)', .07], casual01: ['true', .09], trabajo: ['y>.0', .25], traje: ['true', .03], fcasual01: ['y<.43||u.x>.7', .10], fcasual02: ['y<.41||(u.x>.71&&y>.55)', .10], fdeporte: ['y<.43||u.x>.7', .10], ftraje: ['true', .07], fvestido: ['true', .05] },
  base: { sexo: 'male', peso: 0, musculo: .3, altura: 1, piel: 1, ojos: 'darkbrown', ceja: 'ceja8', pelo: 'corto2', tinte: 0x35221a, ropa: 'casual02', tela: -1, zapatos: 'z6', gorro: '' },
  async preparar() {
    const b = Uint8Array.from(atob(PERSONA.b), c => c.charCodeAt(0)); PERSONA.b = null; this.buf = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const A = (T, q) => new T(this.buf, q[0], q[1]), N = PERSONA.n, M = this.M = {}; this.jb = A(Uint8Array, PERSONA.jb); this.wb = A(Uint8Array, PERSONA.wb); this.sx = {};
    for (const k in PERSONA.sexos) { const s = PERSONA.sexos[k]; this.sx[k] = { p: A(Int16Array, s.p), d: s.d.map(q => A(Int16Array, q)) }; }
    for (const k in PERSONA.mallas) { const m = PERSONA.mallas[k], o = M[k] = { c: m.c, esc: m.esc }; for (const [c, T] of [['r', Uint16Array], ['w', Int16Array], ['o', Float32Array], ['v', Uint16Array], ['uv', Int16Array], ['t', Uint16Array], ['j', Uint8Array], ['jw', Uint8Array], ['x', Uint8Array]]) if (m[c]) o[c] = A(T, m[c]); }
    this.clips = {}; const vec = a => new THREE.Vector3(...a);
    for (const k in PERSONA.clips) { const c = PERSONA.clips[k]; this.clips[k] = { ...c, r: A(Int16Array, c.r), h: A(Int16Array, c.h), dir: Object.fromEntries(Object.entries(c.dir).map(([a, b]) => [a, vec(b)])), bias: Object.fromEntries(Object.entries(c.bias).map(([a, b]) => [a, new THREE.Quaternion(...b)])) }; }
    this.H = PERSONA.huesos; this.I = Object.fromEntries(this.H.map((h, i) => [h[0], i])); this.nH = this.H.length; this.tx = new Map(); this.cargador = new THREE.TextureLoader();
  },
  tex(n, color = true) { let t = this.tx.get(n); if (!t) { t = this.cargador.load('persona/' + n + '.webp'); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.tx.set(n, t); } return t; },
  listas() { return Promise.all([...this.tx.values()].map(t => t.image && t.image.complete ? 0 : new Promise(r => { const f = () => t.image && t.image.complete ? r() : setTimeout(f, 60); f(); }))); },
  crear(cf) { return new Figura(cf); }
};
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
class Figura {
  constructor(cf) {
    this.g = new THREE.Group(); const n = Persona.nH; this.hu = []; for (let i = 0; i < n; i++) { const b = new THREE.Bone(); this.hu.push(b); const p = Persona.H[i][1]; if (p >= 0) this.hu[p].add(b); } this.g.add(this.hu[0]);
    this.J = Array.from({ length: n }, () => V()); this.Q = Array.from({ length: n }, () => new THREE.Quaternion()); this.T = this.Q.map(q => q.clone()); this.X = this.J.map(() => V()); this.hip = V(); this.puno = { Left: .25, Right: .25 }; this.mallas = []; this.fase = 0; this.t = Math.random() * 9; this.mira = 0; this.vestir(cf);
  }
  // ---- montaje: cuerpo base con complexión, y ropa, pelo y ojos ajustados a esos mismos vértices ----
  vestir(cf) {
    cf = this.cf = { ...Persona.base, ...cf }; const K = Persona, N = PERSONA.n, S = K.sx[cf.sexo], P = this.P = new Float32Array(N * 3), wd = Math.max(0, -cf.peso), wg = Math.max(0, cf.peso), wm = cf.musculo; for (let i = 0; i < N * 3; i++) P[i] = (S.p[i] + S.d[0][i] * wd + S.d[1][i] * wg + S.d[2][i] * wm) * .001;
    for (const m of this.mallas) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } this.mallas = [];
    const med = (L, v) => { v.set(0, 0, 0); for (const i of L) { v.x += P[i * 3]; v.y += P[i * 3 + 1]; v.z += P[i * 3 + 2]; } return v.multiplyScalar(1 / L.length); }; this.C = [];
    K.H.forEach((h, i) => { med(h[2], this.J[i]); this.C[i] = med(h[3], V()); }); const e = .1 * cf.altura, y0 = 8.449 + .12; for (const v of [...this.J, ...this.C]) { v.y += y0; v.multiplyScalar(e); } this.e = e; this.y0 = y0; this.alto = 1.694 * cf.altura;
    this.hu.forEach((b, i) => { const p = K.H[i][1]; b.quaternion.identity(); b.position.copy(this.J[i]); if (p >= 0) b.position.sub(this.J[p]); }); this.g.updateMatrixWorld(true);
    const inv = this.J.map(v => new THREE.Matrix4().makeTranslation(-v.x, -v.y, -v.z)); this.esq = new THREE.Skeleton(this.hu, inv);
    const x = [K.M[cf.ropa].x, K.M[cf.zapatos].x], oculto = v => x.some(b => b[v >> 3] >> (v & 7) & 1), piel = 'piel_' + cf.sexo[0] + cf.piel;
    this.malla('cuerpo', this.matPiel(piel), oculto); this.malla(cf.ropa, this.matTela(cf), null, .003); this.malla(cf.zapatos, this.mat(cf.zapatos, { rug: .55 }));
    this.malla('ojos', this.mat('ojos_' + cf.ojos, { rug: .12, env: .9, a: .5 })); this.malla('pestanas', this.mat('pestanas', { a: .35, rug: .9 })); this.malla(cf.ceja, this.mat(cf.ceja, { a: .3, rug: .9, col: cf.tinte }));
    if (cf.gorro) this.malla(cf.gorro, this.mat(cf.gorro, { rug: .85 })); if (cf.pelo && !(cf.gorro && !['corto1', 'corto2', 'bob', 'largo'].includes(cf.pelo))) this.pelo = this.malla(cf.pelo, this.mat(cf.pelo, { a: .42, rug: .48, col: cf.tinte, dob: true })); else this.pelo = null;
    this.casco(); this.pal = {}; // eje de cierre de los dedos
    for (const l of ['Left', 'Right']) { const h = K.I[l + 'Hand'], J = this.J, d = J[K.I[l + 'F31']].clone().sub(J[h]).normalize(), a = J[K.I[l + 'F21']].clone().sub(J[K.I[l + 'F51']]), n = a.cross(d).normalize(); if (n.y > 0) n.negate(); this.pal[l] = { d, n, ej: d.clone().cross(n).normalize() }; }
    proyecta(this.g); this.g.traverse(o => { o.layers.enable(3); }); return this;
  }
  mat(t, { rug = .8, n, a = 0, col, env = .7, dob } = {}) { const m = new THREE.MeshStandardMaterial({ map: Persona.tex(t), roughness: rug, metalness: 0, envMap: Mundo.entorno, envMapIntensity: env, alphaTest: a, side: dob || a ? THREE.DoubleSide : THREE.FrontSide }); if (n) m.normalMap = Persona.tex(t + '_n', false); if (col !== undefined) m.color.set(col).multiplyScalar(a > .4 ? 2.1 : 1); return m; }
  matPiel(t) { // luz que se cuela bajo la piel: terminador rojizo y brillo graso suave
    const m = this.mat(t, { rug: .52, env: .8 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float gz=1.-abs(dot(normalize(vViewPosition),normal));outgoingLight+=diffuseColor.rgb*vec3(.34,.10,.05)*pow(gz,2.5)*.5;outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.10,.97,.93),.6);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'piel'; return m;
  }
  matTela(cf) { const m = this.mat(cf.ropa, { rug: .86, n: !['traje', 'fvestido'].includes(cf.ropa), env: .4, dob: true }), z = Persona.ZONA[cf.ropa]; if (cf.tela < 0) return m; const c = { value: new THREE.Color(cf.tela) }; m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.uniforms.tela = c; s.fragmentShader = 'uniform vec3 tela;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n{vec2 u=vMapUv;float y=1.-u.y;if(${z[0]})diffuseColor.rgb=tela*clamp(dot(diffuseColor.rgb,vec3(.3,.55,.15))/${z[1].toFixed(3)},.25,1.7);}`); }; m.customProgramCacheKey = () => 'tela' + cf.ropa; return m; }
  malla(k, mat, oculto, infla = 0) {
    const o = Persona.M[k], P = this.P, e = this.e, n = o.v.length; let S = P, sj = Persona.jb, sw = Persona.wb;
    if (o.r) { const m = o.r.length / 3, ex = o.esc.map(([a, b, d], c) => Math.abs(P[a * 3 + c] - P[b * 3 + c]) / d); S = new Float32Array(m * 3); for (let i = 0; i < m * 3; i += 3) for (let c = 0; c < 3; c++) S[i + c] = (P[o.r[i] * 3 + c] * o.w[i] + P[o.r[i + 1] * 3 + c] * o.w[i + 1] + P[o.r[i + 2] * 3 + c] * o.w[i + 2]) / 8192 + o.o[i + c] * ex[c]; sj = o.j; sw = o.jw; }
    let T = o.t; if (oculto) { const L = []; for (let i = 0; i < T.length; i += 3) if (!(oculto(o.v[T[i]]) && oculto(o.v[T[i + 1]]) && oculto(o.v[T[i + 2]]))) L.push(T[i], T[i + 1], T[i + 2]); T = new Uint16Array(L); }
    const NN = new Float32Array(S.length), A = _v1, B = _v2, C = _v3; for (let i = 0; i < o.t.length; i += 3) { const a = o.v[o.t[i]] * 3, b = o.v[o.t[i + 1]] * 3, c = o.v[o.t[i + 2]] * 3; A.set(S[b] - S[a], S[b + 1] - S[a + 1], S[b + 2] - S[a + 2]); B.set(S[c] - S[a], S[c + 1] - S[a + 1], S[c + 2] - S[a + 2]); C.crossVectors(A, B); for (const q of [a, b, c]) { NN[q] += C.x; NN[q + 1] += C.y; NN[q + 2] += C.z; } }
    const p = new Float32Array(n * 3), nn = new Float32Array(n * 3), uv = new Float32Array(n * 2), j = new Uint8Array(n * 4), w = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { const s = o.v[i], l = Math.hypot(NN[s * 3], NN[s * 3 + 1], NN[s * 3 + 2]) || 1; for (let c = 0; c < 3; c++) { p[i * 3 + c] = (S[s * 3 + c] + (c === 1 ? this.y0 : 0)) * e; nn[i * 3 + c] = NN[s * 3 + c] / l; p[i * 3 + c] += nn[i * 3 + c] * infla; } uv[i * 2] = o.uv[i * 2] / 16384; uv[i * 2 + 1] = o.uv[i * 2 + 1] / 16384; for (let c = 0; c < 4; c++) { j[i * 4 + c] = sj[s * 4 + c]; w[i * 4 + c] = sw[s * 4 + c]; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(j, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); g.setIndex(new THREE.BufferAttribute(T, 1));
    const m = new THREE.SkinnedMesh(g, mat); m.bind(this.esq, new THREE.Matrix4()); m.frustumCulled = false; m.pieza = k; this.g.add(m); this.mallas.push(m); return m;
  }
  casco() { // calota, mentonera y visera; se ajusta al hueso de la cabeza
    if (this.cs) this.cs.removeFromParent(); const h = Persona.I.Head, C = this.C[h].clone().add(this.J[h]).multiplyScalar(.5).sub(this.J[h]), g = this.cs = new THREE.Group(), R = .133 * this.cf.altura, mk = (a0, a1, b0, b1, r, off, mat) => { const G = new THREE.SphereGeometry(1, 40, 28, a0, a1 - a0, b0, b1 - b0), p = G.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const q = Math.max(0, -y); x *= 1 - .20 * q; z *= z > 0 ? 1.12 + .10 * q : 1.10 - .12 * q; y = y > 0 ? y * 1.02 : y * 1.12; const k = r + off * Math.exp(-(y * y) * 9) * (z > 0 ? 1 : 0); p.setXYZ(i, x * k, y * k, z * k); } G.computeVertexNormals(); const m = new THREE.Mesh(G, mat); g.add(m); return m; };
    const cs = new THREE.MeshPhysicalMaterial({ color: 0xe9e6df, roughness: .3, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, envMap: Mundo.entorno, side: THREE.DoubleSide }), vs = new THREE.MeshPhysicalMaterial({ color: 0x08090c, roughness: .04, metalness: .5, envMap: Mundo.entorno, envMapIntensity: 1.6, side: THREE.DoubleSide }), ne = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: .7, side: THREE.DoubleSide }); this.matCasco = cs;
    const P = Math.PI; mk(0, 2 * P, 0, .40 * P, R, 0, cs); mk(P * 1.0, P * 2.0, .39 * P, .82 * P, R, 0, cs).rotation.y = 0; mk(P * -.02, P * 1.02, .59 * P, .80 * P, R, .01, cs); mk(-.02 * P, 1.02 * P, .375 * P, .61 * P, R * 1.012, 0, vs); mk(0, 2 * P, .79 * P, .83 * P, R * .99, 0, ne);
    // SphereGeometry empieza en -X y pasa por +Z: la mitad delantera es 0..π
    g.position.set(0, C.y + .005, C.z + .012); g.visible = false; this.hu[h].add(g);
  }
  conCasco(v) { this.cs.visible = v; if (this.pelo) this.pelo.visible = !v || ['largo', 'coleta', 'trenza'].includes(this.cf.pelo); }
  // ---- animación ----
  muestra(c, t, Q, hip) { // giros en el mundo de cada hueso en el instante t (0..1)
    const n = c.n - 1, f = t * n, i = Math.min(n - 1, f | 0), k = f - i, b = c.hu.length; c.al ??= {};
    c.hu.forEach((h, a) => { const o = (i * b + a) * 4, p = o + b * 4; _q1.set(c.r[o], c.r[o + 1], c.r[o + 2], c.r[o + 3]).normalize(); _q2.set(c.r[p], c.r[p + 1], c.r[p + 2], c.r[p + 3]).normalize(); Q[h].copy(_q1.slerp(_q2, k)); if (c.bias[h]) Q[h].multiply(c.bias[h]); if (c.dir[h]) { _v1.copy(this.C[h]).sub(this.J[h]).normalize(); const hj = this.hijo(h); if (hj >= 0) _v1.copy(this.J[hj]).sub(this.J[h]).normalize(); Q[h].multiply(_q3.setFromUnitVectors(_v1, c.dir[h])); } });
    const I = Persona.I; Q[I.LeftToe].copy(Q[I.LeftFoot]); Q[I.RightToe].copy(Q[I.RightFoot]); if (hip) { const a = i * 3, L = this.J[0].y; hip.set(lerp(c.h[a], c.h[a + 3], k), lerp(c.h[a + 1], c.h[a + 4], k), lerp(c.h[a + 2], c.h[a + 5], k)).multiplyScalar(L / 10000); hip.y *= .965; }
  }
  hijo(h) { const n = Persona.H[h][0], I = Persona.I, m = { UpLeg: 'Leg', Leg: 'Foot', Arm: 'ForeArm', ForeArm: 'Hand', Hand: 'F31' }; for (const k in m) if (n === 'Left' + k || n === 'Right' + k) return I[n.replace(k, '') + m[k]]; return -1; }
  reposo(Q, hip) { // de pie, brazos caídos y respiración
    const I = Persona.I, t = this.t; for (const q of Q) q.identity(); hip.set(Math.sin(t * .5) * .008, this.J[0].y - .012, 0); const r = Math.sin(t * 1.5) * .012, w = Math.sin(t * .43) * .03;
    Q[I.Spine].setFromAxisAngle(EJE.x, .02 + r); Q[I.Spine1].copy(Q[I.Spine]); Q[I.Spine2].setFromEuler(_e.set(.01 - r, w * .6, 0)); Q[I.Neck].setFromEuler(_e.set(.03, w, 0)); Q[I.Head].setFromEuler(_e.set(-.02, w * 3, 0));
    for (const [l, s] of [['Left', 1], ['Right', -1]]) { Q[I[l + 'Shoulder']].copy(Q[I.Spine2]); this.apunta(Q, I[l + 'Arm'], _v4.set(.16 * s, -1, -.03 + r), Q[I.Spine2]); this.apunta(Q, I[l + 'ForeArm'], _v4.set(.05 * s, -1, .20), Q[I[l + 'Arm']]); Q[I[l + 'Hand']].copy(Q[I[l + 'ForeArm']]); this.apunta(Q, I[l + 'UpLeg'], _v4.set(.07 * s, -1, .02), Q[0]); this.apunta(Q, I[l + 'Leg'], _v4.set(.05 * s, -1, -.05), Q[0]); Q[I[l + 'Foot']].setFromAxisAngle(EJE.y, .14 * s); Q[I[l + 'Toe']].copy(Q[I[l + 'Foot']]); }
  }
  apunta(Q, h, dir, base) { const c = this.hijo(h); _v1.copy(c >= 0 ? this.J[c] : this.C[h]).sub(this.J[h]).normalize().applyQuaternion(base); _v2.copy(dir).normalize(); Q[h].setFromUnitVectors(_v1, _v2).multiply(base); }
  fk(Q) { const H = Persona.H, X = this.X; X[0].copy(this.hip); for (let i = 1; i < H.length; i++) { const p = H[i][1]; X[i].copy(this.J[i]).sub(this.J[p]).applyQuaternion(Q[p]).add(X[p]); } }
  dedos(Q) { const I = Persona.I; for (const l of ['Left', 'Right']) { const g = this.puno[l], ax = this.pal[l].ej, h = I[l + 'Hand']; for (let f = 1; f < 6; f++) for (let k = 1; k < 4; k++) { const i = I[l + 'F' + f + k], a = f === 1 ? g * [.35, .5, .6][k - 1] : g * [1.35, 1.55, .9][k - 1] + (f - 3) * .02; Q[i].copy(Q[Persona.H[i][1]]).multiply(_q1.setFromAxisAngle(f === 1 ? this.pal[l].d : ax, f === 1 ? (l === 'Left' ? 1 : -1) * a * .6 : a)); } } }
  ik(Q, l, brazo, T, polo, giroMano) { // dos huesos: coloca muñeca o tobillo en T
    const I = Persona.I, a = I[l + (brazo ? 'Arm' : 'UpLeg')], b = I[l + (brazo ? 'ForeArm' : 'Leg')], c = I[l + (brazo ? 'Hand' : 'Foot')], J = this.J, la = J[a].distanceTo(J[b]), lb = J[b].distanceTo(J[c]), S = this.X[a], d = V().subVectors(T, S); let D = d.length(); const mx = (la + lb) * .995; if (D > mx) { d.multiplyScalar(mx / D); D = mx; } d.multiplyScalar(1 / D);
    const x = (la * la - lb * lb + D * D) / (2 * D), h = Math.sqrt(Math.max(0, la * la - x * x)), p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), E = d.clone().multiplyScalar(x).addScaledVector(p, h), F = d.clone().multiplyScalar(D).sub(E); this.apunta(Q, a, E, Q[Persona.H[a][1]]); this.apunta(Q, b, F, Q[a]);
    if (giroMano) Q[c].copy(giroMano); else if (brazo) Q[c].copy(Q[b]); if (!brazo) Q[I[l + 'Toe']].copy(Q[c]); this.fk(Q);
  }
  aplica(Q) { this.dedos(Q); const H = Persona.H; this.hu[0].position.copy(this.hip); for (let i = 0; i < H.length; i++) { const p = H[i][1]; if (p < 0) this.hu[i].quaternion.copy(Q[i]); else this.hu[i].quaternion.copy(_q1.copy(Q[p]).invert()).multiply(Q[i]); } }
  mezcla(A, B, k) { for (let i = 0; i < 22; i++) A[i].slerp(B[i], k); }
  // a pie: v en m/s; salto 0..1 mientras está en el aire
  andar(dt, v, inc = 0, salto = null) {
    this.t += dt; const Q = this.Q, T = this.T, C = Persona.clips, h = this.hip, h2 = _h2, E = this.cf.altura, va = 1.45 * E, vc = 4.6 * E; this.reposo(Q, h); this.vv = lerp(this.vv || 0, v, 1 - Math.exp(-dt * 9)); v = this.vv;
    if (v > .04) { const kc = clamp((v - va * 1.15) / (vc * .8 - va * 1.15), 0, 1), dur = lerp(C.anda.dur * va / Math.max(v, .5), C.corre.dur * vc / Math.max(v, 2), kc); this.fase = (this.fase + dt / dur) % 1; const w = clamp(v / .9, 0, 1), m = this.cf.sexo === 'female' ? C.andaM : C.anda; if (kc < 1) { this.muestra(m, this.fase, T, h2); this.mezcla(Q, T, w); h.lerp(h2, w); } if (kc > 0) { this.muestra(C.corre, this.fase, T, h2); this.mezcla(Q, T, kc); h.lerp(h2, kc); } }
    if (salto !== null) { this.muestra(C.salta, clamp(.30 + salto * .3, 0, 1), T, h2); this.kS = Math.min(1, (this.kS || 0) + dt * 8); } else this.kS = Math.max(0, (this.kS || 0) - dt * 6); if (this.kS > 0) { if (salto === null) this.muestra(C.salta, .62, T, null); this.mezcla(Q, T, this.kS * .85); }
    this.puno.Left = this.puno.Right = lerp(.22, .55, clamp(v / 4, 0, 1)); this.fk(Q); this.suela(Q, inc, v < 2.6 && salto === null); this.aplica(Q);
  }
  suela(Q, inc, pega) { // apoya el pie más bajo en el suelo; en pendiente sube o baja cada tobillo
    const I = Persona.I, X = this.X; let m = 9; for (const l of ['Left', 'Right']) { const f = I[l + 'Foot'], t = I[l + 'Toe']; const y0 = X[f].y - this.J[f].y, y1 = X[t].y - this.J[t].y; m = Math.min(m, y0 + X[f].z * -inc, y1 + X[t].z * -inc); } if (pega) { this.hip.y -= m; this.fk(Q); } else if (m < 0) { this.hip.y -= m; this.fk(Q); }
  }
  // sentado: p = {hip, pel, esp, manos:{Left,Right}, pies:{Left,Right}, rod, codo, puno, pie, cuello}
  sentar(dt, p) {
    this.t += dt; const Q = this.Q, I = Persona.I, r = Math.sin(this.t * 1.4) * .008; for (const q of Q) q.identity(); this.hip.copy(p.hip); Q[0].setFromEuler(_e.set(p.pel, 0, p.lad || 0)); const S = (k, a) => Q[I[k]].setFromEuler(_e.set(a, 0, (p.lad || 0) * .8)); S('Spine', lerp(p.pel, p.esp, .4)); S('Spine1', lerp(p.pel, p.esp, .75)); S('Spine2', p.esp + r); Q[I.LeftShoulder].copy(Q[I.Spine2]); Q[I.RightShoulder].copy(Q[I.Spine2]); Q[I.Neck].setFromEuler(_e.set((p.cuello ?? .05) * .6 + p.esp * .4, (p.gira || 0) * .4, 0)); Q[I.Head].setFromEuler(_e.set(p.cuello ?? .05, p.gira || 0, 0));
    this.fk(Q); for (const [l, s] of [['Left', 1], ['Right', -1]]) { this.ik(Q, l, false, p.pies[l], _v4.set(s * (p.rod ?? .3), .6, 1).clone(), _q3.setFromEuler(_e.set(p.pie ?? 0, .1 * s, 0)).clone()); const g = p.manoQ ? p.manoQ(l, s) : null; this.ik(Q, l, true, p.manos[l], _v4.set(s * (p.codo ?? .8), -1, -.35).clone(), null); if (g) this.mano(Q, l, g); this.puno[l] = p.puno ?? .8; } this.aplica(Q);
  }
  mano(Q, l, { d, n }) { // orienta la palma: dedos hacia d, palma hacia n
    const p = this.pal[l], h = Persona.I[l + 'Hand'], A = _m1.makeBasis(p.d, p.n, _v1.crossVectors(p.d, p.n)), D = d.clone().normalize(), N = n.clone().addScaledVector(D, -n.dot(D)).normalize(), B = _m2.makeBasis(D, N, _v2.crossVectors(D, N)); Q[h].setFromRotationMatrix(B.multiply(A.transpose()));
  }
}
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _h2 = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
