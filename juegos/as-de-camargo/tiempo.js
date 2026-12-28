'use strict';
// Reloj del mundo: sol y luna en su sitio para Camargo a finales de mayo, y todo lo que depende de ellos.
const Luz = {
  hora: 20.79, noche: 0, fija: true, F: null, BASE: 20.79, _d: new THREE.Vector3(), ult: null,
  CIE: [[-18, .0105], [-12, .014], [-8, .025], [-5, .05], [-2, .11], [2, .2], [8, .30], [20, .34], [45, .36], [80, .37]], EXP: [[-14, 2.3], [-8, 1.9], [-3, 1.3], [8, 1], [25, .74], [50, .62]], ALT: [-14, -9, -5.5, -3, -1, 1.5, 4.5, 8, 14, 26, 45, 68],
  tabla(T, x) { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x < T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; },
  reloj() { const h = ((this.hora % 24) + 24) % 24, m = Math.floor(h % 1 * 60); return (h | 0) + ':' + String(m).padStart(2, '0'); },
  astro(h, dec, out) { const H = (h - 14.25) * Math.PI / 12, l = 43.4 * Math.PI / 180, d = dec * Math.PI / 180, se = Math.sin(l) * Math.sin(d) + Math.cos(l) * Math.cos(d) * Math.cos(H), ax = -Math.cos(d) * Math.sin(H), an = Math.sin(d) * Math.cos(l) - Math.cos(d) * Math.cos(H) * Math.sin(l); return out.set(ax, se, -an).normalize(); },
  async prepara() { if (this.F) return; const F = []; for (const a of this.ALT) { F.push(a === 8 ? Atmos.base : Atmos.forma(a * Math.PI / 180)); await new Promise(r => setTimeout(r)); } this.F = F; },
  actualizar(dt) { if (this.fija || !this.F) return; this.hora = (this.hora + dt / 120) % 24; this.t = (this.t || 0) - dt; if (this.t <= 0) { this.t = .5; this.aplica(); } },
  salta(h) { this.meta = undefined; this.hora = (this.hora + h) % 24; this.aplica(true); radio('', 'Son las ' + this.reloj(), 2); },
  original() { this.hora = this.BASE; this.fija = true; Clima.l = Clima.n = 0; Clima.lluvia = Clima.mojado = Clima.niebla = 0; if (this.F && this.ult) this.aplica(true, true); this.ult = null; },
  aplica(ya, base) {
    const S = base ? SOL.set(...[292, 8].map(v => v * Math.PI / 180).reduce((a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)])) : this.astro(this.hora, 20, SOL), el = Math.asin(S.y) * 180 / Math.PI, ll = Clima.lluvia, nb = Clima.niebla, U = UNI;
    let i = 1; while (i < this.ALT.length - 1 && el > this.ALT[i]) i++; const A = this.F[i - 1], B = this.F[i], k = clamp((el - this.ALT[i - 1]) / (this.ALT[i] - this.ALT[i - 1]), 0, 1), cs = this.tabla(this.CIE, el) * (1 - ll * .16), no = this.noche = 1 - smooth(-7, 1.5, el), gris = Math.max(ll * .92, nb * .6);
    const mez = (a, b) => a.map((v, n) => lerp(v, b[n], k)), ro = smooth(7, 0, el) * .3, so = mez(A.sol, B.sol).map((v, n) => lerp(v, [1, .72, .5][n], ro)), ci = mez(A.cielo, B.cielo).map((v, n) => lerp(v, [1.02, .96, 1.12][n], ro * 2)), luna = el < -5, L = this._d; if (luna) this.astro(this.hora + 10.6, 6, L); else L.copy(S); U.ASTRO.value.copy(L);
    const I = luna ? .055 * smooth(-5, -9, el) * smooth(-.02, .15, L.y) * (1 - ll * .8) : smooth(-2.2, 5, el) * (1 + .28 * smooth(10, 40, el)) * (1 - gris); if (luna) U.LUZ_SOL.value.set(.55 * I, .72 * I, I); else U.LUZ_SOL.value.set(...so.map(v => v * I)); const nk = smooth(.05, .006, cs), gg = [.96, 1.03, 1.04];
    U.LUZ_CIELO.value.set(...ci.map((v, n) => lerp(lerp(v, [.55, .78, 1.5][n], nk), gg[n], gris * .8) * cs / .3 * (1 + ll * .25)));
    U.AIRE.value.set(1 + ll * 7 + nb * 6, nb * .011 + ll * .0011 + (el < 12 && !base ? .00035 : 0), U.AIRE.value.z); U.CLI.value.set(Clima.mojado, ll, base ? 0 : no, base ? 1 : this.tabla(this.EXP, el) * (1 + ll * .45 * (1 - no))); const v = base ? 1 : Math.max(smooth(16, 5, el), ll * .7); U.VEN.value.set(v * (1 - .45 * no), base ? .13 : .06 + .20 * v * (this.hora > 1 && this.hora < 6 ? .35 : 1));
    // la tabla del cielo, las sombras y los reflejos se rehacen solo cuando se nota
    const u = this.ult ??= { el: 99, ll: -1, nb: -1, az: 99, s: new THREE.Vector3(9, 9, 9) }; if (ya || Math.abs(u.el - el) > .25 || Math.abs(u.ll - ll) > .02 || Math.abs(u.nb - nb) > .03) { u.el = el; u.ll = ll; u.nb = nb; Atmos.escribe(A, B, k, cs, Math.max(ll, nb * .55) * .92); this.rf = true; }
    const D = _v7.set(L.x, Math.max(L.y, .42), L.z).normalize(); if (ya || u.s.distanceTo(D) > .011) { u.s.copy(D); SOL_LUZ.copy(D); Mundo.sol.position.copy(D); for (const n of Sombras.niv) n.c.x = 1e6; }
    const c = U.LUZ_CIELO.value; Mundo.hemi.color.setRGB(c.x * .72, c.y * .72, c.z * .72); Mundo.hemi.groundColor.copy(Mundo.hemi.g0).multiplyScalar((c.x + c.y + c.z) / 3); const s = U.LUZ_SOL.value; Mundo.sol.color.setRGB(s.x, s.y, s.z);
    this.te = (this.te || 0) - .5; if (ya || (this.rf && this.te <= 0)) { this.te = 5; this.rf = false; Mundo.copiaEnt(Mundo.pm.fromScene(Mundo.scEnt)); }
  }
};
const Clima = {
  lluvia: 0, mojado: 0, viento: .3, niebla: 0, l: 0, n: 0, prox: 420,
  cambia(q) { const m = q ?? (this.l ? 'niebla' : this.n ? 'sol' : 'lluvia'); this.l = m === 'lluvia' ? azar(.7, 1) : 0; this.n = m === 'niebla' ? 1 : 0; this.prox = azar(240, 520); if (!q) radio('', { lluvia: 'Entra lluvia del Cantábrico', niebla: 'Baja la niebla al valle', sol: 'Se abre el cielo' }[m], 2.5); },
  actualizar(dt, cam) {
    if (Luz.fija) { if (this.g) this.g.visible = false; return; } this.prox -= dt; if (this.prox < 0) this.cambia(Math.random() < (this.l ? .8 : .45) ? 'sol' : Math.random() < .7 ? 'lluvia' : 'niebla'); const v = (a, b, t) => a + clamp(b - a, -dt / t, dt / t); this.lluvia = v(this.lluvia, this.l, 14); this.niebla = v(this.niebla, this.n, 18); this.mojado = this.lluvia > .1 ? v(this.mojado, Math.min(1, this.lluvia * 1.3), 16) : v(this.mojado, 0, 90); this.viento = lerp(this.viento, .3 + this.lluvia * .55, dt * .2);
    UNI.AIRE.value.z = lerp(UNI.AIRE.value.z, Math.max(0, altura(cam.position.x, cam.position.z)), Math.min(1, dt * .7)); this.cortina(cam);
  },
  cortina(cam) { // gotas alargadas que caen en una caja alrededor de la cámara
    if (!this.g) { const N = Mundo.calidad === 'alta' ? 9000 : 3500, p = new Float32Array(N * 6), k = new Float32Array(N * 2), g = new THREE.BufferGeometry(); for (let i = 0; i < N; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.set([...a, ...a], i * 6); k[i * 2 + 1] = 1; } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1)); this.g = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: Mundo.tiempo, v: { value: new THREE.Vector3() } },
      vertexShader: 'attribute float k;uniform float t;uniform vec3 v;uniform vec4 CLI;varying float a;varying vec3 w;void main(){vec3 B=vec3(26.,15.,26.),V=vec3(2.2,-9.5,1.1);vec3 q=mod(position*B+V*t*(.85+.3*fract(position.x*37.))-cameraPosition,B)-B*.5;q+=cameraPosition-(V-v*.55)*k*.042;w=q;vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;a=(1.-k)*smoothstep(13.,6.,-m.z)*smoothstep(.4,2.,-m.z)*step(fract(position.z*91.),CLI.y);}',
      fragmentShader: 'uniform vec3 LUZ_CIELO;' + Luces.GL + 'varying float a;varying vec3 w;void main(){gl_FragColor=vec4(LUZ_CIELO*.42+luzLocal(w,vec3(0.,1.,0.))*1.6,a*.34);}' })); this.g.frustumCulled = false; this.g.renderOrder = 9; escena.add(capaFX(this.g)); }
    this.g.visible = this.lluvia > .02 && altura(cam.position.x, cam.position.z) + 900 > cam.position.y; const v = Calle.veh; this.g.material.uniforms.v.value.set(v ? Math.sin(v.rum) * v.u : 0, 0, v ? Math.cos(v.rum) * v.u : 0);
  }
};
