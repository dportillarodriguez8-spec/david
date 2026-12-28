'use strict';
// Dispersión atmosférica simple de Rayleigh y Mie con absorción de ozono, integrada una vez en CPU
// (el sol no se mueve) y guardada en una tabla que consultan el cielo, la bruma, el mar y los reflejos.
const SOL = (() => { const az = 292 * Math.PI / 180, el = 8 * Math.PI / 180; return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); })();
const Atmos = {
  RT: 6371e3, RA: 6451e3, BR: [5.8e-6, 13.5e-6, 33.1e-6], BM: 1.1e-5, BO: [.65e-6, 1.88e-6, .085e-6], HR: 8000, HM: 1200, G: .76,
  salida(y, mu, R) { const r = this.RT + y; return -r * mu + Math.sqrt(Math.max(0, r * r * (mu * mu - 1) + R * R)); },
  dens(h) { return [Math.exp(-h / this.HR), Math.exp(-h / this.HM), Math.max(0, 1 - Math.abs(h - 25e3) / 15e3)]; },
  trans(d) { return [0, 1, 2].map(i => Math.exp(-(this.BR[i] * d[0] + this.BM * 1.1 * d[1] + this.BO[i] * d[2]))); },
  haciaSol(h, mu) { // espesor óptico hasta salir de la atmósfera
    const r = this.RT + h; if (mu < 0 && r * Math.sqrt(1 - mu * mu) < this.RT) return null; const L = this.salida(h, mu, this.RA), d = [0, 0, 0], N = 14; let a = 0;
    for (let i = 0; i < N; i++) { const b = L * ((i + 1) / N) ** 2, t = (a + b) / 2, q = this.dens(Math.sqrt(r * r + t * t + 2 * r * t * mu) - this.RT); for (let k = 0; k < 3; k++) d[k] += q[k] * (b - a); a = b; } return d;
  },
  rayo(d, SOL) {
    const y0 = 150, r0 = this.RT + y0, L = this.salida(y0, d.y, this.RA), c = d.dot(SOL), g = this.G, N = 28, out = [0, 0, 0], ac = [0, 0, 0];
    const fr = 3 / (16 * Math.PI) * (1 + c * c), fm = 3 / (8 * Math.PI) * (1 - g * g) * (1 + c * c) / ((2 + g * g) * Math.pow(1 + g * g - 2 * g * c, 1.5)), iso = 1 / (4 * Math.PI); let a = 0;
    for (let i = 0; i < N; i++) {
      const b = L * ((i + 1) / N) ** 2.2, t = (a + b) / 2, dt = b - a, r = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * d.y), h = r - this.RT, q = this.dens(h), sx = d.x * t, sy = r0 + d.y * t, sz = d.z * t;
      for (let k = 0; k < 3; k++) ac[k] += q[k] * dt * .5; const s = this.haciaSol(h, (sx * SOL.x + sy * SOL.y + sz * SOL.z) / r);
      if (s) { const T = this.trans(s.map((v, k) => v + ac[k])); for (let k = 0; k < 3; k++) out[k] += T[k] * dt * (this.BR[k] * q[0] * (fr + .55 * iso) + this.BM * q[1] * (fm + .35 * iso)); } // el término isótropo aproxima la dispersión múltiple
      for (let k = 0; k < 3; k++) ac[k] += q[k] * dt * .5; a = b;
    } return out;
  },
  // forma del cielo para una altura del sol: solo depende de ella, porque la tabla se mide desde su acimut
  forma(el) {
    const W = 96, H = 64, f = new Float32Array(W * H * 3), S = new THREE.Vector3(Math.cos(el), Math.sin(el), 0), d = new THREE.Vector3(), m = [0, 0, 0]; let pes = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const el = (j / (H - 1)) ** 2 * Math.PI / 2, a = 2 * Math.asin(i / (W - 1)); d.set(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); const c = this.rayo(d, S), k = (j * W + i) * 3, w = Math.cos(el) * j; pes += w; for (let n = 0; n < 3; n++) { f[k + n] = c[n]; m[n] += c[n] * w; } }
    const lum = (m[0] * .3 + m[1] * .59 + m[2] * .11) / pes, e = .30 / lum; for (let i = 0; i < W * H * 3; i += 3) { const L = Math.max(f[i], f[i + 1], f[i + 2]) * e; for (let n = 0; n < 3; n++) f[i + n] *= e / (1 + L * .55); } const h = this.haciaSol(150, Math.max(.004, S.y)), T = this.trans(h), mx = Math.max(...T);
    return { el, f, sol: T.map(v => Math.pow(v / mx, .85)), cielo: m.map(v => v / pes / lum) };
  },
  // mezcla dos formas y escribe la tabla: brillo del cielo, tinte nocturno y velo gris de las nubes de lluvia
  escribe(A, B, k, S, ll = 0) {
    const N = 96 * 64, D = this.dat ??= new Uint16Array(N * 4), g = S / .3, H = THREE.DataUtils.toHalfFloat, no = clamp01((.05 - S) / .045); for (let i = 0; i < N; i++) { const r = A.f[i * 3] + (B.f[i * 3] - A.f[i * 3]) * k, v = A.f[i * 3 + 1] + (B.f[i * 3 + 1] - A.f[i * 3 + 1]) * k, a = A.f[i * 3 + 2] + (B.f[i * 3 + 2] - A.f[i * 3 + 2]) * k, e = (i / 96 | 0) / 63, gr = .30 * (.72 + .5 * e) * .8; D[i * 4] = H(((r + (gr - r) * ll) * (1 - no * .55)) * g + no * .0016); D[i * 4 + 1] = H(((v + (gr * 1.06 - v) * ll) * (1 - no * .3)) * g + no * .0030); D[i * 4 + 2] = H((a + (gr * 1.07 - a) * ll) * g + no * .0068); D[i * 4 + 3] = 15360; }
    if (this.lut) { this.lut.needsUpdate = true; return; }
    const W = 96, H2 = 64, t = new THREE.DataTexture(D, W, H2, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.lut = t;
  }
};
const clamp01 = v => Math.min(1, Math.max(0, v)); { const f = Atmos.base = Atmos.forma(8 * Math.PI / 180); Atmos.escribe(f, f, 0, .3); Atmos.luzSol = f.sol; Atmos.luzCielo = f.cielo; }
// Valores que cambian con la hora y el tiempo. SOL: sol real; ASTRO: el que alumbra (sol o luna); LUZD: dirección de las sombras.
// AIRE: densidad de la bruma, niebla baja y cota de su base; CLI: asfalto mojado, lluvia, noche y exposición; VEN: ventanas encendidas
const UNI = { SOL: { value: SOL }, ASTRO: { value: SOL.clone() }, LUZD: { value: null }, LUZ_SOL: { value: new THREE.Vector3(...Atmos.luzSol) }, LUZ_CIELO: { value: new THREE.Vector3(...Atmos.luzCielo) }, AIRE: { value: new THREE.Vector3(1, 0, 0) }, CLI: { value: new THREE.Vector4(0, 0, 0, 1) }, VEN: { value: new THREE.Vector2(1, .13) } };
const g3 = a => `vec3(${a.map(v => v.toFixed(5)).join(',')})`, b3 = (a, k) => g3(a.map(v => v * k));
const GL_CIELO = `
uniform sampler2D lutCielo;
uniform vec3 SOL,ASTRO,LUZD,LUZ_SOL,LUZ_CIELO,AIRE;uniform vec4 CLI;uniform vec2 VEN;
vec3 cielo(vec3 d){
  float el=asin(clamp(d.y,0.,1.)),c=dot(normalize(d.xz+1e-5),normalize(SOL.xz));
  vec2 u=vec2(sqrt(clamp(.5-.5*c,0.,1.)),sqrt(el/1.5707963));
  return texture2D(lutCielo,u*vec2(95./96.,63./64.)+vec2(.5/96.,.5/64.)).rgb;
}
// perspectiva aérea: extinción por color y luz dispersada hacia el ojo, con densidad según la altura
vec3 bruma(vec3 col,vec3 w){
  float d=length(w);vec3 r=w/max(d,1e-3);float a=max(cameraPosition.y,0.),y=w.y;
  float km=y/1500.,kr=y/8000.;
  float m=exp(-a/1500.)*(abs(km)<1e-3?1.:(1.-exp(-km))/km),q=exp(-a/8000.)*(abs(kr)<1e-3?1.:(1.-exp(-kr))/kr);
  vec3 T=exp(-d*(${b3(Atmos.BR, 1.3)}*q+vec3(3.6e-5,3.8e-5,4.1e-5)*m*AIRE.x));
  if(AIRE.y>0.){float kn=clamp(y/45.,-60.,60.);T*=exp(-d*AIRE.y*exp(-clamp(cameraPosition.y-AIRE.z,-20.,2600.)/45.)*(abs(kn)<1e-3?1.:(1.-exp(-kn))/kn));}
  return col*T+cielo(normalize(vec3(r.x,max(r.y,0.)*.7+.012,r.z)))*(1.-T);
}`;
for (const k of ['basic', 'lambert', 'standard', 'physical', 'sprite', 'points', 'phong']) THREE.ShaderLib[k].uniforms.lutCielo = { value: Atmos.lut };
