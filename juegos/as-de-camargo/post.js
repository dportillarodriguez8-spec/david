'use strict';
// Imagen final en HDR: opacos → nubes → efectos → desenfoque de movimiento → bloom → revelado
const CAPA_FX = 1; function capaFX(o) { o.traverse(x => x.layers.set(CAPA_FX)); return o; }
const Post = {
  crear(render, calidad) {
    this.r = render; this.alta = calidad === 'alta'; this.fn = 2; this.sc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q); this.prev = new THREE.Matrix4(); this.vista = new THREE.Matrix4();
    const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (uni, f, o = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: Object.fromEntries(Object.entries(uni).map(([k, v]) => [k, { value: v }])), vertexShader: V, fragmentShader: 'varying vec2 u;' + f, ...o });
    if (this.alta) { Nubes.crear(); // ampliación guiada por profundidad, para no manchar el contorno del avión
      this.mNub = M({ nub: null, prof: null, px: new THREE.Vector2(), np: null, iP: new THREE.Matrix4() }, `uniform mat4 iP;uniform sampler2D nub;uniform highp sampler2D prof;uniform vec2 px;float li(float z){return 2./(1.00006-(z*2.-1.));}
        vec3 vista(vec2 q){vec4 v=iP*vec4(q*2.-1.,texture2D(prof,q).r*2.-1.,1.);return v.xyz/v.w;}
        float ao(){vec3 p=vista(u);float z=-p.z;if(z>1500.)return 1.;vec3 n=normalize(cross(dFdx(p),dFdy(p)));float R=min(4.5,z*.12),a=0.,g=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          vec2 e=vec2(iP[1][1]/iP[0][0],1.)*R/z/iP[1][1]*.5;for(int i=0;i<10;i++){float k=(float(i)+.5)/10.,t=g+float(i)*2.39996;vec3 v=vista(u+vec2(cos(t),sin(t))*e*sqrt(k))-p;float l=length(v)+1e-3;a+=max(dot(n,v)/l-.12-z*.00012,0.)*smoothstep(R*2.,R*.6,l);}
          return mix(1.,clamp(1.-a*.19,0.25,1.),smoothstep(1500.,700.,z));}
        void main(){float d=li(texture2D(prof,u).r);vec2 b=(floor(u/px-.5)+.5)*px,f=fract(u/px-.5);vec4 s=vec4(0.);float w=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 o=vec2(i,j),q=b+o*px;float e=li(texture2D(prof,q).r),k=abs(e-d)/max(min(e,d),1.);float a=(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)/(.02+k*k*40.)+1e-5;s+=texture2D(nub,q)*a;w+=a;}s/=w;gl_FragColor=vec4(s.rgb,s.a*ao());}`,
        { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, transparent: true }); }
    this.mMov = M({ img: null, prof: null, iP: new THREE.Matrix4(), rep: new THREE.Matrix4(), fz: 1, cerca: 0 }, `uniform sampler2D img;uniform highp sampler2D prof;uniform mat4 iP,rep;uniform float fz,cerca;
      float dist(vec2 q,float z){vec4 v=iP*vec4(q*2.-1.,z*2.-1.,1.);return -v.z/v.w;}
      void main(){vec3 c=texture2D(img,u).rgb;float z=texture2D(prof,u).r;vec4 v=iP*vec4(u*2.-1.,z*2.-1.,1.);v/=v.w;if(-v.z<cerca){gl_FragColor=vec4(c,1.);return;}
        vec4 p=rep*v;vec2 d=(u-(p.xy/p.w*.5+.5))*fz;float l=length(d);if(l>.035)d*=.035/l;if(l<.0006){gl_FragColor=vec4(c,1.);return;}
        float w=1.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;for(int i=-5;i<=5;i++){if(i==0)continue;vec2 q=u+d*(float(i)+j)/11.;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;if(dist(q,texture2D(prof,q).r)<cerca)continue;c+=min(texture2D(img,q).rgb,vec3(24.));w+=1.;}
        gl_FragColor=vec4(c/w,1.);}`);
    this.mUmb = M({ img: null, px: new THREE.Vector2() }, `uniform sampler2D img;uniform vec2 px;vec3 s(vec2 o){vec3 c=min(texture2D(img,u+o*px).rgb,vec3(30.));float b=max(c.r,max(c.g,c.b)),k=clamp(b-2.1,0.,1.4);return c*max(k*k/2.8,b-2.8)/max(b,1e-4)/(1.+b*.12);}
      void main(){gl_FragColor=vec4((s(vec2(-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.)))*.25,1.);}`);
    this.mBaj = M({ img: null, px: new THREE.Vector2() }, `uniform sampler2D img;uniform vec2 px;vec3 s(float x,float y){return texture2D(img,u+vec2(x,y)*px).rgb;}
      void main(){gl_FragColor=vec4(s(0.,0.)*.5+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125,1.);}`);
    this.mSub = M({ img: null, px: new THREE.Vector2(), k: 1 }, `uniform sampler2D img;uniform vec2 px;uniform float k;vec3 s(float x,float y){return texture2D(img,u+vec2(x,y)*px).rgb;}
      void main(){gl_FragColor=vec4((s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.)+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*2.)/12.*k,1.);}`, { blending: THREE.AdditiveBlending, transparent: true });
    this.mFin = M({ img: null, blo: null, k: .85 }, `uniform sampler2D img,blo;uniform float k;void main(){vec3 x=texture2D(img,u).rgb+texture2D(blo,u).rgb*k;vec2 q=u-.5;x*=1.-dot(q,q)*.45;
      x*=vec3(.755,.645,.735);x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));x+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(x,1.);}`);
  },
  medir() {
    if (!this.r) return; const t = this.r.getDrawingBufferSize(new THREE.Vector2()), W = Math.max(8, t.x), H = Math.max(8, t.y), O = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, R = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(a)), Math.max(2, Math.round(b)), { ...O, ...o });
    [this.esc, this.mov, this.nub, ...(this.bl || [])].forEach(x => { if (x) { x.depthTexture?.dispose(); x.dispose(); } });
    this.prof = this.alta || op.desenfoque; this.esc = R(W, H, { depthBuffer: true, samples: 4 }); if (this.prof) { this.esc.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); this.mov = R(W, H); } else this.mov = null;
    if (this.alta) this.nub = R(W / this.fn, H / this.fn); const d = this.alta ? 2 : 4; this.bl = []; for (let i = 0; i < (this.alta ? 6 : 4); i++) this.bl.push(R(W / d / 2 ** i, H / d / 2 ** i)); this.limpio = true;
  },
  pase(m, dst, limpia = false) { this.q.material = m; this.r.setRenderTarget(dst); this.r.autoClear = limpia; this.r.render(this.sc, this.cam); },
  pintar(escena, cam, dt, cerca) {
    const r = this.r, e = this.esc; r.info.autoReset = false; r.info.reset(); r.autoClear = true;
    if (this.alta) {
      cam.layers.set(0); r.setRenderTarget(e); r.render(escena, cam); const u = Nubes.mat.uniforms; u.prof.value = e.depthTexture; u.iP.value.copy(cam.projectionMatrixInverse); u.iV.value.copy(cam.matrixWorld); u.ojo.value.copy(cam.position); this.pase(Nubes.mat, this.nub);
      const n = this.mNub.uniforms; n.nub.value = this.nub.texture; n.prof.value = e.depthTexture; n.iP.value.copy(cam.projectionMatrixInverse); n.px.value.set(1 / this.nub.width, 1 / this.nub.height); this.pase(this.mNub, e); cam.layers.set(CAPA_FX); r.autoClear = false; r.render(escena, cam); cam.layers.enableAll();
    } else { cam.layers.enableAll(); r.setRenderTarget(e); r.render(escena, cam); }
    let img = e.texture; const vista = this.vista.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    if (op.desenfoque && this.mov && !this.limpio && dt > 0) { const m = this.mMov.uniforms; m.img.value = img; m.prof.value = e.depthTexture; m.iP.value.copy(cam.projectionMatrixInverse); m.rep.value.multiplyMatrices(this.prev, cam.matrixWorld); m.fz.value = Math.min(1.2, .5 / 60 / dt) * 1.5; m.cerca.value = cerca; this.pase(this.mMov, this.mov); img = this.mov.texture; }
    this.prev.copy(vista); this.limpio = false; const B = this.bl, px = (m, t) => m.uniforms.px.value.set(1 / t.width, 1 / t.height);
    this.mUmb.uniforms.img.value = img; px(this.mUmb, e); this.pase(this.mUmb, B[0]); for (let i = 1; i < B.length; i++) { this.mBaj.uniforms.img.value = B[i - 1].texture; px(this.mBaj, B[i - 1]); this.pase(this.mBaj, B[i]); }
    for (let i = B.length - 1; i > 0; i--) { this.mSub.uniforms.img.value = B[i].texture; px(this.mSub, B[i]); this.pase(this.mSub, B[i - 1]); }
    this.mFin.uniforms.img.value = img; this.mFin.uniforms.blo.value = B[0].texture; this.pase(this.mFin, null); r.autoClear = true;
  }
};
