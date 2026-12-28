'use strict';
// Sombras del sol en dos mapas de profundidad que siguen a la cámara. El sol no se mueve, así que solo
// se redibujan al desplazarse lo bastante o cuando aparecen árboles nuevos.
const CAPA_SOMBRA = 2; function proyecta(o) { o.traverse(x => x.layers.enable(CAPA_SOMBRA)); return o; }
const SOL_LUZ = UNI.LUZD.value = new THREE.Vector3(SOL.x, .42, SOL.z).normalize();
// Luz artificial cercana: un mapa visto desde arriba (240 m) donde se suman farolas y faros, más el haz del coche propio
const Luces = {
  T: 240, uni: { luM: { value: null }, luC: { value: new THREE.Vector4(0, 0, 0, 0) }, faP: { value: new THREE.Vector4() }, faD: { value: new THREE.Vector3(0, 0, 1) } },
  GL: `uniform sampler2D luM;uniform vec4 luC,faP;uniform vec3 faD;
vec3 luzLocal(vec3 w,vec3 n){
  if(luC.z<=0.)return vec3(0.);vec3 r=vec3(0.);vec2 q=(w.xz-luC.xy)*luC.z+.5,b=smoothstep(.5,.44,abs(q-.5));float k=b.x*b.y;
  if(k>0.){vec4 l=texture2D(luM,q);float s=dot(l.rgb,vec3(.33333));if(s>1e-4){float h=w.y-luC.w-l.a/s;r=l.rgb*k*(.40+.60*max(n.y,0.))*exp(-max(h-.4,0.)*.26)*smoothstep(-3.,-.6,h);}}
  if(faP.w>0.){vec3 d=w-faP.xyz;float L=length(d);d/=max(L,.01);vec3 g=normalize(cross(faD,vec3(0.,1.,0.)));float x=dot(d,g),y=d.y-faD.y,z=dot(d,faD);if(z>.2){float a=exp(-x*x*9.)*smoothstep(.035,-.03,y)*exp(-pow(max(-y-.02,0.)*3.2,2.))+.03*exp(-x*x*3.);r+=vec3(1.,.90,.74)*faP.w*a*smoothstep(.6,3.5,L)*(.35+.65*max(dot(n,-d),0.))*26./(9.+L*L*.10);}}
  return r;}`,
  crear(render) {
    this.r = render; this.rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, depthBuffer: false }); this.uni.luM.value = this.rt.texture; const N = this.N = 420, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute('a', this.a); g.setAttribute('b', this.b); this.g = g;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, uniforms: { c: { value: new THREE.Vector4() } }, // a: x,z,cota,tipo  b: dirección, intensidad
      vertexShader: 'attribute vec4 a,b;uniform vec4 c;varying vec2 u;varying vec3 k;void main(){u=position.xz;k=vec3(a.z,a.w,b.z);vec2 p=a.w<.5?position.xz*30.:a.w<1.5?vec2(position.x*9.,position.z*17.+16.):position.xz*4.;p=vec2(p.x*b.y+p.y*b.x,p.y*b.y-p.x*b.x);gl_Position=vec4((a.xy+p-c.xy)*c.z*2.,0.,1.);}',
      fragmentShader: 'varying vec2 u;varying vec3 k;void main(){vec3 c;float f;if(k.y<.5){float r=length(u),q=max(1.-r*r,0.);f=q*q*pow(1.+r*r*14.,-1.25);c=vec3(1.,.72,.43)*.80;}else if(k.y<1.5){float z=u.y*.5+.5,w=.12+z*.75;f=exp(-u.x*u.x/(w*w)*2.2)*smoothstep(0.,.06,z)*pow(1.-z,1.4);c=vec3(1.,.93,.80)*1.5;}else{float r=length(u);f=pow(max(1.-r,0.),2.);c=vec3(1.,.07,.035)*.055;}c*=f*k.z;gl_FragColor=vec4(c,dot(c,vec3(.33333))*k.x);}' })); m.frustumCulled = false; this.m = m; this.sc = new THREE.Scene(); this.sc.add(m); this.cam = new THREE.Camera(); this.fa = [];
  },
  actualizar(dt, cam) {
    const no = Luz.noche, C = this.uni.luC.value; if (no < .03) { C.z = 0; this.uni.faP.value.w = 0; return; } const p = this.T / 512, F = _s.set(0, 0, -1).applyQuaternion(cam.quaternion), l = Math.hypot(F.x, F.z) || 1, x = Math.round((cam.position.x + F.x / l * 70) / p) * p, z = Math.round((cam.position.z + F.z / l * 70) / p) * p, y = altura(x, z);
    this.t = (this.t || 0) - dt; if (this.t <= 0) { this.t = .25; this.fa.length = 0; const R = 5, a = x >> 5, b = z >> 5; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (const q of Mundo.postes?.get((a + i) * 8192 + b + j) || []) if (!q.fuera) this.fa.push(q); }
    let n = 0; const A = this.a.array, B = this.b.array, pon = (X, Z, Y, t, sx, sz, k) => { if (n >= this.N) return; A.set([X, Z, Y - y, t], n * 4); B.set([sx, sz, k, 0], n * 4); n++; }; for (const q of this.fa) pon(q.x + Math.sin(q.rum) * 1.6, q.z + Math.cos(q.rum) * 1.6, q.y ??= altura(q.x, q.z), 0, 0, 1, no);
    for (const c of Trafico.coches) { if (Math.abs(c.x - x) > 125 || Math.abs(c.z - z) > 125) continue; const Y = c.y ?? altura(c.x, c.z), h = Trafico.mod[c.tp].l / 2; pon(c.x + c.dx * h, c.z + c.dz * h, Y, 1, c.dx, c.dz, no); pon(c.x - c.dx * h, c.z - c.dz * h, Y, 2, 0, 1, no); }
    const v = Calle.veh, f = this.uni.faP.value; f.w = 0; for (const m of Calle.mios || []) if (m.on || m.luces) { const s = Math.sin(m.rum), c = Math.cos(m.rum), h = m.lar / 2; pon(m.x - s * h, m.z - c * h, m.y, 2, 0, 1, no * (m.frena ? 3 : 1)); if (m === v) { f.set(m.x + s * h * .9, m.y + .62, m.z + c * h * .9, m.apaga ? 0 : no); this.uni.faD.value.set(s, Math.sin(m.p) - .035, c).normalize(); } else pon(m.x + s * h, m.z + c * h, m.y, 1, s, c, no); }
    C.set(x, z, 1 / this.T, y); this.a.needsUpdate = this.b.needsUpdate = true; this.g.instanceCount = n; this.m.material.uniforms.c.value.copy(C); const r = this.r, ac = r.autoClear, cc = r.getClearAlpha(), ta = r.getRenderTarget(); r.autoClear = true; r.setClearAlpha(0); r.setRenderTarget(this.rt); r.render(this.sc, this.cam); r.setRenderTarget(ta); r.autoClear = ac; r.setClearAlpha(cc);
  }
};
const Sombras = {
  uni: {}, sucio: true,
  crear(render, calidad) {
    this.r = render; const a = calidad === 'alta', N = a ? 2048 : 1024; this.mat = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000); this.cam.layers.set(CAPA_SOMBRA);
    this.niv = (a ? [620, 3400] : [460, 2400]).map(T => { const d = new THREE.DepthTexture(N, N, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return { T, N, rt: new THREE.WebGLRenderTarget(N, N, { depthTexture: d }), m: new THREE.Matrix4(), c: new THREE.Vector3(1e6, 0, 0) }; });
    // tercer mapa, pequeño y al día en cada fotograma: personaje y vehículos cercanos (capa 3)
    { const n = a ? 1024 : 512, d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; this.din = { T: 26, N: n, rt: new THREE.WebGLRenderTarget(n, n, { depthTexture: d }), m: new THREE.Matrix4(), foco: null }; this.cam3 = this.cam.clone(); this.cam3.layers.set(3); this.uni.sm2 = { value: d }; this.uni.sM2 = { value: this.din.m }; this.uni.sD = { value: 0 }; }
    const [p, q] = this.niv; Object.assign(this.uni, { sm0: { value: p.rt.depthTexture }, sm1: { value: q.rt.depthTexture }, sM0: { value: p.m }, sM1: { value: q.m }, sF: { value: new THREE.Vector2(0, 0) } });
    for (const n of [...this.niv, this.din]) { render.setRenderTarget(n.rt); render.clear(); } render.setRenderTarget(null); // las texturas existen desde el primer fotograma
    Object.assign(this.uni, UNI, Luces.uni); const u = this.uni; THREE.Material.prototype.onBeforeCompile = function (s) { Object.assign(s.uniforms, u); };
  },
  dinamica(escena) {
    const n = this.din, F = n.foco; this.uni.sD.value = F ? 1 : 0; if (!F) return; const c = this.cam3, H = n.T / 2; c.left = c.bottom = -H; c.right = c.top = H; c.near = 1; c.far = 160; c.updateProjectionMatrix(); c.position.copy(SOL_LUZ).multiplyScalar(80).add(F); c.up.set(0, 1, 0); c.lookAt(F); c.updateMatrixWorld();
    const p = n.T / n.N, v = _s.setFromMatrixPosition(c.matrixWorldInverse), dx = v.x - Math.round(v.x / p) * p, dy = v.y - Math.round(v.y / p) * p; c.translateX(dx); c.translateY(dy); c.updateMatrixWorld();
    n.m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); const r = this.r, a = r.getRenderTarget(), ac = r.autoClear, fo = escena.background; escena.overrideMaterial = this.mat; r.autoClear = true; r.setRenderTarget(n.rt); r.render(escena, c); escena.overrideMaterial = null; r.setRenderTarget(a); r.autoClear = ac;
  },
  actualizar(cam, escena) {
    this.dinamica(escena);
    const f = _s.set(0, 0, -1).applyQuaternion(cam.quaternion), l = Math.hypot(f.x, f.z) || 1, g = Math.max(0, altura(cam.position.x, cam.position.z)), h = cam.position.y - g;
    let hecho = false, queda = false;
    this.niv.forEach((n, i) => {
      const activo = h < n.T * 1.5; this.uni.sF.value.setComponent(i, activo ? 1 : 0); if (!activo) return;
      const x = cam.position.x + f.x / l * n.T * .34, z = cam.position.z + f.z / l * n.T * .34, y = Math.max(0, altura(x, z)); if (!(this.sucio && i) && !(this.sucio && n.c.x > 9e5) && Math.hypot(x - n.c.x, z - n.c.z) < n.T * .12) return;
      if (hecho && n.c.x < 9e5) { queda = true; return; } hecho = true;
      n.c.set(x, y, z); const c = this.cam, H = n.T / 2; c.left = c.bottom = -H; c.right = c.top = H; c.updateProjectionMatrix(); c.position.copy(SOL_LUZ).multiplyScalar(3000).add(n.c); c.up.set(0, 1, 0); c.lookAt(n.c); c.updateMatrixWorld();
      const p = n.T / n.N, v = new THREE.Vector3().setFromMatrixPosition(c.matrixWorldInverse), dx = v.x - Math.round(v.x / p) * p, dy = v.y - Math.round(v.y / p) * p; c.translateX(dx); c.translateY(dy); c.updateMatrixWorld(); // encaja en la rejilla para que no tiemble
      n.m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
      const r = this.r, a = r.getRenderTarget(), ac = r.autoClear; escena.overrideMaterial = this.mat; r.autoClear = true; r.setRenderTarget(n.rt); r.render(escena, c); escena.overrideMaterial = null; r.setRenderTarget(a); r.autoClear = ac;
    }); this.sucio = queda && this.sucio;
  }
};
const GL_SOMBRA = `
uniform highp sampler2DShadow sm0,sm1,sm2;uniform mat4 sM0,sM1,sM2;uniform vec2 sF;uniform float sD;
float pcf(highp sampler2DShadow s,vec3 p,float e){float r=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(i,j);r+=texture(s,vec3(p.xy+o*e,p.z))*(2.-abs(o.x))*(2.-abs(o.y));}return r/16.;}
float sombra(vec3 w,vec3 n){
  float s=1.;
  vec3 q=(sM1*vec4(w+n*2.2,1.)).xyz;float k=sF.y*smoothstep(.5,.40,max(abs(q.x-.5),abs(q.y-.5)));if(k>0.)s=mix(1.,pcf(sm1,vec3(q.xy,q.z-.0004),1./2048.),k);
  q=(sM0*vec4(w+n*.45,1.)).xyz;k=sF.x*smoothstep(.5,.44,max(abs(q.x-.5),abs(q.y-.5)));if(k>0.)s=mix(s,pcf(sm0,vec3(q.xy,q.z-.00008),1.2/2048.),k);
  if(sD>0.){q=(sM2*vec4(w+n*.03,1.)).xyz;k=smoothstep(.5,.44,max(abs(q.x-.5),abs(q.y-.5)));if(k>0.&&q.z<1.)s=min(s,mix(1.,pcf(sm2,vec3(q.xy,q.z-.0006),1.3/1024.),k));}
  return s;
}
` + Luces.GL;
