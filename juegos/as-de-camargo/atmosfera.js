'use strict';
// Dispersión atmosférica simple de Rayleigh y Mie con absorción de ozono, integrada una vez en CPU
// (el sol no se mueve) y guardada en una tabla que consultan el cielo, la bruma, el mar y los reflejos.
const SOL = (() => { const az = 292 * Math.PI / 180, el = 4.2 * Math.PI / 180; return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); })();
const Atmos = {
  RT: 6371e3, RA: 6451e3, BR: [5.8e-6, 13.5e-6, 33.1e-6], BM: 1.1e-5, BO: [.65e-6, 1.88e-6, .085e-6], HR: 8000, HM: 1200, G: .76,
  salida(y, mu, R) { const r = this.RT + y; return -r * mu + Math.sqrt(Math.max(0, r * r * (mu * mu - 1) + R * R)); },
  dens(h) { return [Math.exp(-h / this.HR), Math.exp(-h / this.HM), Math.max(0, 1 - Math.abs(h - 25e3) / 15e3)]; },
  trans(d) { return [0, 1, 2].map(i => Math.exp(-(this.BR[i] * d[0] + this.BM * 1.1 * d[1] + this.BO[i] * d[2]))); },
  haciaSol(h, mu) { // espesor óptico hasta salir de la atmósfera
    const r = this.RT + h; if (mu < 0 && r * Math.sqrt(1 - mu * mu) < this.RT) return null; const L = this.salida(h, mu, this.RA), d = [0, 0, 0], N = 14; let a = 0;
    for (let i = 0; i < N; i++) { const b = L * ((i + 1) / N) ** 2, t = (a + b) / 2, q = this.dens(Math.sqrt(r * r + t * t + 2 * r * t * mu) - this.RT); for (let k = 0; k < 3; k++) d[k] += q[k] * (b - a); a = b; } return d;
  },
  rayo(d) {
    const y0 = 150, r0 = this.RT + y0, L = this.salida(y0, d.y, this.RA), c = d.dot(SOL), g = this.G, N = 28, out = [0, 0, 0], ac = [0, 0, 0];
    const fr = 3 / (16 * Math.PI) * (1 + c * c), fm = 3 / (8 * Math.PI) * (1 - g * g) * (1 + c * c) / ((2 + g * g) * Math.pow(1 + g * g - 2 * g * c, 1.5)), iso = 1 / (4 * Math.PI); let a = 0;
    for (let i = 0; i < N; i++) {
      const b = L * ((i + 1) / N) ** 2.2, t = (a + b) / 2, dt = b - a, r = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * d.y), h = r - this.RT, q = this.dens(h), sx = d.x * t, sy = r0 + d.y * t, sz = d.z * t;
      for (let k = 0; k < 3; k++) ac[k] += q[k] * dt * .5; const s = this.haciaSol(h, (sx * SOL.x + sy * SOL.y + sz * SOL.z) / r);
      if (s) { const T = this.trans(s.map((v, k) => v + ac[k])); for (let k = 0; k < 3; k++) out[k] += T[k] * dt * (this.BR[k] * q[0] * (fr + .55 * iso) + this.BM * q[1] * (fm + .35 * iso)); } // el término isótropo aproxima la dispersión múltiple
      for (let k = 0; k < 3; k++) ac[k] += q[k] * dt * .5; a = b;
    } return out;
  },
  tabla() {
    const W = 96, H = 64, f = new Float32Array(W * H * 3), az0 = Math.atan2(SOL.z, SOL.x), d = new THREE.Vector3(), m = [0, 0, 0]; let pes = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const el = (j / (H - 1)) ** 2 * Math.PI / 2, a = az0 + 2 * Math.asin(i / (W - 1)); d.set(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); const c = this.rayo(d), k = (j * W + i) * 3, w = Math.cos(el) * j; pes += w; for (let n = 0; n < 3; n++) { f[k + n] = c[n]; m[n] += c[n] * w; } }
    const lum = (m[0] * .3 + m[1] * .59 + m[2] * .11) / pes, e = .30 / lum, D = new Uint16Array(W * H * 4); for (let i = 0; i < W * H; i++) { for (let n = 0; n < 3; n++) { const v = f[i * 3 + n] * e, L = Math.max(f[i * 3], f[i * 3 + 1], f[i * 3 + 2]) * e; D[i * 4 + n] = THREE.DataUtils.toHalfFloat(v / (1 + L * .55)); } D[i * 4 + 3] = THREE.DataUtils.toHalfFloat(1); }
    const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.lut = t;
    const T = this.trans(this.haciaSol(150, SOL.y)), mx = Math.max(...T); this.luzSol = T.map(v => Math.pow(v / mx, .85)); const am = m.map(v => v / pes / lum); this.luzCielo = am;
  }
};
Atmos.tabla();
const g3 = a => `vec3(${a.map(v => v.toFixed(5)).join(',')})`, b3 = (a, k) => g3(a.map(v => v * k));
const GL_CIELO = `
uniform sampler2D lutCielo;
const vec3 SOL=${g3(SOL.toArray())},LUZ_SOL=${g3(Atmos.luzSol)},LUZ_CIELO=${g3(Atmos.luzCielo)};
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
  vec3 T=exp(-d*(${b3(Atmos.BR, 1.3)}*q+vec3(3.6e-5,3.8e-5,4.1e-5)*m));
  return col*T+cielo(normalize(vec3(r.x,max(r.y,0.)*.7+.012,r.z)))*(1.-T);
}`;
for (const k of ['basic', 'lambert', 'standard', 'physical', 'sprite', 'points', 'phong']) THREE.ShaderLib[k].uniforms.lutCielo = { value: Atmos.lut };
