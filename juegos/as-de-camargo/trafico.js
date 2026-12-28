'use strict';
// Tráfico sobre la red viaria: cada vehículo recorre aristas del grafo, circula por su derecha, respeta los
// sentidos únicos, guarda distancia, frena en las curvas y cede el paso en los cruces. Vive alrededor de la cámara.
const Trafico = {
  VEL: [32, 25, 14, 15, 19, 14, 8.5, 5.5, 9, 5], coches: [], porVia: new Map(), celdas: new Map(),
  // altura exacta de la malla del terreno, para que las ruedas no se hundan ni floten
  suelo(x, z) { const T = trozo(x, z); if (T === -1) return altura(x, z); let u = (x + MITAD) / 40, v = (z + MITAD) / 40, A = ALT, n = NA, o = 0, q = 50; if (T >= 0) { const c = REINOSA.trozos[T]; u -= c[0] * 64; v -= c[1] * 64; A = ALT3; n = 65; o = T * 4225; q = 40; } u = clamp(u, 0, n - 1.001); v = clamp(v, 0, n - 1.001);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = o + j * n + i, h = (a + b < 1 ? A[k] * (1 - a - b) + A[k + 1] * a + A[k + n] * b : A[k + n + 1] * (a + b - 1) + A[k + 1] * (1 - b) + A[k + n] * (1 - a)); return h / q * VE; },
  cota(e, s, x, z) { const k = s / e.L; if (e.pu && e.pu.tu) return lerp(e.pu.ya, e.pu.yb, k) + e.pu.fl * Math.sin(Math.PI * k); const g = this.suelo(x, z); if (!e.pu) return g; return Math.max(lerp(e.pu.ya, e.pu.yb, k) + e.pu.fl * Math.sin(Math.PI * k), Math.max(0, g) + .15) + .02; },
  aparca: e => (e.f & MARCA.DETALLE) && (e.f & MARCA.URBANA) && e.t >= 6 && e.t <= 8 && e.w > 5.8 && !(e.f & 3) && !(e.f & MARCA.TIERRA),
  // desplazamiento lateral (positivo: derecha de a→b) del carril que toca
  carril(e, d, k) { const h = e.w / 2; if (e.f & 3) return h > 2.9 ? (k ? h / 2 : -h / 2) * d : 0; const der = this.aparca(e) ? h - 2.05 : h, m = (der - h) / 2; return d > 0 ? (m + der) / 2 : (m - h) / 2; },
  modelos() {
    const G = [.035, .045, .055], N = [.02, .02, .022], C = [1, 1, 1], F = [3, 2.7, 2.2], R = [3, .12, .05], P = [.45, .45, .45];
    const cuerpo = (M, c, E) => { for (let i = 0; i < E.length; i++) { const [z, wb, wt, y0, y1, cc] = E[i], k = cc || c; if (!i) M.cara(k, [wb, y0, z], [-wb, y0, z], [-wt, y1, z], [wt, y1, z]); if (i === E.length - 1) { M.cara(k, [-wb, y0, z], [wb, y0, z], [wt, y1, z], [-wt, y1, z]); break; }
      const [Z, WB, WT, Y0, Y1] = E[i + 1]; M.cara(k, [WB, Y0, Z], [wb, y0, z], [wt, y1, z], [WT, Y1, Z]).cara(k, [-wb, y0, z], [-WB, Y0, Z], [-WT, Y1, Z], [-wt, y1, z]).cara(k, [-wt, y1, z], [-WT, Y1, Z], [WT, Y1, Z], [wt, y1, z]); } return M; };
    const rueda = (M, x, z, r) => { const n = 10, s = Math.sign(x), a = i => [x, r + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r], b = i => [x - s * .24, r + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r]; for (let i = 0; i < n; i++) M.cara(N, a(i), a(i + 1), b(i + 1), b(i)).cara(i % 2 ? P : N, [x + s * .005, r, z], a(i), a(i + 1)); };
    const luces = (M, w, y, zf, zr) => { for (const s of [-1, 1]) M.caja(F, s * w - .16, y - .07, zf - .05, s * w + .16, y + .07, zf + .02).caja(R, s * w - .13, y + .02, zr - .02, s * w + .13, y + .16, zr + .05); M.caja([.8, .8, .75], -.26, y - .2, zr - .03, .26, y - .08, zr + .03); };
    const L = [];
    { const M = new Malla(); cuerpo(M, C, [[-2.13, .78, .74, .40, .80], [-1.98, .87, .83, .27, .93], [.95, .88, .85, .25, .93], [1.85, .86, .79, .26, .77], [2.13, .74, .68, .36, .60]]); cuerpo(M, G, [[-1.80, .77, .75, .90, .95], [-1.18, .79, .63, .90, 1.40], [.22, .79, .63, .90, 1.41], [1.05, .79, .77, .90, .93]]); cuerpo(M, C, [[-1.22, .65, .60, 1.385, 1.43], [.24, .65, .60, 1.395, 1.44]]); for (const s of [-1, 1]) M.barra(C, [s * .76, .92, -.45], [s * .635, 1.41, -.42], .035).caja(C, s * .97 - .08, .92, .62, s * .97 + .08, 1.04, .74); luces(M, .58, .66, 2.08, -2.08); for (const x of [-.89, .89]) for (const z of [-1.3, 1.32]) rueda(M, x, z, .33); L.push({ g: M.fin(), l: 4.3, b: 2.6 }); }
    { const M = new Malla(); cuerpo(M, C, [[-2.02, .80, .78, .42, .98], [-1.92, .90, .88, .32, 1.02], [1.05, .92, .88, .30, 1.04], [1.95, .90, .84, .32, .95], [2.2, .80, .74, .42, .74]]); cuerpo(M, G, [[-1.95, .80, .72, 1, 1.05], [-1.72, .82, .68, 1, 1.60], [.35, .82, .68, 1, 1.62], [1.15, .82, .80, 1, 1.04]]); cuerpo(M, C, [[-1.78, .70, .66, 1.59, 1.66], [.38, .70, .66, 1.60, 1.66]]); for (const s of [-1, 1]) for (const z of [-1.1, -.3]) M.barra(C, [s * .80, 1.02, z], [s * .69, 1.61, z], .04); luces(M, .62, .78, 2.14, -1.97); for (const x of [-.93, .93]) for (const z of [-1.25, 1.35]) rueda(M, x, z, .38); L.push({ g: M.fin(), l: 4.3, b: 2.6 }); }
    { const M = new Malla(); cuerpo(M, C, [[-2.5, .93, .86, .34, 2.0], [1.15, .95, .88, .34, 2.05, G], [1.95, .95, .86, .34, 1.22], [2.5, .86, .80, .40, .92]]); cuerpo(M, C, [[1.14, .955, .955, .34, 1.15], [1.96, .955, .94, .34, 1.18]]); luces(M, .68, .82, 2.46, -2.46); M.caja(G, -.66, 1.25, -2.53, .66, 1.75, -2.48); for (const x of [-.96, .96]) for (const z of [-1.55, 1.6]) rueda(M, x, z, .36); L.push({ g: M.fin(), l: 5, b: 3.1 }); }
    { const M = new Malla(), T = [.55, .85, 1]; cuerpo(M, C, [[-5.7, 1.2, 1.18, .35, 3.0], [5.6, 1.2, 1.16, .35, 3.0], [5.8, 1.12, 1.1, .4, 2.9]]); for (const s of [-1, 1]) { M.caja(G, s * 1.21 - .015, 1.35, -5.3, s * 1.21 + .015, 2.45, 5.3); for (let i = -3; i <= 3; i++) M.caja(C, s * 1.215 - .02, 1.3, i * 1.5 - .06, s * 1.215 + .02, 2.5, i * 1.5 + .06); } M.caja(G, -1.05, 1.1, 5.72, 1.05, 2.5, 5.83).caja([3, 1.6, .3], -.7, 2.6, 5.72, .7, 2.82, 5.84).caja(P, -.8, 3, -3, .8, 3.25, 1); luces(M, .9, .75, 5.8, -5.7); for (const x of [-1.21, 1.21]) for (const z of [-3.1, 3.3]) rueda(M, x, z, .48); L.push({ g: M.fin(), l: 11.6, b: 6 }); }
    { const M = new Malla(), B = [.8, .8, .78]; M.caja(B, -1.22, 1.05, -4.1, 1.22, 3.45, 1.75).caja(N, -.5, .55, -4.1, .5, 1.05, 2.4); cuerpo(M, C, [[1.95, 1.15, 1.12, .5, 2.75], [3.7, 1.15, 1.08, .5, 2.7], [4.0, 1.12, 1.1, .5, 1.5]]); M.caja(G, -1.0, 1.55, 3.68, 1.0, 2.45, 3.86); for (const s of [-1, 1]) M.caja(G, s * 1.15 - .015, 1.6, 2.5, s * 1.15 + .015, 2.35, 3.4); luces(M, .85, .85, 4.02, -4.1); for (const x of [-1.18, 1.18]) for (const z of [-2.7, 2.9]) rueda(M, x, z, .48); L.push({ g: M.fin(), l: 8.1, b: 5.4 }); }
    return L;
  },
  pintura(m) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vLz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLz=vec4(color.rgb*step(1.5,color.r),step(1.5,color.r));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vLz;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat crs=1.-smoothstep(.015,.06,dot(vColor,vec3(.33)));if(vLz.a>.5)diffuseColor.rgb=vec3(.4);')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.08,crs);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vLz.rgb*vLz.a*.8;'); };
    m.customProgramCacheKey = () => 'coche'; return m;
  },
  color(t) { // proporciones de un parque móvil corriente: mucho blanco, gris y negro
    const c = this._c || (this._c = new THREE.Color()); if (t === 3) return c.setRGB(.10, .28, .55); if (t === 2 && azar(0, 1) < .75) return c.setRGB(.72, .72, .70);
    const q = azar(0, 1); return q < .27 ? c.setRGB(.74, .74, .72) : q < .47 ? c.setRGB(.36, .37, .39) : q < .60 ? c.setRGB(.13, .135, .145) : q < .73 ? c.setRGB(.045, .046, .05) : q < .84 ? c.setRGB(.04, .10, .26) : q < .94 ? c.setRGB(.42, .035, .03) : q < .97 ? c.setRGB(.05, .16, .09) : c.setRGB(.55, .27, .03); },
  crear(escena, calidad) {
    const alta = calidad === 'alta'; this.N = alta ? 420 : 130; this.R = alta ? 1300 : 750; this.mod = this.modelos();
    for (const e of Vias.aristas) { if (e.t > 9 || e.L < 25 || (e.f & MARCA.TIERRA)) continue; const q = Vias.punto(e, e.L / 2), k = ((q.x + MITAD) >> 8) * 4096 + ((q.z + MITAD) >> 8), den = [5, 4, 2, 4, 2.6, 2, 1, .4, .5, .12][e.t] * (e.f & MARCA.URBANA ? 1.5 : 1); (this.celdas.get(k) || this.celdas.set(k, []).get(k)).push([e, e.L * den]); }
    const mat = this.pintura(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .25, envMap: Mundo.entorno, envMapIntensity: .8, side: THREE.DoubleSide }));
    this.im = this.mod.map(m => { const i = new THREE.InstancedMesh(m.g, mat, this.N); i.setColorAt(0, this.color(0)); i.count = 0; i.frustumCulled = false; escena.add(i); return i; });
    // sombra de contacto, alargada en la dirección contraria al sol
    const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2); this.so = new THREE.InstancedMesh(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'varying vec2 u;varying float d;void main(){u=uv*2.-1.;vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec2 u;varying float d;void main(){vec2 q=smoothstep(1.,.55,abs(u));gl_FragColor=vec4(.01,.012,.02,q.x*q.y*.62*exp(-d/1500.));}' }), this.N); this.so.count = 0; this.so.frustumCulled = false; this.so.renderOrder = 1; escena.add(this.so);
    // faros y pilotos: solo se ven desde el lado al que apuntan
    const g = this.gl = new THREE.BufferGeometry(); for (const n of ['position', 'dir']) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(this.N * 12), 3).setUsage(THREE.DynamicDrawUsage)); { const t = new Float32Array(this.N * 4); for (let i = 0; i < t.length; i++) t[i] = i % 4 < 2 ? 0 : 1; g.setAttribute('tr', new THREE.BufferAttribute(t, 1)); }
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { alto: Humo.alto || (Humo.alto = { value: 800 }) }, vertexShader: 'attribute vec3 dir;attribute float tr;uniform float alto;varying vec3 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float f=max(dot(normalize(cameraPosition-position),dir),0.),s=mix(1.5,.8,tr)*alto/max(1.,-v.z);gl_PointSize=clamp(s,1.5,34.);c=mix(vec3(3.4,3.,2.3)*pow(f,2.5),vec3(2.6,.12,.05)*sqrt(f),tr)*min(1.,s*.6+.15)*exp(v.z/2600.);}', fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-r*r*5.)*step(r,1.),1.);}' })); p.frustumCulled = false; escena.add(capaFX(p));
    this.aparcados(escena, mat, alta);
  },
  aparcados(escena, mat, alta) {
    const C = new Map(), M = new THREE.Matrix4(); this.nap = 0;
    for (const e of Vias.aristas) { if (!this.aparca(e) || e.L < 32) continue;
      for (let i = 3; i * 5.2 < e.L - 13; i++) { if (azar(0, 1) > .66) continue; const s = i * 5.2, q = Vias.punto(e, s), t = e.w / 2 - 1.02, x = q.x - q.dz * t, z = q.z + q.dx * t, k = ((x + MITAD) >> 9) * 4096 + ((z + MITAD) >> 9), tp = azar(0, 1) < .6 ? 0 : azar(0, 1) < .8 ? 1 : 2, c = k + '|' + tp; (C.get(c) || C.set(c, []).get(c)).push([x, this.suelo(x, z), z, q.dx, q.dz]); this.nap++; } }
    for (const [c, L] of C) { const tp = +c.split('|')[1], im = new THREE.InstancedMesh(this.mod[tp].gp || (this.mod[tp].gp = this.sinLuces(this.mod[tp].g)), mat, L.length); L.forEach((p, i) => { this.base(M, p[0], p[1], p[2], p[3], p[4], 2.6, null); im.setMatrixAt(i, M); im.setColorAt(i, this.color(tp)); }); im.computeBoundingSphere(); im.userData.lim = alta ? 1100 : 450; escena.add(proyecta(im)); Mundo.celdas.push(im); }
  },
  sinLuces(g) { const h = g.clone(), c = h.attributes.color; for (let i = 0; i < c.count; i++) if (c.getX(i) > 1.5) c.setXYZ(i, c.getY(i) > 1 ? .8 : .35, c.getY(i) > 1 ? .8 : .03, c.getY(i) > 1 ? .78 : .03); return h; },
  // matriz de un vehículo apoyado en el suelo por sus dos ejes
  base(M, x, y, z, dx, dz, b, cota) {
    const h = cota || ((a, c) => this.suelo(a, c)), f = h(x + dx * b / 2, z + dz * b / 2), r = h(x - dx * b / 2, z - dz * b / 2), l = Math.hypot(b, f - r), F = [dx * b / l, (f - r) / l, dz * b / l], X = [dz, 0, -dx], U = [F[1] * X[2] - F[2] * X[1], F[2] * X[0] - F[0] * X[2], F[0] * X[1] - F[1] * X[0]];
    M.set(X[0], U[0], F[0], x, X[1], U[1], F[1], (f + r) / 2, X[2], U[2], F[2], z, 0, 0, 0, 1); },
  elige(c) { // siguiente calle: prefiere seguir recto y por vías importantes
    const n = c.d > 0 ? c.e.b : c.e.a, S = Vias.salidas(c.e, n), g = c.d > 0 ? c.e.L : 0, p = Vias.punto(c.e, g), ux = p.dx * c.d, uz = p.dz * c.d; let tot = 0; const O = [];
    for (const q of S) { if (q.L < .5 || (q.f & MARCA.TIERRA)) continue; const d = q.a === n ? 1 : -1; if (q.f & MARCA.IDA && d < 0 || q.f & MARCA.VUELTA && d > 0) continue; const r = Vias.punto(q, d > 0 ? 0 : q.L), co = (r.dx * ux + r.dz * uz) * d; if (co < -.75 || (c.tp > 2 && q.t > 6)) continue; const w = (.12 + Math.max(0, co + .3) ** 3) * (q.t === 9 ? .04 : q.t >= 7 ? .4 : 1 + (6 - q.t) * .3); tot += w; O.push([q, d, co, w]); }
    let r = azar(0, tot); for (const o of O) if ((r -= o[3]) <= 0) return { e: o[0], d: o[1], co: o[2] }; return null; },
  nuevo(cam, lejos) {
    const a = azar(0, 6.2832), r = lejos ? azar(.55, 1) * this.R : Math.sqrt(azar(0, 1)) * this.R, x = cam.x + Math.cos(a) * r, z = cam.z + Math.sin(a) * r, L = this.celdas.get(((x + MITAD) >> 8) * 4096 + ((z + MITAD) >> 8)); if (!L) return null;
    let w = 0; for (const q of L) w += q[1]; if (azar(0, 1) > w / 2200) return null; let k = azar(0, w), e = null; for (const q of L) if ((k -= q[1]) <= 0) { e = q[0]; break; } if (!e) return null;
    const d = e.f & MARCA.IDA ? 1 : e.f & MARCA.VUELTA ? -1 : azar(0, 1) < .5 ? 1 : -1, s = azar(6, e.L - 6), u = azar(0, 1), tp = e.t <= 5 && u < .05 ? 3 : e.t <= 4 && u < .13 ? 4 : u < .28 ? 2 : u < .58 ? 1 : 0;
    for (const o of this.porVia.get(e.id * 2 + (d > 0 ? 1 : 0)) || []) if (Math.abs(o.s - s) < 16) return null;
    const c = { e, d, s, tp, v: this.VEL[e.t] * .8, k: azar(0, 1) < .3 ? 1 : 0, br: azar(.85, 1.1), sig: undefined, col: this.color(tp).clone(), par: 0 }; if (d < 0) c.s = s; const q = this.meta(c); c.x = q[0]; c.z = q[1]; c.dx = q[2]; c.dz = q[3]; return c; },
  meta(c) { const p = Vias.punto(c.e, c.s), t = this.carril(c.e, c.d, c.k); return [p.x - p.dz * t, p.z + p.dx * t, p.dx * c.d, p.dz * c.d]; },
  actualizar(dt, cam) {
    if (!this.im) return; const P = cam.position, alto = P.y - altura(P.x, P.z) > 1900; for (const i of this.im) i.visible = !alto; this.so.visible = !alto; if (alto || dt <= 0) return; dt = Math.min(dt, .1); this.t = (this.t || 0) + dt;
    const f = _s.set(0, 0, -1).applyQuaternion(cam.quaternion), l = Math.hypot(f.x, f.z) || 1, C = { x: P.x + f.x / l * this.R * .6, z: P.z + f.z / l * this.R * .6 };
    this.coches = this.coches.filter(c => !c.fuera && Math.hypot(c.x - C.x, c.z - C.z) < this.R * 1.15);
    const via = this.porVia; via.clear(); for (const c of this.coches) { const k = c.e.id * 2 + (c.d > 0 ? 1 : 0); (via.get(k) || via.set(k, []).get(k)).push(c); }
    for (let n = this.primera ? 60 : 4000; n-- && this.coches.length < this.N;) { const c = this.nuevo(C, this.primera); if (c) { this.coches.push(c); const k = c.e.id * 2 + (c.d > 0 ? 1 : 0); (via.get(k) || via.set(k, []).get(k)).push(c); } } this.primera = true;
    const av = c => c.d > 0 ? c.s : c.e.L - c.s; for (const L of via.values()) L.sort((a, b) => av(b) - av(a));
    for (const [, L] of via) for (let i = 0; i < L.length; i++) {
      const c = L[i], e = c.e, resta = e.L - av(c), lg = this.mod[c.tp].l; if (c.sig === undefined) c.sig = this.elige(c);
      let vm = this.VEL[e.t] * (e.f & MARCA.URBANA ? Math.min(1, 13.5 / this.VEL[e.t]) : 1) * c.br * (c.tp > 2 ? .85 : 1), del = null, hueco = 1e3;
      for (let j = i - 1; j >= 0; j--) if (L[j].k === c.k || !(e.f & 3) || e.w < 5.8) { del = L[j]; hueco = av(del) - av(c) - (lg + this.mod[del.tp].l) / 2; break; }
      const frena = (d, v) => { vm = Math.min(vm, Math.sqrt(Math.max(0, v * v + 2 * 2.6 * Math.max(0, d)))); };
      if (!del && c.sig && resta < 70) { const Q = via.get(c.sig.e.id * 2 + (c.sig.d > 0 ? 1 : 0)); if (Q && Q.length) { const o = Q[Q.length - 1]; if (o !== c) { del = o; hueco = resta + av(o) - (lg + this.mod[o.tp].l) / 2; } } }
      if (del) frena(hueco - 2 - c.v * .9, del.v);
      if (c.sig) { const g = c.sig.co; if (g < .92) frena(resta - 3, g < .35 ? 4 : g < .7 ? 6.5 : 10); if (c.sig.e.t > e.t) frena(resta, this.VEL[c.sig.e.t]); } else frena(resta - 6, 2.5);
      const n = c.d > 0 ? e.b : e.a; if (n.cr === undefined) n.cr = Vias.cruce(n) && !n.ar.some(q => Vias.aristas[q].t < 2);
      if (n.cr && resta < 40 && c.sig) { const mia = 5.5 + lg / 2; if (n.oc && n.oc !== c && this.t < n.ot && n.oe !== e.id) { if (resta > mia - 1.5) frena(resta - mia, 0); } else if (resta < 16) { n.oc = c; n.oe = e.id; n.ot = this.t + 2.6; } } // el primero en llegar tiene el cruce un instante
      c.v += clamp(vm - c.v, -6.5 * dt, 2.1 * dt); if (c.v < .05) c.v = 0; c.par = c.v < .3 ? c.par + dt : 0; if (c.par > 25) c.fuera = Math.hypot(c.x - P.x, c.z - P.z) > 250; // deshace atascos lejos de la vista
      c.s += c.v * dt * c.d; let seg = 0;
      while ((c.d > 0 ? c.s > c.e.L : c.s < 0) && seg++ < 8) { const so = c.d > 0 ? c.s - c.e.L : -c.s; if (c.sig === undefined) c.sig = this.elige(c); if (!c.sig) { if (c.e.f & 3) { c.fuera = true; c.s = clamp(c.s, 0, c.e.L); } else { c.s = c.d > 0 ? c.e.L : 0; c.d = -c.d; c.v = Math.min(c.v, 2); } c.sig = undefined; break; } c.e = c.sig.e; c.d = c.sig.d; c.s = c.d > 0 ? so : c.e.L - so; c.sig = undefined; }
      // el eje delantero va a su carril sin saltos y el trasero lo sigue: gira como un coche
      const q = this.meta(c), b = this.mod[c.tp].b / 2, fx = q[0] + q[2] * b, fz = q[1] + q[3] * b; let ax = c.x + c.dx * b, az = c.z + c.dz * b; const vx = fx - ax, vz = fz - az, D = Math.hypot(vx, vz), mx = c.v * dt * 1.35 + .004; if (D > 14) { c.x = q[0]; c.z = q[1]; c.dx = q[2]; c.dz = q[3]; } else { const m = D > mx ? mx / D : 1; ax += vx * m; az += vz * m; let rx = c.x - c.dx * b, rz = c.z - c.dz * b, ux = ax - rx, uz = az - rz; const u = Math.hypot(ux, uz) || 1; c.dx = ux / u; c.dz = uz / u; c.x = ax - c.dx * b; c.z = az - c.dz * b; }
    }
    // volcado a la GPU
    const N = this.im.map(() => 0), M = this._M || (this._M = new THREE.Matrix4()), S = this._S || (this._S = new THREE.Matrix4()), po = this.gl.attributes.position, di = this.gl.attributes.dir; let k = 0;
    for (const c of this.coches) {
      const m = this.mod[c.tp], i = N[c.tp]++, im = this.im[c.tp]; this.base(M, c.x, 0, c.z, c.dx, c.dz, m.b, c.e.pu ? (x, z) => this.cota(c.e, clamp(c.s + ((x - c.x) * c.dx + (z - c.z) * c.dz) * c.d, 0, c.e.L), x, z) : null); im.setMatrixAt(i, M); im.setColorAt(i, c.col);
      const E = M.elements, an = c.tp > 2 ? 3.1 : 2.3, w = c.tp > 2 ? .88 : .6; S.copy(M); const s = S.elements; for (let q = 0; q < 3; q++) { s[q] *= an; s[8 + q] *= m.l * 1.12; } s[12] = E[12] - SOL_LUZ.x * .35; s[13] = E[13] + .06; s[14] = E[14] - SOL_LUZ.z * .35; this.so.setMatrixAt(k, S);
      for (let q = 0; q < 4; q++) { const d = q < 2 ? 1 : -1, lx = q % 2 ? w : -w, lz = d * (m.l / 2 + .08), o = k * 4 + q; po.setXYZ(o, E[12] + E[0] * lx + E[8] * lz + E[4] * .72, E[13] + E[1] * lx + E[9] * lz + E[5] * .72, E[14] + E[2] * lx + E[10] * lz + E[6] * .72); di.setXYZ(o, E[8] * d, E[9] * d, E[10] * d); } k++;
    }
    this.im.forEach((im, i) => { im.count = N[i]; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }); this.so.count = k; this.so.instanceMatrix.needsUpdate = true; this.gl.setDrawRange(0, k * 4); po.needsUpdate = di.needsUpdate = true;
  }
};
