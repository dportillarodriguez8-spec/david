'use strict';
// Imagen final en HDR: opacos → nubes → efectos → desenfoque de movimiento → bloom → revelado
const CAPA_FX = 1; function capaFX(o) { o.traverse(x => x.layers.set(CAPA_FX)); return o; }
const Post = {
  crear(render, calidad) {
    this.r = render; this.alta = calidad === 'alta'; this.fn = 2; this.sc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q); this.prev = new THREE.Matrix4(); this.vista = new THREE.Matrix4();
    const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (uni, f, o = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: Object.fromEntries(Object.entries(uni).map(([k, v]) => [k, { value: v }])), vertexShader: V, fragmentShader: 'varying vec2 u;' + f, ...o });
    if (this.alta) { Nubes.crear(); // ampliación guiada por profundidad, para no manchar el contorno del avión
      this.mAo = M({ prof: null, iP: new THREE.Matrix4() }, `uniform mat4 iP;uniform highp sampler2D prof;
        vec3 vista(vec2 q){vec4 v=iP*vec4(q*2.-1.,texture2D(prof,q).r*2.-1.,1.);return v.xyz/v.w;}
        void main(){vec3 p=vista(u);float z=-p.z;if(z>1500.){gl_FragColor=vec4(1.);return;}vec3 n=normalize(cross(dFdx(p),dFdy(p)));float R=min(4.5,z*.12),a=0.;
          vec2 c=mod(floor(gl_FragCoord.xy),4.);float g=6.2832*fract((c.x*5.+c.y*11.+floor(c.x*.5)*2.)/16.);vec2 e=vec2(iP[1][1]/iP[0][0],1.)*R/z/iP[1][1]*.5; // ruido en mosaico de 4x4, que el filtro de después anula exactamente
          for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,t=g+float(i)*2.39996;vec3 v=vista(u+vec2(cos(t),sin(t))*e*sqrt(k))-p;float l=length(v)+1e-3;a+=max(dot(n,v)/l-.24-z*.0002,0.)*smoothstep(R*2.,R*.6,l);}
          gl_FragColor=vec4(mix(1.,clamp(1.-a*.155,.3,1.),smoothstep(1500.,700.,z)));}`);
      this.mNub = M({ nub: null, ao: null, prof: null, px: new THREE.Vector2(), pa: new THREE.Vector2(), cn: 2 }, `uniform float cn;uniform sampler2D nub,ao;uniform highp sampler2D prof;uniform vec2 px,pa;float li(float z){return cn/(1.+cn/31000.-(z*2.-1.));}
        void main(){float d=li(texture2D(prof,u).r);vec2 b=(floor(u/px-.5)+.5)*px,f=fract(u/px-.5);vec4 s=vec4(0.);float w=0.;
          for(int j=-1;j<3;j++)for(int i=-1;i<3;i++){vec2 o=vec2(i,j),q=b+o*px,g=o-f;float e=li(texture2D(prof,q).r),k=abs(e-d)/max(min(e,d),1.),a=exp(-dot(g,g)*.75)/(.02+k*k*40.)+1e-6;s+=texture2D(nub,q)*a;w+=a;}s/=w;
          float A=0.,W=0.;if(d<1500.){vec2 c=(floor(u/pa)+.5)*pa;for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){vec2 q=c+vec2(i,j)*pa;float e=li(texture2D(prof,q).r),k=abs(e-d)/max(d*.012+.35,.1),a=1./(1.+k*k*8.);A+=texture2D(ao,q).r*a;W+=a;}A/=W;}else A=1.;
          gl_FragColor=vec4(s.rgb,s.a*A);}`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, transparent: true }); }
    // reflejos del propio encuadre sobre el asfalto mojado: el terreno deja en alfa cuánto refleja
    if (this.alta) { this.mRef = M({ img: null, prof: null, iP: new THREE.Matrix4(), P: new THREE.Matrix4(), ar: new THREE.Vector3(), t: 0 }, `uniform sampler2D img;uniform highp sampler2D prof;uniform mat4 iP,P;uniform vec3 ar;uniform float t;vec3 vista(vec2 q){vec4 v=iP*vec4(q*2.-1.,texture2D(prof,q).r*2.-1.,1.);return v.xyz/v.w;}
      void main(){float a=1.-texture2D(img,u).a;gl_FragColor=vec4(0.);if(a<.02)return;vec3 p=vista(u);if(-p.z>160.)return;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 nn=normalize(cross(dFdx(p),dFdy(p)));nn=dot(nn,ar)>.93?nn:ar;vec3 r=reflect(normalize(p),normalize(nn+vec3(sin(p.x*9.+t),0.,cos(p.y*7.))*.012));float s=.12+(-p.z)*.016,l=s*(.6+j);
        for(int i=0;i<36;i++){vec3 q=p+r*l;vec4 c=P*vec4(q,1.);vec2 v=c.xy/c.w*.5+.5;if(c.w<=0.||v.x<0.||v.x>1.||v.y>1.||v.y<0.)break;float z=vista(v).z,d=z-q.z;if(d>0.02&&d<max(.5,s*3.)+(-z)*.02&&z>-900.){float e=smoothstep(0.,.08,v.x)*smoothstep(1.,.92,v.x)*smoothstep(1.,.88,v.y);gl_FragColor=vec4(min(texture2D(img,v).rgb,vec3(9.)),min(1.,a*1.25)*e*smoothstep(160.,90.,-p.z));return;}s*=1.13;l+=s;}}`);
      this.mCom = M({ img: null, k: 1 }, `uniform sampler2D img;uniform float k;void main(){gl_FragColor=texture2D(img,u);gl_FragColor.a*=k;}`, { blending: THREE.NormalBlending, transparent: true });
      // haces de sol: el cielo brillante se arrastra desde el sol y las siluetas lo cortan
      this.mHaz = M({ img: null, prof: null, s: new THREE.Vector2(), c: new THREE.Vector3() }, `uniform sampler2D img;uniform highp sampler2D prof;uniform vec2 s;uniform vec3 c;void main(){vec2 d=(s-u)/22.,q=u+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float a=0.,w=1.;for(int i=0;i<22;i++){if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&texture2D(prof,q).r>=.99999)a+=w*min(max(dot(texture2D(img,q).rgb,vec3(.33))-.55,0.),2.);w*=.955;q+=d;}gl_FragColor=vec4(c*a/22.*exp(-length((s-u)*vec2(1.6,1.))*1.5),1.);}`, { blending: THREE.AdditiveBlending, transparent: true }); }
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
    this.mFin = M({ img: null, blo: null, k: .85, ex: 1 }, `uniform sampler2D img,blo;uniform float k,ex;void main(){vec3 x=(texture2D(img,u).rgb+texture2D(blo,u).rgb*k)*ex;vec2 q=u-.5;x*=1.-dot(q,q)*.45;
      x*=vec3(.745,.668,.722);x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));x+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(x,1.);}`);
    // suavizado final de contornos (FXAA) sobre la imagen ya revelada
    this.mFxa = M({ img: null, px: new THREE.Vector2() }, `uniform sampler2D img;uniform vec2 px;float l(vec3 c){return dot(c,vec3(.299,.587,.114));}vec3 t(vec2 o){return texture2D(img,u+o*px).rgb;}
      void main(){vec3 m=t(vec2(0.));float M=l(m),a=l(t(vec2(-.5,-.5))),b=l(t(vec2(.5,-.5))),c=l(t(vec2(-.5,.5))),d=l(t(vec2(.5,.5))),mn=min(M,min(min(a,b),min(c,d))),mx=max(M,max(max(a,b),max(c,d)));if(mx-mn<max(.03,mx*.09)){gl_FragColor=vec4(m,1.);return;}
        vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d));v=clamp(v/(min(abs(v.x),abs(v.y))+max((a+b+c+d)*.03125,.0078)),-8.,8.);
        vec3 A=.5*(t(v*(1./3.-.5))+t(v*(2./3.-.5))),B=A*.5+.25*(t(v*-.5)+t(v*.5));float L=l(B);gl_FragColor=vec4(L<mn||L>mx?A:B,1.);}`);
  },
  medir() {
    if (!this.r) return; const t = this.r.getDrawingBufferSize(new THREE.Vector2()), W = Math.max(8, t.x), H = Math.max(8, t.y), O = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, R = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(a)), Math.max(2, Math.round(b)), { ...O, ...o });
    [this.esc, this.mov, this.nub, this.ref, this.ao, this.ldr, ...(this.bl || [])].forEach(x => { if (x) { x.depthTexture?.dispose(); x.dispose(); } });
    this.prof = this.alta || op.desenfoque; this.esc = R(W, H, { depthBuffer: true, samples: 4 }); if (this.prof) { this.esc.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); this.mov = R(W, H); } else this.mov = null;
    this.ldr = R(W, H, { type: THREE.UnsignedByteType }); if (this.alta) { this.nub = R(W / this.fn, H / this.fn); this.ref = R(W / 2, H / 2); this.ao = R(W / 2, H / 2, { type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); } const d = this.alta ? 2 : 4; this.bl = []; for (let i = 0; i < (this.alta ? 6 : 4); i++) this.bl.push(R(W / d / 2 ** i, H / d / 2 ** i)); this.limpio = true;
  },
  pase(m, dst, limpia = false) { this.q.material = m; this.r.setRenderTarget(dst); this.r.autoClear = limpia; this.r.render(this.sc, this.cam); },
  pintar(escena, cam, dt, cerca) {
    const r = this.r, e = this.esc; r.info.autoReset = false; r.info.reset(); r.autoClear = true;
    if (this.alta) {
      cam.layers.set(0); r.setRenderTarget(e); r.render(escena, cam); if (UNI.CLI.value.x > .03) { const m = this.mRef.uniforms; m.img.value = e.texture; m.prof.value = e.depthTexture; m.iP.value.copy(cam.projectionMatrixInverse); m.P.value.copy(cam.projectionMatrix); m.ar.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); m.t.value = Mundo.tiempo.value * 3; this.pase(this.mRef, this.ref, true); this.mCom.uniforms.img.value = this.ref.texture; this.pase(this.mCom, e); } const u = Nubes.mat.uniforms; u.prof.value = e.depthTexture; u.iP.value.copy(cam.projectionMatrixInverse); u.iV.value.copy(cam.matrixWorld); u.ojo.value.copy(cam.position); u.ojo.value.y -= 1500 * clamp((cam.position.z - 11000) / 16000, 0, 1); /* la capa sube con la meseta */ this.pase(Nubes.mat, this.nub);
      const o = this.mAo.uniforms; o.prof.value = e.depthTexture; o.iP.value.copy(cam.projectionMatrixInverse); this.pase(this.mAo, this.ao); const n = this.mNub.uniforms; n.nub.value = this.nub.texture; n.ao.value = this.ao.texture; n.prof.value = e.depthTexture; n.cn.value = cam.near; n.px.value.set(1 / this.nub.width, 1 / this.nub.height); n.pa.value.set(1 / this.ao.width, 1 / this.ao.height); this.pase(this.mNub, e); cam.layers.set(CAPA_FX); r.autoClear = false; r.render(escena, cam); cam.layers.enableAll();
    } else { cam.layers.enableAll(); r.setRenderTarget(e); r.render(escena, cam); }
    let img = e.texture; const vista = this.vista.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    if (op.desenfoque && this.mov && !this.limpio && dt > 0) { const m = this.mMov.uniforms; m.img.value = img; m.prof.value = e.depthTexture; m.iP.value.copy(cam.projectionMatrixInverse); m.rep.value.multiplyMatrices(this.prev, cam.matrixWorld); m.fz.value = Math.min(1.2, .5 / 60 / dt) * 1.5; m.cerca.value = cerca; this.pase(this.mMov, this.mov); img = this.mov.texture; }
    this.prev.copy(vista); this.limpio = false; const B = this.bl, px = (m, t) => m.uniforms.px.value.set(1 / t.width, 1 / t.height);
    this.mUmb.uniforms.img.value = img; px(this.mUmb, e); this.pase(this.mUmb, B[0]); for (let i = 1; i < B.length; i++) { this.mBaj.uniforms.img.value = B[i - 1].texture; px(this.mBaj, B[i - 1]); this.pase(this.mBaj, B[i]); }
    for (let i = B.length - 1; i > 0; i--) { this.mSub.uniforms.img.value = B[i].texture; px(this.mSub, B[i]); this.pase(this.mSub, B[i - 1]); }
    if (this.alta) { const s = this._h ??= new THREE.Vector3(), L = UNI.LUZ_SOL.value; s.copy(SOL).multiplyScalar(1000).add(cam.position); const f = _s.set(0, 0, -1).applyQuaternion(cam.quaternion).dot(SOL), k = smooth(.25, .75, f) * (1 - UNI.CLI.value.z) * smooth(-2, 2, SOL.y * 57); if (k > .01) { s.project(cam); const m = this.mHaz.uniforms; m.img.value = e.texture; m.prof.value = e.depthTexture; m.s.value.set(s.x * .5 + .5, s.y * .5 + .5); m.c.value.copy(L).multiplyScalar(k * .55); this.pase(this.mHaz, B[0]); } }
    this.mFin.uniforms.ex.value = UNI.CLI.value.w; this.mFin.uniforms.img.value = img; this.mFin.uniforms.blo.value = B[0].texture; this.pase(this.mFin, this.ldr); this.mFxa.uniforms.img.value = this.ldr.texture; px(this.mFxa, this.ldr); this.pase(this.mFxa, null); r.autoClear = true;
  }
};
