'use strict';
// Nubes volumétricas: ray marching a media resolución sobre ruido Perlin-Worley 3D, con autosombra hacia el sol
const Nubes = { BASE: 950, TECHO: 2150,
  ruido3D() {
    const N = 64, D = new Uint8Array(N * N * N * 2), hs = (x, y, z, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.19) * 43758.5453; return v - Math.floor(v); };
    const w = [4, 8, 16].map((f, s) => { const P = new Float32Array(f * f * f * 3); for (let i = 0; i < f * f * f; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = hs(i % f, Math.floor(i / f) % f, Math.floor(i / f / f), s * 3 + k);
      return (x, y, z) => { const X = x * f, Y = y * f, Z = z * f, a = Math.floor(X), b = Math.floor(Y), c = Math.floor(Z); let m = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = ((((c + k + f) % f) * f + (b + j + f) % f) * f + (a + i + f) % f) * 3, dx = a + i + P[q] - X, dy = b + j + P[q + 1] - Y, dz = c + k + P[q + 2] - Z, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } return 1 - Math.min(1, Math.sqrt(m)); }; });
    const G = [4, 8, 16].map((f, s) => { const P = new Float32Array(f * f * f); for (let i = 0; i < P.length; i++) P[i] = hs(i, s, 7, 3); return (x, y, z) => { const X = x * f, Y = y * f, Z = z * f, a = Math.floor(X), b = Math.floor(Y), c = Math.floor(Z), u = X - a, v = Y - b, t = Z - c, e = q => q * q * (3 - 2 * q), g = (i, j, k) => P[(((c + k) % f) * f + (b + j) % f) * f + (a + i) % f], U = e(u), V = e(v), T = e(t), L = (p, q, r) => p + (q - p) * r; return L(L(L(g(0, 0, 0), g(1, 0, 0), U), L(g(0, 1, 0), g(1, 1, 0), U), V), L(L(g(0, 0, 1), g(1, 0, 1), U), L(g(0, 1, 1), g(1, 1, 1), U), V), T); }; });
    for (let k = 0, i = 0; k < N; k++) for (let j = 0; j < N; j++) for (let a = 0; a < N; a++, i += 2) { const x = a / N, y = j / N, z = k / N, w0 = w[0](x, y, z), w1 = w[1](x, y, z), w2 = w[2](x, y, z), p = G[0](x, y, z) * .55 + G[1](x, y, z) * .3 + G[2](x, y, z) * .15; D[i] = Math.min(255, (p * .5 + (w0 * .65 + w1 * .35) * .62) * 255); D[i + 1] = (w1 * .6 + w2 * .4) * 255; }
    const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
  },
  crear() {
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { prof: { value: null }, R3: { value: this.ruido3D() }, iP: { value: new THREE.Matrix4() }, iV: { value: new THREE.Matrix4() }, ojo: { value: new THREE.Vector3() }, t: Mundo.tiempo, lutCielo: { value: Atmos.lut } },
      vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp sampler3D;` + GL_CIELO + `varying vec2 uv0;uniform highp sampler2D prof;uniform sampler3D R3;uniform mat4 iP,iV;uniform vec3 ojo;uniform float t;
        const float B=${this.BASE}.,H=${this.TECHO - this.BASE}.;
        float dens(vec3 p,bool fino){float h=(p.y-B)/H;if(h<=0.||h>=1.)return 0.;vec3 q=p+vec3(t*9.,0.,t*5.);
          float c=texture(R3,vec3(q.xz/13000.,.31)).r*.65+texture(R3,vec3(q.zx/5200.,.77)).r*.35;c=smoothstep(.50-CLI.y*.24,.72-CLI.y*.20,c);if(c<=0.)return 0.;
          float techo=mix(.32,1.,c),g=smoothstep(0.,.10,h)*(1.-smoothstep(techo*.45,techo,h));
          float b=texture(R3,q/2300.).r;float d=b-(1.-c*g*.86);if(d<=0.)return 0.;if(fino)d-=(1.-texture(R3,(q-vec3(0.,t*6.,0.))/430.).g)*.17*(1.-h*.4);return clamp(d*3.2,0.,1.);}
        float hg(float c,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
        void main(){
          float z=texture2D(prof,uv0).r;vec4 v=iP*vec4(uv0*2.-1.,z*2.-1.,1.);v/=v.w;vec3 rd=(iV*vec4(normalize(v.xyz),0.)).xyz;float lim=z>=1.?1e6:length(v.xyz);
          float a=(B-ojo.y)/rd.y,b=(B+H-ojo.y)/rd.y,t0=max(0.,min(a,b)),t1=min(max(a,b),min(lim,24000.));bool dentro=ojo.y>B&&ojo.y<B+H;if(abs(rd.y)<1e-4){t0=dentro?0.:1e6;t1=min(lim,24000.);}
          gl_FragColor=vec4(0.,0.,0.,1.);if(t0>=t1)return;
          float c=dot(rd,ASTRO),fase=mix(hg(c,.72),hg(c,-.15),.45)*5.5,T=1.,ruid=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),x=t0,md=0.,mw=0.;vec3 L=vec3(0.);
          float ds=max(38.,t0*.012);x+=ds*ruid;
          for(int i=0;i<72;i++){if(x>t1||T<.02)break;ds=max(38.,x*.0165);vec3 p=ojo+rd*x;float d=dens(p,x<9000.);
            if(d>0.){float od=0.,s=45.;for(int k=0;k<4;k++){od+=dens(p+ASTRO*s*vec3(1.,1.6,1.),false)*s;s*=1.9;}
              float sg=d*.020,h=(p.y-B)/H,sol=exp(-od*.0085)+.32*exp(-od*.0020),pol=1.-.6*exp(-d*7.);
              vec3 S=LUZ_SOL*sol*fase*pol*2.7+LUZ_CIELO*(.13+.24*h)*(1.+CLI.y*.5);float e=exp(-sg*ds);L+=T*S*(1.-e);md+=x*T*(1.-e);mw+=T*(1.-e);T*=e;x+=ds;}
            else x+=ds*1.7;}
          if(mw>.001){float A=1.-T;vec3 col=bruma(L/A,rd*(md/mw));L=col*A;float f=smoothstep(24000.,15000.,md/mw);L*=f;T=mix(1.,T,f);}
          gl_FragColor=vec4(L,T);}` });
  }
};
