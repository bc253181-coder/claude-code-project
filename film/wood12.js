// 木刻渲染器：明暗 -> 刻痕宽窄。黑是没有刻过的木头，白是刀走过的地方，颜色只留给纸条和灯。
import * as T from './node_modules/three/build/three.module.js';
import{Geo}from'./ink9.js';export{T,Geo};
const NO=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.27+ns(p*4.1+3.)*.15+ns(p*8.3)*.08;}`;
// 刻法 0自动 1布 2纵深 3头发 4平面 5草 7发光 8木板 9天 10横刻 11斜刻
export const M={A:0,CL:1,PZ:2,HR:3,FL:4,GR:5,EM:7,BD:8,SKY:9,HZ:10,DG:11};
const VS=`in vec3 col;in float mt;in vec3 cr;uniform float T,uWind;out vec3 vP,vN,vQ,vC,vW;out vec2 vU;flat out float vM,vI;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vP=position;vQ=normal;vC=col;vI=0.;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;vI=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*43758.5);
#endif
#ifdef USE_INSTANCING_COLOR
vC.x*=instanceColor.x;vC.z*=instanceColor.y;vC.y*=instanceColor.z;
#endif
vec4 w=modelMatrix*p;if(abs(mt-5.)<.5){float h=position.y*position.y;w.x+=h*uWind*(sin(T*2.1+w.x*.8+w.z*.6)+.6*sin(T*5.3+w.x*2.7+vI*9.));w.z+=h*uWind*.4*sin(T*3.1+w.z);}
vN=normalize(mat3(modelMatrix)*n);vU=uv;vM=mt;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const LT=`uniform vec3 uL,eye;uniform float uKey,uAmb,uRim,uFog,uFs,uFogL,uShOn;uniform mat4 uSM;uniform sampler2D tS;uniform vec4 uLp[4];uniform float uLn;uniform vec4 uDk;uniform vec2 R;
float shd(vec3 W,vec3 n){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(W+n*.02,1.);vec3 p=q.xyz/q.w*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 1.;float s=0.;for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)-.5;s+=step(p.z-.0012,texture(tS,p.xy+o/2048.).r);}return s*.25;}
float lit(vec3 W,vec3 n,float a){float d=max(dot(n,normalize(uL)),0.);float L=uAmb*(.75+.25*n.y)+uKey*d*shd(W,n);for(int i=0;i<4;i++){if(float(i)>=uLn)break;vec3 l=uLp[i].xyz-W;float r=dot(l,l);L+=uLp[i].w*(.25+.75*max(dot(n,normalize(l)),0.))/(1.+r);}return L*a;}
float dark(){vec2 q=gl_FragCoord.xy/R;return mix(1.,smoothstep(uDk.x,uDk.y,q.y),uDk.z)*mix(1.,smoothstep(uDk.w,uDk.w-.35,abs(q.x-.5)*2.),step(.001,uDk.w));}`;
const PAL=`const vec3 INK=vec3(.058,.052,.050),PAP=vec3(.925,.892,.828);uniform float uCol;vec3 pal(float k){vec3 c=k<1.5?vec3(.965,.765,.185):k<2.5?vec3(.925,.485,.525):k<3.5?vec3(.510,.755,.640):k<4.5?vec3(.500,.690,.835):vec3(.945,.590,.270);return mix(PAP,c,uCol);}`;
const FS=NO+LT+PAL+`in vec3 vP,vN,vQ,vC,vW;in vec2 vU;flat in float vM,vI;layout(location=0)out vec4 O;layout(location=1)out vec4 G;uniform float T,uPx,uBoil,uCv;uniform vec4 uSky,uMo;uniform float uEv[48];float bo;
bool m(float k){return abs(vM-k)<.5;}
float tp(float i,float a,float S,float f0){float x=a/(S*22.)+h1(vec2(i,f0))*17.;float j=floor(x),f=x-j,r=h1(vec2(i*1.7+f0,j+bo));return smoothstep(0.,.14,f)*smoothstep(1.,.58+.25*r,f)*(.72+.56*r);}
float cut(float s,float a,float L,float w,float ds){ds=max(ds,1e-6);float lv=log2(ds*uPx*w),fl=floor(lv),fr=lv-fl,S=exp2(fl);
s+=(ns(vec2(a/(S*11.),s/(S*6.))+bo*vec2(3.7,1.3))-.5)*S*.85;float u=s/S,k=floor(u*.5+.5),de=abs(u-2.*k),od=1.-de,ko=floor(u*.5);
float fu=smoothstep(.40,.80,L),te=mix(tp(2.*k,a,S,fl),1.,fu),to=mix(tp(2.*ko+1.,a,S,fl),1.,fu);L=smoothstep(.015,1.,L);
float he=L*(.5+.5*fr)*te*1.05,ho=.5*L*(1.-fr)*to*1.05,aw=ds/S*.75;
return max(smoothstep(he+aw,he-aw,de)*smoothstep(0.,aw*1.6,he),smoothstep(ho+aw,ho-aw,od)*smoothstep(0.,aw*1.6,ho));}
void main(){bo=m(9.)?floor(uBoil*.5):uBoil;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 V=normalize(eye-vW),P=vP,q=vQ;float a=vC.x,D=length(eye-vW),L,v,s,al,w=1.;
float th=atan(P.x,P.z);
if(m(9.)){vec2 p=gl_FragCoord.xy/R*vec2(R.x/R.y,1.),mo=uMo.xy*vec2(R.x/R.y,1.);float d=length(p-mo),an=atan(p.y-mo.y,p.x-mo.x);
 if(uSky.x>2.5){float h=clamp(d/1.9,0.,1.)*46.9;int i=int(h);float e=mix(uEv[i],uEv[i+1],fract(h));L=uSky.y+uSky.z*e*(1.-.42*clamp(d,0.,1.));s=d;al=an*d;}
 else if(uSky.x<.5){L=uSky.y+uSky.z*exp(-max(d-uMo.z,0.)*uSky.w);s=d;al=an*d;if(d<uMo.z){L=.97-.35*smoothstep(.45,.75,fb((p-mo)*26.+3.));}}
 else if(uSky.x<1.5){L=uSky.y+uSky.z*pow(1.-gl_FragCoord.y/R.y,uSky.w);s=p.y+.02*sin(p.x*5.);al=p.x;}
 else{L=uSky.y+uSky.z*exp(-max(d-uMo.z,0.)*uSky.w)*(.72+.28*sin(an*46.+sin(an*17.)*2.));s=an*.6;al=d*.6;if(d<uMo.z)L=1.;}
 L*=dark();L=mix(L,1.2,uCv);v=cut(s,al,L,1.15,uSky.x>1.5&&uSky.x<2.5?max(.6/(d*R.y),1e-5):1./R.y);O=vec4(mix(INK,PAP,v),0.);G=vec4(.5,.5,1.,1000.);return;}
if(m(1.)||m(3.)){vec3 t=normalize(cross(vec3(0,1,0),n)+1e-4);float fo=m(1.)?sin(th*9.+P.y*2.2+vI*6.)*.5+sin(th*21.+P.y*5.+vI*3.)*.25:sin(th*34.+P.y*3.)*.35;n=normalize(n+t*fo*(m(1.)?.42:.25));}
L=lit(vW,n,a);if(m(3.)){vec3 h=normalize(normalize(uL)+V);L+=uKey*.42*pow(max(1.-abs(n.y-h.y+.05+.06*sin(th*40.)),0.),14.)*step(0.,dot(n,uL)+.35)*shd(vW,n);}
L+=uRim*pow(1.-clamp(dot(n,V),0.,1.),2.6)*(m(1.)||m(3.)||m(4.)?1.:.0)*(.4+.6*max(dot(n,normalize(uL)*vec3(1,1,-1)),0.));
if(vC.z>0.)L=vC.z;
if(m(1.)){s=th*.21+P.y*.035*sin(P.y*3.+vI*6.);al=P.y;}else if(m(3.)){s=th*.12+.012*sin(P.y*9.);al=P.y;w=.72;}
else if(m(2.)){s=P.x;al=P.z;}else if(m(8.)){s=P.x+P.z;al=P.y;}else if(m(10.)){s=P.y;al=P.x+P.z;}else if(m(11.)){s=(P.x+P.z)*.7+P.y*.7;al=(P.x+P.z)*.7-P.y*.7;}
else if(abs(q.y)>.7){s=P.z;al=P.x;}else{s=P.y+.0*P.x;al=P.x+P.z;}
float f=1.-exp(-max(D-uFs,0.)*uFog);L=mix(L,uFogL,f);L*=dark();L=mix(L,1.25,uCv);
float ds=length(vec2(dFdx(s),dFdy(s)));if(m(1.)||m(3.))ds=min(ds,.02);
if(m(4.)||m(5.))v=smoothstep(.40,.46,L+(m(5.)?(vI-.5)*.25:0.));else if(m(7.))v=smoothstep(.1,.5,L);else v=cut(s,al,L,w,ds);
vec3 hi=vC.y>.5?pal(vC.y):PAP;O=vec4(mix(INK,hi,v),1.);G=vec4(n*.5+.5,D);}`;
const NVS=`in vec4 iP,iR;in float iT;uniform float T,uWind;out vec2 vU;out vec3 vW,vN;flat out vec2 vA;out float vS;
void main(){float k=clamp((T-iT)/.22,0.,1.);k=k*k*(3.-2.*k);float c=cos(iR.x),s=sin(iR.x);vec2 q=position.xy*iP.w*mix(1.35,1.,k);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);float b=(.5-position.y);float fl=b*b*iP.w*(.16+uWind*.22*(1.+sin(T*3.+iP.x*1.7+iP.y*2.3+iR.w*6.)))+(1.-k)*.12;vec3 p=vec3(iP.x+q.x,iP.y+q.y,iP.z+fl);if(T<iT)p=vec3(0,-99,0);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(0,-.25*b,1.));vU=position.xy+.5;vA=iR.yz;vS=b;gl_Position=projectionMatrix*viewMatrix*w;}`;
const NFS=NO+LT+PAL+`in vec2 vU;in vec3 vW,vN;flat in vec2 vA;in float vS;layout(location=0)out vec4 O;layout(location=1)out vec4 G;uniform sampler2D tN;uniform float uNL,uCv;
void main(){vec2 c=vec2(mod(vA.x,4.),floor(vA.x/4.));vec2 u=(c+clamp(vU,.01,.99))/4.;float t=textureGrad(tN,vec2(u.x,1.-(1.-vU.y+c.y)/4.),dFdx(vU)/4.,dFdy(vU)/4.).r;float L=(lit(vW,normalize(vN),1.)+uNL)*dark();float D=length(eye-vW);L=mix(L,uFogL,1.-exp(-max(D-uFs,0.)*uFog));
vec2 e=min(vU,1.-vU);float r=smoothstep(.0,.012+.4*fwidth(vU.x),min(e.x,e.y));float ht=step(.5,fract((vU.x*.7-vU.y*.7)*14.+ns(vU*9.)*.6)-.18);float v=L>.62?1.:L>.30?mix(ht,1.,smoothstep(.30,.62,L)):ht*step(.12,L);v*=mix(.3,1.,r);
O=vec4(mix(INK,mix(pal(vA.y),INK,t*.95),max(v,uCv)),1.);G=vec4(.5,.5,1.,D);}`;
const QV='out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0,1);}';
const PF=NO+`in vec2 u;out vec4 O;uniform sampler2D tC,tG,tT;uniform vec2 R,uShk;uniform float T,uBoil,uFade,uEdge,uWh,uRain,uSnow,uSm;const vec3 INK=vec3(.058,.052,.050),PAP=vec3(.925,.892,.828);
void main(){vec2 px=1./R,p=u*R;vec2 j=(vec2(ns(p*.33+uBoil*7.),ns(p*.33+50.+uBoil*5.))-.5)*1.9+(vec2(ns(p*.08),ns(p*.08+9.))-.5)*1.2;vec2 q=u+(j+uShk)*px;vec3 c=texture(tC,q).rgb;float d=texture(tG,q).w;
float e=0.,far=0.;for(int i=0;i<4;i++){vec2 o=(i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))*px*1.6;float b=texture(tG,q+o).w;e=max(e,(b-d)/(min(d,60.)*.06+.05));}
float lm=dot(c,vec3(.33));float br=smoothstep(.30,.50,ns(p*.035+3.)+.12);e=smoothstep(.8,1.8,e)*uEdge*br;c=mix(c,lm<.4?PAP:INK,e*(lm<.4?.85:.9)*step(d,900.));
if(uRain>0.){vec2 v=u*vec2(R.x/R.y,1.)*vec2(60.,3.);v.x+=v.y*.8;v.y+=T*7.;v.y+=h1(vec2(floor(v.x),2.))*17.;vec2 i=floor(v),f=fract(v);float o=h1(i);c=mix(c,PAP,step(1.-.42*uRain,o)*smoothstep(.10,.05,abs(f.x-.5))*smoothstep(0.,.1,f.y)*smoothstep(.55,.4,f.y));}
if(uSnow>0.){for(int k=0;k<3;k++){float s=9.+float(k)*7.;vec2 v=u*vec2(R.x/R.y,1.)*s+vec2(sin(T*.9+float(k))*.4,T*(1.6-.2*float(k)));vec2 i=floor(v),f=fract(v)-.5;float o=h1(i+float(k)*3.);c=mix(c,PAP,step(1.-.5*uSnow,o)*smoothstep(.13,.09,length(f-(vec2(o,h1(i+4.))-.5)*.6)));}}
vec2 vg=u-.5;c*=1.-.32*smoothstep(.35,.78,length(vg*vec2(1.05,1.)))*(1.-uWh);vec3 t=texture(tT,u+j*px*mix(1.15,.42,texture(tT,u).a<.5?0.:smoothstep(.0,.01,uSm))).rgb;c=mix(c,INK,t.b);c=mix(c,PAP,smoothstep(.35-.12*uSm,.65-.14*uSm,t.r));c=mix(c,INK,smoothstep(.35,.65,t.g));
c=mix(c,PAP,uWh);
// 木纹、墨色不匀、纸纤维
float k=smoothstep(.12,.5,dot(c,vec3(.33)));float g=ns(vec2(p.x*.0035+ns(vec2(p.x*.004,p.y*.01))*1.4,p.y*.16));float g2=ns(vec2(p.x*.02,p.y*.9));vec3 bk=c+(smoothstep(.58,.95,g)*.050+smoothstep(.72,1.,g2)*.030)*vec3(1.,.93,.86);bk=mix(bk,PAP*.75,step(.9965,h1(floor(p*.5)*1.371+fract(p.y*.0713)*31.))*.5*step(.5,ns(p*.01)));
vec3 wh=c*(.965+.05*ns(p*vec2(.9,.22))*1.+.03*(fb(p*.006)-.5));wh=mix(wh,INK,step(.9985,h1(floor(p*.5)+9.))*.5);c=mix(bk,wh,k);
c=mix(INK*.55,c,uFade);O=vec4(c,1);}`;
export class Wood{constructor(cv,W,H){this.W=W;this.H=H;const r=this.r=new T.WebGLRenderer({canvas:cv,preserveDrawingBuffer:true,antialias:false});r.setSize(W,H,false);r.autoClear=false;r.outputColorSpace=T.LinearSRGBColorSpace;T.ColorManagement.enabled=false;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),V4=()=>new T.Vector4;this.A=new T.WebGLRenderTarget(W,H,{count:2,type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:4});this.S=new T.WebGLRenderTarget(2048,2048,{type:T.FloatType,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
const v=x=>({value:x});const U=this.U={T:v(0),uWind:v(1),uL:v(V(-.5,.8,.5)),eye:v(V()),uKey:v(1),uAmb:v(.05),uRim:v(0),uFog:v(0),uFs:v(10),uFogL:v(0),uShOn:v(1),uSM:v(new T.Matrix4),tS:v(this.S.texture),uLp:v([V4(),V4(),V4(),V4()]),uLn:v(0),uDk:v(V4()),R:v(new T.Vector2(W,H)),uCol:v(1),uPx:v(10),uBoil:v(0),uCv:v(0),uSky:v(V4()),uMo:v(V4()),tN:v(null),uNL:v(.2),uEv:v(new Array(48).fill(0))};
const mk=(a,b,o={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:a,fragmentShader:b,side:T.DoubleSide,...o});this.mat=mk(VS,FS);this.nmat=mk(NVS,NFS);this.dmat=mk(VS,'out vec4 O;void main(){O=vec4(gl_FragCoord.z);}');
this.lc=new T.OrthographicCamera(-1,1,1,-1,.1,100);
this.tc=document.createElement('canvas');this.tc.width=W;this.tc.height=H;this.g=this.tc.getContext('2d',{willReadFrequently:false});this.tt=new T.CanvasTexture(this.tc);this.tt.minFilter=T.LinearFilter;this.tt.generateMipmaps=false;
this.PU={tC:v(this.A.textures[0]),tG:v(this.A.textures[1]),tT:v(this.tt),R:U.R,T:U.T,uBoil:U.uBoil,uFade:v(1),uEdge:v(1),uWh:v(0),uShk:v(new T.Vector2),uRain:v(0),uSnow:v(0),uSm:v(0)};
this.ps=new T.Scene;const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const qm=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:this.PU,vertexShader:QV,fragmentShader:PF,depthTest:false}));qm.frustumCulled=false;this.ps.add(qm);this.pc=new T.Camera}
draw(sc,cam,sh){const r=this.r,U=this.U;U.eye.value.copy(cam.position);const cl=(t,d)=>{r.setRenderTarget(t);const gl=r.getContext();r.state.buffers.depth.setMask(true);r.state.buffers.color.setMask(true);gl.clearBufferfv(gl.COLOR,0,[d,d*.9,d*.86,1]);if(t===this.A)gl.clearBufferfv(gl.COLOR,1,[.5,.5,1,1000]);gl.clearBufferfi(gl.DEPTH_STENCIL,0,1,0)};
if(sc){if(sh){const c=this.lc,s=sh.s,l=U.uL.value.clone().normalize();c.left=c.bottom=-s;c.right=c.top=s;c.near=.1;c.far=sh.f||s*6;c.position.set(...sh.c).addScaledVector(l,c.far*.5);c.up.set(0,Math.abs(l.y)>.98?0:1,Math.abs(l.y)>.98?1:0);c.lookAt(...sh.c);c.updateMatrixWorld();c.updateProjectionMatrix();U.uSM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);U.uShOn.value=1;cl(this.S,1);const hid=[];sc.traverse(o=>{if((o.nosh||o.isNote)&&o.visible){o.visible=false;hid.push(o)}});sc.overrideMaterial=this.dmat;U.tS.value=null;r.render(sc,c);U.tS.value=this.S.texture;sc.overrideMaterial=null;hid.forEach(o=>o.visible=true)}else U.uShOn.value=0;
cl(this.A,.058);r.render(sc,cam)}else{cl(this.A,.058);r.render(this.es||(this.es=new T.Scene),cam)}
this.tt.needsUpdate=true;r.setRenderTarget(null);r.render(this.ps,this.pc)}}
