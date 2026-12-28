'use strict';
// Geometría procedural: todo se construye con código, sin modelos externos.
class Malla {
  constructor() { this.p = []; this.c = []; }
  cara(col, ...v) { for (let i = 2; i < v.length; i++) for (const q of [v[0], v[i - 1], v[i]]) { this.p.push(q[0], q[1], q[2]); this.c.push(...col); } return this; }
  caja(col, x0, y0, z0, x1, y1, z1, techo = col) { // sin base
    const a = [x0, y0, z1], b = [x1, y0, z1], c = [x1, y0, z0], d = [x0, y0, z0], u = q => [q[0], y1, q[2]];
    return this.cara(col, a, b, u(b), u(a)).cara(col, b, c, u(c), u(b)).cara(col, c, d, u(d), u(c)).cara(col, d, a, u(a), u(d)).cara(techo, u(a), u(b), u(c), u(d));
  }
  barra(col, a, b, r) { // prisma triangular entre dos puntos, para celosías y ramas
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), u = new THREE.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), w = d.clone().cross(u);
    const k = [0, 1, 2].map(i => { const t = i * 2.0944, o = u.clone().multiplyScalar(Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r); return [A.clone().add(o).toArray(), B.clone().add(o).toArray()]; });
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; this.cara(col, k[i][0], k[j][0], k[j][1], k[i][1]); } return this;
  }
  copa(col, cx, cy, cz, rx, ry, det, sem) { // icosaedro deformado con ruido; base más oscura
    const g = new THREE.IcosahedronGeometry(1, det), q = g.attributes.position, R = (x, y, z) => 1 + .17 * Math.sin(x * 4.1 + sem) * Math.cos(z * 3.7 + sem * 2) + .12 * Math.sin(y * 6.3 + sem * 3);
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), r = R(x, y, z), s = .72 + .36 * (y * .5 + .5); this.p.push(cx + x * r * rx, cy + y * r * ry, cz + z * r * rx); this.c.push(col[0] * s, col[1] * s, col[2] * s); } return this;
  }
  fin() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; }
}
const Geo = {
  MURO: [.86, .80, .72], TEJA: [.62, .25, .14], TEJA2: [.50, .20, .12], GRIS: [.50, .49, .50], CLARO: [.66, .66, .68], NAVE: [.72, .73, .75], MADERA: [.30, .17, .09],
  // Unidad: x,z en [-.5,.5], y en [0,1]; la instancia la escala a la huella real
  edificios() {
    const { NAVE: v, MURO: m, TEJA: t, TEJA2: t2, GRIS: g, CLARO: c, MADERA: w } = this, k = .55, h = .64, y = h - .035, R = [];
    const dosAguas = M => M.caja(m, -.5, -.5, -.5, .5, h, .5).cara(m, [.5, h, .5], [.5, h, -.5], [.5, 1, 0]).cara(m, [-.5, h, -.5], [-.5, h, .5], [-.5, 1, 0])
      .cara(t, [-k, y, k], [k, y, k], [k, 1.01, 0], [-k, 1.01, 0]).cara(t, [k, y, -k], [-k, y, -k], [-k, 1.01, 0], [k, 1.01, 0]);
    // 0: dos aguas con chimenea
    R.push(dosAguas(new Malla()).caja(t2, .18, .75, -.24, .27, 1.09, -.14).fin());
    // 1: cuatro aguas
    R.push(new Malla().caja(m, -.5, -.5, -.5, .5, h, .5).cara(t, [-k, y, k], [k, y, k], [.2, 1, 0], [-.2, 1, 0]).cara(t, [k, y, -k], [-k, y, -k], [-.2, 1, 0], [.2, 1, 0]).cara(t2, [k, y, k], [k, y, -k], [.2, 1, 0]).cara(t2, [-k, y, -k], [-k, y, k], [-.2, 1, 0]).caja(t2, -.22, .8, .08, -.14, 1.07, .17).fin());
    // 2: casona montañesa: solana de madera entre muros cortafuegos
    { const M = dosAguas(new Malla()); for (const s of [-1, 1]) M.caja(m, s * .5 - .035, -.5, .5, s * .5 + .035, h, .64); M.caja(w, -.47, .30, .5, .47, .34, .63).caja(w, -.47, .42, .61, .47, .45, .63); for (let i = -4; i <= 4; i++) M.caja(w, i * .11 - .006, .34, .61, i * .11 + .006, .43, .63); M.cara(t, [-.56, h - .09, .70], [.56, h - .09, .70], [.56, h + .02, .5], [-.56, h + .02, .5]); R.push(M.fin()); }
    // 3: bloque plano con peto, casetón y máquinas
    R.push(new Malla().caja(m, -.5, -.5, -.5, .5, .93, .5, g).caja(c, -.5, .93, .47, .5, .97, .5).caja(c, -.5, .93, -.5, .5, .97, -.47).caja(c, -.5, .93, -.47, -.47, .97, .47).caja(c, .47, .93, -.47, .5, .97, .47).caja(m, -.14, .93, -.16, .12, 1.04, .14, g).caja(g, .24, .93, .1, .36, .98, .28).fin());
    // 4: torre de viviendas con terrazas corridas
    { const M = new Malla().caja(m, -.5, -.5, -.5, .5, .95, .5, g).caja(m, -.18, .95, -.2, .18, 1.03, .2, g); for (let i = 1; i < 8; i++) for (const s of [-1, 1]) M.caja(c, -.36, i * .115, s > 0 ? .5 : -.58, .36, i * .115 + .03, s > 0 ? .58 : -.5); R.push(M.fin()); }
    // 5: nave industrial en diente de sierra con lucernarios
    { const M = new Malla().caja(v, -.5, -.5, -.5, .5, .74, .5, c), n = 5; for (let i = 0; i < n; i++) { const a = -.5 + i / n, b = a + 1 / n; M.cara([.20, .27, .34], [a, .74, -.5], [a, .74, .5], [a, 1, .5], [a, 1, -.5]).cara(c, [a, 1, .5], [b, .74, .5], [b, .74, -.5], [a, 1, -.5]).cara(v, [a, .74, .5], [b, .74, .5], [a, 1, .5]).cara(v, [b, .74, -.5], [a, .74, -.5], [a, 1, -.5]); } R.push(M.fin()); }
    return R;
  },
  tipoEdificio(e) { const s = (e.x * 7 + e.z * 13 & 1023) / 1023, S = e.a * e.b; return e.h > 17 && S < 1500 ? 4 : S > 900 && e.h < 14 ? (s < .6 ? 5 : 3) : S > 420 || e.h > 13 ? 3 : s < .5 ? 0 : s < .78 ? 1 : 2; },
  // Especies: [cerca, lejos]. Copa en blanco (la tiñe la instancia) y tronco pardo
  arboles() {
    const L = [1, 1, 1];
    // tronco y ramas cónicos + tarjetas con ramilletes de hojas repartidas por la copa
    const cerca = (sem, celda, ramas, copas, n, tam, cae = 0) => { let s = sem; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [], N = [], C = [], U = [], v = (p, m, c, u) => { P.push(...p); N.push(...m); C.push(c, c, c); U.push(...u); };
      for (const [a, b, r0, r1] of ramas) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), u = new THREE.Vector3(Math.abs(d.x) > .9 ? 0 : 1, 0, Math.abs(d.x) > .9 ? 1 : 0).cross(d).normalize(), w = d.clone().cross(u), K = 7; for (let i = 0; i < K; i++) { const q = k => { const t = k / K * 6.2832; return u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w, Math.sin(t)); }, m = q(i), o = q(i + 1), pt = (O, m, R) => O.clone().addScaledVector(m, R).toArray(), z = [[pt(A, m, r0), m], [pt(A, o, r0), o], [pt(B, o, r1), o], [pt(A, m, r0), m], [pt(B, o, r1), o], [pt(B, m, r1), m]]; for (const [p, nn] of z) v(p, nn.toArray(), 1, [-1, 0]); } }
      let V = 0; for (const c of copas) V += c[3] * c[3] * c[4]; const cy = copas.reduce((a, c) => a + c[1], 0) / copas.length;
      for (const [x, y, z, R, H] of copas) for (let i = 0, k = Math.round(n * R * R * H / V); i < k; i++) { const f = i / k, ph = Math.acos(1 - 2 * (i + .5) / k), th = i * 2.39996 + sem, q = .55 + .45 * Math.sqrt(r()), d = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)), O = new THREE.Vector3(x + d.x * R * q, y + d.y * H * q, z + d.z * R * q);
        const no = new THREE.Vector3(d.x + (r() - .5) * 1.3, d.y * .8 + (r() - .5) * 1.3 + .15, d.z + (r() - .5) * 1.3).normalize(), a = new THREE.Vector3(0, 1, 0).cross(no).normalize(), b = no.clone().cross(a), t = r() * 6.28, T = tam * (.75 + r() * .5), e1 = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)).multiplyScalar(T / 2), e2 = a.multiplyScalar(-Math.sin(t)).addScaledVector(b, Math.cos(t)).multiplyScalar(T / 2);
        const nn = new THREE.Vector3(O.x, (O.y - cy) * .7 + .25, O.z).normalize().multiplyScalar(.7).addScaledVector(d, .5).normalize().toArray(), oc = (.42 + .58 * q ** 2) * (.72 + .28 * (d.y * .5 + .5)) * (.85 + r() * .3), e = (i1, i2) => [O.clone().addScaledVector(e1, i1).addScaledVector(e2, i2).toArray(), nn, oc, [(celda + .01 + (i1 * .5 + .5) * .98) / 3, i2 * .5 + .5]];
        for (const [i1, i2] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) v(...e(i1, i2)); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv2h', new THREE.Float32BufferAttribute(U, 2)); return g; };
    const lejos = M => { const g = M.fin(), n = g.attributes.position.count, u = new Float32Array(n * 2).fill(-2); g.setAttribute('uv2h', new THREE.BufferAttribute(u, 2)); return g; };
    const pino = () => { const K = []; for (let k = 0; k < 6; k++) K.push([0, .75 + k * .42, 0, .95 - k * .15, .24]); return K; };
    return [
      [cerca(11, 0, [[[0, -.6, 0], [0, 1.1, 0], .15, .10], [[0, .8, 0], [.55, 1.6, .1], .08, .03], [[0, .7, 0], [-.5, 1.5, -.25], .08, .03], [[0, 1, 0], [.05, 2.2, .1], .09, .02], [[0, .9, 0], [-.1, 1.6, .5], .06, .02]], [[0, 1.95, 0, .85, .75], [.5, 1.5, .2, .6, .52], [-.45, 1.45, -.25, .64, .55], [-.05, 1.45, .45, .5, .45]], 84, .80), lejos(new Malla().copa(L, 0, 1.55, 0, 1, 1, 2, 1))],
      [cerca(23, 1, [[[0, -.6, 0], [.05, 3.4, 0], .08, .025], [[0, 1.8, 0], [.42, 2.75, .1], .035, .012], [[0, 1.6, 0], [-.32, 2.4, -.15], .035, .012]], [[.05, 3.45, 0, .45, .7], [.42, 2.75, .12, .36, .4], [-.32, 2.35, -.15, .34, .42], [.05, 2.8, -.2, .3, .4]], 66, .68), lejos(new Malla().copa(L, 0, 2.8, 0, .5, 1.2, 1, 2))],
      [cerca(37, 2, [[[0, -.6, 0], [0, 3.1, 0], .11, .02]], pino(), 84, .86), lejos((() => { const M = new Malla(); for (let k = 0; k < 4; k++) M.copa(L, 0, .75 + k * .62, 0, .82 - k * .19, .55, 1, k); return M; })())]];
  },
  ALTO: 34, BRAZOS: [[-5.5, 24], [5.5, 24], [-4.2, 29], [4.2, 29], [0, 34]],
  apoyo() { // torre de celosía; crucetas a lo largo de x
    const M = new Malla(), c = [.42, .43, .45], N = 6, an = y => y < 22 ? 2.9 - y / 22 * 2.1 : .8 - (y - 22) / 12 * .65, e = [[-1, -1], [1, -1], [1, 1], [-1, 1]], pt = (i, y) => [e[i % 4][0] * an(y), y, e[i % 4][1] * an(y)];
    for (let n = 0; n < N; n++) { const a = n ? n * 34 / N : -3, b = (n + 1) * 34 / N; for (let i = 0; i < 4; i++) M.barra(c, pt(i, a), pt(i, b), .13).barra(c, pt(i, a), pt(i + 1, b), .07).barra(c, pt(i, b), pt(i + 1, b), .06); }
    for (const [x, y] of this.BRAZOS) if (x) { M.barra(c, [0, y + 1.6, 0], [x, y, 0], .09).barra(c, [0, y, .4], [x, y, 0], .08).barra(c, [0, y, -.4], [x, y, 0], .08).barra([.5, .2, .12], [x, y, 0], [x, y - 1.6, 0], .12); } return M.fin();
  },
  tendidos(escena) {
    const pos = [], im = [], q = new THREE.Vector3(), celdas = [];
    for (const l of TENDIDOS) {
      const P = []; for (let i = 0; i < l.length; i += 2) P.push([l[i], l[i + 1]]);
      const pt = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], r = Math.atan2(b[0] - a[0], b[1] - a[1]); im.push([p[0], p[1], r]); return { x: p[0], z: p[1], y: altura(p[0], p[1]), c: Math.cos(r), s: Math.sin(r) }; });
      for (let i = 1; i < pt.length; i++) { const a = pt[i - 1], b = pt[i], L = Math.hypot(a.x - b.x, a.z - b.z), f = Math.min(9, L * L / 9000), n = L > 150 ? 8 : 4;
        for (const [x, y] of this.BRAZOS) { const h = x ? y - 1.6 : y, w = t => [a.x + a.c * x + (b.x + b.c * x - a.x - a.c * x) * t, (a.y + h) * (1 - t) + (b.y + h) * t - 4 * f * t * (1 - t), a.z - a.s * x + (b.z - b.s * x - a.z + a.s * x) * t]; for (let j = 0; j < n; j++) pos.push(...w(j / n), ...w((j + 1) / n)); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); escena.add(new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying float a;void main(){vec4 v=viewMatrix*vec4(position,1.);a=.85*exp(v.z/420.);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;void main(){if(a<.01)discard;gl_FragColor=vec4(.05,.05,.06,a);}' })));
    const cel = new Map(), geo = this.apoyo(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), U = new THREE.Vector3(1, 1, 1);
    for (const t of im) { const k = Math.floor(t[0] / 2048) + ',' + Math.floor(t[1] / 2048); (cel.get(k) || cel.set(k, []).get(k)).push(t); }
    for (const L of cel.values()) { const m = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((t, i) => m.setMatrixAt(i, M.compose(q.set(t[0], altura(t[0], t[1]), t[1]), Q.setFromAxisAngle(Y, t[2]), U))); m.computeBoundingSphere(); m.userData.lim = 4500; escena.add(m); celdas.push(m); } return celdas;
  },
  depositos(escena) { // cilindro con casquete, escalera helicoidal y barandilla
    const M = new Malla(), n = 28, b = [.80, .79, .76]; const P = (i, y, r = 1) => [Math.cos(i / n * 6.2832) * r, y, Math.sin(i / n * 6.2832) * r];
    for (let i = 0; i < n; i++) { M.cara(b, P(i + 1, -.4), P(i, -.4), P(i, .94), P(i + 1, .94)).cara([.7, .69, .68], P(i + 1, .94), P(i, .94), P(i, 1.02, .5), P(i + 1, 1.02, .5)).cara([.7, .69, .68], P(i + 1, 1.02, .5), P(i, 1.02, .5), [0, 1.05, 0]).barra([.3, .3, .32], P(i, 1.02, .99), P(i + 1, 1.02, .99), .008); if (i < 16) M.barra([.3, .3, .32], P(i, i / 17, 1.03), P(i + 1, (i + 1) / 17, 1.03), .02); }
    const m = new THREE.InstancedMesh(M.fin(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), DEPOSITOS.length), X = new THREE.Matrix4(); DEPOSITOS.forEach(([x, z, r], i) => m.setMatrixAt(i, X.makeScale(r, clamp(r * .9, 5, 16), r).setPosition(x, altura(x, z), z))); m.computeBoundingSphere(); escena.add(m);
  }
};
