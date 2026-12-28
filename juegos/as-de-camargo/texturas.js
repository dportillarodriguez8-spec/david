'use strict';
// Texturas PBR generadas por código y repetibles. Cada capa empaqueta: RG = normal, B = rugosidad, A = albedo (0,5 = neutro)
const PBR = { AVION: 0, REVOCO: 1, TEJA: 2, CHAPA: 3, HORMIGON: 4, HIERBA: 5, ROCA: 6, TIERRA: 7, N: 256,
  generar() {
    const N = this.N, D = new Uint8Array(N * N * 4 * 8), fr = x => x - Math.floor(x), cl = v => Math.max(0, Math.min(1, v)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
    const hs = (x, y, s) => fr(Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453);
    const ru = (u, v, px, py, s = 0) => { const x = u * px, y = v * py, i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const g = (p, q) => hs((p % px + px) % px, (q % py + py) % py, s), k = g(i, j), l = g(i, j + 1); return (k + (g(i + 1, j) - k) * a) * (1 - b) + (l + (g(i + 1, j + 1) - l) * a) * b; };
    const fb = (u, v, p, s) => ru(u, v, p, p, s) * .5 + ru(u, v, p * 2, p * 2, s + 1) * .27 + ru(u, v, p * 4, p * 4, s + 2) * .15 + ru(u, v, p * 8, p * 8, s + 3) * .08;
    // cada función devuelve [altura, rugosidad, albedo]
    const F = [
      (u, v) => { const fi = Math.floor(v * 3), x = fr(u * 2 + hs(fi, 1, 3)), y = fr(v * 3), dx = Math.min(x, 1 - x) / 2, dy = Math.min(y, 1 - y) / 3, d = Math.min(dx, dy), s = 1 - sm(.002, .006, d), e = Math.abs(dx < dy ? dx - .02 : dy - .02), t = dx < dy ? fr(v * 36) : fr(u * 36), r = e < .004 && Math.abs(t - .5) < .16 ? 1 : 0, f = fb(u, v, 5, 1), ch = ru(u, v, 4, 40, 5); return [-s * 1.3 - r * .35 + f * .04, .30 + f * .28 + s * .3 + ch * .08, .5 + (hs(Math.floor(u * 2 + hs(fi, 1, 3)) % 2, fi, 9) - .5) * .10 - s * .19 - r * .07 - sm(.55, .8, ch * .6 + f * .4) * .10]; },
      (u, v) => { const f = fb(u, v, 24, 11), m = fb(u, v, 3, 15), ch = ru(u, v, 14, 2, 17); return [f * .7, .82 + f * .15, .5 + (f - .5) * .18 + (m - .5) * .22 - sm(.6, .9, ch) * .07]; },
      (u, v) => { const x = u * 12, c = Math.floor(x), fx = fr(x) - .5, y = fr(v * 8), fi = Math.floor(v * 8), t = hs(c, fi, 21), l = Math.sqrt(Math.max(0, 1 - fx * fx * 4)); return [l * 1.5 + (1 - y) * .8 + ru(u, v, 60, 60, 22) * .15, .70 + t * .2, .5 + (t - .5) * .34 - (1 - sm(0, .35, l)) * .3 - (y < .09 ? .16 : 0) + (fb(u, v, 4, 25) - .5) * .2]; },
      (u, v) => { const x = fr(u * 10), r = sm(.1, .22, x) - sm(.55, .67, x), j = 1 - sm(.003, .010, Math.min(fr(v * 2), 1 - fr(v * 2)) / 2), f = fb(u, v, 5, 31), o = ru(u, v, 18, 2, 33); return [r * 1.3 - j * .8, .34 + f * .22 + j * .3, .5 + (f - .5) * .16 - j * .18 - sm(.72, .95, o) * .14]; },
      (u, v) => { const g = ru(u, v, 128, 128, 41), f = fb(u, v, 6, 42), k = Math.abs(fb(u, v, 4, 47) - .5), gr = 1 - sm(.0, .012, k); return [g * .55 - gr * .8, .86 + g * .1 - f * .1, .5 + (g - .5) * .26 + (f - .5) * .2 - gr * .18]; },
      (u, v) => { const a = ru(u, v, 90, 30, 51), b = ru(u, v, 34, 96, 52), f = fb(u, v, 7, 53); return [(a + b) * .9 + f, .88 + a * .1, .5 + (a + b - 1) * .32 + (f - .5) * .42]; },
      (u, v) => { const r = 1 - Math.abs(fb(u, v, 5, 61) * 2 - 1), q = 1 - Math.abs(fb(u, v, 12, 65) * 2 - 1); return [r * 3 + q * 1.3, .74 + q * .16, .5 + (r - .7) * .55 + (q - .7) * .3]; },
      (u, v) => { const f = fb(u, v, 9, 71), p = ru(u, v, 60, 60, 75), g = sm(.68, .8, p); return [f * .9 + g * .9, .9 - g * .12, .5 + (f - .5) * .34 + g * .14]; }
    ], FN = [3, 1.6, 3.2, 3, 2, 2.6, 3, 2.2], h = new Float32Array(N * N);
    F.forEach((fn, c) => { const o = c * N * N * 4; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [a, r, al] = fn(i / N, j / N), k = j * N + i; h[k] = a; D[o + k * 4 + 2] = cl(r) * 255; D[o + k * 4 + 3] = cl(al) * 255; }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const g = (x, y) => h[((y + N) % N) * N + (x + N) % N], x = (g(i - 1, j) - g(i + 1, j)) * FN[c] * .5, y = (g(i, j - 1) - g(i, j + 1)) * FN[c] * .5, l = Math.hypot(x, y, 1), k = o + (j * N + i) * 4; D[k] = (x / l * .5 + .5) * 255; D[k + 1] = (y / l * .5 + .5) * 255; } });
    const t = this.tex = new THREE.DataArrayTexture(D, N, N, 8); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  },
  // pintura del avión: proyección lateral y cenital mezcladas en espacio de objeto
  avion(m, metal = .15) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.uniforms.pbr = { value: this.tex };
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
  // follaje: borde de hojas recortado con ruido, volumen redondeado y luz a través de la copa
  arbol(m) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;varying float vF;').replace('#include <beginnormal_vertex>', 'vF=step(color.r,1.05);vec3 objectNormal=mix(normal,normalize(normal*.55+normalize(vec3(position.x,(position.y-1.3)*.55+.25,position.z))),vF);')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=position*length(instanceMatrix[1].xyz)+instanceMatrix[3].xyz*.37;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;varying float vF;' + GL_RUIDO)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float dA=length(vFogW),cA=1.-smoothstep(250.,900.,dA);vec3 z0=vT;float hj=(ruido(z0.xy*2.1+z0.z)+ruido(z0.zy*2.1+z0.x+7.))*.5,hf=(ruido(z0.xy*6.3+z0.z*2.)+ruido(z0.zy*6.3+z0.x*2.))*.5,gA=mix(hj,hf,.55);
        if(vF>.5){float v=abs(dot(normalize(vNormal),normalize(vViewPosition)));if(cA>0.&&gA<(.60-v*.75)*cA+.02)discard;diffuseColor.rgb*=mix(1.,.35+1.5*gA*gA+.35*gA,max(cA,.25))*1.12;}`)
        .replace('#include <normal_fragment_maps>', 'if(vF>.5)normal=normalize(normal+(vec3(hf,hj,gA)-.5)*1.3*cA);')
        .replace('#include <emissivemap_fragment>', '{vec3 rA=normalize(vFogW);totalEmissiveRadiance+=vF*diffuseColor.rgb*LUZ_SOL*.9*pow(max(dot(rA,SOL),0.),4.)*gA;}'); };
    m.customProgramCacheKey = () => 'arbol'; return m;
  },
  edificio(m) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, Sombras.uni); s.uniforms.pbr = { value: this.tex };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vM;flat varying float vS,vA;varying float vW,vC;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 es=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vQ=position*es;vM=normal;vS=instanceMatrix[3].x;vA=es.y;
        vW=step(.8,color.r);vC=vW>.5?1.:(color.r>.45&&color.g<.3)?2.:color.r>.6?3.:4.;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vM;flat varying float vS,vA;varying float vW,vC;uniform highp sampler2DArray pbr;' + GL_RUIDO)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float tienda=0.,d0=length(vFogW),capa=floor(vC+.5);if(capa>2.5&&capa<3.5&&vA>12.)capa=4.;bool pared=abs(vM.y)<.05;
        vec2 uq=pared?(abs(vM.x)>.5?vQ.zy:vQ.xy):(abs(vM.x)>abs(vM.z)?vQ.zx:vQ.xz);float esc=capa<1.5?5.:capa<2.5?3.6:capa<3.5?6.:4.;
        vec4 pb=texture(pbr,vec3(uq/esc,capa));diffuseColor.rgb*=mix(1.,pb.a*2.,.9);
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
            diffuseColor.rgb=mix(diffuseColor.rgb,g<.25?vec3(.30,.05,.04):g<.5?vec3(.05,.16,.10):g<.75?vec3(.06,.11,.24):vec3(.55,.50,.42),tol);tienda=esc2*step(.35,g)*(.4+1.2*ruido(uq*vec2(1.7,2.4)+vS))*(1.-smoothstep(900.,2500.,d0));}
          // chorretones bajo las ventanas y humedad en el zócalo
          diffuseColor.rgb*=1.-.16*cer*ruido(vec2(uq.x*2.4,vQ.y*.22+vS))*(1.-vid);diffuseColor.rgb*=mix(.66,1.,smoothstep(0.,2.6,vQ.y+ruido(uq*.8)*.9));}
          if(capa>1.5&&capa<2.5)diffuseColor.rgb*=.72+.5*ruido(uq*.35+vS)+.18*(h21(floor(uq*vec2(3.3,2.2)))-.5);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(pb.b,.16,vid);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(capa>2.5&&capa<3.5?.45:0.,.92,vid);')
        .replace('#include <normal_fragment_maps>', `{vec3 q0=dFdx(vViewPosition),q1=dFdy(vViewPosition);vec2 s0=dFdx(uq),s1=dFdy(uq);vec3 a=cross(q1,normal),b=cross(normal,q0);
          vec3 tt=a*s0.x+b*s1.x,bb=a*s0.y+b*s1.y;float dt=max(dot(tt,tt),dot(bb,bb));if(dt>0.){vec2 pn=(pb.rg*2.-1.)*(1.-vid)*(1.-smoothstep(300.,1200.,d0));normal=normalize(normal-(tt*pn.x+bb*pn.y)*inversesqrt(dt));}}`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(2.7,1.15,.32)*(vid*step(.87,h21(cv+floor(vS)))*(.35+.65*h21(cv*3.1+floor(vS))))+vec3(.40,.27,.15)*tienda;'); };
    m.customProgramCacheKey = () => 'edificio'; return m;
  }
};
PBR.generar();
