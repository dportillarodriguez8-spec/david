'use strict';
// Mundo real de Camargo a escala 1:1. x = este, z = sur, y = arriba (metros).
// Origen: UTM 30N (432000, 4808240), junto a Maliaño.
const LADO = 20480, MITAD = LADO / 2, VE = 1.35; // VE: exageración vertical del relieve
const UTM = (e, n) => new THREE.Vector3(e - 432000, 0, 4808240 - n);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const ALT = new Uint16Array(bytes(DATOS.alturas)), ALT2 = new Uint16Array(bytes(DATOS.exterior));
const NA = 513, NB = 385, EX = { x: -68250, z: -42000, p: 328.125, L: 126000 };
// Corredor de la A-67 hasta Reinosa: trozos de 2.560 m con la misma rejilla de 40 m que el mapa principal
const TROZO = 2560, ALT3 = new Uint16Array(bytes(REINOSA.alturas)), OCUP = new Int16Array(4096).fill(-1); // índice de trozo; -2: mapa principal
for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) OCUP[(j + 8) * 64 + i + 24] = -2;
REINOSA.trozos.forEach(([i, j], k) => { OCUP[(j + 8) * 64 + i + 24] = k; });
function trozo(x, z) { const i = Math.floor((x + MITAD) / TROZO) + 24, j = Math.floor((z + MITAD) / TROZO) + 8; return i < 0 || j < 0 || i > 63 || j > 63 ? -1 : OCUP[j * 64 + i]; }
const enMapa = (x, z) => trozo(x, z) !== -1;

function bilineal(arr, n, fx, fz, k0 = 0) {
  fx = clamp(fx, 0, n - 1.001); fz = clamp(fz, 0, n - 1.001);
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = k0 + j * n + i;
  return (arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + n] * (1 - u) + arr[k + n + 1] * u) * v;
}
function altura(x, z) {
  if (Math.abs(x) < MITAD && Math.abs(z) < MITAD)
    return bilineal(ALT, NA, (x + MITAD) / 40, (z + MITAD) / 40) / 50 * VE;
  const k = trozo(x, z); if (k >= 0) { const [i, j] = REINOSA.trozos[k]; return bilineal(ALT3, 65, (x + MITAD - i * TROZO) / 40, (z + MITAD - j * TROZO) / 40, k * 4225) / 40 * VE; }
  return bilineal(ALT2, NB, (x - EX.x) / EX.p, (z - EX.z) / EX.p) / 20 * VE;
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
  ['Torrelavega', 415260, 4800430], ['Los Corrales de Buelna', 412680, 4790640], ['Bárcena de Pie de Concha', 413620, 4775560], ['Hoces de Bárcena', 412700, 4771000], ['Reinosa', 407262, 4761654], ['Bahía de Santander', 435300, 4809500], ['Pedreña', 437884, 4810066], ['Somo', 440838, 4811622],
].map(([n, e, u]) => { const p = UTM(e, u); p.y = altura(p.x, p.z) + 40; return { n, p }; });

// ---------- GLSL común ----------
const lutU = { value: Atmos.lut };
const GL_NIEBLA = 'gl_FragColor.rgb=bruma(gl_FragColor.rgb,vFogW);';
// Los materiales estándar de three usan la misma niebla y el mismo revelado que el terreno
THREE.ShaderChunk.fog_pars_vertex = 'varying vec3 vFogW;';
THREE.ShaderChunk.fog_vertex = 'vFogW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;';
THREE.ShaderChunk.fog_pars_fragment = 'varying vec3 vFogW;' + GL_CIELO + GL_SOMBRA;
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', '$&\n#ifdef USE_FOG\ndirectLight.color *= sombra( vFogW + cameraPosition, normalize( ( vec4( geometryNormal, 0. ) * viewMatrix ).xyz ) );\n#endif') + '\n#if defined(USE_FOG) && defined(RE_Direct)\nreflectedLight.indirectDiffuse+=luzLocal(vFogW+cameraPosition,normalize((vec4(geometryNormal,0.)*viewMatrix).xyz))*BRDF_Lambert(material.diffuseColor)*3.14159;\n#endif\n';
THREE.ShaderChunk.fog_fragment = '';
THREE.ShaderChunk.tonemapping_fragment = `#ifdef USE_FOG
${GL_NIEBLA}
#endif`;
const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const GL_RUIDO = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;

const Mundo = { tiempo: { value: 0 }, celdas: [], arboles: new Map() };

Mundo.crear = function (escena, tex, calidad, render) {
  const T = this.tiempo; this.escena = escena; this.calidad = calidad;
  escena.fog = new THREE.Fog(0xffffff, 1, 1e5); // solo activa USE_FOG

  Sombras.crear(render, calidad);
  // ---- cielo ----
  const domo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { lutCielo: lutU },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);gl_Position=p;}',
    fragmentShader: GL_CIELO + GL_RUIDO + `varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=cielo(n);
      float s=dot(n,SOL);
      if(n.y>.01){vec2 q=n.xz/(n.y+.12);float f=ruido(q*1.4+3.)*.5+ruido(q*vec2(3.,7.))*.3+ruido(q*vec2(8.,19.))*.2;
        float m=smoothstep(.5,.8,f)*smoothstep(.01,.2,n.y);c=mix(c,mix(LUZ_CIELO*.42,LUZ_SOL*1.7,pow(max(s*.5+.5,0.),3.)),m*.55*(1.-CLI.y));
        if(CLI.z>.02){vec3 g=n*190.,i=floor(g),h=fract(g)-.5;float e=h21(i.xy+i.z*17.),k=smoothstep(.985,1.,e)*smoothstep(.42,.05,length(h))*(.7+.3*sin(CLI.z*9.+e*900.));c+=vec3(.8,.88,1.)*k*CLI.z*CLI.z*.55*(1.-m*.7)*(1.-CLI.y)*smoothstep(.02,.25,n.y);
          float l=dot(n,ASTRO),u=length(cross(n,ASTRO));if(l>0.){float D=smoothstep(.0125,.0115,u);c=mix(c,vec3(.85,.88,.92)*(.62+.5*ruido(n.xz*170.+n.y*90.)),D*CLI.z*(1.-CLI.y));c+=vec3(.16,.2,.28)*exp(-u*26.)*CLI.z*CLI.z*.22*(1.-CLI.y*.8);}}}
      c+=LUZ_SOL*(1.-CLI.z)*(1.-CLI.y)*(9.*smoothstep(.99955,.99972,s)+.55*pow(max(s,0.),900.));
      gl_FragColor=vec4(c,1.);${FIN}}` }));
  domo.frustumCulled = false; domo.renderOrder = -10; escena.add(domo);

  // Reflejos de los aviones a partir del propio cielo
  const pm = this.pm = new THREE.PMREMGenerator(render), sc = this.scEnt = new THREE.Scene();
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { lutCielo: lutU },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: GL_CIELO + 'varying vec3 d;void main(){vec3 n=normalize(d);gl_FragColor=vec4(n.y>0.?cielo(n):mix(vec3(.12,.12,.09)*dot(LUZ_CIELO,vec3(.33)),cielo(vec3(n.x,0.,n.z)),exp(n.y*9.)),1.);}' })));
  { const a = pm.fromScene(sc), b = a.clone(); b.texture.mapping = a.texture.mapping; b.texture.name = a.texture.name; this.entRT = b; this.entorno = b.texture; const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { x: { value: a.texture } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D x;void main(){gl_FragColor=texelFetch(x,ivec2(gl_FragCoord.xy),0);}' })); q.frustumCulled = false; const es = new THREE.Scene(); es.add(q);
    this.copiaEnt = (rt) => { q.material.uniforms.x.value = rt.texture; const t = render.getRenderTarget(), ac = render.autoClear; render.autoClear = true; render.setRenderTarget(b); render.render(es, new THREE.Camera()); render.setRenderTarget(t); render.autoClear = ac; rt.dispose(); }; this.copiaEnt(a); }

  this.hemi = new THREE.HemisphereLight(new THREE.Color(...Atmos.luzCielo.map(v => v * .72)), 0x5b5a3c, 1.0); this.hemi.g0 = this.hemi.groundColor.clone(); escena.add(this.hemi); Luces.crear(render);
  const sol = this.sol = new THREE.DirectionalLight(new THREE.Color(...Atmos.luzSol), 3.8);
  sol.position.copy(SOL_LUZ); escena.add(sol);

  Vias.crear(escena, render, calidad);
  // ---- terreno ----
  const tz = this.trozos(tex), bocas = Vias.bocas, oq = this.origenTex = { value: new THREE.Vector2() }, oc = new Uint8Array(4096 * 4); OCUP.forEach((v, i) => { oc[i * 4] = v === -1 ? 0 : 255; }); const ocT = new THREE.DataTexture(oc, 64, 64); ocT.needsUpdate = true;
  const matT = (ext, cor) => new THREE.ShaderMaterial({
    uniforms: { ...(ext ? { sat: { value: tex.lej }, ocT: { value: ocT } } : cor ? { satA: { value: tz.sat }, masA: { value: tz.mas } } : { sat: { value: tex.sat }, mas: { value: tex.mas }, dens: { value: this.densidad() } }), oq, boP: { value: bocas.P }, boD: { value: bocas.D }, t: T, lutCielo: lutU, pbr: { value: PBR.tex }, foto: { value: PBR.foto }, ...Vias.uni },
    defines: ext ? { EXT: 1 } : cor ? { COR: 1 } : {},
    vertexShader: `uniform vec2 oq;varying vec2 vQ;varying vec3 vP,vN,vFogW;
      #ifdef COR
      attribute float capa;flat varying vec3 vK;
      #endif
      void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vQ=position.xz+(modelMatrix[3].xz-oq);vN=normal;vec3 w=position;if(vP.y<.3)w.y-=6.; // el fondo queda bajo las olas
      #ifdef COR
      vK=vec3(modelMatrix[3].xz,capa);
      #endif
      vec4 mvPosition=modelViewMatrix*vec4(w,1.);vFogW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;gl_Position=projectionMatrix*mvPosition;}`,
    fragmentShader: GL_CIELO + GL_RUIDO + GL_AGUA + GL_VIAS + GL_SOMBRA + GL_FOTO + `
      #ifdef COR
      uniform highp sampler2DArray satA,masA;flat varying vec3 vK;
      #else
      uniform sampler2D sat,mas,dens,ocT;
      #endif
      uniform vec4 boP[4],boD[4];uniform float t;varying vec2 vQ;varying vec3 vP,vN,vFogW;
      const vec2 PA=vec2(${PISTA.a.x},${PISTA.a.z}),PD=vec2(${PISTA.dir.x},${PISTA.dir.z});const float PL=${PISTA.largo.toFixed(1)};
      float caja(float v,float a,float b){return step(a,v)*step(v,b);}
      void main(){
        #ifdef EXT
        {vec2 c=floor((vP.xz+${MITAD}.)/${TROZO}.)+vec2(24.5,8.5);if(texture2D(ocT,c/64.).r>.5)discard;}
        #else
        for(int i=0;i<4;i++){vec2 q=vP.xz-boP[i].xz;float a=dot(q,boD[i].xy),l=abs(q.x*boD[i].y-q.y*boD[i].x);if(a>-6.&&a<90.&&l<boP[i].w&&vP.y<boP[i].y+a*boD[i].z+8.&&vP.y>boP[i].y+a*boD[i].z+.12)discard;} // boca de túnel
        #endif
        float via=0.,c0=1.;float dist=length(vFogW),rug=.9;vec3 n=normalize(vN);vec3 col;float agua=0.,espuma=0.;
        #ifdef EXT
          col=texture2D(sat,(vP.xz-vec2(${EX.x}.,${EX.z}.))/${EX.L}.).rgb;col=col*1.12/(1.+1.5*dot(col,vec3(.33)));float r=ruido(vP.xz*.0021)*.6+ruido(vP.xz*.012)*.4;
          col=mix(col,dot(col,vec3(.3,.55,.15))*vec3(.84,1.08,.46),smoothstep(.0,.035,col.g-max(col.r,col.b)*1.02)*.6)*(.7+.6*r);
          agua=1.-smoothstep(.2,1.5,vP.y);vec3 mar=vec3(.012,.045,.075);
        #else
          #ifdef COR
          vec3 uk=vec3((vP.xz-vK.xy+20.)/2600.,vK.z);
          #else
          vec2 uv=(vP.xz+${MITAD}.)/${LADO}.;
          #endif
          float cerca=1.-smoothstep(500.,3500.,dist);
          vec2 des=vec2(ruido(vP.xz*.23),ruido(vP.zx*.23+40.))-.5;
          #ifdef COR
          vec3 u3=uk+vec3(des*cerca*.8/260.,0.);col=texture(satA,u3).rgb;vec4 m4=texture(masA,u3);vec3 m=m4.rgb;float w=texture(masA,uk).r,den=m4.a;
          #else
          vec2 u2=uv+des*cerca*.8/2048.;col=texture2D(sat,u2).rgb;vec3 m=texture2D(mas,u2).rgb;float w=texture2D(mas,uv).r,den=texture2D(dens,(vP.xz+10240.)/20480.).r;
          #endif
          col=col*1.12/(1.+1.5*dot(col,vec3(.33)));
          agua=smoothstep(.42,.58,w);espuma=smoothstep(.3,.48,w)*(1.-smoothstep(.55,.8,w))*smoothstep(-5800.,-6800.,vP.z);
          vec3 mar=mix(vec3(.010,.040,.065),col*.55,.65);
          // material según el satélite, la pendiente y la zona urbana
          float verde=smoothstep(.0,.035,col.g-max(col.r,col.b)*1.02),roca=smoothstep(.86,.74,n.y),urb=m.b*(1.-verde);
          vec4 a1=texture(pbr,vec3(vQ/4.5,7.)),a2=texture(pbr,vec3(vQ.yx/2.6,5.)),a3=texture(pbr,vec3(vQ/4.,7.)),a4=texture(pbr,vec3(vQ/13.,6.)),lej=texture(pbr,vec3(vQ.yx/83.,5.));
          vec4 pb=mix(mix(mix(a1,a2,verde),a3,urb),a4,roca);float c2=1.-smoothstep(150.,1400.,dist);
          col*=mix(1.,.45+lej.a*1.1,cerca*(1.-urb*.7));rug=mix(.92,pb.b,c2);
          vec2 pn=(pb.rg*2.-1.)*c2+(lej.rg*2.-1.)*.6*cerca*(1.-urb);n=normalize(n+vec3(pn.x,0.,pn.y)*mix(.55,.28,verde)*(1.-agua));
          col=mix(col,dot(col,vec3(.3,.55,.15))*vec3(.84,1.08,.46),verde*.6);
          // prados del norte: la imagen es de julio y sale más seca de lo que se ve desde el aire
          {float lu=dot(col,vec3(.3,.55,.15));col=mix(col,min(lu,.19)*vec3(.74,1.12,.40)*(.82+.5*ruido(vP.xz*.012)),.74*(1.-m.b*.6)*(1.-verde)*(.35+.65*smoothstep(.5,.3,lu))*smoothstep(1.,4.,vP.y)*(1.-roca));}
          // detalle fotográfico: hierba, tierra o roca, con dos escalas para que no se note la repetición
          {float hv=clamp(smoothstep(.0,.05,col.g-max(col.r,col.b)*1.01),0.,1.);vec3 dt=mix(mix(ft(vQ/4.5,7.),mix(ft(vQ.yx/2.6,5.),ft(vQ*mat2(.8,-.6,.6,.8)/3.9,5.),smoothstep(.35,.65,ruido(vP.xz*.11))),hv),ft(vQ/13.,6.),roca);col*=mix(vec3(1.),dt,mix(.95,.6,hv)*(1.-smoothstep(250.,1700.,dist)));}
          col*=mix(1.,.72,m.g*cerca);
          // suelo de los núcleos: plazas y patios pavimentados en el casco, jardines entre las casas
          {float pav=m.b*smoothstep(.10,.26,den),jar=m.b*(1.-pav)*(1.-verde);
            float r1=ruido(vP.xz*.035),r2=ruido(vP.xz*.6);col=mix(col,mix(vec3(.050,.082,.026),vec3(.105,.125,.045),r1)*(.75+.5*r2),jar*.72*smoothstep(.02,.07,den));
            col=mix(col,mix(vec3(.215,.21,.20)*ft(vQ/4.8,11.),vec3(.115,.113,.112)*ft(vQ/3.,4.),smoothstep(.46,.52,r1))*(.86+.24*r2),pav*.94);}
          // calles, aceras, caminos y vías de tren
          {vec4 vi=vias(vP.xz);float tot=max(vi.r,max(vi.b,vi.a));if(tot>.004){
            vec4 pa=mix(vec4(.5,.5,.85,.5),texture(pbr,vec3(vQ/2.3,4.)),c2);float par=ruido(vP.xz*.09)*.35+ruido(vP.xz*.55)*.15;
            vec3 as=vec3(.071,.073,.079)*(.74+par)*ft(vQ/2.3,4.)*(.7+.6*texture(pbr,vec3(vQ.yx/17.,10.)).a);
            vec3 ac=vec3(.27,.258,.24)*(.80+par)*ft(vQ/2.4,11.);pa=mix(pa,texture(pbr,vec3(vQ/2.4,11.)),clamp(vi.b,0.,1.)*c2);
            vec3 ti=vec3(.21,.165,.115)*ft(vQ/3.,7.);
            float s=vi.r+vi.b+vi.a+1e-4;vec3 cv=(as*vi.r+ac*vi.b+ti*vi.a)/s;
            float bord=clamp(vi.r*vi.b*4.,0.,1.);cv=mix(cv,vec3(.40,.385,.36),bord*.55);
            cv=mix(cv,vec3(.66,.64,.59)*(.75+.4*par),clamp(vi.g,0.,1.)*.9);via=clamp(max(vi.r,vi.g*.8)+vi.b*.9,0.,1.);
            float op=smoothstep(.12,.88,tot)*mix(.55,1.,cerca);col=mix(col,cv,op);rug=mix(rug,mix(.93,mix(pa.b*.8,.55,vi.g),c2),op);n=normalize(mix(n,normalize(vN)+vec3(pa.r*2.-1.,0.,pa.g*2.-1.)*.42*c2,op));}}
          // pista
          vec2 q=vP.xz-PA;float s=dot(q,PD),x=q.x*PD.y-q.y*PD.x,ax=abs(x);
          if(ax<34.&&s>-70.&&s<PL+70.){
            vec4 pa=texture(pbr,vec3(vQ/2.6,4.));vec3 as=vec3(.078,.078,.084)*(.75+.35*ruido(vP.xz*vec2(.6,.6)))*ft(vQ/2.6,4.);
            float bor=smoothstep(23.6,23.,ax)*step(-60.,s)*step(s,PL+60.);rug=mix(rug,pa.b*.62,bor);n=normalize(mix(n,vec3((pa.r*2.-1.)*.35*c2,1.,(pa.g*2.-1.)*.35*c2),bor));float gr=smoothstep(12.,0.,ax)*smoothstep(500.,120.,min(s,PL-s));as*=1.-.45*gr;
            float e=min(s,PL-s),k=0.;
            k=max(k,caja(ax,0.,.6)*step(.45,fract(s/50.))*step(110.,e));
            k=max(k,caja(ax,21.,22.));
            k=max(k,caja(e,8.,42.)*caja(ax,3.,20.)*step(.45,fract(ax/3.6)));
            k=max(k,caja(e,300.,350.)*caja(ax,6.,13.));
            k=max(k,caja(e,150.,175.)*caja(ax,6.,9.));
            as=mix(as,vec3(.62,.6,.55),k*.85);
            col=mix(col,as,bor);
          }
        #endif
        float moj=0.;
        #ifndef EXT
        moj=CLI.x*via*c0;if(moj>.01){float ch=smoothstep(.42,.72,ruido(vP.xz*.22)*.65+ruido(vP.xz*.9)*.35)*smoothstep(.1,.8,CLI.x);col*=mix(1.,.52,moj);rug=mix(rug,mix(.34,.10,ch),moj);n=normalize(mix(n,normalize(vN),moj*mix(.55,.96,ch)));
          if(CLI.y>.05){vec2 g=vP.xz*2.6,i=floor(g),h=fract(g)-.5;float e=h21(i),f=fract(t*1.4+e),l=length(h-(vec2(e,h21(i+7.))-.5)*.5);n.xz+=normalize(h+1e-4)*sin((l-f*.42)*60.)*smoothstep(.06,0.,abs(l-f*.42))*(1.-f)*.22*CLI.y*moj*(1.-smoothstep(12.,45.,dist));}moj*=mix(.45,1.,ch);}
        #endif
        vec3 L=LUZD;
        float nl=max(dot(n,L),0.)*(agua<1.?sombra(vP,normalize(vN)):1.),cont=pow(clamp(n.y,0.,1.),2.);
        vec3 tierra=col*(LUZ_CIELO*.46*(.55+.6*cont)+LUZ_SOL*3.5*nl+luzLocal(vP,n)*3.14159*(1.-.5*moj));
        { // especular GGX del sol
          vec3 vv=normalize(-vFogW),hv=normalize(vv+normalize(vec3(ASTRO.x,max(ASTRO.y,.2),ASTRO.z)));float al=rug*rug,nh=max(dot(n,hv),0.),nv=max(dot(n,vv),.02),dd=nh*nh*(al*al-1.)+1.;
          float D=al*al/(3.1416*dd*dd),F=.04+.96*pow(1.-max(dot(vv,hv),0.),5.);tierra+=LUZ_SOL*3.*nl*D*F*.25/max(nv+nl-nv*nl,.08)*(1.-agua);
        }
        float ref=0.;if(moj>.01){vec3 vv=normalize(vFogW),rr=reflect(vv,n);rr.y=abs(rr.y)+.03;float F=.03+.97*pow(1.-max(dot(-vv,n),0.),5.);ref=clamp(F*moj*1.15,0.,.85);tierra=mix(tierra,cielo(normalize(rr))*.85,ref);}
        if(agua>0.)tierra=mix(tierra,colorAgua(vP.xz,vFogW,mar,vec3(0.,1.,0.),espuma,t),agua);
        gl_FragColor=vec4(tierra,1.);${GL_NIEBLA}${FIN}gl_FragColor.a=1.-ref;}` });
  // malla por trozos: mismos vértices y cuatro índices (40, 80, 160 y 320 m); un faldón tapa las juntas entre niveles
  const E = 65, idx = [1, 2, 4, 8].map(p => { const I = [], n = 64 / p, at = (i, j) => j * p * E + i * p; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); I.push(a, c, b, b, c, d); }
    const f = (q, i) => E * E + q * E + i; for (let i = 0; i < 64; i += p) for (let q = 0; q < 4; q++) { const v = k => [k, 64 * E + k, k * E, k * E + 64][q], a = v(i), b = v(i + p), c = f(q, i), d = f(q, i + p); I.push(a, b, c, b, d, c, a, c, b, b, c, d); } return new THREE.BufferAttribute(new Uint16Array(I), 1); });
  const h40 = (i, j) => { if (i >= 0 && j >= 0 && i <= 512 && j <= 512) return ALT[j * NA + i] / 50 * VE; return altura(i * 40 - MITAD, j * 40 - MITAD); }, matA = matT(false), matB = matT(false, true); this.suelos = [];
  const trz = [...REINOSA.trozos.map((q, k) => [...q, k])]; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) trz.push([i, j, -1]);
  for (const [ci, cj, k] of trz) {
    const T = E * E + 4 * E, p = new Float32Array(T * 3), nn = new Float32Array(T * 3), ho = (i, j) => k < 0 ? ALT[(cj * 64 + j) * NA + ci * 64 + i] / 50 * VE : ALT3[k * 4225 + j * E + i] / 40 * VE;
    for (let j = 0; j < E; j++) for (let i = 0; i < E; i++) { const o = (j * E + i) * 3, a = ci * 64 + i, b = cj * 64 + j, dentro = i > 0 && j > 0 && i < 64 && j < 64, g = dentro ? (x, z) => ho(x - ci * 64, z - cj * 64) : h40; let x = g(a - 1, b) - g(a + 1, b), z = g(a, b - 1) - g(a, b + 1); const l = Math.hypot(x, 80, z); p[o] = i * 40; p[o + 1] = ho(i, j); p[o + 2] = j * 40; nn[o] = x / l; nn[o + 1] = 80 / l; nn[o + 2] = z / l; }
    for (let q = 0; q < 4; q++) for (let i = 0; i < E; i++) { const s = [i, 64 * E + i, i * E, i * E + 64][q] * 3, o = (E * E + q * E + i) * 3; for (let c = 0; c < 3; c++) { p[o + c] = p[s + c]; nn[o + c] = nn[s + c]; } p[o + 1] -= 60; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); if (k >= 0) g.setAttribute('capa', new THREE.BufferAttribute(new Float32Array(T).fill(k), 1)); g.setIndex(idx[3]);
    const m = new THREE.Mesh(g, k < 0 ? matA : matB); m.position.set(ci * TROZO - MITAD, 0, cj * TROZO - MITAD); m.renderOrder = 1; escena.add(m); this.suelos.push(m);
  }
  this.detalleSuelo = c => { const u = calidad === 'alta' ? 1 : .6, q = Math.round(c.x / 5120) * 5120, r = Math.round(c.z / 5120) * 5120; if (Math.abs(c.x - oq.value.x) > 3400 || Math.abs(c.z - oq.value.y) > 3400) oq.value.set(q, r);
    for (const m of this.suelos) { const dx = Math.max(0, Math.abs(c.x - m.position.x - 1280) - 1280), dz = Math.max(0, Math.abs(c.z - m.position.z - 1280) - 1280), d = Math.hypot(dx, dz, Math.max(0, c.y - 1500)); const n = d < 1900 * u ? 0 : d < 4600 * u ? 1 : d < 10500 * u ? 2 : 3; if (m.nivel !== n) { m.nivel = n; m.geometry.setIndex(idx[n]); } m.visible = d < 45000; } };
  { // montañas y mar lejanos, también por trozos para no dibujar lo que queda a la espalda
    const S = 32, n = (NB - 1) / S, mL = matT(true), H = (i, j) => { i = clamp(i, 0, NB - 1); j = clamp(j, 0, NB - 1); return ALT2[j * NB + i] / 20 * VE; }, I = []; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * (S + 1) + i; I.push(k, k + S + 1, k + 1, k + 1, k + S + 1, k + S + 2); } const ix = new THREE.BufferAttribute(new Uint16Array(I), 1);
    for (let cj = 0; cj < n; cj++) for (let ci = 0; ci < n; ci++) { const p = [], nn = []; for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const a = ci * S + i, b = cj * S + j, x = EX.x + a * EX.p, z = EX.z + b * EX.p, v = new THREE.Vector3(H(a - 1, b) - H(a + 1, b), 2 * EX.p, H(a, b - 1) - H(a, b + 1)).normalize(); p.push(i * EX.p, H(a, b) - (Math.max(Math.abs(x), Math.abs(z)) < 9800 ? 250 : enMapa(x, z) ? 15 : 0), j * EX.p); nn.push(v.x, v.y, v.z); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mL); m.position.set(EX.x + ci * S * EX.p, 0, EX.z + cj * S * EX.p); m.renderOrder = 2; escena.add(m); }
  }
  Mar.crear(escena, tex, calidad); this.edificios(escena, calidad); this.celdas.push(...Geo.tendidos(escena)); Geo.depositos(escena); this.hitos(escena); Trafico.crear(escena, calidad); this.prepararArboles(tex.mas.image); if (calidad !== 'alta') this.nubes(escena, calidad);
};

// ---------- edificios (huellas reales) ----------
// texturas del corredor: una capa por trozo, con 20 m de margen para que no se vean las juntas
Mundo.trozos = function (tex) {
  const n = REINOSA.trozos.length, N = 260, lee = im => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }), D = new Uint8Array(N * N * 4 * n); for (let k = 0; k < n; k++) { x.drawImage(im, k % 7 * N, (k / 7 | 0) * N, N, N, 0, 0, N, N); D.set(x.getImageData(0, 0, N, N).data, k * N * N * 4); } return D; };
  const S = lee(tex.cor.image), M = lee(tex.corM.image), q = new Float32Array(n * 4900), dv = new DataView(bytes(REINOSA.edificios));
  for (let o = 0; o < dv.byteLength; o += 10) { const k = dv.getUint8(o), i = dv.getUint16(o + 2, true) / 1000 + 3 | 0, j = dv.getUint16(o + 4, true) / 1000 + 3 | 0, h = dv.getUint8(o + 9) / 2; q[k * 4900 + j * 70 + i] += dv.getUint8(o + 6) * dv.getUint8(o + 7) / 1600 * (h > 8.5 ? 1 : .3); }
  let A = q; for (let v = 0; v < 2; v++) { const B = new Float32Array(A.length); for (let k = 0; k < n; k++) for (let j = 1; j < 69; j++) for (let i = 1; i < 69; i++) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += A[k * 4900 + (j + a) * 70 + i + b]; B[k * 4900 + j * 70 + i] = s / 9; } A = B; }
  this.bosque3 = new Uint8Array(N * N * n); for (let k = 0; k < n; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = k * N * N + j * N + i; this.bosque3[o] = M[o * 4 + 1] > 127 && M[o * 4] < 40 ? 1 : 0; M[o * 4 + 3] = Math.min(255, 255 * bilineal(A, 70, (i - 1.5) / 4 + 2.5, (j - 1.5) / 4 + 2.5, k * 4900)); }
  const T = (D, srgb) => { const t = new THREE.DataArrayTexture(D, N, N, n); t.format = THREE.RGBAFormat; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }; return { sat: T(S, true), mas: T(M) };
};
// Superficie construida por parcela de 40 m: separa el casco urbano de las casas con jardín
Mundo.densidad = function () {
  const N = 512, D = new Float32Array(N * N), dv = new DataView(bytes(DATOS.edificios));
  for (let o = 0; o < dv.byteLength; o += 8) { const i = Math.min(N - 1, dv.getUint16(o, true) / 120 | 0), j = Math.min(N - 1, dv.getUint16(o + 2, true) / 120 | 0), h = dv.getUint8(o + 7) / 2; D[j * N + i] += dv.getUint8(o + 4) * dv.getUint8(o + 5) / 1600 * (h > 8.5 ? 1 : .3); }
  let A = D; for (let k = 0; k < 2; k++) { const B = new Float32Array(N * N); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += A[(j + a) * N + i + b]; B[j * N + i] = s / 9; } A = B; }
  const U = new Uint8Array(N * N * 4); A.forEach((v, i) => { U[i * 4] = Math.min(255, v * 255); U[i * 4 + 3] = 255; });
  const t = new THREE.DataTexture(U, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
};
// Los rectángulos de las casas son aproximados y a veces pisan la calle: se recorta lo que invade la calzada
Mundo.despejaCalles = function (hash) {
  for (const e of Vias.aristas) { if (e.t > 9 || e.pu) continue; const R = e.w / 2 + (e.t < 9 ? .9 : .2); for (let s = 0; s <= e.L; s += 3) { const q = Vias.punto(e, s);
    for (let a = Math.floor((q.x - R) / 32); a <= Math.floor((q.x + R) / 32); a++) for (let b = Math.floor((q.z - R) / 32); b <= Math.floor((q.z + R) / 32); b++) for (const h of hash.get(a * 8192 + b) || []) {
      if (h.fuera) continue; const c = h.co ??= Math.cos(h.r), n = h.si ??= Math.sin(h.r), dx = q.x - h.x, dz = q.z - h.z, u = dx * c - dz * n, v = dx * n + dz * c, A = h.a / 2, B = h.b / 2, cu = clamp(u, -A, A), cv = clamp(v, -B, B); if (Math.hypot(u - cu, v - cv) >= R) continue;
      const O = [[u - R + A, h.b, (u - R - A) / 2, 0, 0], [A - u - R, h.b, (u + R + A) / 2, 0, 0], [h.a, v - R + B, 0, (v - R - B) / 2, 1], [h.a, B - v - R, 0, (v + R + B) / 2, 1]]; let m = -1, r = null; for (const o of O) if (o[0] > 0 && o[1] > 0 && o[0] * o[1] > m) { m = o[0] * o[1]; r = o; }
      if (!r || Math.min(r[0], r[1]) < 4.2) { h.fuera = true; continue; } h.a = r[0]; h.b = r[1]; h.x += r[2] * c + r[3] * n; h.z += -r[2] * n + r[3] * c; } } }
  for (const [k, L] of hash) if (L.some(h => h.fuera)) hash.set(k, L.filter(h => !h.fuera));
};
Mundo.edificios = function (escena) {
  const cb = UTM(434933, 4812237), propios = [[cb.x, cb.z, 48], ...CALLES.iglesias.map(g => [g[0], g[1], g[2] * .42])];
  const dv = new DataView(bytes(DATOS.edificios)), n = dv.byteLength / 8, d3 = new DataView(bytes(REINOSA.edificios)), n3 = d3.byteLength / 10, cel = new Map(), hash = this.casas = new Map();
  const todas = []; for (let i = 0; i < n + n3; i++) {
    let e; if (i < n) { const o = i * 8; e = { x: dv.getUint16(o, true) / 3 - MITAD, z: dv.getUint16(o + 2, true) / 3 - MITAD, a: dv.getUint8(o + 4), b: dv.getUint8(o + 5), r: dv.getUint8(o + 6) / 256 * Math.PI, h: dv.getUint8(o + 7) / 2 }; }
    else { const o = (i - n) * 10, [ci, cj] = REINOSA.trozos[d3.getUint8(o)]; e = { x: d3.getUint16(o + 2, true) / 25 + ci * TROZO - MITAD, z: d3.getUint16(o + 4, true) / 25 + cj * TROZO - MITAD, a: d3.getUint8(o + 6), b: d3.getUint8(o + 7), r: d3.getUint8(o + 8) / 256 * Math.PI, h: d3.getUint8(o + 9) / 2 }; }
    if (propios.some(p => Math.hypot(p[0] - e.x, p[1] - e.z) < p[2])) continue;
    { const R = Math.hypot(e.a, e.b) / 2; for (let a = Math.floor((e.x - R) / 32); a <= Math.floor((e.x + R) / 32); a++) for (let b = Math.floor((e.z - R) / 32); b <= Math.floor((e.z + R) / 32); b++) { const q = a * 8192 + b; (hash.get(q) || hash.set(q, []).get(q)).push(e); } }
    todas.push(e);
  }
  this.despejaCalles(hash); for (const e of todas) { if (e.fuera) continue; const pl = Geo.tipoEdificio(e), k = Math.floor((e.x + MITAD) / 1024) + ',' + Math.floor((e.z + MITAD) / 1024) + ',' + pl; (cel.get(k) || cel.set(k, []).get(k)).push(e); }
  const mat = PBR.edificio(new THREE.MeshStandardMaterial({ vertexColors: true, envMap: this.entorno, envMapIntensity: .55 }));
  const gs = Geo.edificios(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  for (const [k, L] of cel) {
    const pl = +k.split(',')[2], im = new THREE.InstancedMesh(gs[pl], mat, L.length);
    L.forEach((e, i) => {
      M.compose(new THREE.Vector3(e.x, altura(e.x, e.z) - .3, e.z), Q.setFromAxisAngle(Y, e.r), new THREE.Vector3(e.a, e.h * (pl > 2 ? 1 : 1.15), e.b)); im.setMatrixAt(i, M);
      const v = azar(.72, 1.12), q = azar(0, 1); col.setRGB(v * azar(.95, 1.08), v * (q < .18 ? .86 : 1), v * (q < .18 ? .68 : q < .4 ? .84 : azar(.92, 1.04))); im.setColorAt(i, col);
    });
    im.computeBoundingSphere(); escena.add(proyecta(im)); this.celdas.push(im);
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
  fe.position.copy(UTM(436200, 4811500)); escena.add(fe); this.ferry = fe; fe.userData = [fe.position.clone(), -1.05, 170, 26];
  // portaaviones imaginario frente a El Sardinero
  const cv = new THREE.Group(), cas = m(0x4d535a), cub = m(0x2c2f33);
  const sh = new THREE.Shape([[-20, -165], [20, -165], [24, -60], [38, -40], [38, 120], [24, 165], [-22, 165], [-40, 100], [-40, -40], [-26, -70]].map(p => new THREE.Vector2(...p)));
  const dk = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }); dk.rotateX(Math.PI / 2); add(cv, dk, cub, 0, 20, 0);
  const hu = new THREE.CylinderGeometry(26, 21, 42, 4, 1); hu.rotateY(.785); hu.scale(1, 1, 8.6); add(cv, hu, cas, 0, -4.5, 0);
  add(cv, caja(10, 24, 34), cas, 31, 31, 10); add(cv, caja(11, 3, 24), vid, 31, 38, 8); add(cv, cil(.5, 1, 26), cas, 31, 55, 12);
  for (const x of [-9, 9]) add(cv, caja(.8, .15, 300), blanco, x, 20.1, 0); for (let i = -9; i < 10; i++) add(cv, caja(.8, .15, 8), m(0xe0a020), 0, 20.12, i * 16);
  cv.position.copy(UTM(439300, 4816600)); escena.add(cv); this.porta = cv; cv.userData = [cv.position.clone(), 1.1, 330, 76];
  // luces de pista
  const p = [], c = [], lado = new THREE.Vector3(PISTA.dir.z, 0, -PISTA.dir.x);
  const luz = (s, t, r, g, b) => { const q = PISTA.a.clone().addScaledVector(PISTA.dir, s).addScaledVector(lado, t); p.push(q.x, altura(q.x, q.z) + 1, q.z); c.push(r, g, b); };
  for (let s = 0; s <= PISTA.largo; s += 60) for (const t of [-25, 25]) luz(s, t, 1, .75, .4);
  for (let t = -22; t <= 22; t += 4) { luz(-5, t, .2, 1, .4); luz(PISTA.largo + 5, t, 1, .15, .1); }
  for (let i = 0; i < 4; i++) luz(300, 34 + i * 7, 1, i < 2 ? 1 : .1, i < 2 ? 1 : .1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  escena.add(capaFX(new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 color;varying vec3 c;void main(){c=color;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(1800./-v.z,2.,26.);}',
    fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-r*r*5.)*3.2*step(r,1.),1.);}' }))));
};

// ---------- árboles alrededor del avión ----------
Mundo.prepararArboles = function (img) {
  const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, 2048, 2048).data; this.bosque = new Uint8Array(2048 * 2048); for (let i = 0; i < this.bosque.length; i++) this.bosque[i] = d[i * 4 + 1] > 127 && d[i * 4] < 40 ? 1 : 0;
  // ni dentro de las casas ni en mitad de la calzada
  const quita = (x, z) => { const k = trozo(x, z); if (k === -2) this.bosque[((z + MITAD) / 10 | 0) * 2048 + ((x + MITAD) / 10 | 0)] = 0; else if (k >= 0) { const [i, j] = REINOSA.trozos[k]; this.bosque3[k * 67600 + ((z + MITAD - j * TROZO) / 10 + 2 | 0) * 260 + ((x + MITAD - i * TROZO) / 10 + 2 | 0)] = 0; } };
  this.hayArbol = (px, pz) => { if (px >= 0 && pz >= 0 && px < 2048 && pz < 2048) return this.bosque[pz * 2048 + px]; const k = trozo(px * 10 - MITAD + 5, pz * 10 - MITAD + 5); if (k < 0) return 0; const [i, j] = REINOSA.trozos[k]; return this.bosque3[k * 67600 + (pz - j * 256 + 2) * 260 + px - i * 256 + 2]; };
  for (const L of this.casas.values()) for (const e of L) { if (e.vis) continue; e.vis = 1; const x = e.x, z = e.z, a = e.a / 2 + 3.5, b = e.b / 2 + 3.5, r = e.r, c = Math.cos(r), s = Math.sin(r); for (let u = -a; u <= a; u += Math.min(7, a)) for (let v = -b; v <= b; v += Math.min(7, b)) quita(x + u * c + v * s, z - u * s + v * c); }
  for (const e of Vias.aristas) if (e.t < 10 || e.t === VIA.FERROCARRIL) for (let s = 0; s < e.L; s += 6) { const q = Vias.punto(e, s); for (const k of [-3, 3]) quita(q.x - q.dz * k, q.z + q.dx * k); }
  this.especies = Geo.arboles(); this.matArbol = PBR.arbol(new THREE.MeshLambertMaterial({ vertexColors: true })); this.libres = [];
};
Mundo.detalle = function (g, cerca) { if (g.cerca === cerca) return; g.cerca = cerca; g.children.forEach((m, i) => { m.geometry = this.especies[i][cerca ? 0 : 1]; }); };
Mundo.celdaArboles = function (ci, cj, cerca) {
  let g = this.libres.pop(); if (!g) { g = new THREE.Group(); for (const e of this.especies) g.add(new THREE.InstancedMesh(e[1], this.matArbol, 330)); proyecta(g); }
  const n = [0, 0, 0], tr = g.tr ??= new Float32Array(990); g.nt = 0; let tot = 0, s = (ci * 7919 + cj * 104729) >>> 0;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), dens = this.calidad === 'alta' ? .46 : .2;
  for (let j = 0; j < 26 && tot < 330; j++) for (let i = 0; i < 26 && tot < 330; i++) {
    const px = ci * 26 + i, pz = cj * 26 + j; if (!this.hayArbol(px, pz) || r() > dens) continue;
    const x = (px + r()) * 10 - MITAD, z = (pz + r()) * 10 - MITAD, y = altura(x, z), v = .6 + r() * .7;
    // rodales: eucalipto en ladera, pino a manchas y frondosas en el fondo del valle
    const f = Math.sin(x * .0031 + 1) + Math.sin(z * .0043) + Math.sin((x + z) * .0017 + 2), k = r() < .12 ? 0 : f > .9 ? 2 : y > 70 && f > -1.1 ? 1 : 0, e = (k === 1 ? 4.2 : 3) + r() * 2.6, C = [[.10, .16, .045], [.10, .155, .075], [.05, .10, .045]][k];
    M.compose(P.set(x, y - .3, z), Q.setFromAxisAngle(Y, r() * 6.28), E.set(e, e * (.85 + r() * .45), e)); const m = g.children[k]; m.setMatrixAt(n[k], M); tr[g.nt++] = x; tr[g.nt++] = z; tr[g.nt++] = e * .055 + .08; m.setColorAt(n[k]++, c.setRGB(C[0] * v + r() * .02, C[1] * v, C[2] * v)); tot++;
  }
  g.children.forEach((m, i) => { m.count = n[i]; m.visible = n[i] > 0; if (n[i]) { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); } });
  g.cerca = undefined; this.detalle(g, cerca); this.escena.add(g); Sombras.sucio = true; return g;
};
Mundo.nubes = function (escena, calidad) {
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
  const o = [], s = [], nc = calidad === 'alta' ? 60 : 26;
  for (let i = 0; i < nc; i++) { const x = azar(-15000, 15000), z = azar(-15000, 15000), y = azar(1000, 1750), R = azar(180, 420);
    for (let k = 0; k < 9; k++) { const u = azar(-1, 1); o.push(x + u * R * 1.9, y + azar(0, .5) * R * (1 - u * u), z + azar(-.7, .7) * R); s.push(R * azar(.4, .75) * (1.15 - Math.abs(u) * .5), azar(100)); } }
  q.setAttribute('o', new THREE.InstancedBufferAttribute(new Float32Array(o), 3)); q.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(s), 2));
  q.instanceCount = nc * 9; const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { lutCielo: lutU },
    vertexShader: `uniform vec3 ASTRO;attribute vec3 o;attribute vec2 s;varying vec2 u;varying vec3 vFogW;varying float se,ce,luz;
      void main(){u=position.xy;se=s.y;vec4 v=viewMatrix*vec4(o,1.);v.xy+=position.xy*s.x;vFogW=o-cameraPosition;ce=smoothstep(120.,900.,-v.z);
      vec3 l=mat3(viewMatrix)*ASTRO;luz=dot(position.xy,normalize(l.xy+vec2(0.,.5)))*.5+.5;gl_Position=projectionMatrix*v;}`,
    fragmentShader: GL_CIELO + GL_RUIDO + `varying vec2 u;varying vec3 vFogW;varying float se,ce,luz;
      void main(){float r=length(u),n=ruido(u*2.2+se)*.55+ruido(u*5.+se)*.3+ruido(u*11.+se)*.15;float a=smoothstep(1.,.25,r+(.5-n)*.95);
      if(a<.01)discard;vec3 c=mix(LUZ_CIELO*.36,LUZ_SOL*1.35+LUZ_CIELO*.2,clamp(luz*.9+n*.5-.25,0.,1.));
      gl_FragColor=vec4(c,a*.5*ce);${GL_NIEBLA}${FIN}}` }));
  m.frustumCulled = false; m.renderOrder = 5; escena.add(capaFX(m));
};
Mundo.actualizar = function (dt, cam) {
  this.tiempo.value += dt; Luz.actualizar(dt); Clima.actualizar(dt, cam); this.detalleSuelo(cam.position); Luces.actualizar(dt, cam); Mar.actualizar(cam); Vias.actualizar(cam); Trafico.actualizar(dt, cam); for (const b of [this.ferry, this.porta]) Mar.flotar(b, ...b.userData); this.reloj = (this.reloj || 0) - dt; if (this.reloj > 0) return; this.reloj = .15;
  const lim = this.calidad === 'alta' ? 9000 : 5000;
  for (const c of this.celdas) c.visible = c.boundingSphere.center.distanceTo(cam.position) - c.boundingSphere.radius < Math.min(lim, c.userData.lim || lim);
  const R = this.calidad === 'alta' ? 7 : 4, ci = Math.floor((cam.position.x + MITAD) / 260), cj = Math.floor((cam.position.z + MITAD) / 260), alto = cam.position.y - altura(cam.position.x, cam.position.z) > 1500, DET = this.calidad === 'alta' ? 2.3 : 1;
  for (const [k, im] of this.arboles) { const [a, b] = k.split(',').map(Number); if (Math.hypot(a - ci, b - cj) > R + 1.5) { this.escena.remove(im); this.libres.push(im); this.arboles.delete(k); } else this.detalle(im, !alto && Math.hypot(a - ci, b - cj) <= DET); }
  Sombras.actualizar(cam, this.escena); if (alto) return; let cupo = this.arboles.size < 20 ? 200 : 14;
  for (let r = 0; r <= R && cupo; r++) for (let j = -r; j <= r && cupo; j++) for (let i = -r; i <= r && cupo; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r || Math.hypot(i, j) > R) continue; const k = (ci + i) + ',' + (cj + j);
    if (!this.arboles.has(k)) { this.arboles.set(k, this.celdaArboles(ci + i, cj + j, Math.hypot(i, j) <= DET)); cupo--; }
  }
};
