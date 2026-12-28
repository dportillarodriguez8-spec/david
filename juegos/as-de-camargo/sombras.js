'use strict';
// Sombras del sol en dos mapas de profundidad que siguen a la cámara. El sol no se mueve, así que solo
// se redibujan al desplazarse lo bastante o cuando aparecen árboles nuevos.
const CAPA_SOMBRA = 2; function proyecta(o) { o.traverse(x => x.layers.enable(CAPA_SOMBRA)); return o; }
const SOL_LUZ = new THREE.Vector3(SOL.x, .42, SOL.z).normalize();
const Sombras = {
  uni: {}, sucio: true,
  crear(render, calidad) {
    this.r = render; const a = calidad === 'alta', N = a ? 2048 : 1024; this.mat = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000); this.cam.layers.set(CAPA_SOMBRA);
    this.niv = (a ? [620, 3400] : [460, 2400]).map(T => { const d = new THREE.DepthTexture(N, N, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return { T, N, rt: new THREE.WebGLRenderTarget(N, N, { depthTexture: d }), m: new THREE.Matrix4(), c: new THREE.Vector3(1e6, 0, 0) }; });
    const [p, q] = this.niv; Object.assign(this.uni, { sm0: { value: p.rt.depthTexture }, sm1: { value: q.rt.depthTexture }, sM0: { value: p.m }, sM1: { value: q.m }, sF: { value: new THREE.Vector2(0, 0) } });
    const u = this.uni; THREE.Material.prototype.onBeforeCompile = function (s) { Object.assign(s.uniforms, u); };
  },
  actualizar(cam, escena) {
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
uniform highp sampler2DShadow sm0,sm1;uniform mat4 sM0,sM1;uniform vec2 sF;
float pcf(highp sampler2DShadow s,vec3 p,float e,float r){vec2 a=vec2(cos(r),sin(r))*e,b=vec2(-a.y,a.x);return (texture(s,vec3(p.xy+a,p.z))+texture(s,vec3(p.xy-a,p.z))+texture(s,vec3(p.xy+b,p.z))+texture(s,vec3(p.xy-b,p.z)))*.25;}
float sombra(vec3 w,vec3 n){
  float r=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=1.;
  vec3 q=(sM1*vec4(w+n*2.2,1.)).xyz;float k=sF.y*smoothstep(.5,.40,max(abs(q.x-.5),abs(q.y-.5)));if(k>0.)s=mix(1.,pcf(sm1,vec3(q.xy,q.z-.0004),1./2048.,r),k);
  q=(sM0*vec4(w+n*.45,1.)).xyz;k=sF.x*smoothstep(.5,.44,max(abs(q.x-.5),abs(q.y-.5)));if(k>0.)s=mix(s,pcf(sm0,vec3(q.xy,q.z-.00008),1.1/2048.,r),k);
  return s;
}`;
