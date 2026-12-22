// 水墨渲染器：3D 场景 -> 颜色/法线/深度 -> 晕染、勾线、留白、宣纸
import * as T from './node_modules/three/build/three.module.js';
export {T};
export const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.27+ns(p*4.1+3.)*.15+ns(p*8.3)*.08;}`;
// 材质号 0素 1粉墙 2瓦 3石 4木 5花叶(公告板) 6布 7灯窗 8山 9绣线 10画心 11烟
export const M={P:0,WALL:1,ROOF:2,STONE:3,WOOD:4,PUFF:5,CLOTH:6,GLOW:7,MT:8,STI:9,PIC:10,SMK:11,FIELD:12,PET:13};
const VS=`in vec3 col;in float mt;in vec3 cr;uniform float T,uWind;out vec3 vN,vC,vW;out vec2 vU,vK;out float vD;flat out float vM;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vec4 w=modelMatrix*p;vN=normalize(mat3(modelMatrix)*n);vC=col;
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
vM=mt;vU=uv;vK=cr.xy;float wd=uWind*(sin(T*1.7+w.x*.9+w.z*.7)+.5*sin(T*3.1+w.x*2.1));if(abs(mt-5.)<.5)w.xyz+=vec3(wd*.03,0,wd*.02)*normal.x;
vec4 v=viewMatrix*w;if(abs(mt-5.)<.5||abs(mt-11.)<.5){float a=mt>10.?0.:normal.y*6.28+wd*.12;vec2 c=cr.xy;float z=cr.z;
#ifdef USE_INSTANCING
z*=length(instanceMatrix[0].xyz);
#endif
c=mat2(cos(a),sin(a),-sin(a),cos(a))*c;v.xy+=c*z;}
vW=w.xyz;vD=-v.z;gl_Position=projectionMatrix*v;}`;
const FS=NOISE+`in vec3 vN,vC,vW;in vec2 vU,vK;in float vD;flat in float vM;layout(location=0)out vec4 O;layout(location=1)out vec4 G;uniform float T,uMir,uSnow,uRev,uNight,uAl;uniform vec3 uL;uniform sampler2D tP;uniform vec3 uLp[6];uniform float uLn;
bool m(float k){return abs(vM-k)<.5;}
void main(){vec3 W=vW;W.y*=uMir;if(uMir<0.&&W.y<.0)discard;vec3 n=normalize(vN);n.y*=uMir;if(!gl_FrontFacing&&!m(5.)&&uMir>0.)n=-n;vec3 c=vC;float e=1.,al=1.,em=0.;
float d=dot(n,normalize(uL))*.5+.5;d=mix(.42,1.,smoothstep(.12,.86,d));vec2 q=abs(n.x)>abs(n.z)?W.zy:W.xy;if(abs(n.y)>.7)q=W.xz;
if(m(1.)){float s=fb(vec2(q.x*2.6,q.y*.5));float st=smoothstep(.52,.8,fb(vec2(q.x*5.,q.y*.35+3.)))*smoothstep(.0,1.,fract(vU.y)+.1);c*=1.-.20*st-.13*smoothstep(.55,.8,s);c=mix(c,vec3(.36,.40,.38),smoothstep(1.1,.0,W.y+fb(q*2.)*.9-.25)*.62);float br=step(.78,fb(q*1.3+20.));}
else if(m(2.)){float x=fract(vU.x),r=abs(x-.5)*2.;c*=mix(1.35,.55,smoothstep(.25,.95,r));c*=.86+.22*smoothstep(.0,.25,fract(vU.y));c*=.8+.5*fb(W.xz*1.4+W.y);}
else if(m(3.)){vec2 b=q*vec2(1.5,2.6);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);float j=smoothstep(.40,.49,max(f.x,f.y));c*=(.82+.34*h1(floor(b)))*(1.-.42*j)*(.8+.4*fb(q*3.));}
else if(m(4.)){c*=.78+.42*ns(vec2(vU.x*3.+q.x*14.,q.y*1.6));}
else if(m(5.)){float r=length(vK),a=atan(vK.y,vK.x);float pt=vU.x>1.5?.62+.3*abs(cos(a*2.5)):vU.x>.5?.55+.35*ns(vec2(a*2.,vU.y*40.)):1.-.85*abs(vK.y)/max(1.-vK.x*vK.x,.02)*0.-step(.32*(1.-vK.x*vK.x),abs(vK.y));if(r>pt||pt<=0.)discard;c*=.86+.28*vU.y;c=mix(c*.86,c*1.06,vK.y*.5+.5);if(vU.x>1.5)c=mix(c,vec3(.80,.55,.45),smoothstep(.26,.0,r)*.6);d=mix(1.,d,.35);e=.25;}
else if(m(6.)){c*=.86+.22*sin(vU.x*62.8+sin(vU.y*5.)*1.5)*.5+.08;}
else if(m(7.)){em=1.;c*=.85+.25*fb(q*2.);}
else if(m(8.)){float k=smoothstep(0.,1.,vU.y);c=mix(vec3(.93,.925,.89),c,k*(.55+.6*fb(W.xy*.03+vC.xy*9.)));d=1.;e=0.;al=1.;}
else if(m(9.)){if(vU.y>uRev)discard;c*=.72+.5*pow(abs(sin(vU.x*3.14)),.6);d=1.;e=.55;}
else if(m(10.)){c=texture(tP,vU).rgb;d=1.;e=0.;em=2.;}
else if(m(11.)){float r=length(vK);float a=smoothstep(1.,.1,r+fb(vK*1.7+vU*9.+T*.12)*.55)*vC.r;O=vec4(mix(vec3(.93,.93,.915),vec3(.70,.75,.82),uNight),a*.62);G=vec4(0.);return;}
else if(m(12.)){float r=smoothstep(.35,.65,ns(W.xz*vec2(.7,3.)));c*=.88+.2*r;}
else c*=.92+.16*fb(q*3.);
if(uSnow>0.&&!m(5.)&&!m(8.)&&!m(11.)&&!m(10.)&&!m(9.)){float s=smoothstep(.35,.7,n.y+fb(W.xz*2.)*.35-.12)*uSnow;c=mix(c,vec3(.97,.975,.98),s);d=mix(d,1.,s*.8);}
if(em<.5)c*=d;vec3 am=mix(vec3(1),vec3(.42,.50,.66),uNight);if(em<.5&&!m(8.))c*=am;if(m(8.))c*=mix(vec3(1),vec3(.50,.57,.70),uNight);
for(int i=0;i<6;i++){if(float(i)>=uLn)break;vec3 l=uLp[i]-W;float r=dot(l,l);if(em<.5&&!m(8.))c+=vC*vec3(1.,.55,.22)*1.1/(1.+r*.55)*(.5+.5*max(dot(n,normalize(l)),0.))*uNight;}
if(m(13.)){d=1.;e=.1;}if(m(13.))c=mix(c,vC.rgb*vec3(.93,.96,1.),.75*uNight);O=vec4(c,em>.5?1.:m(13.)||m(5.)?.2:0.);G=vec4(n*.5+.5,vD);if(e<.9)G.xyz=mix(vec3(.5,1.,.5),G.xyz,e);}`;
const WS=NOISE+`in vec3 vN,vC,vW;in float vD;layout(location=0)out vec4 O;layout(location=1)out vec4 G;uniform sampler2D tR;uniform vec2 R;uniform float T,uRain,uNight,uIce;uniform vec3 uW,eye;uniform vec4 uRip[6];
vec3 ring(vec2 p,float dens){vec2 a=vec2(0);float l=0.;for(int k=0;k<2;k++){vec2 g=p*dens+float(k)*3.7,i=floor(g),f=fract(g)-.5;float t=T*.8+h1(i+float(k)*9.)*7.,c=fract(t);vec2 o=(vec2(h1(i+floor(t)),h1(i+floor(t)+4.))-.5)*.5;float r=length(f-o),w=c*.46,x=(r-w)*38.;float s=exp(-x*x)*(1.-c)*step(.25,h1(i+floor(t)*1.7));l+=s;a+=normalize(f-o+1e-4)*s;}return vec3(a,l);}
void main(){vec2 p=vW.xz;float far=1./(1.+vD*.06);vec2 r=(vec2(ns(p*vec2(.9,3.1)+T*vec2(.10,.35)),ns(p*vec2(1.2,2.6)-T*vec2(.2,.3)+9.))-.5)*.030;vec3 k=ring(p,1.15)*uRain*far;float rl=k.z;r+=k.xy*.022;
for(int i=0;i<6;i++){vec4 q=uRip[i];if(q.w<=0.)continue;vec2 v=p-q.xy;float d=length(v),w=sin(d*q.z-T*7.)*exp(-d*1.1)*q.w;r+=normalize(v+1e-4)*w*.018;rl+=smoothstep(.55,1.,w)*.8;}
vec2 u=gl_FragCoord.xy/R;vec4 s=texture(tR,clamp(u+r*vec2(.7,1.3)*(.5+1.5*far),.002,.998));vec3 base=uW*(.92+.12*fb(p*vec2(.35,1.2)));float f=pow(1.-clamp(normalize(eye-vW).y,0.,1.),1.6);
vec3 c=s.a>1.5?mix(base,vec3(.94,.935,.90)*mix(vec3(1),vec3(.38,.46,.62),uNight),f*.55):mix(base,s.rgb*vec3(.86,.93,.94),.42+.34*f);float ln=smoothstep(.70,.76,ns(p*vec2(.8,7.)+vec2(T*.25,0)))*smoothstep(.45,.75,ns(p*.35+4.));c=mix(c,c*.80,ln*.6*far*4.*(1.-uIce)*.35);c=mix(c,vec3(.98)*mix(1.,.7,uNight),clamp(rl,0.,1.)*.62);
O=vec4(c,s.a>.5&&s.a<1.5?.4:0.);G=vec4(.5,1.,.5,vD);}`;
const QV='out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0,1);}';
const PF=NOISE+`in vec2 u;out vec4 O;uniform sampler2D tC,tG;uniform vec2 R;uniform float T,uFog,uFs,uRain,uNight,uEdge,uBor,uFade,uSd,uLine,uGl;uniform vec3 uPaper,uMist,uTint;uniform vec4 uMoon;
vec4 C(vec2 p){return texture(tC,p);}vec4 Gx(vec2 p){return texture(tG,p);}
float fogk(float d){return 1.-exp(-max(d-uFs,0.)*uFog);}
void main(){vec2 px=1./R,w=(vec2(ns(u*R*.022),ns(u*R*.022+50.))-.5)*2.;vec2 p=u+w*px*1.9;vec4 g0=Gx(p);
// 四象限 Kuwahara：像颜料积成块面
vec3 best=vec3(0);float bv=1e9,wa=0.;vec3 acc=vec3(0);float rad=g0.w>900.?0.:1.;for(int q=0;q<4;q++){vec2 s=vec2(q%2==0?-1.:1.,q<2?-1.:1.);vec3 a=vec3(0),b=vec3(0);for(int i=0;i<3;i++)for(int j=0;j<3;j++){vec3 c=C(p+s*vec2(i,j)*px*1.7).rgb;a+=c;b+=c*c;}a/=9.;b=abs(b/9.-a*a);float v=b.r+b.g+b.b,k=1./(1.+pow(v*900.,3.));acc+=a*k;wa+=k;}
vec3 c=acc/wa;float a0=C(p).a;
// 勾线
float dk=0.,nk=0.,ne=step(.1,a0)*step(a0,.3);float wd=(1.+.9*ns(u*R*.012+uSd))*uLine;for(int i=0;i<4;i++){vec2 o=(i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(.7,.7):vec2(.7,-.7))*px*wd;vec4 a=Gx(p+o),b=Gx(p-o);float a1=C(p+o).a,a2=C(p-o).a;ne=max(ne,max(step(.1,a1)*step(a1,.3),step(.1,a2)*step(a2,.3)));dk=max(dk,abs(a.w+b.w-2.*g0.w)/(g0.w*.025+.02));nk=max(nk,length(a.xyz-b.xyz));}
float ed=max(smoothstep(.5,1.6,dk),smoothstep(.28,.75,nk)*.72);float dry=smoothstep(.22,.55,ns(u*R*.09)+.25);ed*=dry*uEdge*(1.-fogk(g0.w)*.92)*(1.-mix(.68,.93,uNight)*ne);
if(g0.w>900.)ed=0.;
c=mix(c,c*vec3(.17,.19,.24),clamp(ed,0.,1.)*.80);
vec2 q=u*vec2(R.x/R.y,1.);
vec3 pap=uPaper;vec3 mist=uMist*(.97+.06*fb(q*3.+T*.02));float cl=smoothstep(.45,.75,fb(q*vec2(1.6,4.)+vec2(T*.012,0.)));
if(g0.w>900.){c=mix(pap,uMist,.35+.4*u.y)*(1.-.10*cl*u.y);if(uMoon.w>0.){vec2 m=q-uMoon.xy*vec2(R.x/R.y,1.);float r=length(m)+ (fb(q*9.)-.5)*.004;float disc=smoothstep(uMoon.z,uMoon.z-.004,r);c+=vec3(.95,.86,.62)*exp(-max(r-uMoon.z,0.)*7.)*.42*uMoon.w;c=mix(c,vec3(1.,.965,.86)*(.90+.14*fb(m*22.)),disc*uMoon.w);}}
else{float f=fogk(g0.w);f=clamp(f+(cl-.4)*.22*f,0.,1.);if(a0>.5)f*=.35;c=mix(c,mix(mist,pap,.3),f);}
// 灯晕
if(uGl>0.){vec3 gl=vec3(0);for(int i=0;i<16;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*9.;vec4 s=C(u+vec2(cos(a),sin(a))*r*px);gl+=s.rgb*step(.35,s.a)*step(s.a,1.2);}c+=gl/16.*vec3(1.,.72,.38)*uGl;}
c*=uTint;
// 雨丝
if(uRain>0.){float r=0.;for(int k=0;k<3;k++){float s=1.+float(k)*.7;vec2 v=u*vec2(R.x/R.y,1.)*s*vec2(46.,3.2);v.x+=v.y*.55;v.y+=T*(7.-float(k))+h1(vec2(floor(v.x),float(k)))*17.;vec2 i=floor(v),f=fract(v);float o=h1(i+float(k)*7.);float x=abs(f.x-.2-.6*o);r+=step(.62,o)*smoothstep(.05,.0,x)*smoothstep(0.,.3,f.y)*smoothstep(.62,.3,f.y)*(.5-.12*float(k));}c=mix(c,mix(vec3(.97),vec3(.66,.72,.80),uNight),r*uRain*.75);}
// 宣纸与画边留白
float fi=ns(q*vec2(900.,220.))*.5+ns(q*vec2(180.,760.)+9.)*.5;float gr=fb(q*5.);c*=.965+.05*fi+.03*(gr-.5);c*=1.-.05*smoothstep(.55,.85,fb(q*2.2+30.));
vec2 b=min(u,1.-u)*vec2(R.x/R.y,1.);float bd=min(b.x,b.y)+(fb(q*4.5+uSd*3.)-.5)*.13+(ns(q*60.)-.5)*.012;float k=smoothstep(.0,.050,bd);vec3 pp=pap*(.965+.05*fi);c=mix(pp,c,mix(1.,k,uBor));
c=mix(pp,c,smoothstep(0.,.22,uFade*1.25-fb(q*2.4+uSd)*1.0+.0+uFade*.2));
O=vec4(c,1);}`;
export class Ink{constructor(cv,W,H){this.W=W;this.H=H;const r=this.r=new T.WebGLRenderer({canvas:cv,preserveDrawingBuffer:true,antialias:false});r.setSize(W,H,false);r.autoClear=false;r.outputColorSpace=T.LinearSRGBColorSpace;T.ColorManagement.enabled=false;
const rt=(w,h,n)=>new T.WebGLRenderTarget(w,h,{count:n,type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});this.A=rt(W,H,2);this.B=rt(W/2,H/2,2);this.F=rt(W,H,1);
const U=this.U={T:{value:0},uWind:{value:1},uMir:{value:1},uSnow:{value:0},uRev:{value:2},uNight:{value:0},uAl:{value:1},uL:{value:new T.Vector3(-.5,.8,.5)},tP:{value:null},uLp:{value:Array.from({length:6},()=>new T.Vector3)},uLn:{value:0}};
const mk=o=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,...o});this.mat=mk({});this.smat=mk({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
this.WU={T:U.T,uNight:U.uNight,tR:{value:this.B.textures[0]},R:{value:new T.Vector2(W,H)},uRain:{value:0},uIce:{value:0},uW:{value:new T.Vector3(.60,.72,.70)},eye:{value:new T.Vector3},uRip:{value:Array.from({length:6},()=>new T.Vector4)},uWind:U.uWind};
this.wmat=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:this.WU,vertexShader:VS,fragmentShader:WS,side:T.DoubleSide});
this.PU={tC:{value:this.A.textures[0]},tG:{value:this.A.textures[1]},R:{value:new T.Vector2(W,H)},T:U.T,uFog:{value:.02},uFs:{value:6},uRain:this.WU.uRain,uNight:U.uNight,uEdge:{value:1},uBor:{value:1},uFade:{value:1},uSd:{value:0},uLine:{value:1},uGl:{value:0},uPaper:{value:new T.Vector3(.945,.930,.885)},uMist:{value:new T.Vector3(.86,.885,.87)},uTint:{value:new T.Vector3(1,1,1)},uMoon:{value:new T.Vector4(0,0,0,0)}};
this.ps=new T.Scene;const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const qm=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:this.PU,vertexShader:QV,fragmentShader:PF,depthTest:false}));qm.frustumCulled=false;this.ps.add(qm);this.pc=new T.Camera}
scene(sc,cam,water,to=null){const r=this.r,cc=(t)=>{r.setRenderTarget(t);r.setClearColor(0xeae6da,2);const gl=r.getContext();r.state.buffers.depth.setMask(true);gl.clearBufferfv(gl.COLOR,0,[.92,.91,.87,2]);gl.clearBufferfv(gl.COLOR,1,[.5,1,.5,1000]);gl.clearBufferfi(gl.DEPTH_STENCIL,0,1,0)};this.WU.eye.value.copy(cam.position);
if(water){water.visible=false;sc.scale.y=-1;this.U.uMir.value=-1;cc(this.B);r.render(sc,cam);sc.scale.y=1;this.U.uMir.value=1;water.visible=true}
cc(this.A);r.render(sc,cam);r.setRenderTarget(to);r.render(this.ps,this.pc)}}
// 几何收集器：把一切并进一个网格
export class Geo{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.m=[];this.r=[];this.S=[new T.Matrix4]}
get X(){return this.S[this.S.length-1]}push(m){this.S.push(this.X.clone().multiply(m));return this}pop(){this.S.pop();return this}
at(x,y,z,ry=0,s=1,rx=0,rz=0){return this.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s)))}
add(g,col,m=0,uv=null){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,X=this.X,nm=new T.Matrix3().getNormalMatrix(X),v=new T.Vector3;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(X);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);const a=U?U.getX(i):0,b=U?U.getY(i):0;uv?this.u.push(a*uv[0],b*uv[1]):this.u.push(a,b);this.c.push(...col);this.m.push(m);this.r.push(0,0,0)}return this}
box(x,y,z,w,h,d,col,m=0,ry=0,rx=0,rz=0){this.at(x,y,z,ry,1,rx,rz);this.add(new T.BoxGeometry(w,h,d),col,m);return this.pop()}
cyl(x,y,z,r0,r1,h,col,m=0,s=10,rx=0,rz=0,ry=0){this.at(x,y,z,ry,1,rx,rz);this.add(new T.CylinderGeometry(r1,r0,h,s,1),col,m);return this.pop()}
sph(x,y,z,rx,ry,rz,col,m=0,s=12,e=0){this.at(x,y,z,0,[rx,ry,rz],0,e);this.add(new T.SphereGeometry(1,s,Math.ceil(s*.7)),col,m);return this.pop()}
lathe(pts,col,m=0,s=16,uv=null){return this.add(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),s),col,m,uv)}
seg(a,b,r0,r1,col,m=0,s=5){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length();this.push(new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)));this.add(new T.CylinderGeometry(r1,r0,l,s,1),col,m);return this.pop()}
tri(a,b,c,col,m=0,uv=[[0,0],[1,0],[1,1]]){const X=this.X,V=[a,b,c].map(v=>new T.Vector3(...v).applyMatrix4(X)),n=V[1].clone().sub(V[0]).cross(V[2].clone().sub(V[0])).normalize();V.forEach((v,i)=>{this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.u.push(...uv[i]);this.c.push(...col);this.m.push(m);this.r.push(0,0,0)});return this}
quad(a,b,c,d,col,m=0,uv=[[0,0],[1,0],[1,1],[0,1]]){this.tri(a,b,c,col,m,[uv[0],uv[1],uv[2]]);return this.tri(a,c,d,col,m,[uv[0],uv[2],uv[3]])}
// 公告板：kind 0叶 1团 2五瓣花
puff(x,y,z,s,col,kind=1,sw=1,m=5,op=null){const v=new T.Vector3(x,y,z).applyMatrix4(this.X),r=Math.random(),k=op==null?r:op;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){this.p.push(v.x,v.y,v.z);this.n.push(sw,k,0);this.u.push(kind,r);this.c.push(...col);this.m.push(m);this.r.push(a,b,s)}return this}
geo(){const g=new T.BufferGeometry,f=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(a),k));f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);f('col',this.c,3);f('mt',this.m,1);f('cr',this.r,3);return g}
mesh(ink){const m=new T.Mesh(this.geo(),ink.mat);m.frustumCulled=false;return m}}
