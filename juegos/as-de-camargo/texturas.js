'use strict';
// Texturas PBR generadas por código y repetibles. Cada capa empaqueta: RG = normal, B = rugosidad, A = albedo (0,5 = neutro)
const GL_FOTO = 'uniform highp sampler2DArray pbr,foto;vec3 ft(vec2 p,float k){vec3 e=texture(foto,vec3(p,k)).rgb;return e*e*4.;}';
// Interior de un comercio visto a través del escaparate: se sigue la mirada hasta el fondo, las paredes o el expositor
const GL_TIENDA = `
vec3 genero(vec2 q,vec2 id){vec2 c=floor(q),f=fract(q);float h=h21(c+id*3.1),k=h21(c*1.7+id);vec3 a=.5+.5*cos(6.283*(h+vec3(0.,.33,.67)));a=mix(vec3(dot(a,vec3(.33)))*mix(vec3(1.05,.97,.84),vec3(1.),h21(id)),a,.20+.18*h21(id+2.))*(.30+.62*k);float al=.35+.55*h21(c+id+5.);return a*step(.08,f.x)*step(f.x,.92)*step(f.y,al)*(.8+.2*step(f.y,al*.6));}
vec3 interior(vec2 p,vec3 d,vec2 id,float g){
  d.z=max(d.z,.02);vec3 luz=mix(vec3(1.,.80,.55),vec3(.92,.97,1.),step(.6,g))*.85;float P=3.8+2.*fract(g*7.3);
  float te=.55/d.z;vec2 e=p+d.xy*te;if(e.y<.62&&e.y>.05&&e.x>.4&&e.x<4.1)return luz*vec3(.46,.38,.29)*(.55+.45*e.y);if(e.x>.4&&e.x<4.1&&e.y<1.75){vec2 q=vec2(e.x/.46,(e.y-.62)/1.1);vec3 a=genero(q,id+31.);if(dot(a,vec3(1.))>.02)return a*luz*1.15;}
  float tf=P/d.z,tx=d.x>0.?(6.3-p.x)/max(d.x,1e-3):(.1-p.x)/min(d.x,-1e-3),ty=d.y>0.?(3.25-p.y)/max(d.y,1e-3):(.05-p.y)/min(d.y,-1e-3);
  float t=min(tf,min(tx,ty));vec3 h=vec3(p,0.)+d*t;float o=.55+.45*exp(-h.z*.22);
  if(t==ty){if(d.y>0.){float r=step(abs(fract(h.x/2.1)-.5),.07)*step(.2,fract(h.z/1.6));return mix(vec3(.62)*luz*.6,luz*2.4,r);}vec2 q=floor(h.xz/.5);return luz*mix(vec3(.30,.27,.24),vec3(.38,.35,.31),mod(q.x+q.y,2.))*o;}
  vec2 w=t==tf?vec2(h.x,h.y):vec2(h.z+9.,h.y);float s=fract(w.y/.52);vec3 c=mix(vec3(.60,.55,.47),vec3(.40,.46,.50),step(.5,fract(g*11.)))*luz*.62;
  if(w.y>.2&&w.y<2.5&&fract(g*5.)>.18){c*=.45;vec3 a=genero(vec2(w.x/.21,w.y/.52),id);c=dot(a,vec3(1.))>.02?a*luz:c;c=mix(c,vec3(.40,.33,.25)*luz,step(.93,s));}
  return c*o;}`;
const PBR = { AVION: 0, REVOCO: 1, TEJA: 2, CHAPA: 3, HORMIGON: 4, HIERBA: 5, ROCA: 6, TIERRA: 7, N: 256,
  LADRILLO: 8, PIEDRA: 9, CEMENTO: 10, BALDOSA: 11, CORTEZA: 12, CAPAS: 13,
  // dos tiras verticales de 1024 px: color relativo a la media (raíz de c/4) y relieve (normal en RG, rugosidad en B)
  cargar(color, relieve, hojas, alta) {
    const N = this.N = alta ? 1024 : 512, C = this.CAPAS, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }), A = new Uint8Array(N * N * 4 * C), B = new Uint8Array(N * N * 4 * C);
    const q = new Float32Array(256); for (let i = 0; i < 256; i++) q[i] = (i / 255) ** 2 * 4 * .5 * 255; const lee = (im, k) => { x.drawImage(im, 0, k * 1024, 1024, 1024, 0, 0, N, N); return x.getImageData(0, 0, N, N).data; };
    for (let k = 0; k < C; k++) { const o = k * N * N * 4, a = lee(color, k); A.set(a, o); B.set(lee(relieve, k), o); for (let i = 0; i < a.length; i += 4) B[o + i + 3] = Math.min(255, q[a[i]] * .3 + q[a[i + 1]] * .59 + q[a[i + 2]] * .11); }
    const T = D => { const t = new THREE.DataArrayTexture(D, N, N, C); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = alta ? 8 : 4; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; return t; }; // la copia en memoria sobra una vez en la GPU
    this.foto = T(A); this.tex = T(B); this.hojas = hojas; hojas.colorSpace = THREE.SRGBColorSpace; hojas.anisotropy = 4;
  },
  // pintura del avión: proyección lateral y cenital mezcladas en espacio de objeto
  avion(m, metal = .15) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.uniforms.pbr = { value: this.tex }; s.uniforms.foto = { value: this.foto };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb,vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;vOn=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb,vOn;uniform highp sampler2DArray pbr;uniform mat3 normalMatrix;')
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 pl=texture(pbr,vec3(vOb.zy/3.2,0.)),pc=texture(pbr,vec3(vOb.zx/3.2,0.));float wp=smoothstep(.35,.75,abs(normalize(vOn).x));vec4 pb=mix(pc,pl,wp);
        diffuseColor.rgb*=pb.a*2.;float des=smoothstep(.46,.30,pb.a);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness*pb.b*2.2,.05,1.);')
        .replace('#include <metalnessmap_fragment>', `float metalnessFactor=mix(${metal.toFixed(2)},.85,des*.7);`)
        .replace('#include <normal_fragment_maps>', `{vec2 a=(pc.rg*2.-1.)*(1.-wp),b=(pl.rg*2.-1.)*wp;normal=normalize(normal+normalMatrix*vec3(a.y,b.y,a.x+b.x)*.45);}`); };
    m.customProgramCacheKey = () => 'avion' + metal; return m;
  },
  // árboles: ramas con hojas recortadas cerca (uv>=0), corteza (uv=-1) y copa de lejos (uv=-2)
  arbol(m) {
    m.side = THREE.DoubleSide; m.alphaToCoverage = true;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.uniforms.pbr = { value: this.tex }; s.uniforms.foto = { value: this.foto }; s.uniforms.hojas = { value: this.hojas };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifndef USE_UV\nattribute vec2 uv2h;\n#endif\nvarying vec3 vT;varying vec2 vU;').replace('#include <beginnormal_vertex>', 'vU=uv2h;vec3 objectNormal=uv2h.x<-1.5?normalize(normal*.12+normalize(vec3(position.x,(position.y-1.3)*.55+.25,position.z))):normal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=position*length(instanceMatrix[1].xyz)+instanceMatrix[3].xyz*.37;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;varying vec2 vU;uniform sampler2D hojas;' + GL_FOTO + GL_RUIDO)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float dA=length(vFogW),fol=1.;
        if(vU.x>=0.){vec4 hh=texture2D(hojas,vU);float a=hh.a*(1.+min(dA/140.,1.6));a=(a-.5)/max(fwidth(a),.001)+.5;if(a<.06)discard;diffuseColor.a=clamp(a,0.,1.);diffuseColor.rgb*=hh.rgb*vec3(13.5,9.8,21.);}
        else if(vU.x>-1.5){fol=0.;diffuseColor.rgb=vec3(.125,.105,.075)*ft(vec2(atan(vT.z,vT.x)*.5+vT.x*.4,vT.y*.45),12.);}
        else{vec3 z0=vT;float hf=(ruido(z0.xy*2.3+z0.z)+ruido(z0.zy*2.3+z0.x))*.5,hg=(ruido(z0.xy*6.+z0.z)+ruido(z0.zy*6.+z0.x))*.5;float v=abs(dot(normalize(vNormal),normalize(vViewPosition)));if(mix(hf,hg,.6)<.55-v*.8)discard;diffuseColor.rgb*=.45+1.2*hf*hg*2.;}`)
        .replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal);')
        .replace('#include <opaque_fragment>', 'gl_FragColor=vec4(outgoingLight,diffuseColor.a);')
        .replace('#include <emissivemap_fragment>', '{vec3 rA=normalize(vFogW);totalEmissiveRadiance+=fol*diffuseColor.rgb*LUZ_SOL*.9*pow(max(dot(rA,ASTRO),0.),4.);}'); };
    m.customProgramCacheKey = () => 'arbol'; return m;
  },
  // obra civil: asfalto en el tablero y hormigón en pretiles y pilas, proyectados en coordenadas de mundo
  obra(m) { m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.uniforms.pbr = { value: this.tex }; s.uniforms.foto = { value: this.foto }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GL_FOTO)
    .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 pw=vFogW+cameraPosition;float lu=dot(vColor,vec3(.33));if(lu<.2)diffuseColor.rgb=vec3(.074,.073,.076)*ft(pw.xz/2.3,4.)*(.7+.6*texture(pbr,vec3(pw.zx/17.,10.)).a);else if(lu<.7)diffuseColor.rgb*=.62*ft(vec2(pw.x+pw.z,pw.y*1.4+pw.z*.4)/5.,10.);'); };
    m.customProgramCacheKey = () => 'obra'; return m; },
  edificio(m, iglesia = false) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.uniforms.pbr = { value: this.tex }; s.uniforms.foto = { value: this.foto };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vM,vD;flat varying float vS,vA;varying float vW,vC;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 es=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vQ=position*es;vM=normal;vS=instanceMatrix[3].x;vA=es.y;vec3 hacia=cameraPosition-(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vD=vec3(dot(hacia,instanceMatrix[0].xyz)/es.x,dot(hacia,instanceMatrix[1].xyz)/es.y,dot(hacia,instanceMatrix[2].xyz)/es.z);
        vW=step(.8,color.r);vC=vW>.5?1.:(color.r>.45&&color.g<.3)?2.:color.r>.6?3.:4.;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vM,vD;flat varying float vS,vA;varying float vW,vC;' + GL_FOTO + GL_RUIDO + GL_TIENDA)
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 tienda=vec3(0.);float d0=length(vFogW),capa=floor(vC+.5);if(capa>2.5&&capa<3.5&&vA>12.)capa=4.;${iglesia ? 'bool osc=dot(vColor,vec3(1.))<.3;if(!osc&&(capa<1.5||capa>3.5))capa=9.;' : 'if(capa<1.5){float hm=h21(vec2(floor(vS*3.),vA));if(vA>13.&&hm<.30)capa=8.;else if(vA<=13.&&hm<.16)capa=9.;}if(capa>3.5&&capa<4.5)capa=10.;'}bool pared=abs(vM.y)<.05;
        vec2 uq=pared?(abs(vM.x)>.5?vQ.zy:vQ.xy):(abs(vM.x)>abs(vM.z)?vQ.zx:vQ.xz);float esc=capa<1.5?3.2:capa<2.5?3.6:capa<3.5?4.:capa<8.5?3.4:capa<9.5?3.:5.;
        vec4 pb=texture(pbr,vec3(uq/esc,capa));if(capa>7.5&&capa<8.5)diffuseColor.rgb=vec3(.235,.105,.055)*(.8+.45*h21(vec2(vS,vA)));else if(capa>8.5&&capa<9.5)diffuseColor.rgb=vec3(.40,.345,.265)*${iglesia ? '1.' : '(.8+.4*h21(vec2(vA,vS)))'};diffuseColor.rgb*=ft(uq/esc,capa);if(capa<2.5||capa>7.5)diffuseColor.rgb*=.72+.56*texture(pbr,vec3(uq/19.+vS,10.)).a;
        float vid=0.;vec2 cv=vec2(0.);if(vW>.5&&pared&&vQ.y>.4&&d0<3500.){vec2 q=uq/vec2(3.2,3.1),f=fract(q);cv=floor(q);
          vec2 aa=fwidth(q)*.6+.004,w0=smoothstep(vec2(.28,.3)-aa,vec2(.28,.3)+aa,f)*(1.-smoothstep(vec2(.72,.78)-aa,vec2(.72,.78)+aa,f));vid=mix(w0.x*w0.y,.2,smoothstep(.35,.9,max(aa.x,aa.y)))*(1.-smoothstep(1500.,3500.,d0));
          float mar=step(.25,f.x)*step(f.x,.75)*step(.26,f.y)*step(f.y,.81)-step(.28,f.x)*step(f.x,.72)*step(.3,f.y)*step(f.y,.78);
          diffuseColor.rgb*=1.+.25*mar*(1.-smoothstep(300.,900.,d0));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.34,.40),vid);
          float cer=1.-smoothstep(500.,1400.,d0),h1=h21(cv*1.7+floor(vS)),h2=h21(cv*2.3+floor(vS)+9.);
          // persianas a distinta altura, cajón en sombra y alféizar
          float per=vid*step(.42,h2)*step(.78-.48*h1*h1,f.y);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.62,.58,.50),vec3(.30,.17,.09),step(.8,fract(vS*.37)))*(.82+.18*step(.35,fract(f.y*19.))),per*cer);vid*=1.-per*cer;
          vid*=1.-.75*cer*max(smoothstep(.02,.008,abs(f.x-.5)),0.);
          diffuseColor.rgb*=1.-.45*cer*smoothstep(.71,.77,f.y)*step(.28,f.x)*step(f.x,.72)*step(f.y,.80);
          diffuseColor.rgb*=1.+.35*cer*step(.25,f.x)*step(f.x,.75)*step(.255,f.y)*step(f.y,.295);
          if(vA>13.){diffuseColor.rgb*=1.-.22*cer*smoothstep(.035,.015,abs(f.y-.02)); // canto de forjado
            // bajos comerciales con escaparate y toldo
            float b=step(vQ.y,4.);vec2 l=vec2(fract(uq.x/6.4),vQ.y);float tx=floor(uq.x/6.4),esc2=b*step(.06,l.x)*step(l.x,.94)*step(.9,l.y)*step(l.y,3.2),tol=b*step(3.2,l.y)*step(l.y,3.75)*step(.04,l.x)*step(l.x,.96);
            float g=h21(vec2(tx,floor(vS)));vid=mix(vid,0.,b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.33,.30),b*.75);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.12,.14),esc2);
            diffuseColor.rgb=mix(diffuseColor.rgb,g<.25?vec3(.30,.05,.04):g<.5?vec3(.05,.16,.10):g<.75?vec3(.06,.11,.24):vec3(.55,.50,.42),tol);float ab=step(.30,g),le=1.-smoothstep(60.,240.,d0);if(ab<.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.35,.36)*(.72+.28*sin(l.y*58.)*le),esc2); // persiana metálica bajada
            else if(esc2>0.){vec3 dd=-normalize(vD);bool ex=abs(vM.x)>.5;tienda=mix(vec3(.42,.37,.30),interior(vec2(l.x*6.4,l.y),vec3(ex?dd.z:dd.x,dd.y,-dot(dd,vM)),vec2(tx,floor(vS)),g),le)*(1.-smoothstep(900.,2500.,d0));
              float ma=max(max(step(abs(l.x-.36),.007),step(abs(l.x-.66),.007)),max(step(abs(l.x-.86),.007),step(abs(l.y-2.55),.035)*step(.66,l.x)*step(l.x,.86)));ma=max(ma,step(l.y,1.05)*step(.97,l.y)*step(.66,l.x)*step(l.x,.86));tienda*=1.-ma*le;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.23,.24),ma*le);vid=max(vid,.30*(1.-ma*le));}}
          // chorretones bajo las ventanas y humedad en el zócalo
          diffuseColor.rgb*=1.-.07*cer*ruido(vec2(uq.x*1.1,vQ.y*.22+vS))*(1.-vid);diffuseColor.rgb*=mix(.66,1.,smoothstep(0.,2.6,vQ.y+ruido(uq*.8)*.9));}
          if(capa>1.5&&capa<2.5)diffuseColor.rgb*=.78+.44*ruido(uq*.35+vS);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(pb.b,.16,vid);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(capa>2.5&&capa<3.5?.45:0.,.92,vid);')
        .replace('#include <normal_fragment_maps>', `{vec3 q0=dFdx(vViewPosition),q1=dFdy(vViewPosition);vec2 s0=dFdx(uq),s1=dFdy(uq);vec3 a=cross(q1,normal),b=cross(normal,q0);
          vec3 tt=a*s0.x+b*s1.x,bb=a*s0.y+b*s1.y;float dt=max(dot(tt,tt),dot(bb,bb));if(dt>0.){vec2 pn=(pb.rg*2.-1.)*(1.-vid)*(1.-smoothstep(300.,1200.,d0));normal=normalize(normal-(tt*pn.x+bb*pn.y)*inversesqrt(dt));}}`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=VEN.x*(vec3(2.7,1.15,.32)*(vid*step(dot(tienda,vec3(1.)),.001)*step(1.-VEN.y,h21(cv+floor(vS)))*(.35+.65*h21(cv*3.1+floor(vS)))))+tienda*(VEN.x*.85+LUZ_CIELO*.42);'); };
    m.customProgramCacheKey = () => 'edificio' + iglesia; return m;
  }
};
