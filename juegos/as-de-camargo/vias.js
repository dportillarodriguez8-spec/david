'use strict';
// Red viaria real. Se decodifica como grafo (nodos y aristas, listo para tráfico), se dibuja en tres
// mapas cenitales que siguen a la cámara y el terreno los usa para asfaltar, enlosar y pintar.
// Arista en CALLES.red: tipo u8, marcas u8, ancho u8 (dm), segmentos u8, nombre u16, puntos u16 (x,z en 0,32 m)
const VIA = { AUTOPISTA: 0, TRONCAL: 1, ENLACE: 2, PRIMARIA: 3, SECUNDARIA: 4, TERCIARIA: 5, RESIDENCIAL: 6, CONVIVENCIA: 7, LOCAL: 8, SERVICIO: 9, PEATONAL: 10, SENDA: 11, PISTA: 12, FERROCARRIL: 13, CEBRA: 14, BICI: 15 };
const MARCA = { IDA: 1, VUELTA: 2, PUENTE: 4, URBANA: 8, DETALLE: 16, TIERRA: 32, TUNEL: 64 };
const Vias = {
  aristas: [], nodos: new Map(), rejilla: new Map(),
  leer() {
    const clave = (x, z) => Math.round(x * 3.125) * 1048576 + Math.round(z * 3.125);
    const mete = (t, f, w, nom, p, yy) => { const n = p.length / 2, s = new Float32Array(n); for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
      if (f & MARCA.DETALLE && f & MARCA.URBANA && t >= 6 && t <= 8 && w > 5.8 && !(f & (3 | MARCA.TIERRA))) w += 1.2; // hueco para una fila de coches aparcados
      const e = { id: this.aristas.length, t, f, w, nom, p, s, L: s[n - 1], yy }; this.aristas.push(e); if (t === VIA.CEBRA) return;
      for (const [k, i] of [['a', 0], ['b', n - 1]]) { const c = clave(p[i * 2], p[i * 2 + 1]); let q = this.nodos.get(c); if (!q) this.nodos.set(c, q = { x: p[i * 2], z: p[i * 2 + 1], ar: [] }); q.ar.push(e.id); e[k] = q; }
      if (t <= 10) for (let i = 0; i < n; i++) { const c = this.casilla(p[i * 2], p[i * 2 + 1]); let r = this.rejilla.get(c); if (!r) this.rejilla.set(c, r = new Set()); r.add(e.id); if (i) { const m = this.casilla((p[i * 2] + p[i * 2 - 2]) / 2, (p[i * 2 + 1] + p[i * 2 - 1]) / 2); if (m !== c) (this.rejilla.get(m) || this.rejilla.set(m, new Set()).get(m)).add(e.id); } } };
    let d = new DataView(bytes(CALLES.red)), o = 0; while (o < d.byteLength) { const t = d.getUint8(o), f = d.getUint8(o + 1), w = d.getUint8(o + 2) / 10, n = d.getUint8(o + 3) + 1, nom = d.getUint16(o + 4, true), p = new Float32Array(n * 2); o += 6; for (let i = 0; i < n * 2; i++, o += 2) p[i] = d.getUint16(o, true) / 3.125 - MITAD; mete(t, f, w, nom, p); }
    // corredor: origen de 32 bits y saltos de 16; los puentes y túneles llevan su rasante (extremos y centro, en dm)
    d = new DataView(bytes(REINOSA.red)); o = 0; while (o < d.byteLength) { const t = d.getUint8(o), f = d.getUint8(o + 1), w = d.getUint8(o + 2) / 10, n = d.getUint8(o + 3) + 1, nom = d.getUint16(o + 4, true), p = new Float32Array(n * 2); o += 6; let yy = null; if (f & MARCA.PUENTE) { yy = [0, 2, 4].map(k => d.getInt16(o + k, true) / 10 * VE); o += 6; }
      let x = d.getInt32(o, true), z = d.getInt32(o + 4, true); o += 8; p[0] = x / 3.125 - MITAD; p[1] = z / 3.125 - MITAD; for (let i = 1; i < n; i++, o += 4) { x += d.getInt16(o, true); z += d.getInt16(o + 2, true); p[i * 2] = x / 3.125 - MITAD; p[i * 2 + 1] = z / 3.125 - MITAD; } mete(t, f, w, nom, p, yy); }
  },
  casilla: (x, z) => ((x + MITAD) >> 7) * 4096 + ((z + MITAD) >> 7),
  // Para vehículos: posición y rumbo a s metros del inicio de una arista
  punto(e, s) { let i = 1; while (i < e.s.length - 1 && e.s[i] < s) i++; const L = e.s[i] - e.s[i - 1] || 1, k = clamp((s - e.s[i - 1]) / L, 0, 1), p = e.p, dx = (p[i * 2] - p[i * 2 - 2]) / L, dz = (p[i * 2 + 1] - p[i * 2 - 1]) / L; return { x: p[i * 2 - 2] + dx * L * k, z: p[i * 2 - 1] + dz * L * k, dx, dz }; },
  // Calles por las que se puede seguir al salir de una arista por su nodo final, respetando el sentido
  salidas(e, nodo) { return nodo.ar.map(i => this.aristas[i]).filter(q => q !== e && q.t <= 9 && !(q.f & MARCA.IDA && q.b === nodo) && !(q.f & MARCA.VUELTA && q.a === nodo)); },
  cercana(x, z, m = 45, ok = e => e.nom) { let r = null; const ci = (x + MITAD) >> 7, cj = (z + MITAD) >> 7; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const id of this.rejilla.get((ci + a) * 4096 + cj + b) || []) { const e = this.aristas[id], p = e.p; if (!ok(e)) continue; for (let i = 2; i < p.length; i += 2) { const vx = p[i] - p[i - 2], vz = p[i + 1] - p[i - 1], t = clamp(((x - p[i - 2]) * vx + (z - p[i - 1]) * vz) / (vx * vx + vz * vz || 1), 0, 1), d = Math.hypot(x - p[i - 2] - vx * t, z - p[i - 1] - vz * t); if (d < m) { m = d; r = e; } } } return r; },
  // ¿es calzada para coches? m amplía o reduce el borde
  calzada(x, z, m = 0) { const ci = (x + MITAD) >> 7, cj = (z + MITAD) >> 7; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const id of this.rejilla.get((ci + a) * 4096 + cj + b) || []) { const e = this.aristas[id], p = e.p, H = e.w / 2 + m; if (e.t > 9 || e.pu) continue; for (let i = 2; i < p.length; i += 2) { const vx = p[i] - p[i - 2], vz = p[i + 1] - p[i - 1], dx = x - p[i - 2], dz = z - p[i - 1], t = clamp((dx * vx + dz * vz) / (vx * vx + vz * vz || 1), 0, 1), u = dx - vx * t, v = dz - vz * t; if (u * u + v * v < H * H) return true; } } return false; },
  // ¿hay calzada, acera o pista bajo este punto?
  pisa(x, z, m = .9) { const ci = (x + MITAD) >> 7, cj = (z + MITAD) >> 7; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const id of this.rejilla.get((ci + a) * 4096 + cj + b) || []) { const e = this.aristas[id], p = e.p, H = e.w / 2 + m + (e.f & MARCA.URBANA ? 1.4 : 0); if (e.f & MARCA.TIERRA) continue; for (let i = 2; i < p.length; i += 2) { const vx = p[i] - p[i - 2], vz = p[i + 1] - p[i - 1], dx = x - p[i - 2], dz = z - p[i - 1], t = clamp((dx * vx + dz * vz) / (vx * vx + vz * vz || 1), 0, 1), u = dx - vx * t, v = dz - vz * t; if (u * u + v * v < H * H) return true; } } return enPista(x, z); },
  cruce: n => n.ar.filter(i => Vias.aristas[i].t <= 8).length > 2,
  crear(escena, render, calidad) {
    this.leer(); this.r = render; this.sc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200); this.cam.up.set(0, 0, -1);
    const cel = new Map(), de = (x, z) => { const k = ((x + MITAD) >> 10) * 4096 + ((z + MITAD) >> 10); return cel.get(k) || cel.set(k, { p: [], a: [], b: [], i: [] }).get(k); };
    for (const e of this.aristas) {
      if (e.f & MARCA.PUENTE && e.t !== VIA.SENDA) continue; const { p, s, L } = e, n = s.length, G = de(p[0], p[1]), ac = e.f & MARCA.URBANA ? (e.f & MARCA.DETALLE ? 2.2 : 1.6) : 0, H = e.w / 2 + ac, b0 = G.p.length / 3, j = (e.a && this.cruce(e.a) ? 1 : 0) + (e.b && this.cruce(e.b) ? 2 : 0);
      for (let i = 0; i < n; i++) {
        let ax = 0, az = 0, bx = 0, bz = 0; if (i) { const l = s[i] - s[i - 1] || 1; ax = (p[i * 2] - p[i * 2 - 2]) / l; az = (p[i * 2 + 1] - p[i * 2 - 1]) / l; } if (i < n - 1) { const l = s[i + 1] - s[i] || 1; bx = (p[i * 2 + 2] - p[i * 2]) / l; bz = (p[i * 2 + 3] - p[i * 2 + 1]) / l; }
        if (!i) { ax = bx; az = bz; } if (i === n - 1) { bx = ax; bz = az; } let nx = -(az + bz), nz = ax + bx; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const m = Math.min(2, 1 / Math.max(.3, -nx * az + nz * ax));
        for (const k of [-1, 1]) { G.p.push(p[i * 2] + nx * H * m * k, 0, p[i * 2 + 1] + nz * H * m * k); G.a.push(H * k, s[i], L, e.w / 2); G.b.push(e.t, e.f, j); }
        if (i) { const q = b0 + i * 2; G.i.push(q - 2, q - 1, q, q - 1, q + 1, q); }
      }
    }
    for (const q of this.nodos.values()) { const V8 = q.ar.map(i => this.aristas[i]).filter(e => e.t <= 9 && !(e.f & MARCA.PUENTE)); if (V8.length < 2) continue; const ur = this.cruce(q), W = V8.map(e => e.w).sort((a, b) => b - a), R = (ur ? W[0] : W[1]) / 2, G = de(q.x, q.z), c = G.p.length / 3; // disco que cierra la junta; en los cruces borra las líneas
      G.p.push(q.x, 0, q.z); G.a.push(0, 0, 0, R); G.b.push(ur ? 20 : 21, 0, 0); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; G.p.push(q.x + Math.cos(a) * R, 0, q.z + Math.sin(a) * R); G.a.push(0, 0, 0, R); G.b.push(ur ? 20 : 21, 0, 0); G.i.push(c, c + 1 + i, c + 1 + (i + 1) % 14); } }
    // salida: R asfalto, G pintura, B acera o losa, A tierra o balasto. La profundidad ordena las capas
    this.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { px: { value: 1 } }, blending: THREE.NoBlending,
      vertexShader: 'attribute vec4 a;attribute vec3 b;varying vec4 A;flat varying vec3 T;void main(){A=a;T=b;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float px;varying vec4 A;flat varying vec3 T;
        float raya(float d,float h){return clamp((h+px*.5-abs(d))/px,0.,1.)*min(1.,2.*h/px+.35);}
        void main(){int k=int(T.x+.5),f=int(T.y+.5),j=int(T.z+.5);float t=A.x,s=A.y,L=A.z,h=A.w,at=abs(t);vec4 c=vec4(1.,0.,0.,0.);float z=.6-(9.-min(T.x,9.))*.01;
          if(k>=20){gl_FragDepth=k==20?.45:.62;gl_FragColor=c;return;}
          if(k==14){gl_FragDepth=.30;if(px>1.5)discard;gl_FragColor=vec4(1.,smoothstep(.25,.25+px*1.2,abs(fract(s)-.5)*1.+.0)*.9,0.,0.);return;}
          float cb=(f&8)!=0?clamp((at-h)/px+.5,0.,1.):0.;if(cb>=1.&&k<=9){gl_FragDepth=.80;gl_FragColor=vec4(0.,0.,1.,0.);return;}
          if(k==10||k==11){gl_FragDepth=k==10?.74:.78;gl_FragColor=(f&32)!=0?vec4(0.,0.,0.,.85):vec4(0.,0.,1.,0.);return;}
          if(k==12||(f&32)!=0){gl_FragDepth=.77;gl_FragColor=vec4(0.,0.,0.,k==12?(.55+.45*smoothstep(.35,.7,at)):.9);return;}
          if(k==13){gl_FragDepth=.50;float v=raya(at-.72,.07),tr=step(.62,fract(s/.65))*step(at,1.3)*step(px,.4);gl_FragColor=vec4(tr*.5,v,0.,1.-v);return;}
          if(k==15){gl_FragDepth=.70;gl_FragColor=vec4(.75,raya(t,.05)*step(.5,fract(s/3.)),.25,0.);return;}
          float da=(j&1)!=0?s:1e3,db=(j&2)!=0?L-s:1e3,dj=min(da,db),libre=step(7.,dj),pin=0.;bool uni=(f&3)!=0||k==0,ur=(f&8)!=0,det=(f&16)!=0;
          float disc=smoothstep(px*.5,0.,abs(fract(s/9.)-.2)*9.-1.75);
          if(px<3.){
            if(!uni&&k<=5)pin=max(pin,raya(t,.075)*(dj<28.?1.:disc)*libre);
            if(!uni&&k==1)pin=max(pin,raya(at-3.4,.06)*disc);
            if(uni&&h>2.9)pin=max(pin,raya(t,.06)*disc*libre);
            if(k<=5&&!ur)pin=max(pin,raya(at-h+.35,k<=1?.10:.075)*step(5.,dj));
            if(det&&ur&&k>=6&&k<=8&&h>2.9&&!uni){float b=h-2.05;if(t>0.&&dj>10.){pin=max(pin,raya(t-b,.05)*step(.35,fract(s/1.2)));if(t>b)pin=max(pin,raya((fract(s/5.2)-.5)*5.2,.06));}} // aparcamiento
            if(ur&&k>=3&&k<=8){float u=(f&1)!=0?db:(f&2)!=0?da:(t>0.?db:da);pin=max(pin,raya(u-5.2,.2)*step(at,h-.3)*step(L*0.+12.,L));} // línea de detención
          }
          gl_FragDepth=z;gl_FragColor=vec4(1.-cb,pin*(1.-cb),cb,0.);}` });
    for (const G of cel.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(G.a, 4)); g.setAttribute('b', new THREE.Float32BufferAttribute(G.b, 3)); g.setIndex(G.i); this.sc.add(new THREE.Mesh(g, this.mat)); }
    const N = calidad === 'alta' ? 2048 : 1024; this.niv = [110, 380, 1900, 9600].map(S => { const rt = new THREE.WebGLRenderTarget(N, N, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); rt.texture.anisotropy = 8; return { S, rt, c: new THREE.Vector3(1e6, 1e6, S), N }; });
    this.uni = { v0: { value: this.niv[0].rt.texture }, v1: { value: this.niv[1].rt.texture }, v2: { value: this.niv[2].rt.texture }, v3: { value: this.niv[3].rt.texture }, vc: { value: this.niv.map(n => n.c) } };
    this.puentes(escena); this.mobiliario(escena, calidad); this.hitos(escena);
  },
  actualizar(cam) {
    { const c = cam.position, B = this.bocas; if (!B.t || --B.t < 0) { B.t = 12; B.L.sort((p, q) => (p.x - c.x) ** 2 + (p.z - c.z) ** 2 - (q.x - c.x) ** 2 - (q.z - c.z) ** 2); B.L.slice(0, 4).forEach((b, i) => { B.P[i].set(b.x, b.y, b.z, b.H); B.D[i].set(b.dx, b.dz, b.pe, 0); }); } }
    const f = _s.set(0, 0, -1).applyQuaternion(cam.quaternion), l = Math.hypot(f.x, f.z) || 1, h = Math.max(0, cam.position.y - altura(cam.position.x, cam.position.z));
    let hecho = false; this.niv.forEach((n, i) => { if (h > n.S * 1.6 || (!i && yo.vel > 170 && J.estado === 'juego' && h > 40)) return; const x = cam.position.x + f.x / l * n.S * .33, z = cam.position.z + f.z / l * n.S * .33; if (Math.max(Math.abs(x - n.c.x), Math.abs(z - n.c.y)) < n.S * .11 || (hecho && n.c.x < 9e5)) return; hecho = true;
      const p = n.S / n.N * 8; n.c.x = Math.round(x / p) * p; n.c.y = Math.round(z / p) * p; const c = this.cam, H = n.S / 2; c.left = c.bottom = -H; c.right = c.top = H; c.updateProjectionMatrix(); c.position.set(n.c.x, 100, n.c.y); c.lookAt(n.c.x, 0, n.c.y); this.mat.uniforms.px.value = n.S / n.N;
      const r = this.r, a = r.getRenderTarget(), ac = r.autoClear, col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(); r.setClearColor(0, 0); r.autoClear = true; r.setRenderTarget(n.rt); r.render(this.sc, c); r.setRenderTarget(a); r.autoClear = ac; r.setClearColor(col, al); });
  },
  // ---- superficie bajo unas ruedas o unos pies: terreno, tablero de puente o calzada de túnel, lo que toque a esa cota ----
  sobre: new Map(), bocas: { L: [], P: [0, 1, 2, 3].map(() => new THREE.Vector4(1e7, 0, 1e7, 0)), D: [0, 1, 2, 3].map(() => new THREE.Vector4(1, 0, 0, 0)) },
  puente(e) { for (let s = 0; ; s += 30) { const q = this.punto(e, Math.min(s, e.L)); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const k = ((q.x >> 5) + a) * 8192 + (q.z >> 5) + b; let L = this.sobre.get(k); if (!L) this.sobre.set(k, L = new Set()); L.add(e); } if (s >= e.L) break; } },
  piso(x, z, y, sal) {
    const g = Trafico.suelo(x, z); let m = g, en = null, bajo = false; const L = this.sobre.get((x >> 5) * 8192 + (z >> 5));
    if (L) for (const e of L) { const p = e.p, H = e.w / 2 + (e.pu.tu ? 1.3 : .5); for (let i = 2; i < p.length; i += 2) { const vx = p[i] - p[i - 2], vz = p[i + 1] - p[i - 1], l2 = vx * vx + vz * vz || 1, t = ((x - p[i - 2]) * vx + (z - p[i - 1]) * vz) / l2, l = Math.sqrt(l2); if (t < -.6 / l || t > 1 + .6 / l) continue; if (Math.abs((x - p[i - 2]) * vz - (z - p[i - 1]) * vx) / l > H) continue; const h = Trafico.cota(e, clamp(e.s[i / 2 - 1] + t * l, 0, e.L), x, z); if (h > y + 1.6) continue; if (e.pu.tu ? y < h + 7 : h > m) { m = h; en = e; if (e.pu.tu) bajo = true; } } if (bajo) break; }
    if (sal) { sal.e = en; sal.tunel = bajo; } return m; },
  tubo(e) { // bóveda con calzada, aceras y luminarias
    const M = this.mT || (this.mT = new Malla()), n = Math.max(1, Math.ceil(e.L / 7)), H = e.w / 2 + 1.3, S = [[-H, 0], [-H, 3.1], [-H * .82, 4.9], [-H * .45, 6], [0, 6.35], [H * .45, 6], [H * .82, 4.9], [H, 3.1], [H, 0]], F = []; let ac = 0;
    for (let i = 0; i <= n; i++) { const s = e.L * i / n, q = this.punto(e, s), y = lerp(e.pu.ya, e.pu.yb, i / n) + e.pu.fl * Math.sin(Math.PI * i / n); F.push((t, d) => [q.x - q.dz * t, y + d, q.z + q.dx * t]); }
    for (let i = 1; i <= n; i++) { const a = F[i - 1], b = F[i], on = i % 2, k = on ? 1 : .86, w = e.w / 2; for (let j = 1; j < S.length; j++) { const v = k * (j === 1 || j === 8 ? .62 : .36), c = j === 1 || j === 8 ? [v, v * .95, v * .82] : [v, v * .9, v * .74]; M.cara(c, a(...S[j - 1]), b(...S[j - 1]), b(...S[j]), a(...S[j])); }
      const as = [.085 * k + .02, .08 * k + .02, .075 * k + .02]; M.cara(as, a(-w, 0), b(-w, 0), b(w, 0), a(w, 0)); for (const l of [-1, 1]) { M.cara([.26 * k, .25 * k, .22 * k], a(w * l, .16), b(w * l, .16), b(H * l, .16), a(H * l, .16)).cara([.3 * k, .29 * k, .25 * k], a(w * l, 0), b(w * l, 0), b(w * l, .16), a(w * l, .16)).cara([.7 * k, .68 * k, .6 * k], a((w - .3) * l, .02), b((w - .3) * l, .02), b((w - .42) * l, .02), a((w - .42) * l, .02)); if (on) M.cara([6, 4.4, 2.4], a(H * .5 * l, 5.75), b(H * .5 * l, 5.75), b(H * .62 * l, 5.5), a(H * .62 * l, 5.5)); }
      if (on) M.cara([.7 * k, .68 * k, .6 * k], a(-.07, .02), b(-.07, .02), b(.07, .02), a(.07, .02)); }
    for (const [q, s, d] of [[e.a, 0, 1], [e.b, e.L, -1]]) { if (q.ar.some(i => this.aristas[i] !== e && this.aristas[i].f & MARCA.TUNEL)) continue; const p = this.punto(e, s), dx = p.dx * d, dz = p.dz * d, y = s ? e.pu.yb : e.pu.ya, pe = (s ? e.pu.ya - e.pu.yb : e.pu.yb - e.pu.ya) / e.L; this.bocas.L.push({ x: q.x, y, z: q.z, dx, dz, pe, H: H + .35 });
      // emboquille de hormigón
      const N = this.mB || (this.mB = new Malla()), c = [.55, .52, .47], o = [.42, .40, .36], P = (t, h, f) => [q.x - dz * t + dx * f, y + h, q.z + dx * t + dz * f], W = H + 5, A = 9.2; for (let j = 1; j < S.length; j++) { const [t0, h0] = S[j - 1], [t1, h1] = S[j], ex = (t, h) => h < 3.2 ? [Math.sign(t) * W, h] : [t / H * W, A]; N.cara(c, P(t0, h0, -.6), P(t1, h1, -.6), P(...ex(t1, h1), -.6), P(...ex(t0, h0), -.6)).cara(o, P(t0, h0, -.6), P(t0, h0, 1), P(t1, h1, 1), P(t1, h1, -.6)); }
      N.cara(c, P(-W, -3, -.6), P(-H, -3, -.6), P(-H, 0, -.6), P(-W, 0, -.6)).cara(c, P(W, -3, -.6), P(H, -3, -.6), P(H, 0, -.6), P(W, 0, -.6)).cara(c, P(-W, 3.1, -.6), P(-H, 3.1, -.6), P(-H * .82, 4.9, -.6), P(-W, A, -.6)).cara(c, P(W, 3.1, -.6), P(H, 3.1, -.6), P(H * .82, 4.9, -.6), P(W, A, -.6)).cara(o, P(-W - .3, A, -.8), P(W + .3, A, -.8), P(W + .3, A, 1.4), P(-W - .3, A, 1.4)).cara(o, P(-W - .3, A - .7, -.8), P(W + .3, A - .7, -.8), P(W + .3, A, -.8), P(-W - .3, A, -.8)); for (const l of [-1, 1]) N.cara(o, P(W * l, -3, -.6), P(W * l, A, -.6), P(W * l, A, 6), P(W * l, -3, 6)); }
  },
  puentes(escena) {
    const M = new Malla(), as = [.105, .105, .115], ho = [.52, .50, .47], bl = [.8, .78, .72], es = q => q.ar.filter(i => this.aristas[i].f & MARCA.PUENTE && this.aristas[i].t !== VIA.SENDA).length > 1, y0 = q => Math.max(0, altura(q.x, q.z)) + (es(q) ? 5.5 : .15);
    // sin pretil donde el borde cae dentro de otro tablero (calzadas pegadas y ramales)
    const PU = this.aristas.filter(e => e.f & MARCA.PUENTE && e.t !== VIA.SENDA && e.L >= 4), interior = (p, e) => PU.some(q => { if (q === e || Math.abs(q.p[0] - p[0]) > q.L + 20 || Math.abs(q.p[1] - p[2]) > q.L + 20) return false; for (let i = 2; i < q.p.length; i += 2) { const vx = q.p[i] - q.p[i - 2], vz = q.p[i + 1] - q.p[i - 1], t = clamp(((p[0] - q.p[i - 2]) * vx + (p[2] - q.p[i - 1]) * vz) / (vx * vx + vz * vz || 1), 0, 1); if (Math.hypot(p[0] - q.p[i - 2] - vx * t, p[2] - q.p[i - 1] - vz * t) < q.w / 2 + 1.1) return true; } return false; });
    for (const e of this.aristas) { if (!(e.f & MARCA.PUENTE) || e.t === VIA.SENDA || e.L < 4) continue; const tu = e.f & MARCA.TUNEL, ya = e.yy ? e.yy[0] + (tu ? 0 : .12) : y0(e.a), yb = e.yy ? e.yy[1] + (tu ? 0 : .12) : y0(e.b), fl = e.yy ? e.yy[2] - (e.yy[0] + e.yy[1]) / 2 : es(e.a) || es(e.b) ? 0 : Math.min(5.5, e.L * .09), pu = e.pu = { ya, yb, fl, tu }, n = Math.max(2, Math.ceil(e.L / 7)), h = e.w / 2 + .5, F = []; let pil = 12; this.puente(e); if (tu) { this.tubo(e); continue; }
      for (let i = 0; i <= n; i++) { const s = e.L * i / n, q = this.punto(e, s), y = Math.max(lerp(ya, yb, i / n) + fl * Math.sin(Math.PI * i / n), Math.max(0, altura(q.x, q.z)) + .15), nx = -q.dz, nz = q.dx, P = (t, d) => [q.x + nx * t, y + d, q.z + nz * t]; F.push({ P, y, q }); if (s > pil && s < e.L - 8) { pil += e.yy ? 42 : 26; const g = altura(q.x, q.z) - 7; if (y - g > 9) for (const t of e.w > 7 ? [-h * .55, h * .55] : [0]) M.barra(ho, [q.x + nx * t, g, q.z + nz * t], [q.x + nx * t, y - 1, q.z + nz * t], e.yy ? 1.5 : .8); } }
      for (let i = 1; i <= n; i++) { const a = F[i - 1].P, b = F[i].P; M.cara(e.t >= 10 && e.t < 13 ? ho : as, a(-h, 0), b(-h, 0), b(h, 0), a(h, 0)); if (e.t <= 5 && !(e.f & 3) && i % 2) M.cara(bl, a(-.08, .05), b(-.08, .05), b(.08, .05), a(.08, .05));
        for (const k of [-1, 1]) if (!interior(F[i].P(h * k, 0), e)) M.cara(ho, a(h * k, -1.3), b(h * k, -1.3), b(h * k, .95), a(h * k, .95)).cara(ho, a(h * k - .3 * k, 0), b(h * k - .3 * k, 0), b(h * k - .3 * k, .95), a(h * k - .3 * k, .95)).cara(ho, a(h * k, .95), b(h * k, .95), b(h * k - .3 * k, .95), a(h * k - .3 * k, .95)); M.cara(ho, a(-h, -1.3), b(-h, -1.3), b(h, -1.3), a(h, -1.3)); } }
    if (this.mT) { const t = new THREE.Mesh(this.mT.fin(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); escena.add(proyecta(t)); const b = new THREE.Mesh(this.mB.fin(), PBR.obra(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))); escena.add(proyecta(b)); }
    // normales hacia arriba en el tablero: material de dos caras
    escena.add(new THREE.Mesh(M.fin(), PBR.obra(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))));
  },
  mobiliario(escena, calidad) {
    const L = [], hay = new Set(), k = (x, z) => Math.floor((x + MITAD) / 45) * 4096 + Math.floor((z + MITAD) / 45); for (let i = 0; i < CALLES.farolas.length; i += 2) { const x = CALLES.farolas[i], z = CALLES.farolas[i + 1]; hay.add(k(x, z)); L.push([x, z, (x * 13 + z * 7) % 6.28]); }
    const A = []; for (const e of this.aristas) { if (!(e.f & MARCA.URBANA) || !(e.f & MARCA.DETALLE) || e.f & MARCA.PUENTE || e.t > 8) continue; let lado = 1;
      for (let s = 9; s < e.L - 6; s += 30) { const q = this.punto(e, s), t = (e.w / 2 + .7) * (lado = -lado), x = q.x - q.dz * t, z = q.z + q.dx * t; if (!hay.has(k(x, z))) L.push([x, z, Math.atan2(q.dx * lado, -q.dz * lado) + Math.PI]); }
      if (e.t >= 3 && e.t <= 5) for (let s = 15; s < e.L - 9; s += 13) { const q = this.punto(e, s); for (const l of [-1, 1]) { const t = (e.w / 2 + 1.5) * l; if ((q.x * 3.1 + q.z * 5.7 + l * 9 & 7) < 5) A.push([q.x - q.dz * t, q.z + q.dx * t]); } } }
    { const f = (P, m) => { let n = 0; for (const q of P) if (!this.calzada(q[0], q[1], m)) P[n++] = q; P.length = n; }; f(L, .1); f(A, .5); }
    const caña = new Malla(), g = [.20, .21, .22]; caña.barra(g, [0, -.5, 0], [0, 7.4, 0], .09).barra(g, [0, 7.4, 0], [0, 7.8, 1.5], .06).caja([.9, .8, .6], -.16, 7.72, 1.2, .16, 7.86, 2);
    const inst = (P, geo, mat, lim, pon) => { const c = new Map(); for (const q of P) { const i = (q[0] >> 10) * 4096 + (q[1] >> 10); (c.get(i) || c.set(i, []).get(i)).push(q); } for (const Q of c.values()) { const m = new THREE.InstancedMesh(geo, mat, Q.length); Q.forEach((q, i) => pon(m, q, i)); m.computeBoundingSphere(); m.userData.lim = lim; escena.add(proyecta(m)); Mundo.celdas.push(m); } };
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), e3 = new THREE.Vector3(), co = new THREE.Color();
    inst(L, caña.fin(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), calidad === 'alta' ? 1300 : 600, (m, q, i) => { m.setMatrixAt(i, M.compose(p.set(q[0], altura(q[0], q[1]), q[1]), Q.setFromAxisAngle(EJE.y, q[2]), U)); const k = (q[0] >> 5) * 8192 + (q[1] >> 5), P = Mundo.postes ??= new Map(); (P.get(k) || P.set(k, []).get(k)).push({ im: m, i, x: q[0], z: q[1], rum: q[2] }); });
    inst(A, Geo.arboles()[0][calidad === 'alta' ? 0 : 1], PBR.arbol(new THREE.MeshLambertMaterial({ vertexColors: true })), calidad === 'alta' ? 2200 : 900, (m, q, i) => { const e = 1.9 + (q[0] * 7 & 7) * .11, v = .8 + (q[1] * 5 & 7) * .06; m.setMatrixAt(i, (e => ((Mundo.alineados ??= new Map()).get(e) || Mundo.alineados.set(e, []).get(e)).push(q))((q[0] >> 5) * 8192 + (q[1] >> 5)) && M.compose(p.set(q[0], altura(q[0], q[1]) + .9, q[1]), Q.setFromAxisAngle(EJE.y, q[0]), e3.set(e, e * 1.25, e))); m.setColorAt(i, co.setRGB(.10 * v, .16 * v, .05 * v)); });
    const lu = []; for (const q of L) lu.push(q[0] + Math.sin(q[2]) * 1.6, altura(q[0], q[1]) + 7.6, q[1] + Math.cos(q[2]) * 1.6); const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(lu, 3));
    escena.add(capaFX(new THREE.Points(gl, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { alto: Humo.alto || (Humo.alto = { value: 800 }) }, vertexShader: 'uniform vec2 VEN;uniform float alto;varying float k;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float s=2.2*alto/max(1.,-v.z);gl_PointSize=clamp(s,1.6,40.);k=min(1.,s*.8+.12)*exp(v.z/5200.)*min(VEN.x*1.1,1.);if(VEN.x<.05)gl_Position=vec4(9.,9.,9.,1.);}', fragmentShader: 'varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(4.2,2.1,.75)*exp(-r*r*5.)*step(r,1.)*k,1.);}' })))); this.nf = L.length; this.na = A.length;
  },
  hitos(escena) {
    // iglesias en su sitio y con su orientación: nave, contrafuertes, ábside y torre campanario
    const m = [.58, .53, .45], o = [.44, .40, .34], t = [.52, .21, .12], n = [.03, .03, .04], h = .5, I = new Malla().caja(m, -.42, -.4, -.5, .5, h, .5).cara(m, [.5, h, .5], [.5, h, -.5], [.5, .82, 0]).cara(m, [-.42, h, -.5], [-.42, h, .5], [-.42, .82, 0]).cara(t, [-.44, h - .03, .55], [.53, h - .03, .55], [.53, .83, 0], [-.44, .83, 0]).cara(t, [.53, h - .03, -.55], [-.44, h - .03, -.55], [-.44, .83, 0], [.53, .83, 0]);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = -.2 + i * .2; I.caja(o, x - .015, -.4, s > 0 ? .5 : -.6, x + .015, .42, s > 0 ? .6 : -.5); I.cara(n, ...(s > 0 ? [[x + .07, .16, .505], [x + .12, .16, .505], [x + .12, .38, .505], [x + .095, .42, .505], [x + .07, .38, .505]] : [[x + .12, .16, -.505], [x + .07, .16, -.505], [x + .07, .38, -.505], [x + .095, .42, -.505], [x + .12, .38, -.505]])); }
    I.caja(m, -.62, -.4, -.24, -.40, 1.25, .24).caja(o, -.63, .86, -.26, -.39, .9, .26).caja(o, -.63, 1.23, -.26, -.39, 1.28, .26).cara(t, [-.63, 1.28, .26], [-.39, 1.28, .26], [-.51, 1.62, 0]).cara(t, [-.39, 1.28, .26], [-.39, 1.28, -.26], [-.51, 1.62, 0]).cara(t, [-.39, 1.28, -.26], [-.63, 1.28, -.26], [-.51, 1.62, 0]).cara(t, [-.63, 1.28, -.26], [-.63, 1.28, .26], [-.51, 1.62, 0]);
    for (const s of [-1, 1]) for (const x of [-.56, -.49]) I.cara(n, ...(s > 0 ? [[x, .96, .245], [x + .035, .96, .245], [x + .035, 1.16, .245], [x, 1.16, .245]] : [[x + .035, .96, -.245], [x, .96, -.245], [x, 1.16, -.245], [x + .035, 1.16, -.245]])); I.cara(n, [-.625, .96, -.09], [-.625, .96, .09], [-.625, 1.16, .09], [-.625, 1.16, -.09]).barra(n, [-.51, 1.6, 0], [-.51, 1.76, 0], .006);
    const L = [...CALLES.iglesias, ...REINOSA.iglesias], im = new THREE.InstancedMesh(I.fin(), PBR.edificio(new THREE.MeshStandardMaterial({ vertexColors: true, envMap: Mundo.entorno, envMapIntensity: .55 }), true), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), c = new THREE.Color();
    L.forEach(([x, z, a, b, r], i) => { im.setMatrixAt(i, M.compose(new THREE.Vector3(x, altura(x, z), z), Q.setFromAxisAngle(EJE.y, r), new THREE.Vector3(a * 1.05, clamp(b * 1.25, 12, 27), b * 1.06))); im.setColorAt(i, c.setRGB(1, .97, .92)); }); im.computeBoundingSphere(); escena.add(proyecta(im));
    // Centro Botín: dos volúmenes redondeados sobre pilares, asomados a la bahía
    const cb = new THREE.Group(), ma = new THREE.MeshStandardMaterial({ color: 0xdfe3e6, roughness: .22, metalness: .55, envMap: Mundo.entorno, side: THREE.DoubleSide }), vi = new THREE.MeshStandardMaterial({ color: 0x8ea4b3, roughness: .12, metalness: .95, envMap: Mundo.entorno, side: THREE.DoubleSide });
    for (const [x, l, w] of [[-15, 34, 12], [15, 29, 9.5]]) { cb.add(new THREE.Mesh(loft([[-l, x, 15, w * .86, 6.2, 3.4], [-l * .8, x, 15, w, 7.6, 3.4], [l * .8, x, 15, w, 7.6, 3.4], [l, x, 15, w * .86, 6.2, 3.4]], 30), ma)); for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, 11), vi); v.position.set(x, 15, s * (l + .02)); cb.add(v); } for (const z of [-.7, -.2, .3, .75]) for (const q of [-.6, .6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 12, 8), ma); p.position.set(x + q * w, 3, z * l); cb.add(p); } }
    const q = UTM(434933, 4812237); cb.position.set(q.x, Math.max(1, altura(q.x, q.z)), q.z); cb.rotation.y = .32; escena.add(proyecta(cb));
  }
};
const GL_VIAS = `uniform sampler2D v0,v1,v2,v3;uniform vec3 vc[4];
vec4 nivel(sampler2D m,vec3 c,vec2 p,out float k){vec2 u=vec2(p.x-c.x,c.y-p.y)/c.z;k=smoothstep(.5,.44,max(abs(u.x),abs(u.y)));return texture2D(m,u+.5);}
vec4 vias(vec2 p){float a,b,c,d;vec4 w=nivel(v0,vc[0],p,a),x=nivel(v1,vc[1],p,b),y=nivel(v2,vc[2],p,c),z=nivel(v3,vc[3],p,d);return mix(mix(mix(z*d,y,c),x,b),w,a);}`;
