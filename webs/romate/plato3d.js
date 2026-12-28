// Los platos en 3D. La textura sale de la foto real; lo que la foto no enseña está recreado.
// Ruido suave para que la tortilla no parezca hecha a máquina
const fbm=(x,y,o)=>{const m=(a,b,k)=>a+(b-a)*k,h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},n=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g);return m(m(h(X,Y),h(X+1,Y),u),m(h(X,Y+1),h(X+1,Y+1),u),v)};let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*n(x,y);t+=a;x*=2;y*=2;a*=.5}return s/t};
const Plato3D=(lienzo)=>{
  const r=new THREE.WebGLRenderer({canvas:lienzo,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.98;
  const e=new THREE.Scene(),c=new THREE.PerspectiveCamera(30,1,.1,50),luz=new THREE.Scene(),pan=(k,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);luz.add(m)};
  luz.background=new THREE.Color(.55,.5,.45);pan([7,6,4.8],2.5,5,3,5,3);pan([2.4,2.2,2],-5,2,3,3,4);pan([4,1.6,.7],-2,1,-5,5,3);pan([1.6,1.3,1],0,-5,1,5,5);
  e.environment=new THREE.PMREMGenerator(r).fromScene(luz,.04).texture;
  // Las fotos se piden con fetch para poder usarlas como textura
  const trae=async u=>{const b=await(await fetch(u)).blob(),im=new Image();im.src=URL.createObjectURL(b);await im.decode();return im};
  const textura=im=>{const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=r.capabilities.getMaxAnisotropy();t.needsUpdate=true;return t};
  const piel=(t,o={})=>new THREE.MeshPhysicalMaterial({map:t,bumpMap:t,bumpScale:.9,roughness:.52,clearcoat:.25,clearcoatRoughness:.4,...o});
  function cose(g,F,n){const q=g.attributes.normal,v=new THREE.Vector3();for(let j=0;j<F;j++){const a=j,b=n*F+j;v.set(q.getX(a)+q.getX(b),q.getY(a)+q.getY(b),q.getZ(a)+q.getZ(b)).normalize();q.setXYZ(a,v.x,v.y,v.z);q.setXYZ(b,v.x,v.y,v.z)}}
  async function tortilla(P){
  const R=.25,L=2*(1-R)+Math.PI*R,N=110,p=[];for(let i=0;i<=N;i++){const s=i/N*L;let x,y;if(s<1-R){x=s;y=R}else if(s>1-R+Math.PI*R){x=L-s;y=-R}else{const a=Math.PI/2-(s-1+R)/R;x=1-R+R*Math.cos(a);y=R*Math.sin(a)}p.push(new THREE.Vector2(Math.max(x,0),y))}
  const g=new THREE.LatheGeometry(p.reverse(),180),q=g.attributes.position,f=fbm;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),d=Math.hypot(x,z),k=1+(f(x*1.8+7,z*1.8+3,3)-.5)*.07;q.setXYZ(i,x*k,y+(y>0?1:-.5)*((f(x*3+9,z*3+2,4)-.5)*.075-.035*Math.exp(-d*d*5)),z*k)}g.computeVertexNormals();
  {const n=g.attributes.normal,F=N+1;for(let j=0;j<F;j++){const a=j,b=180*F+j,v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}} // sin costura
  {const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)+.5,u.getY(i))}
    return new THREE.Mesh(g,piel(textura(await trae(`img/${P.id}-3d.jpg`))));
  }
  // gira la silueta de la foto alrededor de su eje
  async function gira(p){
    const F=p.f,N=F.y.length,S=160,v=[],u=[],id=[],aro=(y,a,b,vv)=>{for(let i=0;i<=S;i++){const t=i/S*2*Math.PI-Math.PI,s=Math.sin(t),k=s*s*(3-2*Math.abs(s)),R=(a+b)/2*(1-k)+(s<0?a:b)*k;v.push(R*s,y,R*Math.cos(t));u.push(i/S,vv)}};
    aro(F.y[0],0,0,1);for(let j=0;j<N;j++)aro(F.y[j],F.a[j],F.b[j],1-j/(N-1));aro(F.y[N-1],0,0,0);
    for(let j=0;j<N+1;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;id.push(a,b,a+1,a+1,b,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(id);g.computeVertexNormals();
    const n=g.attributes.normal,w=new THREE.Vector3();for(let j=0;j<N+2;j++){const a=j*(S+1),b=a+S;w.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,w.x,w.y,w.z);n.setXYZ(b,w.x,w.y,w.z)}
    const alto=F.y[0]-F.y[N-1],m=new THREE.Mesh(g,piel(textura(await trae(`img/${p.id}-3d.jpg`)),{side:2,...(p.brillo?{roughness:.12,clearcoat:1,clearcoatRoughness:.05,bumpScale:0}:{})}));m.scale.setScalar(Math.min(2,1.6/alto));return m;
  }
  // da volumen a la foto: delante y detrás se cierran en el borde
  async function infla(p){
    const[im,pr]=await Promise.all([trae(`img/${p.id}-3d.jpg`),trae(`img/${p.id}-d.png`)]),w=pr.width,h=pr.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(pr,0,0);const d=x.getImageData(0,0,w,h).data,M=Math.max(w,h),alto=p.f.alto,t=textura(im),o=new THREE.Group();
    for(const s of[1,-1]){const v=[],u=[],id=[],D=(i,j)=>d[(j*w+i)*4]/255*alto;for(let j=0;j<h;j++)for(let i=0;i<w;i++){v.push((i-w/2)/M,(h/2-j)/M,s*D(i,j)*(s<0?p.fondo??1:1)+d[(j*w+i)*4+1]/510-.25);u.push((i+.5)/w,1-(j+.5)/h)}
      for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){if(!(D(i,j)+D(i+1,j)+D(i,j+1)+D(i+1,j+1)))continue;const a=j*w+i,b=a+w;s>0?id.push(a,b,a+1,a+1,b,b+1):id.push(a,a+1,b,a+1,b+1,b)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(id);g.computeVertexNormals();o.add(new THREE.Mesh(g,piel(t,{bumpScale:.5,roughness:.6,clearcoat:.12,...(s<0&&p.dorso?{color:p.dorso,...(p.liso?{map:null,bumpMap:null}:{})}:{})})))}
    o.scale.setScalar(2.05);return o;
  }
  const hechos={};let m=null,turno=0;
  async function carga(p){const yo=++turno,k=await(hechos[p.id]??=({tortilla,gira,infla})[p.f.modo](p));if(yo!==turno)return;m&&e.remove(m);m=k;e.add(m);[rx,ry]=[bx,by]=p.pose??[.2,0];t0=0;pinta()}
  let rx=.52,ry=0,vx=0,vy=0,z=1,id=0;const qx=new THREE.Quaternion(),qy=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0);
  function pinta(){const w=lienzo.clientWidth,h=lienzo.clientHeight;if(!w||!m)return;const s=r.getSize(new THREE.Vector2());if(s.x!==w||s.y!==h)r.setSize(w,h,false);c.aspect=w/h;c.position.set(0,0,4.35/z);c.updateProjectionMatrix();m.quaternion.copy(qx.setFromAxisAngle(X,rx)).multiply(qy.setFromAxisAngle(Y,ry));r.render(e,c)}
  // vaivén suave hasta que alguien lo toca
  let vai=0,t0=0;function mece(t){if(!m){vai=requestAnimationFrame(mece);return}t0||=t;const k=(t-t0)/1000;[rx,ry]=[bx+Math.sin(k*.7)*.06,by+Math.sin(k*.9)*.38];pinta();vai=requestAnimationFrame(mece)}let bx=.2,by=0;
  function inercia(){ry+=vx;rx+=vy;vx*=.94;vy*=.94;pinta();id=Math.abs(vx)+Math.abs(vy)>.0006?requestAnimationFrame(inercia):0}
  return{pinta,carga,mece(v){cancelAnimationFrame(vai);vai=0;t0=0;if(v){bx=rx;by=ry;vai=requestAnimationFrame(mece)}},zoom(n){z=n;pinta()},mueve(dx,dy){vx=dx*.009;vy=dy*.009;ry+=vx;rx+=vy;pinta()},suelta(freno){cancelAnimationFrame(id);if(freno)vx=vy=0;else inercia()},para(){cancelAnimationFrame(id);vx=vy=0}};
};
