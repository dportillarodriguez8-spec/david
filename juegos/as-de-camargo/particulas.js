'use strict';
// Partículas simuladas en la GPU: la CPU solo envía emisores; posición, velocidad, gravedad,
// turbulencia y choque con el terreno y el mar se calculan en una textura de estado.
// Tipo: color, opacidad (0 = aditivo), vida, tamaño inicial y final, gravedad, rozamiento, turbulencia, rebote
const TIPOS = {
  estela: { c: [.30, .25, .26], o: .5, v: 2.6, a: 2.2, b: 14, g: .6, d: 1.2, t: 7, r: 0 },
  fuego: { c: [1.5, .50, .10], o: 0, v: .85, a: 9, b: 30, g: 7, d: 2.2, t: 16, r: 0 },
  humo: { c: [.05, .042, .045], o: .55, v: 4.2, a: 8, b: 46, g: 4, d: 1.1, t: 12, r: 0 },
  chispa: { c: [9, 3.6, .9], o: 0, v: 1.7, a: 1.3, b: .4, g: -30, d: .45, t: 0, r: .5 },
  destello: { c: [4, 2.2, 1], o: 0, v: .26, a: 80, b: 150, g: 0, d: 0, t: 0, r: 0 },
  agua: { c: [.52, .47, .48], o: .5, v: 1.9, a: 3, b: 17, g: -26, d: .7, t: 5, r: 0 },
  bengala: { c: [6, 3.2, 1.3], o: 0, v: .09, a: 4.5, b: 2.5, g: 0, d: 0, t: 0, r: 0 },
  polvo: { c: [.26, .22, .17], o: .55, v: 1.2, a: 2, b: 13, g: 1, d: 1.5, t: 6, r: 0 },
  derrape: { c: [.50, .47, .46], o: .34, v: 2.4, a: 1.6, b: 11, g: 1.2, d: 1.6, t: 4, r: 0 }
};
const NTIPO = Object.fromEntries(Object.keys(TIPOS).map((k, i) => [k, i]));
const Humo = { ME: 64,
  crear(esc, render, calidad) {
    this.gpu = render.extensions.has('EXT_color_buffer_float'); this.cola = []; this.ini = 0; this.f = calidad === 'alta' ? 1 : .4; this.alto = { value: 800 }; this.r = render;
    const L = this.L = this.gpu ? (calidad === 'alta' ? 256 : 128) : 64; this.N = L * L; const T = Object.values(TIPOS), arr = (n, f) => `const vec4 ${n}[${T.length}]=vec4[${T.length}](${T.map(t => `vec4(${f(t).map(x => x.toFixed(4)).join(',')})`).join(',')});`;
    this.tabla = arr('TA', t => [...t.c, t.o]) + arr('TB', t => [t.v, t.a, t.b, t.g]) + arr('TC', t => [t.d, t.t, t.r, 0]);
    const g = new THREE.BufferGeometry(), p = new Float32Array(this.N * 3); for (let i = 0; i < this.N; i++) { p[i * 3] = (i % L + .5) / L; p[i * 3 + 1] = (Math.floor(i / L) + .5) / L; } g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    if (this.gpu) this.crearSim(calidad); else { const at = () => { const t = new THREE.DataTexture(new Float32Array(this.N * 4), L, L, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }; this.tp = at(); this.tv = at(); this.vel = new Float32Array(this.N * 3); this.tp.image.data.fill(2); }
    this.mat = new THREE.ShaderMaterial({ uniforms: { P: { value: this.tp }, W: { value: this.tv }, alto: this.alto, lutCielo: { value: Atmos.lut } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `uniform highp sampler2D P,W;uniform float alto;${this.tabla}varying vec4 k;varying float sm;varying vec3 vFogW;
        void main(){vec4 p=texture2D(P,position.xy),w=texture2D(W,position.xy);if(p.w>=1.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;return;}
        int ti=int(floor(w.w/16.));float es=(floor(mod(w.w,16.))+1.)*.2,rn=fract(w.w);vec4 A=TA[ti],B=TB[ti];sm=rn*61.+float(ti);vec4 m=viewMatrix*vec4(p.xyz,1.);vFogW=p.xyz-cameraPosition;gl_Position=projectionMatrix*m;
        float s=mix(B.y,B.z,sqrt(p.w))*es*(.7+rn*.6);gl_PointSize=min(s*alto/max(-m.z,1.),alto*.6);float a=(1.-p.w)*(1.-p.w)*smoothstep(3.,14.,-m.z);k=vec4(A.rgb,A.w)*a;}`,
      fragmentShader: GL_CIELO + GL_RUIDO + `varying vec4 k;varying float sm;varying vec3 vFogW;void main(){vec2 g=gl_PointCoord*2.-1.;float r=length(g),q=ruido(g*2.1+sm)*.6+ruido(g*4.7+sm*1.7)*.4,a=k.a>0.||k.r<2.?smoothstep(1.,.15,r+(.5-q)*.9)*smoothstep(1.,.85,r):smoothstep(1.,.1,r),d=length(vFogW)*5e-5;
        vec3 c=k.a>0.?k.rgb*(LUZ_CIELO*.6+LUZ_SOL*(.2+1.5*clamp(q*1.4-gl_PointCoord.y*.6,0.,1.))):k.rgb;gl_FragColor=vec4(c*a*exp(-d*d),k.a*a);}` });
    const m = new THREE.Points(g, this.mat); m.frustumCulled = false; m.renderOrder = 8; esc.add(capaFX(m));
  },
  crearSim() {
    const L = this.L, op = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: false };
    this.rt = [0, 1].map(() => new THREE.WebGLMultipleRenderTargets(L, L, 2, op)); this.ed = new Float32Array(this.ME * 4 * 4); this.et = new THREE.DataTexture(this.ed, this.ME, 4, THREE.RGBAFormat, THREE.FloatType); this.et.needsUpdate = true;
    const H = new Uint16Array(NA * NA); for (let i = 0; i < H.length; i++) H[i] = THREE.DataUtils.toHalfFloat(ALT[i] / 50 * VE); const ht = new THREE.DataTexture(H, NA, NA, THREE.RedFormat, THREE.HalfFloatType); ht.minFilter = ht.magFilter = THREE.LinearFilter; ht.needsUpdate = true;
    const quad = new THREE.PlaneGeometry(2, 2); this.sc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.sim = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { P: { value: null }, W: { value: null }, E: { value: this.et }, H: { value: ht }, ne: { value: 0 }, dt: { value: 0 }, t: Mundo.tiempo, borrar: { value: 1 } },
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp float;precision highp int;layout(location=0) out vec4 oP;layout(location=1) out vec4 oW;uniform highp sampler2D P,W,E,H;uniform int ne;uniform float dt,t,borrar;${this.tabla}
        float hh(float n){return fract(sin(n)*43758.5453);}
        float suelo(vec2 p){vec2 u=(p+${MITAD}.)/40.;return any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(512.)))?0.:texture(H,(u+.5)/${NA}.).r;}
        void main(){ivec2 c=ivec2(gl_FragCoord.xy);int id=c.y*${L}+c.x;
          if(borrar>.5){oP=vec4(0.,0.,0.,2.);oW=vec4(0.);return;}
          vec4 p=texelFetch(P,c,0),w=texelFetch(W,c,0);
          for(int e=0;e<ne;e++){vec4 a=texelFetch(E,ivec2(e,0),0),b=texelFetch(E,ivec2(e,1),0);int k=id-int(a.w);if(k<0)k+=${this.N};
            if(k<int(b.w)){vec4 v=texelFetch(E,ivec2(e,2),0),x=texelFetch(E,ivec2(e,3),0);float s=float(k)*7.31+x.w*91.7;float z=hh(s)*2.-1.,f=hh(s+1.3)*6.2832,r=pow(hh(s+2.9),.6);
              vec3 d=vec3(cos(f)*sqrt(1.-z*z),z,sin(f)*sqrt(1.-z*z));if(x.z>.5)d.y=abs(d.y)*x.z;
              float u=(float(k)+hh(s+4.1))/b.w;p=vec4(mix(a.xyz,b.xyz,u),hh(s+7.7)*.06);w=vec4(v.xyz+d*r*v.w,x.x*16.+floor(x.y)+hh(s+5.5)*.98);oP=p;oW=w;return;}}
          if(p.w>=1.){oP=p;oW=w;return;}
          int ti=int(floor(w.w/16.));vec4 B=TB[ti],C=TC[ti];float rn=fract(w.w);vec3 v=w.xyz;
          v.y+=B.w*dt;v*=exp(-C.x*dt);vec3 q=p.xyz*.028;v+=C.y*dt*vec3(sin(q.y*2.1+t*1.7)+cos(q.z*3.3-t),sin(q.x*2.3-t*1.3)*.6,cos(q.x*2.7+t*1.1)+sin(q.y*3.1+t));
          p.xyz+=v*dt;p.w+=dt/(B.x*(.65+rn*.7));float h=suelo(p.xz);
          if(p.y<h+.3){p.y=h+.3;if(h<.4&&B.w<0.)p.w=2.;else if(C.z>0.){v.y=abs(v.y)*C.z;v.xz*=.6;}else{v.y=max(v.y,0.);v.xz*=1.+dt;}}
          oP=p;oW=vec4(v,w.w);}` });
    this.sc.add(new THREE.Mesh(quad, this.sim)); this.k = 0; this.pasar(0); this.sim.uniforms.borrar.value = 0;
  },
  pasar(dt) { const r = this.r, a = this.rt[this.k], b = this.rt[this.k = 1 - this.k], u = this.sim.uniforms; u.P.value = a.texture[0]; u.W.value = a.texture[1]; u.dt.value = dt; const ant = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; r.setRenderTarget(b); r.render(this.sc, this.cam); r.setRenderTarget(ant); r.autoClear = ac; this.tp = b.texture[0]; this.tv = b.texture[1]; if (this.mat) { this.mat.uniforms.P.value = this.tp; this.mat.uniforms.W.value = this.tv; } },
  // a→b: segmento de emisión; esc: 1 = tamaño nominal; arriba: abre el chorro hacia el cielo
  emitir(tipo, a, b, vx, vy, vz, disp, n, esc = 1, arriba = 0) {
    n = Math.max(1, Math.round(n * this.f)); if (this.cola.length >= this.ME) this.cola.shift(); this.cola.push([a.x, a.y, a.z, this.ini, b.x, b.y, b.z, n, vx, vy, vz, disp, NTIPO[tipo], clamp(Math.round(esc * 5) - 1, 0, 15), arriba, Math.random()]); this.ini = (this.ini + n) % this.N;
  },
  simular(dt) {
    const q = this.cola; if (this.gpu) { for (let i = 0; i < q.length; i++) for (let f = 0; f < 4; f++) for (let c = 0; c < 4; c++) this.ed[(f * this.ME + i) * 4 + c] = q[i][f * 4 + c]; if (q.length) this.et.needsUpdate = true; this.sim.uniforms.ne.value = q.length; this.pasar(dt); }
    else { // sin texturas flotantes: mismo modelo, en CPU
      const P = this.tp.image.data, W = this.tv.image.data, T = Object.values(TIPOS), V3 = this.vel; for (const e of q) for (let k = 0; k < e[7]; k++) { const i = (e[3] + k) % this.N, z = azar(-1, 1), f = azar(6.283), r = Math.pow(Math.random(), .6) * e[11], u = Math.random(), s = Math.sqrt(1 - z * z); for (let c = 0; c < 3; c++) P[i * 4 + c] = lerp(e[c], e[4 + c], u); P[i * 4 + 3] = 0; V3[i * 3] = e[8] + Math.cos(f) * s * r; V3[i * 3 + 1] = e[9] + (e[14] ? Math.abs(z) * e[14] : z) * r; V3[i * 3 + 2] = e[10] + Math.sin(f) * s * r; W[i * 4 + 3] = e[12] * 16 + e[13] + Math.random() * .98; }
      for (let i = 0; i < this.N; i++) { if (P[i * 4 + 3] >= 1) continue; const t = T[Math.floor(W[i * 4 + 3] / 16)], d = Math.exp(-t.d * dt); V3[i * 3 + 1] += t.g * dt; for (let c = 0; c < 3; c++) { V3[i * 3 + c] *= d; P[i * 4 + c] += V3[i * 3 + c] * dt; } P[i * 4 + 3] += dt / t.v; if (P[i * 4 + 1] < 0) P[i * 4 + 3] = 2; } this.tp.needsUpdate = this.tv.needsUpdate = true;
    } q.length = 0;
  },
  explosion(p, e = 1) { this.emitir('destello', p, p, 0, 0, 0, 0, 1 / this.f, e); this.emitir('fuego', p, p, 0, 8, 0, 70 * e, 150 * e, e); this.emitir('fuego', p, p, 0, 14, 0, 30 * e, 60 * e, e * 1.5); this.emitir('humo', p, p, 0, 12, 0, 42 * e, 130 * e, e); this.emitir('chispa', p, p, 0, 25, 0, 190 * e, 260 * e, 1); },
  salpicon(p) { this.emitir('agua', p, p, 0, 22, 0, 85, 500, 1.2, 1.4); this.emitir('agua', p, p, 0, 60, 0, 28, 260, 1.5, 1.6); }
};
