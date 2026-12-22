const W=2560,H=1440;let gl,x,o,M,S,PS,PG,PC,PP,PR,sm,fb,ATL,ib,vaP,st0;
const st=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
const RED=[.875,.325,.165],TEAL=[.055,.365,.40],PAPER='#f1e8d8',INK='#23201c';
const CO=['#e8b23a','#2f8f83','#e8765a','#8d7bb8','#3f6b3a','#f4ead6','#27405f','#e9a0ab','#b5562c','#7fb4d6','#c9cf6a','#5b2e45','#d7452f','#9fc7b2','#f0c9a0','#4a4a48'].map(h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,1)));
const HA=['#1d1916','#2a1d15','#4a2f1d','#8a6a45','#b9b4ac','#e6e1d8','#7b3b22','#1a1a22'].map(h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255));
const V3='#version 300 es\nprecision highp float;';
const CAM='uniform vec4 V;uniform float RO,SZ;vec4 pj(vec2 w){w-=V.xy;float c=cos(RO),s=sin(RO);w=vec2(c*w.x-s*w.y,s*w.x+c*w.y);return vec4(w.x/V.z*2.,w.y/V.z*2.*16./9.,0,1);}';
const IN='layout(location=0)in vec2 q;layout(location=1)in vec4 P;layout(location=2)in vec4 E;layout(location=3)in vec3 c1;layout(location=4)in vec3 c2;layout(location=5)in vec3 c3;';
// 影子：站立的人的侧影，按太阳方向拉长
const VSH=V3+CAM+IN+`uniform vec2 D;uniform float L;out vec2 u;out float ty,ph,a;void main(){float w=1.75;u=vec2(q.x*w,(q.y*.5+.5)*3.2-.12);vec2 n=vec2(-D.y,D.x);gl_Position=pj(P.xy+(n*u.x+D*u.y*L)*SZ);ty=E.x;ph=P.w;a=E.z;}`;
const SDF=`float cp(vec2 p,vec2 a,vec2 b,float r,float s){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float bxx(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float ell(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
bool T(float t,float k){return abs(t-k)<.5;}`;
const FSH=V3+SDF+`in vec2 u;in float ty,ph,a;out vec4 O;uniform float px;
float man(vec2 p,float w){float d=length((p-vec2(0,1.6))*vec2(1.1,.92))-.115;d=min(d,cp(p,vec2(0,1.33),vec2(0,.92),.175,.145));d=min(d,cp(p,vec2(0,1.4),vec2(0,1.52),.07,.05));d=min(d,cp(p,vec2(.05,.9),vec2(.07+.2*w,.04),.085,.05));d=min(d,cp(p,vec2(-.05,.9),vec2(-.07-.2*w,.04),.085,.05));d=min(d,cp(p,vec2(.17,1.38),vec2(.24-.12*w,.86),.05,.04));return min(d,cp(p,vec2(-.17,1.38),vec2(-.24-.12*w,.86),.05,.04));}
void main(){float w=sin(ph);vec2 p=u;float d=man(p,w);
if(T(ty,1.))d=min(d,min(ell(p-vec2(0,1.66),vec2(.27,.045)),bxx(p-vec2(0,1.72),vec2(.12,.06))));
if(T(ty,2.))d=min(d,cp(p,vec2(0,1.6),vec2(.09,1.28),.12,.05));
if(T(ty,3.)){vec2 k=p-vec2(.1,1.95);d=min(d,max(length(k*vec2(.62,1.))-.40,-k.y));d=min(d,cp(p,vec2(.1,1.95),vec2(.16,1.15),.014,.014));}
if(T(ty,4.)){vec2 k=(p-vec2(.52,0))/.62;d=min(d,man(k,-w)*.62);d=min(d,cp(p,vec2(.24,.9),vec2(.42,.78),.035,.03));}
if(T(ty,5.)){d=min(d,bxx(p-vec2(-.5,.36),vec2(.17,.27)));d=min(d,cp(p,vec2(-.26,.86),vec2(-.46,.62),.02,.015));}
if(T(ty,6.))d=min(d,max(abs(p.x)-mix(.36,.1,clamp((p.y-.42)/.7,0.,1.)),max(.42-p.y,p.y-1.1)));
if(T(ty,7.)){d=min(d,cp(p,vec2(.24,.88),vec2(.36,.0),.017,.014));}
if(T(ty,8.)){vec2 k=p-vec2(-.95,0);d=min(d,min(cp(k,vec2(-.2,.36),vec2(.17,.36),.10,.10),min(length(k-vec2(.32,.5))-.09,cp(k,vec2(-.27,.4),vec2(-.4,.6),.03,.015))));d=min(d,min(cp(k,vec2(-.2,.3),vec2(-.2-.07*w,.02),.032,.025),cp(k,vec2(.16,.3),vec2(.16+.07*w,.02),.032,.025)));d=min(d,cp(p,vec2(-.68,.5),vec2(-.25,.86),.008,.008));}
if(T(ty,9.)){d=min(d,length((p-vec2(.45,2.55))*vec2(1.12,1.))-.23);d=min(d,cp(p,vec2(.45,2.3),vec2(.25,.95),.008,.008));}
if(T(ty,10.))d=min(d,cp(p,vec2(0,1.6),vec2(0,1.36),.145,.17));
float s=px+.012+.02*max(u.y,0.);O=vec4(smoothstep(s,-s,d)*a);}`;
const FSQ=V3+`in vec2 u;in float ty,ph,a;out vec4 O;void main(){O=vec4(a);}`;
const VCS=V3+CAM+IN+`uniform vec2 D;uniform float L;out vec2 u;out float ty,ph,a;void main(){float c=cos(E.y),s=sin(E.y);vec2 v=mat2(c,s,-s,c)*q*c1.x*.5;gl_Position=pj(P.xy+D*2.05*L*c1.y+v);a=c1.z;}`;
// 俯视的人
const VPP=V3+CAM+IN+`out vec2 u;out float ty,ph,a;flat out vec3 a1,a2,a3;void main(){float R=1.45;u=q*R;float c=cos(P.z-1.5708),s=sin(P.z-1.5708);gl_Position=pj(P.xy+mat2(c,s,-s,c)*u*SZ);ty=E.x;ph=P.w;a=E.w;a1=c1;a2=c2;a3=c3;}`;
const FPP=V3+SDF+`in vec2 u;in float ty,ph,a;flat in vec3 a1,a2,a3;out vec4 O;uniform float px;vec4 C;
void ov(float d,vec3 c){float k=smoothstep(px,-px,d);C=vec4(mix(C.rgb,c,k),max(C.a,k));}
void man(vec2 p,float w,float k,vec3 c,vec3 h){float z=px;ov(ell(p-vec2(.1,.02+.27*w),vec2(.055,.13))*k,vec3(.13,.11,.1));ov(ell(p-vec2(-.1,.02-.27*w),vec2(.055,.13))*k,vec3(.13,.11,.1));
ov(cp(p,vec2(.23,0),vec2(.26,-.2*w+.05),.065,.05)*k,c*.86);ov(cp(p,vec2(-.23,0),vec2(-.26,.2*w+.05),.065,.05)*k,c*.86);float d=cp(p,vec2(-.155,0),vec2(.155,0),.135,.135);ov(d*k,c*(1.02-.9*max(-.05,dot(p,vec2(.25,.25)))));ov((length(p-vec2(0,.035))-.118)*k,h*(1.+1.2*(p.y-p.x)));}
void main(){C=vec4(0);float w=sin(ph);vec2 p=u;
if(T(ty,6.))ov(length(p)-.33,a1*.88);
if(T(ty,8.)){vec2 k=p-vec2(-.85,.35);ov(cp(p,vec2(-.7,.3),vec2(-.27,.05),.008,.008),vec3(.2));ov(cp(k,vec2(0,-.24),vec2(0,.16),.09,.1),a3);ov(length(k-vec2(0,.32))-.085,a3*.85);ov(cp(k,vec2(0,-.3),vec2(.06*sin(ph*3.),-.5),.03,.012),a3);}
if(T(ty,4.))man((p-vec2(.52,-.02))/.68,-w,.68,a3,a2);
if(T(ty,5.)){ov(cp(p,vec2(-.27,0),vec2(-.42,-.3),.016,.016),vec3(.2));ov(bxx(p-vec2(-.44,-.45),vec2(.17,.12))-.02,a3);ov(bxx(p-vec2(-.44,-.45),vec2(.17,.012)),a3*.7);}
if(T(ty,7.))ov(cp(p,vec2(.28,.05),vec2(.33,.3),.014,.014),vec3(.35,.22,.12));
man(p,w,1.,a1,a2);
if(T(ty,2.))ov(cp(p,vec2(0,-.03),vec2(.02,-.2),.09,.04),a2*.9);
if(T(ty,10.)){ov(ell(p-vec2(0,-.02),vec2(.17,.2)),a3);ov(ell(p-vec2(0,.05),vec2(.10,.10)),a3*1.08);}
if(T(ty,1.)){ov(length(p-vec2(0,.03))-.265,a3);ov(abs(length(p-vec2(0,.03))-.135)-.016,a3*.55);ov(length(p-vec2(0,.03))-.115,a3*1.07);}
if(T(ty,9.)){ov(cp(p,vec2(.27,.05),vec2(.5,.45),.006,.006),vec3(.25));ov(length(p-vec2(.55,.52))-.23,a3);ov(length(p-vec2(.48,.60))-.05,min(a3*1.5+.1,1.));}
if(T(ty,3.)){vec2 k=p-vec2(.08,.08);float an=atan(k.y,k.x),r=length(k),ed=.60-.035*abs(sin(an*4.));ov(r-ed,mix(a3,a3*.82,step(.5,fract(an/6.2832*4.+.0625))));ov(abs(sin(an*4.))*r-.006,a3*.65);ov(r-.022,vec3(.15));}
O=vec4(C.rgb,1.)*C.a*a;}`;
// 牌子  c1=(尺寸,高度系数,影子a) c2=色 c3=(图集号,字a,透明)
const VCC=V3+CAM+IN+`out vec2 u;flat out vec3 a2,a3;void main(){float c=cos(E.y),s=sin(E.y);u=q;gl_Position=pj(P.xy+mat2(c,s,-s,c)*q*c1.x*.5);a2=c2;a3=c3;}`;
const FCC=V3+`in vec2 u;flat in vec3 a2,a3;out vec4 O;uniform sampler2D A;void main(){vec2 t=u*.5+.5;t.y=1.-t.y;float k=a3.x;vec4 g=texture(A,vec2((t.x+k)/8.,t.y));vec3 c=mix(a2,vec3(.97,.93,.86),g.r*a3.y);float e=max(abs(u.x),abs(u.y));c*=1.-.10*smoothstep(.90,1.,e)*a3.y;O=vec4(c,1.)*a3.z;}`;
const VSG=V3+'layout(location=0)in vec2 q;out vec2 u;void main(){u=q;gl_Position=vec4(q,0,1);}';
// 地面 + 影子
const FSG=V3+`in vec2 u;out vec4 O;uniform vec4 V;uniform float RO,Z,T,SK;uniform vec4 RG[6];uniform vec3 SC;uniform vec3 GC;uniform sampler2D A;uniform int mode;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 s=u*.5+.5;if(mode==1){float m=texture(A,s).r;O=vec4(vec3(.17,.13,.20)*.0,m*.62);O=vec4(vec3(.13,.10,.17)*O.a,O.a);return;}
vec2 w=u*vec2(V.z,V.z*9./16.)*.5;float c=cos(-RO),n=sin(-RO);w=vec2(c*w.x-n*w.y,n*w.x+c*w.y)+V.xy;vec3 g=GC*(.955+.045*ns(w*9./V.z*2.)+.03*ns(w*30./V.z)+.02*ns(w*110./V.z));g*=.985+.03*h1(floor(gl_FragCoord.xy));
float px=V.z/2560.;float lx=w.x+(ns(vec2(w.y*.5,3.))-.5)*.10;float lw=max(.055,px*1.1);float ln=smoothstep(lw+px,lw-px,abs(lx))*(.72+.28*ns(w*vec2(9.,5.)));g=mix(g,vec3(.16,.14,.13),ln*.9);
O=vec4(g,1);}`;
const FRG=V3+`in vec2 u;out vec4 O;uniform vec4 V;uniform vec4 RG[6];uniform vec3 SC;void main(){vec2 w=u*vec2(V.z,V.z*9./16.)*.5+V.xy;float px=V.z/2560.;float a=0.;for(int i=0;i<6;i++){float d=abs(length(w)-RG[i].x)-RG[i].y;a=max(a,smoothstep(px,-px,d)*RG[i].z);}vec3 c=vec3(.09,.08,.09);
vec2 b=abs(w)-vec2(1.7,3.2)*SC.x;float bd=length(max(b,0.))+min(max(b.x,b.y),0.)-.35*SC.x;float s=smoothstep(px,-px,bd)*step(.01,SC.x);vec2 b2=abs(w)-vec2(1.5,2.95)*SC.x;float in_=smoothstep(px,-px,max(b2.x,b2.y));vec3 sc=mix(vec3(.07),vec3(.98,.95,.88)*(.55+.45*SC.y),in_);O=vec4(mix(c,sc,s),1.)*max(a,s);}`;
const LB=['他们','国籍','种族','地域','听说','那种人','都一样','他们'];
const TY=[0,0,1,2,3,4,5,6,7,8,9,10,0,2,6,1];
let seed=11;const rn=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pr=(v,f)=>{const S=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(h));return h},p=gl.createProgram();gl.attachShader(p,S(gl.VERTEX_SHADER,v));gl.attachShader(p,S(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.log(gl.getProgramInfoLog(p));p.u={};return p};
const U=(p,n,...v)=>{const l=p.u[n]??(p.u[n]=gl.getUniformLocation(p,n));gl['uniform'+v.length+'f'](l,...v)};
const FL=17;let bufP,bufC,datP,datC;
function mkva(b){const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);let of=0;[4,4,3,3,3].forEach((n,i)=>{gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,n,gl.FLOAT,false,FL*4,of);gl.vertexAttribDivisor(i+1,1);of+=n*4});return v}
let at_=[],caps=[],caps_s={};
const CAPT=[['左撇子','Left-handed'],['今天生日','Birthday today'],['想家了','Homesick'],['唱歌跑调','Sings off-key'],['总是迟到','Always late'],['刚失恋','Just heartbroken'],['第一次出远门','First time abroad'],['不吃香菜','Hates cilantro'],['昨晚没睡好','Slept badly'],['在学吉他','Learning guitar'],['爱下雨天','Loves the rain'],['想养一只猫','Wants a cat'],['相信星座','Believes in horoscopes'],['刚当上爸爸','Just became a dad']];
async function init(){for(const f of['900 40px S','900 40px SL','900 40px N','900 40px NL','500 40px N','500 40px NL'])await document.fonts.load(f,'它2');M=await(await fetch('sim7.json')).json();S=new Int16Array(await(await fetch('sim7.bin')).arrayBuffer());
o=document.getElementById('o');x=o.getContext('2d');gl=document.getElementById('g').getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,premultipliedAlpha:true,alpha:false});
PS=pr(VSH,FSH);PC=pr(VCS,FSQ);PP=pr(VPP,FPP);PR=pr(VCC,FCC);PG=pr(VSG,FSG);sm=pr(VSG,FRG);
ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
bufP=gl.createBuffer();bufC=gl.createBuffer();datP=new Float32Array(M.N*FL);datC=new Float32Array(M.N*FL);bufP.v=mkva(bufP);bufC.v=mkva(bufC);
const a=document.createElement('canvas');a.width=2048;a.height=256;const c=a.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,2048,256);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';LB.forEach((w,i)=>{c.font=`900 ${w.length>2?74:100}px SL,S`;c.fillText(w,i*256+128,134)});
ATL=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ATL);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
for(let k=0;k<M.N;k++){const cc=CO[rn()*CO.length|0];let ac=CO[rn()*CO.length|0];at_.push({ty:TY[rn()*TY.length|0],c:cc,h:HA[rn()*HA.length|0],a:ac,j:rn(),l:rn(),dx:(rn()-.5)*1.3,dy:(rn()-.5)*1.3,r:(rn()-.5)*2.4})}
Object.assign(at_[M.A],{ty:1,c:CO[0],h:HA[1],a:CO[5],l:0});Object.assign(at_[M.B],{ty:8,c:CO[6],h:HA[0],a:[.78,.55,.33],l:0});
// 小字：挑选近景里、彼此分得开的人
const T0=56.2,cam=camera(T0);const used=[];const cand=[];for(let k=0;k<M.N;k++){if(k==M.A||k==M.B||M.TR[k]>T0-1.6)continue;const p=pos(k,T0),d=[(p[0]-cam[0])/cam[2]*W,(p[1]-cam[1])/cam[2]*W];if(Math.abs(d[0])>1050||d[1]<-330||d[1]>560)continue;cand.push([k,d])}
cand.sort((a,b)=>at_[a[0]].j-at_[b[0]].j);for(const[k,d]of cand){if(caps.length>=CAPT.length)break;if(used.every(u=>Math.hypot((u[0]-d[0])*.55,(u[1]-d[1])*1.35)>215)){used.push(d);caps.push([k,...CAPT[caps.length]])}}
const rc=(k,zh,en,t)=>{const c=camera(t),q=pos(k,t),X0=W/2+(q[0]-c[0])/c[2]*W,Y0=H/2-(q[1]-c[1])/c[2]*W;const bw=Math.max(zh.length*49,en.length*15)+40,sx=caps_s[k];return[X0+sx*44+(sx<0?-bw:0),Y0-96,bw]};
caps.forEach(([k])=>{const c=camera(T0),q=pos(k,T0);caps_s[k]=W/2+(q[0]-c[0])/c[2]*W>W-380?-1:1});
caps.forEach((c,i)=>{c[3]=58.4;for(let t=54.4+i*.14;t<58.4;t+=.1){const a=rc(c[0],c[1],c[2],t);let hit=false;for(let j=0;j<i;j++){if(caps[j][3]<t-.1)continue;const b=rc(caps[j][0],caps[j][1],caps[j][2],t);if(a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&Math.abs(a[1]-b[1])<104)hit=true}if(hit){c[3]=t-.3;break}}});
return[caps.map(c=>+c[3].toFixed(1)).join(' '),M.F,'caps',caps.length,cand.length]}
let FS=null;function finset(){FS=new Set([M.A,M.B]);const pts=[pos(M.A,76),pos(M.B,76)],cx=1.5,cy=-2.55,w=13;const c=[];for(let k=0;k<M.N;k++){if(k==M.A||k==M.B)continue;const p=pos(k,76),q=pos(k,72.5),z=pos(k,81);if(Math.abs(p[0]-cx)>w*.5+4||Math.abs(p[1]-cy)>w*.29+4.5)continue;let bad=false;for(const e of[p,q,z])for(let v=0;v<=5.4;v+=.4){const X=(e[0]+.523*v-cx)/w*W+W/2,Y=H/2-(e[1]-.852*v-cy)/w*W;if(X<1330&&X>40&&Y>830&&Y<1420)bad=true}if(!bad)c.push([k,p,at_[k].j])}c.sort((a,b)=>a[2]-b[2]);for(const[k,p]of c){if(pts.every(e=>{const dx=p[0]-e[0],dy=p[1]-e[1],al=dx*.523-dy*.852,pe=dx*.852+dy*.523;return Math.hypot(pe/1.25,al/3.6)>1})){pts.push(p);FS.add(k)}}}
function pos(k,t){const f=Math.min(M.F-1.001,Math.max(0,t*M.FPS)),i=f|0,g=f-i,a=(i*M.N+k)*4,b=a+M.N*4;let h0=S[a+2]/1e4,h1=S[b+2]/1e4;let dh=h1-h0;dh=Math.atan2(Math.sin(dh),Math.cos(dh));return[mix(S[a],S[b],g)/300,mix(S[a+1],S[b+1],g)/300,h0+dh*g,S[a+3]/5000]}
// 镜头关键帧 [t,x,y,宽]
const K=[[0,0,0,196],[7,0,0,176],[11.2,-12.6,1.2,13.5],[13,-9.5,1.0,12.5],[17.2,10.5,.4,12.5],[19.6,0,0,104],[28.4,0,0,122],[32.6,0,.6,38],[36,0,.2,27],[41,0,-1.25,9.8],[49.6,0,-1.15,9.2],[53.8,0,.3,20],[58.6,0,.3,23],[65.2,0,0,108],[70.8,0,0,120]];
function camera(t){if(t>=71)return[1.5,-2.55,mix(12.2,13.4,(t-71)/11)];let i=0;while(i<K.length-2&&K[i+1][0]<=t)i++;const a=K[i],b=K[i+1],u=Math.min(1,(t-a[0])/(b[0]-a[0])),e=u*u*u*(u*(u*6-15)+10),big=Math.abs(Math.log(b[3]/a[3]))>.6,k=big?e:mix(u,st(0,1,u),.7);
// 缩放时位置跟着缩放走，避免甩镜
const w=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),k));const pk=big?(a[3]-w)/(a[3]-b[3]):k;return[mix(a[1],b[1],pk),mix(a[2],b[2],pk),w]}
const PUL=[19.7,21.8,23.9,25.75];
function frame(t){const[cx,cy,w]=camera(t),px=w/W;const fin=t>=71;let ang=-1.02;const D=[Math.cos(ang),Math.sin(ang)],L=fin?mix(2.0,2.75,st(71,80,t)):mix(1.25,1.0,st(9,33,t));
const far=st(24,90,w);const GC=fin?[mix(.955,.955,1),.865,.735]:[.945,.91,.845];
// 牌子大小：远处拼成实心色块
const SZ=t>58&&!fin?1+.95*st(30,110,w):1;const base=mix(1.0,1.525,far);let pulse=0;PUL.forEach(p=>{});
if(fin&&!FS)finset();let nP=0,nC=0,nG=0;const gone=fin?1-st(75.2,77.6,t):1;const ground=[],air=[];
for(let k=0;k<M.N;k++){if(fin&&!FS.has(k))continue;const p=pos(k,t),A=at_[k],tr=M.TR[k]-(k==M.A||k==M.B?.0:.2),s=k<M.N/2?RED:TEAL;if(Math.abs(p[0]-cx)>w*.5+7||Math.abs(p[1]-cy)>w*.29+7){continue}
let o_=nP*FL;const lift=st(tr,tr+.75,t);const bodyA=gone;
datP.set([p[0],p[1],p[2],p[3],A.ty,0,1,bodyA,...A.c,...A.h,...A.a],o_);nP++;
// 牌
let c;const wob=(1-far)*Math.sin(t*1.3+k*2.1)*.035;const tx=st(60,34,w)===1?1:1-st(30,60,w);
const lb=A.l<.42?0:1+((A.l*97|0)%6);
if(t<tr){let sz=base;PUL.forEach(q=>{const d=Math.hypot(p[0],p[1]),h=(t-q)-d/34;if(h>0&&h<.7)sz*=1+.16*Math.exp(-h*6)*Math.sin(h*9+.6)});c=[p[0],p[1],0,0,0,wob+(1-far)*(A.j-.5)*.12,0,0,sz,1,1,...s,lb,tx,1]}
else{const q=pos(k,tr),e=lift,fx=q[0]+A.dx*e,fy=q[1]+A.dy*e;const hop=Math.sin(Math.min(1,e)*Math.PI)*.18;const fade=t>tr+1?(1-.6*st(tr+2.5,tr+6,t))*(1-st(61.5,65.2,t)):1;const pc=GC;const cc=s.map((v,i)=>mix(v,pc[i]*.93,(1-fade)));c=[fx,fy,0,0,0,(A.j-.5)*.12+A.r*e,0,0,base*(1+hop-.12*e)*(1),1-e,1-e,...cc,lb,tx*(.35+.65*fade)*fade,fin?(k==M.A||k==M.B?.8:0):1-st(61.5,65.2,t)]}
(t<tr+.5?air:ground).push(c)}
ground.concat(air).forEach((c,i)=>datC.set(c,i*FL));nG=ground.length;nC=nG+air.length;
gl.bindBuffer(gl.ARRAY_BUFFER,bufP);gl.bufferData(gl.ARRAY_BUFFER,datP.subarray(0,nP*FL),gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bufC);gl.bufferData(gl.ARRAY_BUFFER,datC.subarray(0,nC*FL),gl.DYNAMIC_DRAW);
gl.viewport(0,0,W,H);gl.enable(gl.BLEND);const cam=p=>{gl.useProgram(p);U(p,'V',cx,cy,w,0);U(p,'RO',0);U(p,'SZ',SZ);U(p,'px',px*.75/SZ);U(p,'D',...D);U(p,'L',L)};
// 影子遮罩（取最大值，重叠不加深）
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.MAX);cam(PS);gl.bindVertexArray(bufP.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nP);cam(PC);gl.bindVertexArray(bufC.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nC);
gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
cam(PG);U(PG,'GC',...GC);gl.uniform1i(gl.getUniformLocation(PG,'mode'),0);gl.bindVertexArray(bufP.v);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
const cards=(a,n)=>{if(!n)return;cam(PR);gl.uniform1i(gl.getUniformLocation(PR,'A'),1);gl.bindVertexArray(bufC.v);gl.bindBuffer(gl.ARRAY_BUFFER,bufC);let of=a*FL*4;[4,4,3,3,3].forEach((q,i)=>{gl.vertexAttribPointer(i+1,q,gl.FLOAT,false,FL*4,of);of+=q*4});gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);of=0;[4,4,3,3,3].forEach((q,i)=>{gl.vertexAttribPointer(i+1,q,gl.FLOAT,false,FL*4,of);of+=q*4})};
cards(0,nG);cam(PG);gl.uniform1i(gl.getUniformLocation(PG,'mode'),1);gl.uniform1i(gl.getUniformLocation(PG,'A'),0);gl.bindVertexArray(bufP.v);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
// 屏幕与声波
if(t>18.6&&t<30){cam(sm);const s=st(19,19.6,t)*(1-st(28,28.8,t)),v=[];for(let i=0;i<6;i++){const q=PUL[i]??99,d=t-q;v.push(d>0&&d<2.6?d*34+2:-9,.30+.5*Math.exp(-d*1.5),d>0&&d<2.6?.9*(1-st(1.4,2.5,d)):0,0)}gl.uniform4fv(gl.getUniformLocation(sm,'RG'),new Float32Array(v));U(sm,'SC',s,PUL.reduce((a,q)=>Math.max(a,t>q?Math.exp(-(t-q)*2.5):0),0),0);if(0);}
const dr=t>18.6&&t<30;if(dr){gl.bindVertexArray(bufP.v);}
if(nP&&gone>0){cam(PP);gl.bindVertexArray(bufP.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nP)}cards(nG,nC-nG);
if(dr){gl.useProgram(sm);gl.bindVertexArray(bufP.v);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
x.globalAlpha=1;x.drawImage(gl.canvas,0,0);
// 光与暗角
const g=x.createRadialGradient(W*.42,H*.36,200,W*.5,H*.5,1650);g.addColorStop(0,fin?'rgba(255,214,150,.16)':'rgba(255,240,210,.10)');g.addColorStop(1,fin?'rgba(90,40,30,.26)':'rgba(70,50,40,.16)');x.fillStyle=g;x.fillRect(0,0,W,H);
overlay(t,(X,Y)=>[W/2+(X-cx)/w*W,H/2-(Y-cy)/w*W]);
let bk=0;if(t<.8)bk=1-st(0,.8,t);if(t>70.35&&t<71.7)bk=t<71?st(70.35,70.95,t):1-st(71,71.7,t);if(t>81.4)bk=st(81.4,82.9,t);if(bk>0){x.globalAlpha=bk;x.fillStyle=PAPER;x.fillRect(0,0,W,H);x.globalAlpha=1}
return o.toDataURL('image/jpeg',.93).split(',')[1]}
const txt=(s,z,X,Y,al,c,a,big=true)=>{x.globalAlpha=a;x.fillStyle=c;x.textAlign=al;x.textBaseline='alphabetic';x.font=big?`900 ${z}px SL,S`:`500 ${z}px NL,N`;x.letterSpacing=(big?z*.05:z*.05)+'px';x.fillText(s,X,Y);x.globalAlpha=1};
// 纸条字幕：[起,止,中文,英文]
const ST=[[8.6,12.4,'走近才看见　那是一块块牌子','Up close, they are only labels'],[13.2,17.0,'两边写的　是同样的字','Both sides carry the same words'],
[19.9,23.4,'矛盾有它的来处：历史　政治　利益　身份','Conflict has its causes: history, politics, interest, identity'],[23.9,28.2,'可是　谁在一遍遍把它放大？','But who keeps making it louder?'],
[29.6,32.6,'很多人还没见过对方　就已经有了答案','Many have never met, yet already have an answer'],[33.6,37.6,'那就　走过去','So walk over'],[41.6,44.7,'见面还不够　要愿意放下那块牌子','Meeting is not enough. Put the label down.'],
[50.2,53.2,'先认识　一个具体的人','First, get to know one person'],[59.2,62,'分歧可以存在　历史不必忘记','We can disagree. We need not forget.'],[62.2,65.2,'但那不是　拒绝了解一个人的理由','But that is no reason to refuse to know someone'],
[66,70.2,'从远处看　世界变复杂了　也好看多了','From far away, the world got complicated. And far more beautiful.']];
function overlay(t,P){
// 开场：两块颜色
if(t<8){const a=st(.9,1.6,t)*(1-st(6.6,7.2,t));txt('从远处看　世界很简单',88,W/2,150,'center',INK,a);txt('From far away, the world looks simple',38,W/2,215,'center',INK,a*.75,false);
const f1=st(2.2,2.6,t)*(1-st(4.25,4.4,t)),f2=st(4.4,4.55,t)*(1-st(6.6,7.2,t));for(const[f,l,r,le,re]of[[f1,'我们','他们','US','THEM'],[f2,'他们','我们','THEM','US']]){if(f<=0)continue;for(const[X,s,e]of[[-34.5,l,le],[34.5,r,re]]){const p=P(X,0);txt(s,300,p[0]+8,p[1]+70,'center','#f7efe0',f);txt(e,66,p[0],p[1]+190,'center','#f7efe0',f*.9,false)}}
const b=st(4.7,5.2,t)*(1-st(6.6,7.2,t));txt('取决于你站在哪一边　Depending on where you stand',44,W/2,H-90,'center',INK,b,false)}
// 主角
const nm=(k,zh,en,a,sx,dy=0)=>{const p=P(...pos(k,t));if(a<=0)return;const X=p[0]+sx*150,Y=p[1]-150+dy;x.globalAlpha=a*.8;x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(p[0]+sx*62,p[1]-62);x.lineTo(X-sx*12,Y+8);x.stroke();txt(zh,66,X,Y,sx>0?'left':'right',INK,a);txt(en,32,X,Y+46,sx>0?'left':'right',INK,a*.8,false)};
const ha=st(46.4,46.9,t)*(1-st(50,50.4,t)),hb=st(47.5,48,t)*(1-st(50,50.4,t));nm(M.A,'怕狗','Afraid of dogs',ha,-1);nm(M.B,'养了一只狗','Has a dog',hb,1,-40);
caps.forEach(([k,zh,en,te],i)=>{const a=st(54.4+i*.14,54.7+i*.14,t)*(1-st(te,te+.25,t));if(te<55.2+i*.14)return;if(a<=0)return;const p=P(...pos(k,t));x.globalAlpha=a;x.font='900 46px SL,S';x.letterSpacing='2px';const tw=x.measureText(zh).width;x.font='500 25px NL,N';const ew=x.measureText(en).width,bw=Math.max(tw,ew)+36,sx=caps_s[k],X=p[0]+sx*44+(sx<0?-bw:0),Y=p[1]-96;x.fillStyle='rgba(247,240,226,.93)';x.fillRect(X,Y,bw,96);x.globalAlpha=1;txt(zh,46,X+18,Y+50,'left',INK,a);txt(en,25,X+18,Y+82,'left',INK,a*.8,false)});
for(const[a,b,zh,en]of ST){if(t<a||t>b)continue;const k=st(a,a+.45,t),q=1-st(b-.3,b,t);x.font='900 76px SL,S';x.letterSpacing='3.8px';const w1=x.measureText(zh).width;x.font='500 34px NL,N';x.letterSpacing='1.7px';const bw=Math.max(w1,x.measureText(en).width)+130,X=W/2-bw/2,Y=H-262;x.save();x.beginPath();x.rect(X-20,Y-20,(bw+40)*k,240);x.clip();x.globalAlpha=q;x.fillStyle='rgba(40,30,30,.22)';x.fillRect(X+10,Y+12,bw,186);x.fillStyle='#f8f1e3';x.fillRect(X,Y,bw,186);txt(zh,76,W/2,Y+96,'center',INK,q);txt(en,34,W/2,Y+152,'center',INK,q*.78,false);x.restore()}
if(t>72){const a=st(72.4,73.1,t)*(1-st(80.9,81.5,t));txt('影子',116,170,1110,'left',INK,a);txt('从来没有国籍',116,170,1250,'left',INK,st(77.0,77.8,t)*(1-st(80.9,81.5,t)));txt('Shadows never had a nationality',38,174,1322,'left',INK,st(77.4,78.2,t)*.85*(1-st(80.9,81.5,t)),false)}}
