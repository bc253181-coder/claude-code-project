// X 光渲染：封闭网格的前后表面深度差 = 厚度，累加成底片密度
import * as T from './node_modules/three/build/three.module.js';export{T};
const V=(x,y,z)=>new T.Vector3(x,y,z);
export class Geo{constructor(){this.p=[];this.n=[];this.d=[];this.i=[]}
 // 密度：[软组织, 骨, 病灶, 轮廓]
 add(pos,nor,idx,d){const o=this.p.length/3;for(const v of pos)this.p.push(v);for(const v of nor)this.n.push(v);for(let k=0;k<pos.length/3;k++)this.d.push(...d);for(const v of idx)this.i.push(v+o);return this}
 geom(g,d,m){g=g.clone();if(m)g.applyMatrix4(m);let ix=g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i);if(m&&m.determinant()<0)for(let k=0;k<ix.length;k+=3){const t=ix[k];ix[k]=ix[k+1];ix[k+1]=t}return this.add(g.attributes.position.array,g.attributes.normal.array,ix,d)}
 ell(c,r,d,rot=[0,0,0],q=1){const m=new T.Matrix4().compose(V(...c),new T.Quaternion().setFromEuler(new T.Euler(...rot)),V(...r));return this.geom(new T.SphereGeometry(1,Math.round(14*q),Math.round(10*q)),d,m)}
 // 变半径管子，两端封口
 tube(pts,rad,d,seg=24,rs=8,flat=1){const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal'),R=typeof rad=='function'?rad:()=>rad,P=[],N=[],I=[];const fr=cv.computeFrenetFrames(seg,false),LN=cv.getLength();
  for(let i=0;i<=seg;i++){const u=i/seg,c=cv.getPointAt(u);let r=R(u);const e=Math.min(u,1-u)*LN/r;if(e<1&&seg>7)r*=Math.max(.25,Math.sqrt(1-(1-e)*(1-e)));for(let j=0;j<rs;j++){const a=j/rs*6.28318,n=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a)*flat);P.push(c.x+n.x*r,c.y+n.y*r,c.z+n.z*r);n.normalize();N.push(n.x,n.y,n.z)}}
  for(let i=0;i<seg;i++)for(let j=0;j<rs;j++){const a=i*rs+j,b=i*rs+(j+1)%rs,c=a+rs,e=b+rs;I.push(a,b,c,b,e,c)}
  for(const[k,s]of[[0,-1],[seg,1]]){const c=cv.getPointAt(k/seg),t=fr.tangents[k],o=P.length/3;P.push(c.x,c.y,c.z);N.push(t.x*s,t.y*s,t.z*s);for(let j=0;j<rs;j++){const a=k*rs+j,b=k*rs+(j+1)%rs;s>0?I.push(o,a,b):I.push(o,b,a)}}
  return this.add(P,N,I,d)}
 // 长骨：两端膨大
 bone(a,b,r,d,e=1.75){return this.tube([a,[(a[0]*2+b[0])/3,(a[1]*2+b[1])/3,(a[2]*2+b[2])/3],[(a[0]+b[0]*2)/3,(a[1]+b[1]*2)/3,(a[2]+b[2]*2)/3],b],u=>r*(1+(e-1)*Math.pow(Math.abs(u*2-1),5))*Math.sqrt(Math.max(.02,1-Math.pow(Math.max(0,1-Math.min(u,1-u)*14),2))),d,44,12)}
 lathe(pr,d,m,s=40){return this.geom(new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),s),d,m)}
 // 隐式曲面 -> 网格（surface nets）
 sdf(f,lo,hi,h,d){const n=[0,1,2].map(k=>Math.ceil((hi[k]-lo[k])/h)+1),[a,b,c]=n,F=new Float32Array(a*b*c),id=(x,y,z)=>x+a*(y+b*z);for(let z=0;z<c;z++)for(let y=0;y<b;y++)for(let x=0;x<a;x++)F[id(x,y,z)]=f(lo[0]+x*h,lo[1]+y*h,lo[2]+z*h);
  const vi=new Int32Array(a*b*c).fill(-1),P=[],N=[],I=[];for(let z=0;z<c-1;z++)for(let y=0;y<b-1;y++)for(let x=0;x<a-1;x++){let m=0,s=[0,0,0],k=0;const g=[];for(let i=0;i<8;i++){const v=F[id(x+(i&1),y+(i>>1&1),z+(i>>2))];g.push(v);if(v<0)m|=1<<i}if(m==0||m==255)continue;for(let i=0;i<8;i++)for(const e of[1,2,4])if(!(i&e)){const j=i|e;if((g[i]<0)!=(g[j]<0)){const t=g[i]/(g[i]-g[j]);s[0]+=(i&1)+(e==1?t:0);s[1]+=(i>>1&1)+(e==2?t:0);s[2]+=(i>>2)+(e==4?t:0);k++}}
   const q=[lo[0]+(x+s[0]/k)*h,lo[1]+(y+s[1]/k)*h,lo[2]+(z+s[2]/k)*h];vi[id(x,y,z)]=P.length/3;P.push(...q);const e=h*.6;let nx=f(q[0]+e,q[1],q[2])-f(q[0]-e,q[1],q[2]),ny=f(q[0],q[1]+e,q[2])-f(q[0],q[1]-e,q[2]),nz=f(q[0],q[1],q[2]+e)-f(q[0],q[1],q[2]-e),l=Math.hypot(nx,ny,nz)||1;N.push(nx/l,ny/l,nz/l)}
  const Q=(p,q,r,s,fl)=>fl?I.push(p,q,r,p,r,s):I.push(p,r,q,p,s,r);
  for(let z=1;z<c-1;z++)for(let y=1;y<b-1;y++)for(let x=1;x<a-1;x++){const v=F[id(x,y,z)]<0;if(v!=(F[id(x+1,y,z)]<0))Q(vi[id(x,y-1,z-1)],vi[id(x,y,z-1)],vi[id(x,y,z)],vi[id(x,y-1,z)],v);if(v!=(F[id(x,y+1,z)]<0))Q(vi[id(x-1,y,z-1)],vi[id(x-1,y,z)],vi[id(x,y,z)],vi[id(x,y,z-1)],v);if(v!=(F[id(x,y,z+1)]<0))Q(vi[id(x-1,y-1,z)],vi[id(x,y-1,z)],vi[id(x,y,z)],vi[id(x-1,y,z)],v)}
  return this.add(P,N,I,d)}
 build(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('dens',new T.Float32BufferAttribute(this.d,4));g.setIndex(this.i);return g}}
export const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export const cap=(x,y,z,a,b,r,s=r)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz)));return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-(r+(s-r)*h)};
export const el=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],e=(z-c[2])/r[2],k=Math.hypot(a,b,e);return(k-1)*Math.min(r[0],r[1],r[2])*(k<1?1:1)};
const VS=inst=>`in vec4 dens;${inst?'in vec4 iA;':''}out vec4 vD;out vec3 vN,vP;out vec4 vA;uniform float uBr;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;${inst?'p=instanceMatrix*p;n=mat3(instanceMatrix)*n;vA=iA;':'vA=vec4(1.,1.,0.,1.);'}vec4 m=modelViewMatrix*p;vP=m.xyz;vN=normalize(mat3(modelViewMatrix)*n);vD=dens;gl_Position=projectionMatrix*m;}`;
const FS=`precision highp float;in vec4 vD;in vec3 vN,vP;in vec4 vA;uniform float uRef,uS;uniform vec4 uG;out vec4 o;
void main(){float z=length(vP)-uRef,s=gl_FrontFacing?-1.:1.;float f=1.-abs(dot(normalize(vN),normalize(vP)));vec4 g=uG*vec4(vA.xx,vA.y,vA.x);
float r=vD.w*(pow(f,2.6)*.9+.05);vec3 t=s*z*uS*vD.xyz;
o=vec4((t.x+r*step(abs(vD.y)+abs(vD.z),0.))*g.x*g.w,(t.y+r*step(.0001,vD.y))*g.y*g.w,(t.z+r*step(.0001,abs(vD.z))+(t.x+t.y+r)*vA.z)*g.z*g.w,0.);}`;
export function mat(inst){return new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS(inst),fragmentShader:FS,uniforms:{uRef:{value:5},uS:{value:1},uG:{value:new T.Vector4(1,1,1,1)}},side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation})}
export function mesh(geo,n){const g=geo.build?geo.build():geo;let m;if(n){m=new T.InstancedMesh(g,mat(true),n);const a=new T.InstancedBufferAttribute(new Float32Array(n*4).fill(1),4);g.setAttribute('iA',a);m.iA=a}else m=new T.Mesh(g,mat(false));m.frustumCulled=false;return m}
const QV='out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class XR{constructor(W,H,ss){this.W=W;this.H=H;const r=this.r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.autoClear=false;r.setClearColor(0,0);r.extensions.get('EXT_color_buffer_float');r.extensions.get('EXT_float_blend');r.extensions.get('OES_texture_float_linear');
 const rt=(w,h,t)=>new T.WebGLRenderTarget(w,h,{type:t,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});this.a=rt(W*ss|0,H*ss|0,T.FloatType);this.b=rt(W>>2,H>>2,T.HalfFloatType);this.c=rt(W>>2,H>>2,T.HalfFloatType);
 this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.qs=new T.Scene();this.qs.add(this.q);this.qc=new T.Camera();const M=(f,u)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:QV,fragmentShader:'precision highp float;in vec2 u;out vec4 o;'+f,uniforms:u,depthTest:false,depthWrite:false});
 this.bl=M('uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);s+=clamp(texture(t,u+d*float(i)),-4.,6.)*g;w+=g;}o=s/w;}',{t:{value:null},d:{value:new T.Vector2}});
 this.co=M(`uniform sampler2D t,b;uniform float inv,time,flick,pl;uniform vec2 lc;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 void main(){vec4 a=max(texture(t,u),0.),g=max(texture(b,u),0.);float D=a.x*.8+a.y*1.35+g.x*.10+g.y*.32;float L=1.-exp(-D*1.12);float A=1.-exp(-(a.z*1.2+g.z*.5));vec2 q=(u-lc)*vec2(1.78,1.);float v=exp(-dot(q,q)*1.1);
 vec3 bg=mix(vec3(.0009,.002,.0035),vec3(.005,.0105,.016),v);vec3 c=bg+mix(vec3(.10,.26,.36),vec3(.86,.97,1.),smoothstep(.05,.95,L))*pow(L,1.18)*1.02;
 c=mix(c,vec3(1.,.40,.10)*(.35+L*.75)+vec3(1.,.55,.2)*A*.25,A*.93);
 vec3 p=mix(vec3(.80,.86,.88),vec3(.955,.975,.975),v);vec3 k=mix(p,mix(vec3(.42,.62,.70),vec3(.03,.10,.16),smoothstep(.1,.95,L)),pow(L,.95)*.96);k=mix(k,vec3(.90,.26,.05)*(1.-L*.35),A*.9);
 c=pow(clamp(c,0.,1.),vec3(.4545*1.04));k=pow(clamp(k,0.,1.),vec3(.88));c=mix(c,k,inv)*flick;float n=h(gl_FragCoord.xy+fract(time*7.13)*919.)-.5;c+=n*mix(.030,.018,inv);o=vec4(c,1.);}`,{t:{value:null},b:{value:null},inv:{value:0},time:{value:0},flick:{value:1},pl:{value:0},lc:{value:new T.Vector2(.6,.5)}})}
 pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.clear();this.r.render(this.qs,this.qc)}
 draw(sc,cam,o){sc.traverse(m=>{if(m.isMesh)m.material.uniforms.uRef.value=o.ref});const r=this.r;r.setRenderTarget(this.a);r.clear();r.render(sc,cam);const B=this.bl.uniforms;B.t.value=this.a.texture;B.d.value.set(1.2/(this.W>>2),0);this.pass(this.bl,this.b);B.t.value=this.b.texture;B.d.value.set(0,1.2/(this.H>>2));this.pass(this.bl,this.c);const C=this.co.uniforms;C.t.value=this.a.texture;C.b.value=this.c.texture;C.inv.value=o.inv||0;C.time.value=o.t;C.flick.value=o.fl??1;C.lc.value.set(...(o.lc||[.6,.5]));this.pass(this.co,null)}}
