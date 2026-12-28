'use strict';
// Mar de Gerstner. Las mismas ondas se evalúan en GPU (malla) y en CPU (balanceo de los barcos).
const Mar = {
  // [longitud m, amplitud m, dirección de avance en grados desde el este hacia el sur]: mar de fondo del noroeste
  ONDAS: [[168, .95, 58], [112, .62, 41], [73, .40, 77], [47, .25, 30], [29, .15, 95], [18, .085, 52], [11, .05, 15], [7, .03, 110]].map(([l, a, g]) => { const k = 2 * Math.PI / l, r = g * Math.PI / 180; return { k, a, dx: Math.cos(r), dz: Math.sin(r), w: Math.sqrt(9.81 * k) }; }),
  abierto: z => { const t = clamp((-3500 - z) / 1900, 0, 1); return .13 + .87 * t * t * (3 - 2 * t); }, // la bahía queda abrigada
  altura(x, z) { let y = 0; for (const o of this.ONDAS) y += o.a * Math.sin(o.k * (o.dx * x + o.dz * z) - o.w * Mundo.tiempo.value); return y * this.abierto(z); },
  flotar(g, base, rumbo, eslora, manga) { // apoya el casco en cuatro puntos del oleaje
    const s = Math.sin(rumbo), c = Math.cos(rumbo), h = (a, b) => this.altura(base.x + s * a + c * b, base.z + c * a - s * b), E = eslora * .35, m = manga * .4, pr = h(E, 0), po = h(-E, 0), es = h(0, m), ba = h(0, -m);
    g.position.set(base.x, (pr + po + es + ba) / 4, base.z); g.rotation.set(Math.atan2(po - pr, 2 * E), rumbo, Math.atan2(es - ba, 2 * m) * .6, 'YXZ');
  },
  crear(escena, tex, calidad) {
    const R = calidad === 'alta' ? 230 : 110, S = calidad === 'alta' ? 180 : 96, p = [0, 0, 0], id = [], rad = i => 3 * Math.pow(7500 / 3, i / (R - 1));
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = (j + (i % 2) * .5) / S * Math.PI * 2, r = rad(i); p.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
    for (let j = 0; j < S; j++) id.push(0, 1 + (j + 1) % S, 1 + j); for (let i = 0; i < R - 1; i++) for (let j = 0; j < S; j++) { const a = 1 + i * S + j, b = 1 + i * S + (j + 1) % S, c = a + S, d = b + S; id.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id);
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: Mundo.tiempo, centro: this.centro = { value: new THREE.Vector2() }, sat: { value: tex.sat }, mas: { value: tex.mas }, lutCielo: { value: Atmos.lut } },
      vertexShader: GL_OLAS + `uniform float t;uniform vec2 centro;varying vec2 q0;varying vec3 vFogW;
        void main(){float r=length(position.xz),paso=r*${(Math.max(Math.log(2500) / (R - 1), 6.283 / S)).toFixed(4)};q0=position.xz+centro;vec3 n;float j;vec3 d=olas(q0,t,paso,n,j);
        vec3 w=vec3(q0.x+d.x,d.y-7.*smoothstep(5600.,7400.,r),q0.y+d.z);vFogW=w-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: GL_CIELO + GL_RUIDO + GL_OLAS + GL_AGUA + `uniform float t;uniform sampler2D sat,mas;varying vec2 q0;varying vec3 vFogW;
        void main(){vec2 uv=(q0+${MITAD}.)/${LADO}.;vec3 mar=vec3(.012,.045,.075);float esp=0.;float dist=length(vFogW);
        if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){float w=texture2D(mas,uv).r;if(w<.42)discard;vec3 c=texture2D(sat,uv).rgb;mar=mix(vec3(.010,.040,.065),c*.55,.65);
          esp=(1.-smoothstep(.55,.88,w))*smoothstep(-5200.,-6200.,q0.y);}
        vec3 n;float j;olas(q0,t,dist*.004,n,j);
        gl_FragColor=vec4(colorAgua(q0,vFogW,mar,n,max(smoothstep(.62,.30,j),esp*.8),t),1.);${GL_NIEBLA}${FIN}}` }));
    this.malla.frustumCulled = false; escena.add(this.malla);
  },
  actualizar(cam) { this.centro.value.set(cam.position.x, cam.position.z); this.malla.visible = cam.position.y < 3500 && cam.position.z < 9000; }
};
// n: normal analítica; j: jacobiano horizontal (bajo en las crestas que rompen); paso: filtro de ondas menores que la malla
const GL_OLAS = `
float abierto(float z){return mix(.13,1.,smoothstep(-3500.,-5400.,z));}
vec3 olas(vec2 p,float t,float paso,out vec3 n,out float j){
  vec3 d=vec3(0.);vec2 s=vec2(0.);float A=abierto(p.y),c2=0.,xx=0.,zz=0.,xz=0.;
  ${Mar.ONDAS.map(o => `{const vec2 D=vec2(${o.dx.toFixed(5)},${o.dz.toFixed(5)});float f=A*(1.-smoothstep(${(.18 * 2 * Math.PI / o.k).toFixed(2)},${(.5 * 2 * Math.PI / o.k).toFixed(2)},paso)),a=${o.a.toFixed(4)}*f,h=${o.k.toFixed(6)}*dot(D,p)-${o.w.toFixed(5)}*t,S=sin(h),C=cos(h),q=${Math.min(3.2, .62 / (o.k * o.a * 8) + 1).toFixed(3)};
    d+=vec3(D.x*q*a*C,a*S,D.y*q*a*C);s+=D*${o.k.toFixed(6)}*a*C;float w=${o.k.toFixed(6)}*a*q*S;xx+=D.x*D.x*w;zz+=D.y*D.y*w;xz+=D.x*D.y*w;c2+=w;}`).join('\n  ')}
  n=normalize(vec3(-s.x,1.-c2,-s.y));j=(1.-xx)*(1.-zz)-xz*xz;return d;
}`;
const GL_AGUA = `
float rizo(vec2 p,float t){return ruido(p*.11+t*.35)*.6+ruido(p*vec2(.29,.37)-t*.6)*.4+ruido(p*.93+t*1.1)*.2;}
vec3 colorAgua(vec2 p,vec3 w,vec3 mar,vec3 nb,float esp,float t){
  float dist=length(w),am=1./(1.+dist*.0016);const float e=.7;float o=rizo(p,t);
  vec3 na=normalize(nb+vec3((o-rizo(p+vec2(e,0.),t)),0.,(o-rizo(p+vec2(0.,e),t)))*.42*am);
  vec3 v=-w/dist;float nv=max(dot(na,v),0.),fr=.02+.98*pow(1.-nv,5.);
  vec3 r=reflect(-v,na);r.y=abs(r.y)+.02;r=normalize(r);
  vec3 sss=mar*vec3(1.2,2.1,1.7)*LUZ_SOL*pow(max(dot(-v,normalize(vec3(ASTRO.x,0.,ASTRO.z)))*.5+.5,0.),3.)*clamp((1.-nb.y)*22.,0.,1.);
  vec3 c=mar*LUZ_CIELO*1.1+sss+min(cielo(r),vec3(2.2))*fr*.9;
  float g=max(dot(normalize(vec3(r.x,r.y*.55,r.z)),normalize(vec3(ASTRO.x,ASTRO.y*.55,ASTRO.z))),0.);
  float ch=.35+1.3*ruido(p*mix(.35,.06,smoothstep(300.,5000.,dist))+t*1.3);
  c+=LUZ_SOL*3.*(pow(g,260.)*1.8+pow(g,34.)*.2)*ch;
  float f=esp*smoothstep(.32,.7,ruido(p*.16+t*.2)*.6+ruido(p*.55-t*.3)*.4+esp*.12)*(1.-smoothstep(2500.,6000.,dist));
  return mix(c,LUZ_CIELO*.42+LUZ_SOL*.55,clamp(f,0.,.9));
}`;
