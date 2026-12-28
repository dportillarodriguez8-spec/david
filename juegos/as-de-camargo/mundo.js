'use strict';
// Mundo real de Camargo a escala 1:1. x = este, z = sur, y = arriba (metros).
// Origen: UTM 30N (432000, 4808240), junto a Maliaño.
const LADO = 20480, MITAD = LADO / 2, VE = 1.35; // VE: exageración vertical del relieve
const UTM = (e, n) => new THREE.Vector3(e - 432000, 0, 4808240 - n);
const SOL = (() => { const az = 292 * Math.PI / 180, el = 8.5 * Math.PI / 180;
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); })();
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const ALT = new Uint16Array(bytes(DATOS.alturas)), ALT2 = new Uint16Array(bytes(DATOS.exterior));
const NA = 513, NB = 257;

function bilineal(arr, n, fx, fz) {
  fx = clamp(fx, 0, n - 1.001); fz = clamp(fz, 0, n - 1.001);
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * n + i;
  return (arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + n] * (1 - u) + arr[k + n + 1] * u) * v;
}
function altura(x, z) {
  if (Math.abs(x) < MITAD && Math.abs(z) < MITAD)
    return bilineal(ALT, NA, (x + MITAD) / 40, (z + MITAD) / 40) / 50 * VE;
  return bilineal(ALT2, NB, (x + 42000) / 328.125, (z + 42000) / 328.125) / 20 * VE;
}

// Pista real 11/29 del aeropuerto
const PISTA = { a: UTM(434754, 4808142), b: UTM(432501, 4808995) };
PISTA.dir = PISTA.b.clone().sub(PISTA.a); PISTA.largo = PISTA.dir.length(); PISTA.dir.normalize();
function enPista(x, z) {
  const dx = x - PISTA.a.x, dz = z - PISTA.a.z;
  const s = dx * PISTA.dir.x + dz * PISTA.dir.z, t = dx * PISTA.dir.z - dz * PISTA.dir.x;
  return s > -60 && s < PISTA.largo + 60 && Math.abs(t) < 40;
}

const LUGARES = [
  ['Muriedas', 430700, 4808500], ['Maliaño', 431693, 4807414], ['Camargo', 430262, 4808939],
  ['Cacicedo', 429309, 4809270], ['Igollo', 428491, 4809073], ['Herrera', 430096, 4808231],
  ['Revilla', 430058, 4806312], ['Escobedo', 427034, 4806250], ['Cueva de El Pendo', 426118, 4804363],
  ['Parbayón', 427852, 4802976], ['Bezana', 426773, 4810402], ['Liencres', 424958, 4812369],
  ['Peñacastillo', 429929, 4810687], ['El Astillero', 432900, 4805950], ['Peña Cabarga', 436920, 4803200],
  ['Aeropuerto Seve Ballesteros', 433283, 4808160], ['Santander', 434476, 4812479],
  ['Palacio de la Magdalena', 438036, 4813208], ['El Sardinero', 435788, 4814011],
  ['Faro de Cabo Mayor', 436077, 4815571], ['Isla de Mouro', 438874, 4813653],
  ['Bahía de Santander', 435300, 4809500], ['Pedreña', 437884, 4810066], ['Somo', 440838, 4811622],
].map(([n, e, u]) => { const p = UTM(e, u); p.y = altura(p.x, p.z) + 40; return { n, p }; });

// ---------- GLSL común ----------
const v3 = v => `vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`;
const GL_CIELO = `
const vec3 SOL=${v3(SOL)};
vec3 cielo(vec3 d){
  float h=max(d.y,0.), s=max(dot(d,SOL),0.), a=.5+.5*dot(normalize(d.xz+1e-5),normalize(SOL.xz));
  vec3 hor=mix(vec3(.30,.22,.36),vec3(1.30,.46,.12),a*a*a);
  vec3 med=mix(vec3(.15,.20,.42),vec3(.62,.30,.26),a*a);
  vec3 c=mix(hor,med,smoothstep(0.,.20,h));
  c=mix(c,vec3(.045,.12,.32),smoothstep(.08,.75,h));
  return c+vec3(1.,.45,.14)*pow(s,10.)*.28+vec3(1.,.62,.26)*pow(s,90.)*.8;
}`;
const GL_TONO = `{vec3 x=gl_FragColor.rgb*.74;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
  gl_FragColor.rgb=x;}`;
const NIEBLA = '5.2e-5';
const GL_NIEBLA = `{float dn=length(vFogW)*${NIEBLA};vec3 dr=normalize(vFogW);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,cielo(normalize(vec3(dr.x,max(dr.y,0.)*.6+.004,dr.z))),1.-exp(-dn*dn-dn*.25));}`;
// Los materiales estándar de three usan la misma niebla y el mismo revelado que el terreno
THREE.ShaderChunk.fog_pars_vertex = 'varying vec3 vFogW;';
THREE.ShaderChunk.fog_vertex = 'vFogW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;';
THREE.ShaderChunk.fog_pars_fragment = 'varying vec3 vFogW;' + GL_CIELO;
THREE.ShaderChunk.fog_fragment = '';
THREE.ShaderChunk.tonemapping_fragment = `#ifdef USE_FOG
${GL_NIEBLA}
#endif
${GL_TONO}`;
const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const GL_RUIDO = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;

const Mundo = { tiempo: { value: 0 }, celdas: [], arboles: new Map() };

Mundo.crear = function (escena, tex, calidad, render) {
  const T = this.tiempo; this.escena = escena; this.calidad = calidad;
  escena.fog = new THREE.Fog(0xffffff, 1, 1e5); // solo activa USE_FOG

  // ---- cielo ----
  const domo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);gl_Position=p;}',
    fragmentShader: GL_CIELO + GL_RUIDO + `varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=cielo(n);
      float s=dot(n,SOL);
      if(n.y>.01){vec2 q=n.xz/(n.y+.12);float f=ruido(q*1.4+3.)*.5+ruido(q*vec2(3.,7.))*.3+ruido(q*vec2(8.,19.))*.2;
        float m=smoothstep(.5,.8,f)*smoothstep(.01,.2,n.y);c=mix(c,mix(vec3(.50,.36,.46),vec3(1.7,.82,.42),pow(max(s*.5+.5,0.),3.)),m*.55);}
      c+=vec3(6.,3.6,1.5)*smoothstep(.99955,.99975,s);
      gl_FragColor=vec4(c,1.);${FIN}}` }));
  domo.frustumCulled = false; domo.renderOrder = -10; escena.add(domo);

  // Reflejos de los aviones a partir del propio cielo
  const pm = new THREE.PMREMGenerator(render), sc = new THREE.Scene();
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: GL_CIELO + 'varying vec3 d;void main(){vec3 n=normalize(d);gl_FragColor=vec4(n.y>0.?cielo(n):mix(vec3(.12,.12,.09),cielo(vec3(n.x,0.,n.z)),exp(n.y*9.)),1.);}' })));
  this.entorno = pm.fromScene(sc).texture;

  escena.add(new THREE.HemisphereLight(0xa9b4e6, 0x5b5a3c, 1.5));
  const sol = new THREE.DirectionalLight(0xffb069, 3.4);
  sol.position.copy(SOL).setY(.38); escena.add(sol);

  // ---- terreno ----
  const matT = ext => new THREE.ShaderMaterial({
    uniforms: { sat: { value: tex.sat }, mas: { value: tex.mas }, t: T },
    defines: ext ? { EXT: 1 } : {},
    vertexShader: `varying vec3 vP,vN,vFogW;void main(){vP=position;vN=normal;
      vec4 mvPosition=viewMatrix*vec4(position,1.);vFogW=position-cameraPosition;gl_Position=projectionMatrix*mvPosition;}`,
    fragmentShader: GL_CIELO + GL_RUIDO + `
      uniform sampler2D sat,mas;uniform float t;varying vec3 vP,vN,vFogW;
      const vec2 PA=vec2(${PISTA.a.x},${PISTA.a.z}),PD=vec2(${PISTA.dir.x},${PISTA.dir.z});const float PL=${PISTA.largo.toFixed(1)};
      float ola(vec2 p){return ruido(p*.05+t*.25)*.9+ruido(p*vec2(.13,.17)-t*.5)*.5+ruido(p*.41+t*.9)*.25;}
      float caja(float v,float a,float b){return step(a,v)*step(v,b);}
      void main(){
        float dist=length(vFogW);vec3 n=normalize(vN);vec3 col;float agua=0.,espuma=0.;
        #ifdef EXT
          float r=ruido(vP.xz*.0011)*.6+ruido(vP.xz*.006)*.4;
          col=mix(vec3(.035,.075,.022),vec3(.10,.15,.045),smoothstep(.35,.65,r));
          col=mix(col,vec3(.17,.16,.13),smoothstep(900.,1900.,vP.y+r*400.));
          agua=1.-smoothstep(.2,1.5,vP.y);vec3 mar=vec3(.012,.045,.075);
        #else
          vec2 uv=(vP.xz+${MITAD}.)/${LADO}.;
          float cerca=1.-smoothstep(500.,3500.,dist);
          vec2 des=vec2(ruido(vP.xz*.23),ruido(vP.zx*.23+40.))-.5;
          vec2 u2=uv+des*cerca*.8/2048.;
          col=texture2D(sat,u2).rgb;col=col*1.12/(1.+1.5*dot(col,vec3(.33)));vec3 m=texture2D(mas,u2).rgb;
          float w=texture2D(mas,uv).r;
          agua=smoothstep(.42,.58,w);espuma=smoothstep(.3,.48,w)*(1.-smoothstep(.55,.8,w))*smoothstep(-5800.,-6800.,vP.z);
          vec3 mar=mix(vec3(.010,.040,.065),col*.55,.65);
          float dt=ruido(vP.xz*.9)*.5+ruido(vP.xz*.21)*.35+ruido(vP.xz*3.1)*.3;
          col*=mix(1.,.55+dt*.85,cerca*(1.-m.b*.6));
          col*=mix(1.,.72,m.g*cerca);
          // pista
          vec2 q=vP.xz-PA;float s=dot(q,PD),x=q.x*PD.y-q.y*PD.x,ax=abs(x);
          if(ax<34.&&s>-70.&&s<PL+70.){
            vec3 as=vec3(.075,.075,.082)*(.8+.35*ruido(vP.xz*vec2(.6,.6))+.15*ruido(vP.xz*4.));
            float gr=smoothstep(12.,0.,ax)*smoothstep(500.,120.,min(s,PL-s));as*=1.-.45*gr;
            float e=min(s,PL-s),k=0.;
            k=max(k,caja(ax,0.,.6)*step(.45,fract(s/50.))*step(110.,e));
            k=max(k,caja(ax,21.,22.));
            k=max(k,caja(e,8.,42.)*caja(ax,3.,20.)*step(.45,fract(ax/3.6)));
            k=max(k,caja(e,300.,350.)*caja(ax,6.,13.));
            k=max(k,caja(e,150.,175.)*caja(ax,6.,9.));
            as=mix(as,vec3(.62,.6,.55),k*.85);
            col=mix(col,as,smoothstep(23.6,23.,ax)*step(-60.,s)*step(s,PL+60.));
          }
        #endif
        vec3 L=normalize(vec3(SOL.x,.40,SOL.z));
        float nl=max(dot(n,L),0.),cont=pow(clamp(n.y,0.,1.),2.);
        vec3 tierra=col*(vec3(.40,.44,.66)*(.55+.6*cont)+vec3(2.9,1.62,.80)*nl*1.12);
        if(agua>0.){
          float am=1./(1.+dist*.0011);vec2 p=vP.xz;float e=1.2;
          float o=ola(p);vec3 na=normalize(vec3((o-ola(p+vec2(e,0.)))*.55*am,1.,(o-ola(p+vec2(0.,e)))*.55*am));
          vec3 v=normalize(-vFogW);float fr=.03+.97*pow(1.-max(dot(na,v),0.),5.);
          vec3 r=reflect(-v,na);r.y=abs(r.y)+.02;r=normalize(r);
          vec3 ag=mar*vec3(1.1,1.05,1.)+cielo(r)*fr*.85;
          float g=max(dot(normalize(vec3(r.x,r.y*.55,r.z)),normalize(vec3(SOL.x,SOL.y*.55,SOL.z))),0.);
          float ch=.35+1.3*ruido(p*mix(.35,.06,smoothstep(300.,5000.,dist))+t*1.3);
          ag+=vec3(2.6,1.25,.5)*(pow(g,220.)*1.5+pow(g,30.)*.22)*ch;
          tierra=mix(tierra,ag,agua);
        }
        tierra=mix(tierra,vec3(.85,.72,.66),espuma*.6*smoothstep(.35,.75,ruido(vP.xz*.12+t*.3)+.15*sin(t*.8+vP.x*.02)));
        gl_FragColor=vec4(tierra,1.);${GL_NIEBLA}${FIN}}` });
  const paso = calidad === 'alta' ? 1 : 2, mat = matT(false), CH = 64 / paso, N = 8;
  const nrm = (i, j) => { const g = (a, b) => ALT[clamp(b, 0, 512) * NA + clamp(a, 0, 512)] / 50 * VE;
    return new THREE.Vector3(g(i - paso, j) - g(i + paso, j), 80 * paso, g(i, j - paso) - g(i, j + paso)).normalize(); };
  const idx = []; for (let j = 0; j < CH; j++) for (let i = 0; i < CH; i++) { const k = j * (CH + 1) + i; idx.push(k, k + CH + 1, k + 1, k + 1, k + CH + 1, k + CH + 2); }
  for (let cj = 0; cj < N; cj++) for (let ci = 0; ci < N; ci++) {
    const p = [], nn = [];
    for (let j = 0; j <= CH; j++) for (let i = 0; i <= CH; i++) {
      const a = ci * 64 + i * paso, b = cj * 64 + j * paso, n = nrm(a, b);
      p.push(a * 40 - MITAD, ALT[b * NA + a] / 50 * VE, b * 40 - MITAD); nn.push(n.x, n.y, n.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(idx);
    escena.add(new THREE.Mesh(g, mat));
  }
  { // montañas y mar lejanos
    const p = [], id = [];
    for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) {
      const x = i * 328.125 - 42000, z = j * 328.125 - 42000, m = Math.max(Math.abs(x), Math.abs(z));
      p.push(x, ALT2[j * NB + i] / 20 * VE - (m < 9800 ? 250 : m < MITAD ? 15 : 0), z);
      if (i < NB - 1 && j < NB - 1) { const k = j * NB + i; id.push(k, k + NB, k + 1, k + 1, k + NB, k + NB + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals();
    const m = new THREE.Mesh(g, matT(true)); m.renderOrder = 1; escena.add(m);
  }
  this.edificios(escena, calidad); this.hitos(escena); this.prepararArboles(tex.mas.image); this.nubes(escena, calidad);
};

// ---------- edificios (huellas reales) ----------
function geoCasa(plana) {
  const P = [], C = [], muro = [.86, .80, .72], teja = plana ? [.50, .49, .50] : [.62, .25, .14], w = plana ? 1 : .64;
  const cara = (c, ...v) => { for (let i = 2; i < v.length; i++) for (const q of [v[0], v[i - 1], v[i]]) { P.push(...q); C.push(...c); } };
  const a = [-.5, -.5, .5], b = [.5, -.5, .5], c = [.5, -.5, -.5], d = [-.5, -.5, -.5], up = q => [q[0], w, q[2]];
  const A = up(a), B = up(b), D = up(c), E = up(d);
  cara(muro, a, b, B, A); cara(muro, c, d, E, D);
  if (plana) { cara(muro, b, c, D, B); cara(muro, d, a, A, E); cara(teja, A, B, D, E); }
  else {
    cara(muro, b, c, D, [.5, 1, 0], B); cara(muro, d, a, A, [-.5, 1, 0], E);
    const k = .55, y = w - .035; cara(teja, [-k, y, k], [k, y, k], [k, 1.01, 0], [-k, 1.01, 0]); cara(teja, [k, y, -k], [-k, y, -k], [-k, 1.01, 0], [k, 1.01, 0]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
Mundo.edificios = function (escena) {
  const dv = new DataView(bytes(DATOS.edificios)), n = dv.byteLength / 8, cel = new Map();
  for (let i = 0; i < n; i++) {
    const o = i * 8, e = { x: dv.getUint16(o, true) / 3 - MITAD, z: dv.getUint16(o + 2, true) / 3 - MITAD, a: dv.getUint8(o + 4), b: dv.getUint8(o + 5), r: dv.getUint8(o + 6) / 256 * Math.PI, h: dv.getUint8(o + 7) / 2 };
    const pl = e.a * e.b > 420 || e.h > 13, k = (((e.x + MITAD) / 2048) | 0) + ',' + (((e.z + MITAD) / 2048) | 0) + ',' + pl;
    (cel.get(k) || cel.set(k, []).get(k)).push(e);
  }
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = s => { // ventanas, algunas ya encendidas al atardecer
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vM;varying float vS;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 es=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vQ=position*es;vM=normal;vS=instanceMatrix[3].x;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vM;varying float vS;' + GL_RUIDO)
      .replace('#include <emissivemap_fragment>', `float d0=length(vFogW);
      if(abs(vM.y)<.3&&d0<3500.&&vQ.y>.4){vec2 q=vec2(abs(vM.x)>.5?vQ.z:vQ.x,vQ.y)/vec2(3.2,3.1);vec2 f=fract(q);
        float v=step(.28,f.x)*step(f.x,.72)*step(.3,f.y)*step(f.y,.78)*(1.-smoothstep(1500.,3500.,d0));float l=step(.80,h21(floor(q)+floor(vS)));
        diffuseColor.rgb*=1.-.72*v;totalEmissiveRadiance+=vec3(1.3,.68,.24)*v*l;}`);
  };
  const gs = { true: geoCasa(true), false: geoCasa(false) }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  for (const [k, L] of cel) {
    const pl = k.endsWith('true'), im = new THREE.InstancedMesh(gs[pl], mat, L.length);
    L.forEach((e, i) => {
      M.compose(new THREE.Vector3(e.x, altura(e.x, e.z) - .3, e.z), Q.setFromAxisAngle(Y, e.r), new THREE.Vector3(e.a, e.h * (pl ? 1 : 1.15), e.b)); im.setMatrixAt(i, M);
      const v = azar(.72, 1.12); col.setRGB(v * azar(.95, 1.08), v, v * azar(.86, 1.04)); im.setColorAt(i, col);
    });
    im.computeBoundingSphere(); escena.add(im); this.celdas.push(im);
  }
};

// ---------- hitos ----------
Mundo.hitos = function (escena) {
  const m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
  const blanco = m(0xf0e9dc), gris = m(0x777b82), rojo = m(0xb03a26), vid = m(0x1b2b38, { roughness: .15, metalness: .6, envMap: this.entorno });
  const pon = (geo, mat, e, n, y, ry = 0, pad = 0) => { const p = UTM(e, n), o = new THREE.Mesh(geo, mat); o.position.set(p.x, altura(p.x, p.z) * (pad ? 0 : 1) + y, p.z); o.rotation.y = ry; escena.add(o); return o; };
  const cil = (a, b, h, s = 20) => new THREE.CylinderGeometry(a, b, h, s), caja = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  // torre de control
  pon(cil(4, 5, 34), blanco, 433443, 4808074, 17); pon(cil(8, 5.5, 5, 12), vid, 433443, 4808074, 36); pon(cil(8.6, 8.6, 1.2, 12), blanco, 433443, 4808074, 39); pon(cil(.3, .3, 9), rojo, 433443, 4808074, 44);
  this.torre = UTM(433443, 4808074); this.torre.y = altura(this.torre.x, this.torre.z) + 36;
  // faro de Cabo Mayor
  pon(cil(3.2, 4.4, 30, 8), blanco, 436077, 4815571, 15); pon(cil(2.6, 2.6, 5), vid, 436077, 4815571, 32); pon(new THREE.ConeGeometry(3.2, 3, 12), gris, 436077, 4815571, 36);
  // monumento de Peña Cabarga
  pon(cil(3, 7, 32, 6), blanco, 436920, 4803200, 15); pon(cil(7, 5, 5, 12), vid, 436920, 4803200, 33); pon(cil(.4, .8, 26), rojo, 436920, 4803200, 48);
  // Palacio de la Magdalena
  const rp = .5; pon(caja(75, 16, 20), blanco, 438036, 4813208, 8, rp); pon(caja(70, 7, 14), gris, 438036, 4813208, 18, rp);
  for (const [a, b, h] of [[-26, 14, 30], [30, -8, 26], [4, 4, 23]]) { pon(caja(11, h, 11), blanco, 438036 + a, 4813208 + b, h / 2, rp); pon(new THREE.ConeGeometry(9, 8, 4), gris, 438036 + a, 4813208 + b, h + 4, rp + .785); }
  // estadio
  const es = new THREE.Mesh(new THREE.RingGeometry(1, 1, 3), blanco); es.visible = false;
  { const p = UTM(435788, 4814011), y = altura(p.x, p.z); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .25, L = i % 2 ? 100 : 130, d = i % 2 ? 78 : 58; const o = new THREE.Mesh(caja(L, 18, 24), i % 2 ? gris : blanco); o.position.set(p.x + Math.sin(a) * d, y + 9, p.z + Math.cos(a) * d); o.rotation.y = a; escena.add(o); } }
  // ferry en la bahía
  const fe = new THREE.Group(), add = (g, geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
  add(fe, caja(26, 14, 170), blanco, 0, 7, 0); add(fe, caja(24, 12, 120), blanco, 0, 20, 12); add(fe, caja(24.4, 1.4, 118), vid, 0, 21, 12); add(fe, caja(9, 11, 14), m(0x21508a), 0, 31, 30); add(fe, caja(26.4, 4, 170.4), m(0x21508a), 0, 3, 0);
  fe.position.copy(UTM(436200, 4811500)); fe.rotation.y = -1.05; escena.add(fe);
  // portaaviones imaginario frente a El Sardinero
  const cv = new THREE.Group(), cas = m(0x4d535a), cub = m(0x2c2f33);
  const sh = new THREE.Shape([[-20, -165], [20, -165], [24, -60], [38, -40], [38, 120], [24, 165], [-22, 165], [-40, 100], [-40, -40], [-26, -70]].map(p => new THREE.Vector2(...p)));
  const dk = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }); dk.rotateX(Math.PI / 2); add(cv, dk, cub, 0, 20, 0);
  const hu = new THREE.CylinderGeometry(24, 15, 18, 4, 1); hu.rotateY(.785); hu.scale(1, 1, 8.6); add(cv, hu, cas, 0, 8, 0);
  add(cv, caja(10, 24, 34), cas, 31, 31, 10); add(cv, caja(11, 3, 24), vid, 31, 38, 8); add(cv, cil(.5, 1, 26), cas, 31, 55, 12);
  for (const x of [-9, 9]) add(cv, caja(.8, .15, 300), blanco, x, 20.1, 0); for (let i = -9; i < 10; i++) add(cv, caja(.8, .15, 8), m(0xe0a020), 0, 20.12, i * 16);
  cv.position.copy(UTM(439300, 4816600)); cv.rotation.y = 1.1; escena.add(cv); this.porta = cv;
  // luces de pista
  const p = [], c = [], lado = new THREE.Vector3(PISTA.dir.z, 0, -PISTA.dir.x);
  const luz = (s, t, r, g, b) => { const q = PISTA.a.clone().addScaledVector(PISTA.dir, s).addScaledVector(lado, t); p.push(q.x, altura(q.x, q.z) + 1, q.z); c.push(r, g, b); };
  for (let s = 0; s <= PISTA.largo; s += 60) for (const t of [-25, 25]) luz(s, t, 1, .75, .4);
  for (let t = -22; t <= 22; t += 4) { luz(-5, t, .2, 1, .4); luz(PISTA.largo + 5, t, 1, .15, .1); }
  for (let i = 0; i < 4; i++) luz(300, 34 + i * 7, 1, i < 2 ? 1 : .1, i < 2 ? 1 : .1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  escena.add(new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 color;varying vec3 c;void main(){c=color;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(1800./-v.z,2.,26.);}',
    fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-r*r*5.)*1.6*step(r,1.),1.);}' })));
};

// ---------- árboles alrededor del avión ----------
Mundo.prepararArboles = function (img) {
  const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, 2048, 2048).data; this.bosque = new Uint8Array(2048 * 2048); for (let i = 0; i < this.bosque.length; i++) this.bosque[i] = d[i * 4 + 1] > 127 && d[i * 4] < 40 ? 1 : 0;
  const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * 1.35 + 1); g.computeVertexNormals();
  this.geoArbol = g; this.matArbol = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }); this.libres = [];
};
Mundo.celdaArboles = function (ci, cj) {
  const im = this.libres.pop() || new THREE.InstancedMesh(this.geoArbol, this.matArbol, 330); let n = 0, s = (ci * 7919 + cj * 104729) >>> 0;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, M = new THREE.Matrix4(), c = new THREE.Color(), dens = this.calidad === 'alta' ? .46 : .2;
  for (let j = 0; j < 26 && n < 330; j++) for (let i = 0; i < 26 && n < 330; i++) {
    const px = ci * 26 + i, pz = cj * 26 + j; if (px < 0 || pz < 0 || px > 2047 || pz > 2047 || !this.bosque[pz * 2048 + px] || r() > dens) continue;
    const x = (px + r()) * 10 - MITAD, z = (pz + r()) * 10 - MITAD, e = 2.6 + r() * 2.9, v = .5 + r() * .7;
    M.makeScale(e, e * (1 + r() * .6), e).setPosition(x, altura(x, z) - 2, z); im.setMatrixAt(n, M); im.setColorAt(n, c.setRGB(.10 * v + r() * .03, .16 * v, .045 * v)); n++;
  }
  im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.visible = n > 0; this.escena.add(im); return im;
};
Mundo.nubes = function (escena, calidad) {
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
  const o = [], s = [], nc = calidad === 'alta' ? 60 : 26;
  for (let i = 0; i < nc; i++) { const x = azar(-15000, 15000), z = azar(-15000, 15000), y = azar(1000, 1750), R = azar(180, 420);
    for (let k = 0; k < 9; k++) { const u = azar(-1, 1); o.push(x + u * R * 1.9, y + azar(0, .5) * R * (1 - u * u), z + azar(-.7, .7) * R); s.push(R * azar(.4, .75) * (1.15 - Math.abs(u) * .5), azar(100)); } }
  q.setAttribute('o', new THREE.InstancedBufferAttribute(new Float32Array(o), 3)); q.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(s), 2));
  q.instanceCount = nc * 9; const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 o;attribute vec2 s;varying vec2 u;varying vec3 vFogW;varying float se,ce,luz;
      void main(){u=position.xy;se=s.y;vec4 v=viewMatrix*vec4(o,1.);v.xy+=position.xy*s.x;vFogW=o-cameraPosition;ce=smoothstep(120.,900.,-v.z);
      vec3 l=mat3(viewMatrix)*${v3(SOL)};luz=dot(position.xy,normalize(l.xy+vec2(0.,.5)))*.5+.5;gl_Position=projectionMatrix*v;}`,
    fragmentShader: GL_CIELO + GL_RUIDO + `varying vec2 u;varying vec3 vFogW;varying float se,ce,luz;
      void main(){float r=length(u),n=ruido(u*2.2+se)*.55+ruido(u*5.+se)*.3+ruido(u*11.+se)*.15;float a=smoothstep(1.,.25,r+(.5-n)*.95);
      if(a<.01)discard;vec3 c=mix(vec3(.36,.30,.42),vec3(1.5,.92,.62),clamp(luz*.9+n*.5-.25,0.,1.));
      gl_FragColor=vec4(c,a*.5*ce);${GL_NIEBLA}${FIN}}` }));
  m.frustumCulled = false; m.renderOrder = 5; escena.add(m);
};
Mundo.actualizar = function (dt, cam) {
  this.tiempo.value += dt; this.reloj = (this.reloj || 0) - dt; if (this.reloj > 0) return; this.reloj = .15;
  const lim = this.calidad === 'alta' ? 9000 : 5000;
  for (const c of this.celdas) c.visible = c.boundingSphere.center.distanceTo(cam.position) - c.boundingSphere.radius < lim;
  const R = this.calidad === 'alta' ? 7 : 4, ci = Math.floor((cam.position.x + MITAD) / 260), cj = Math.floor((cam.position.z + MITAD) / 260), alto = cam.position.y > 1500;
  for (const [k, im] of this.arboles) { const [a, b] = k.split(',').map(Number); if (Math.hypot(a - ci, b - cj) > R + 1.5) { this.escena.remove(im); this.libres.push(im); this.arboles.delete(k); } }
  if (alto) return; let cupo = this.arboles.size < 20 ? 200 : 14;
  for (let r = 0; r <= R && cupo; r++) for (let j = -r; j <= r && cupo; j++) for (let i = -r; i <= r && cupo; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r || Math.hypot(i, j) > R) continue; const k = (ci + i) + ',' + (cj + j);
    if (!this.arboles.has(k)) { this.arboles.set(k, this.celdaArboles(ci + i, cj + j)); cupo--; }
  }
};
