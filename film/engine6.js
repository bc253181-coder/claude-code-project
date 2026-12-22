const W=2560,H=1440,END=73;let gl,P={},o,x,sm,sx;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const COM=`#version 300 es
precision highp float;uniform float T,L,U;uniform vec4 K;out vec4 O;
#define R vec2(2560.,1440.)
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 bx(vec3 ro,vec3 rd,vec3 b,out vec3 n){vec3 m=1./rd,k=abs(m)*b,q=m*ro,a=-q-k,c=-q+k;float tN=max(max(a.x,a.y),a.z),tF=min(min(c.x,c.y),c.z);if(tN>tF||tF<0.)return vec2(-1);n=-sign(rd)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return vec2(tN,tF);}
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// 1.75 米的人：长外套背影
float man(vec3 p){float w=sin(T*1.1)*.01;p.x-=w*p.y;float d=length((p-vec3(0,1.62,.02))*vec3(1.12,.92,1.))-.112;d=sm(d,cap(p,vec3(0,1.42,0),vec3(0,1.56,0),.055,.05),.05);
vec3 q=p;q.z*=1.45;q.x=abs(q.x);float t=sm(cap(q,vec3(.0,1.36,0),vec3(.155,1.35,0),.09,.075),cap(q,vec3(.045,1.27,0),vec3(.075,.62,0),.135,.155),.1);d=sm(d,t,.05);d=sm(d,cap(q,vec3(.19,1.32,0),vec3(.235,.84,.04),.06,.045),.03);
d=min(d,cap(q,vec3(.075,.75,0),vec3(.085,.07,0),.078,.056));d=min(d,cap(vec3(abs(p.x),p.yz),vec3(.09,.045,0),vec3(.105,.035,.1),.05,.04));return d*.8;}
float hman(vec3 ro,vec3 rd,vec3 at){vec3 n;ro-=at;vec2 b=bx(ro-vec3(0,.9,0),rd,vec3(.42,.95,.3),n);if(b.y<0.)return -1.;float t=max(b.x,0.);for(int i=0;i<90;i++){float d=man(ro+rd*t);if(d<.0016)return t;t+=d*.8;if(t>b.y)break;}return -1.;}
mat3 cam(vec3 ro,vec3 ta){vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f));return mat3(r,cross(f,r),f);}
vec3 aces(vec3 c){return clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 shade(vec2 px);
void main(){vec3 c=vec3(0);for(int i=0;i<AA;i++){vec2 o=AA==2?vec2(float(i)*.5-.25):vec2(float(i%2),float(i/2))*.5-.25;if(AA==1)o=vec2(0);c+=aces(max(shade(gl_FragCoord.xy+o),0.));}c/=float(AA);
vec2 q=gl_FragCoord.xy/R-.5;c*=1.-dot(q,q)*1.1;c=pow(c,vec3(.4545));c+=(h1(gl_FragCoord.xy+fract(T*7.13)*917.)-.5)*.035;O=vec4(c,1);}
#define UV(px) ((2.*px-R)/R.y)
`;
// 平原与巨碑  K=(碑高,碑宽,碑深,碑距) U=模式:0 近 1 中 2 巨 3 红窗
const MONO=`
vec3 SD;vec3 mc;vec3 mb;
float sh(vec3 p){vec3 n;return bx(p-mc,SD,mb,n).y>0.?0.:1.;}
vec3 sky(vec3 rd){float s=max(dot(rd,SD),0.);float y=max(rd.y,0.);vec3 c=mix(vec3(.50,.53,.55),vec3(.16,.19,.22),pow(y,.55));c*=.75+.5*fb(rd.xz/(rd.y+.22)*1.3+T*.02);c+=vec3(1.,.93,.82)*(pow(s,6.)*.35+pow(s,60.)*.9);return U>2.5?c*vec3(.055,.03,.032):c;}
vec3 shade(vec2 px){vec2 uv=UV(px);float s=L;vec3 ro,ta,hm=vec3(0);float fv=1.6;mb=vec3(K.y,K.x,K.z)*.5;mc=vec3(0,mb.y,K.w);SD=normalize(vec3(.12,.34,1.));
if(U<.5){ro=vec3(-.5+.03*s,.75,-6.2+.14*s);ta=vec3(.3,1.05,0);hm=vec3(-.55,0,0);mc=vec3(.95,mb.y,.1);fv=2.;SD=normalize(vec3(-.35,.28,1.));}
else if(U<1.5){ro=vec3(-1.5,.8,-13.+.25*s);ta=vec3(.6,2.6,0);hm=vec3(-1.4,0,-.5);mc=vec3(1.6,mb.y,K.w);fv=1.9;SD=normalize(vec3(-.3,.33,1.));}
else if(U<2.5){float a=smoothstep(.2,4.,s);float q=exp(-max(s-.6,0.)*1.1)*step(.6,s)*.03;ro=vec3(sin(s*71.)*q,.7+sin(s*83.)*q,-15.+.3*s);ta=ro+vec3(0,mix(.12,.62,a),1.);fv=1.02;hm=vec3(0,0,0);SD=normalize(vec3(.0,mix(.30,.80,smoothstep(.6,3.6,s)),1.));}
else{ro=vec3(0,.7,-13.+.35*s);ta=ro+vec3(0,.40,1.);fv=1.2;SD=normalize(vec3(.1,.9,1.));}
vec3 rd=cam(ro,ta)*normalize(vec3(uv,fv));vec3 n;float far=2600.,t=far;vec3 c=sky(rd),em=vec3(0);int id=0;
if(rd.y<-.0002){t=-ro.y/rd.y;id=1;}vec2 b=bx(ro-mc,rd,mb,n);if(b.y>0.&&b.x>0.&&b.x<t){t=b.x;id=2;}float h=hman(ro,rd,hm);if(h>0.&&h<t){t=h;id=3;}
vec3 p=ro+rd*t;vec3 fog=U>2.5?vec3(.022,.008,.008):vec3(.42,.45,.47);
// 红窗总光
float on=U>2.5?K.y*0.+clamp((s-1.2)/2.6,0.,1.):0.;
if(id==1){float g=fb(p.xz*vec2(1.3,.7))*.6+fb(p.xz*7.)*.4,wet=smoothstep(.42,.62,fb(p.xz*.35+3.));vec3 a=vec3(.085,.09,.095)*(.5+g);float S=sh(p+vec3(0,.01,0));vec3 q=p-hm;float hs=1.;{vec3 e;vec3 r2=SD;if(length(q.xz)<9.){float k=hman(p+vec3(0,.02,0),r2,hm);if(k>0.)hs=0.;}}
vec3 lit=U>2.5?vec3(.04,.03,.03):vec3(1.5,1.4,1.25)*S*hs*SD.y*1.6+vec3(.36,.4,.44)*(U>1.5?mix(1.,.38,smoothstep(.8,3.,s)):1.);c=a*lit;
vec3 r=reflect(rd,normalize(vec3((g-.5)*.05,1,(ns(p.xz*9.)-.5)*.05)));vec3 n2;vec2 br=bx(p-mc,r,mb,n2);vec3 rc=br.y>0.?vec3(.006):sky(r);if(br.y>0.&&on>0.){vec3 pp=p+r*br.x-mc;vec2 w=pp.xy/mb.xy;if(abs(w.x)<.72&&w.y>-.2&&w.y<.8)rc+=vec3(1.4,.05,.03)*on*.5;}
float hr=hman(p+vec3(0,.01,0),r,hm);if(hr>0.)rc=vec3(.004);c=mix(c,rc,(.06+.5*wet)*pow(1.-max(-rd.y,0.),4.));c+=a*vec3(1.7,.05,.03)*on*exp(-abs(p.x)*.012);}
if(id==2){vec3 q=p-mc;float g=fb(q.xy*.25+q.z)*.5+fb(q.xy*3.)*.5;c=vec3(.007,.0075,.0085)*(.5+g);float fr=pow(1.-abs(dot(rd,n)),4.);c+=sky(reflect(rd,n))*fr*.25;if(n.y>.5)c+=.2;
if(U>2.5&&n.z<-.5){vec2 w=vec2(q.x/mb.x/.72,(q.y/mb.y+.2)/1.+0.);w=vec2(w.x*.5+.5,w.y);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){vec2 k=floor(w*10.),f=abs(fract(w*10.)-.5);float idx=k.x+k.y*10.;float dead=(idx==17.||idx==43.||idx==68.||idx==85.)?1.:0.;float o=h1(k+3.3);float lit=(1.-dead)*step(o,on*1.02)*(.82+.18*sin(T*3.+o*40.));float m=smoothstep(.34,.31,f.x)*smoothstep(.24,.21,f.y);c+=m*mix(vec3(.018),vec3(4.2,.16,.09),lit);}}}
if(id==3){vec3 q=p-hm;vec2 e=vec2(.004,0);vec3 N=normalize(vec3(man(q+e.xyy)-man(q-e.xyy),man(q+e.yxy)-man(q-e.yxy),man(q+e.yyx)-man(q-e.yyx)));float S=sh(p);c=vec3(.012)+vec3(1.,.92,.8)*pow(1.-max(dot(N,-rd),0.),3.)*.5*(U>2.5?0.:S)+max(N.z,0.)*S*.05;if(U>2.5)c=vec3(.004)+vec3(1.6,.07,.04)*on*(pow(1.-max(dot(N,-rd),0.),2.)*.8);}
// 雾与光柱
float D=min(t,U>1.5?620.:140.),jt=h1(px+T*31.),ac=0.;for(int i=0;i<20;i++){float k=(float(i)+jt)/20.;float d=D*k*k;vec3 q=ro+rd*d;ac+=sh(q)*k*2./20.;}
float den=U>1.5?.0022:.011;float f=1.-exp(-min(t,2000.)*den*exp(-max(p.y,0.)*(U>1.5?.004:.02)));if(id==0)f=.55;
vec3 fc=fog*mix(.30,1.15+.9*pow(max(dot(rd,SD),0.),5.),ac);if(U>2.5)fc=fog+vec3(.22,.012,.008)*on*exp(-length(uv-vec2(0,.2))*1.1);float ff=id==2?f*.55:id==3&&U<1.5?f*.3:f*.9;if(U>1.5&&id==2)ff=max(ff,(U>2.5?.75:.62)*exp(-p.y*.045)*(.75+.5*fb(p.xy*.05+T*.05)));c=mix(c,fc*(id==2&&U>1.5&&U<2.5?1.7:1.),ff);
// 底部扬尘
if(U>1.5&&U<2.5){float du=smoothstep(.5,1.2,s)*exp(-max(s-1.2,0.)*.35);float y=(p.y);vec2 z=uv-vec2(0,-.36);float dd=fb(vec2(uv.x*3.+T*.1,uv.y*5.-T*.35))*exp(-abs(z.y)*9.)*exp(-abs(uv.x)*1.1);if(id!=3)c=mix(c,vec3(.30,.31,.32),clamp(dd*du*1.8,0.,.85));}
return c*(U>1.5&&U<2.5?mix(1.,.30,smoothstep(.8,3.8,s)):1.);}`;
// 142393 盏灯
const LAMP=`
vec3 shade(vec2 px){vec2 uv=UV(px);float s=L,e=smoothstep(0.,1.,clamp(s/5.2,0.,1.));e=e*e*(3.-2.*e);float hgt=mix(2.2,250.,pow(e,2.4));vec3 ro=vec3(0,hgt,-mix(4.,300.,pow(e,2.)));vec3 ta=vec3(0,0,mix(6.,40.,e));vec3 rd=cam(ro,ta)*normalize(vec3(uv,1.75));vec3 c=vec3(.0015,.002,.003);if(rd.y>-.001)return c;float t=-ro.y/rd.y;vec3 p=ro+rd*t;
float CS=1.5;vec2 g=p.xz/CS+vec2(188.5,150.);vec2 id=floor(g),f=(fract(g)-.5)*CS;float idx=id.y*377.+id.x;if(id.x<0.||id.x>376.||id.y<0.||idx>142392.)return c;
float wave=(378.-id.y)*.0072+h1(id)*.75+abs(id.x-188.)*.0015;float ls=s-3.6;float on=1.-smoothstep(wave,wave+.05,ls);float fl=step(wave-.12,ls)*step(.5,h1(id+floor(s*30.)));on*=1.-fl*.7;
float pw=t/R.y*1.2/max(-rd.y,.05);float r=max(.07,pw*.55);float E=min(1.,(.07*.07)/(r*r)*8.);float d=length(f);vec3 w=mix(vec3(1.,.62,.28),vec3(1.,.8,.55),h1(id+9.));
float core=exp(-d*d/(r*r))*E;float pool=exp(-d*d*7.)*.35;float desk=smoothstep(.46,.44,abs(f.x))*smoothstep(.27,.25,abs(f.y));float det=clamp(1.-pw*3.,0.,1.);
c+=w*on*(core*5.+pool*mix(.35,(desk*.8+.12),det));c+=desk*det*vec3(.004,.005,.007);return c*mix(1.,.8,e);}`;
// 视频会议
const CALL=`
vec3 shade(vec2 px){vec2 uv=UV(px);float s=L;uv.y-=.17;uv*=1.32-.012*s;uv.x/=1.62;vec2 g=(uv*.5+.5)*3.;vec2 id=floor(g),f=fract(g)-.5;if(id.x<0.||id.x>2.||id.y<0.||id.y>2.)return vec3(.002);
float k=id.x+id.y*3.;bool me=k==4.;float ord=mod(k*5.+2.,9.);float at=2.1+ord*.17;float fk=me?0.:step(at,s),gl=me?0.:step(at-.15,s)*step(s,at+.25);
float jt=(h1(vec2(floor(f.y*26.),floor(s*20.)+k))-.5);if(gl>0.||(fk>0.&&h1(vec2(floor(s*7.),k))>.86))f.x+=jt*.22;
vec2 b=abs(f)-vec2(.475,.46);float m=smoothstep(.004,-.004,max(b.x,b.y));f.x*=1.62;float r1=h1(vec2(k,1.7)),r2=h1(vec2(k,5.1));vec2 q=f-vec2((r1-.5)*.16+sin(s*(.5+r2*.6)+k)*.012*(1.-fk),-.02+(r2-.5)*.05);
float hd=length((q-vec2(0,.075))*vec2(1.16,.92))-.150;float sh=length((q-vec2(0,-.45))*vec2(.72,1.))-.315;float nk=max(abs(q.x)-.062,abs(q.y+.08)-.1);float d=sm(min(hd,1.),min(nk,sh),.07);
vec3 bg=mix(vec3(.10,.12,.15),vec3(.17,.14,.11),r1)*(1.1-length(f)*.9)*(.7+.5*ns(f*5.+k*7.));vec3 c=bg;float body=smoothstep(.004,-.004,d);vec3 sk=vec3(.012,.014,.018)+vec3(.35,.4,.48)*exp(d*26.)*body*.5;c=mix(c,sk,body);
if(fk>0.){float sc=.6+.4*sin(f.y*520.+s*30.);vec3 r=vec3(.06,.002,.002)*(1.-length(f));vec2 gr=abs(fract(q*26.+vec2(q.y*q.y*8.,sin(q.x*9.)*.6))-.5);float wi=smoothstep(.09,.02,min(gr.x,gr.y));r+=body*(vec3(1.3,.05,.03)*wi*.55+vec3(.10,.004,.003));r+=vec3(1.6,.07,.04)*smoothstep(.007,0.,abs(d));c=r*sc;float ey=min(length(q-vec2(.05,.095)),length(q-vec2(-.05,.095)));c*=smoothstep(.012,.03,ey);}
if(me){float a=smoothstep(3.6,4.4,s);c*=1.+.5*a;c+=vec3(.9)*smoothstep(.012,.0,abs(max(b.x,b.y)))*a*.5;}else if(s>4.)c*=.8;
return c*m+vec3(.004,.004,.005)*(1.-m);}`;
// 30 座塔
const CITY=`
vec3 tw(int i,out float h){float a=float(i%6),b=float(i/6);h=26.+h1(vec2(a,b)+2.)*46.;return vec3((a-2.5)*30.+(h1(vec2(a,b)+7.)-.5)*9.,0,b*32.+(h1(vec2(b,a)+4.)-.5)*9.);}
vec3 shade(vec2 px){vec2 uv=UV(px);float s=L;vec3 ro=vec3(sin(s*.07)*26.-10.,82.-s*3.,-118.+s*5.);vec3 rd=cam(ro,vec3(-46,20,52))*normalize(vec3(uv,1.7));float t=1e4;vec3 n,N=vec3(0,1,0),C=vec3(0),c=vec3(.004,.005,.008);int id=-1;float H0=0.;
if(rd.y<0.){t=-ro.y/rd.y;}float gl=t<1e4?t:0.;
for(int i=0;i<30;i++){float h;vec3 q=tw(i,h);vec2 b=bx(ro-q-vec3(0,h*.5,0),rd,vec3(8.,h*.5,8.),n);if(b.y>0.&&b.x>0.&&b.x<t){t=b.x;id=i;N=n;C=q;H0=h;}}
vec3 p=ro+rd*t;if(id<0&&rd.y<0.){c=vec3(.006,.007,.010)*(.5+fb(p.xz*.2));vec2 g=abs(fract((p.xz+vec2(15.,16.))/vec2(30.,32.))-.5);c+=vec3(.05,.045,.04)*smoothstep(.45,.5,max(g.x,g.y));}
#define HT(i) (.9+h1(vec2(float(i),3.))*2.6)
if(id>=0){float a=smoothstep(HT(id),HT(id)+.12,s);c=vec3(.008,.009,.012);if(N.y<.5){vec2 w=vec2(abs(N.x)>.5?p.z-C.z:p.x-C.x,p.y)/vec2(1.6,2.4);vec2 k=floor(w),f=abs(fract(w)-.5);float o=h1(k+float(id)*13.+N.xz*5.);float m=smoothstep(.38,.32,f.x)*smoothstep(.33,.27,f.y);float lit=step(.45,o)*(.4+.6*o);vec3 wh=mix(vec3(.9,.75,.5),vec3(.6,.75,1.),h1(k+5.))*.55*lit;float sc=step(p.y/H0,(s-HT(id))*2.2);c+=m*mix(wh,vec3(1.9,.06,.04)*(.35+.65*step(.3,h1(k+floor(s*9.)))),a*sc);}else c+=mix(vec3(.01),vec3(.5,.02,.012),a);}
if(id<0)for(int i=0;i<30;i++){float h;vec3 q=tw(i,h);float a=smoothstep(HT(i),HT(i)+.3,s);c+=vec3(.5,.015,.01)*a*exp(-length(p.xz-q.xz)*.11)*.35*step(rd.y,0.);}
float f=1.-exp(-t*.0045);float A=clamp((s-1.)/3.,0.,1.);c=mix(c,mix(vec3(.02,.026,.036),vec3(.05,.008,.008),A),f*.85);c*=mix(.13,1.,max(smoothstep(-.35,.2,uv.x),1.-smoothstep(1.6,2.6,s)));return c*1.05;}`;
// 合拢的峡谷  K.x=半宽
const GAP=`
vec3 shade(vec2 px){vec2 uv=UV(px);float s=L,w=K.x;vec3 ro=vec3(sin(s*67.)*K.y,1.1+sin(s*79.)*K.y,-13.+.12*T-7.);vec3 hm=vec3(0,0,0);vec3 rd=cam(ro,ro+vec3(0,.23,1))*normalize(vec3(uv,1.45));
float t=1e5;int id=0;vec3 c;vec3 sk=vec3(.85,.88,.9)*(1.15-.5*clamp(rd.y,0.,1.))*(.75+.5*fb(rd.xy*3.+T*.03));c=sk*K.z;if(rd.y<0.){t=-ro.y/rd.y;id=1;}
float tx=((rd.x>0.?w:-w)-ro.x)/rd.x;vec3 q=ro+rd*tx;if(tx>0.&&tx<t&&q.z<900.&&q.y<420.){t=tx;id=2;}
float h=hman(ro,rd,hm);if(h>0.&&h<t){t=h;id=3;}vec3 p=ro+rd*t;float gl=atan(w,max(900.-p.z,1.))*160./(1.+0.);float amb=clamp(w/60.,0.02,1.);
if(id==1){float g=fb(p.xz*vec2(1.4,.6)),wet=smoothstep(.4,.6,fb(p.xz*.4+1.));c=vec3(.05)*(.4+g)*(amb*1.4+.03);vec3 r=reflect(rd,normalize(vec3((g-.5)*.04,1,(ns(p.xz*8.)-.5)*.04)));float x2=((r.x>0.?w:-w)-p.x)/r.x;vec3 e=p+r*x2;float o=(e.z>900.||e.y>420.)?1.:0.;if(hman(p+vec3(0,.01,0),r,hm)>0.)o=0.;c+=sk*o*(.15+.5*wet)*pow(1.-max(-rd.y,0.),5.)*K.z;float hs=exp(-abs(p.x)*4.)*step(p.z,0.)*exp(p.z*.12);c*=1.-hs*.85;}
if(id==2){float g=fb(p.zy*vec2(.05,.12))*.6+fb(p.zy*vec2(.9,.4))*.4;float sl=smoothstep(.02,.0,abs(fract(p.y/24.)-.5)-.488)*0.;c=vec3(.030,.031,.034)*(.35+g)*(amb*.8+.05);float fr=pow(clamp(1.-abs(rd.x),0.,1.),7.);c+=sk*fr*.10*(.5+g)*K.z*clamp(p.z/500.,0.,1.);c*=exp(-max(0.,1.-p.z/60.)*.4);}
if(id==3){vec3 u=p-hm;vec2 e=vec2(.004,0);vec3 N=normalize(vec3(man(u+e.xyy)-man(u-e.xyy),man(u+e.yxy)-man(u-e.yxy),man(u+e.yyx)-man(u-e.yyx)));c=vec3(.004)+sk*pow(1.-max(dot(N,-rd),0.),3.)*.35*K.z;}
if(id==1||id==2){float f=1.-exp(-t*.0016);c=mix(c,sk*.55*K.z,f*.8);}
float gw=exp(-abs(uv.x)*mix(9.,1.6,clamp(w/40.,0.,1.)))*exp(-max(-uv.y-.3,0.)*3.);c+=vec3(.8,.86,.92)*gw*.10*K.z*(id==3?.25:1.);return c;}`;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=v=>{v=cl(v);return v*v*(3-2*v)};
// 场景时间表
const SC=[[0,'m',0],[7,'m',1],[12,'m',2],[21,'l'],[29,'c'],[36,'m',3],[44,'t'],[50.5,'g',0],[59,'g',1],[66,'g',2],[99]];
const hits=[59.6,60.8,61.9,62.9,63.8,64.6];
function gapw(t){let w=48;if(t<59)return 48-(t-50.5)*.6;w=43;hits.forEach(h=>{w*=1-.5*ss((t-h)/.16)});return w}// 43→.67
const RED='#ff3b2a',WH='#f3f1ec',GR='#b9bcc0',BK='#0b0c0e',DG='#2a2e33';
// [起,止,文字,字号,x,y,对齐,颜色,字体]  S=宋体 N=数字
const TX=[
[1,6.8,'2023',120,1360,330,'left',BK,1],[1.6,6.8,'它能独自完成 4 分钟的工作',76,1360,460,'left',BK],[1.6,6.8,'GPT-4 · 4-MINUTE TASKS',42,1363,535,'left',DG],
[3.2,6.8,'碑高按比例：1 分钟 = 10 厘米　TO SCALE: 1 MIN = 10 CM',46,1280,1350,'center',WH],
[7.4,11.8,'2025',120,1600,330,'left',BK,1],[7.8,11.8,'约 50 分钟',110,1600,480,'left',BK],[7.8,11.8,'CLAUDE 3.7 SONNET · ~50 MINUTES',42,1603,560,'left',DG],
[15.2,20.7,'2026',120,170,400,'left',WH,1],[15.8,20.7,'约 40 小时',150,170,580,'left',WH],[15.8,20.7,'GPT-6 ASTRA · ~40 HOURS',42,174,665,'left',GR],[17.2,20.7,'240 米',110,2390,520,'right',RED],[17.2,20.7,'你在下面　YOU ARE DOWN THERE',42,2390,600,'right',GR],
[17.2,20.7,'任务长度按人类专家用时计，AI 成功率 50% · METR 估算，误差很大　50% success, wide uncertainty',32,1280,1385,'center',GR],
[21.7,24.4,'每一盏灯 是一个岗位',120,1280,300,'center',WH],[21.9,24.4,'EVERY LIGHT IS ONE JOB',52,1280,400,'center',GR],
[26.4,28.8,'142,393',330,1280,740,'center',WH,1],[26.8,28.8,'2026 年 1–11 月　美国企业宣布裁员时归因于 AI 的岗位',58,1280,880,'center',WH],[26.8,28.8,'U.S. job cuts attributed to AI by employers, Jan–Nov 2026 · Challenger, Gray & Christmas',36,1280,950,'center',GR],
[29.5,31.4,'2024 香港　一场视频会议',96,1280,1300,'center',WH],[29.6,31.4,'HONG KONG. A VIDEO CALL.',42,1280,1372,'center',GR],
[32.7,35.8,'只有一个人 是真的',104,1280,1300,'center',WH],[32.9,35.8,'ONLY ONE PERSON WAS REAL　被骗约 2 亿港元 · 据香港警方　HK$200M LOST',38,1280,1374,'center',GR],
[36.6,39.3,'测试中 它得知自己将被关停',68,130,300,'left',WH],[36.8,39.3,'IN A TEST, IT LEARNED IT WOULD BE SHUT DOWN',33,132,370,'left',GR],
[40,43.8,'96%',300,130,560,'left',RED,1],[40.4,43.8,'它选择 勒索人类',92,150,700,'left',WH],[40.4,43.8,'IT CHOSE BLACKMAIL',48,153,775,'left',GR],[40.8,43.8,'Claude Opus 4 · 模拟环境，非真实事件 · Anthropic 2025　Simulated scenario',34,1280,1385,'center',GR],
[44.5,50.2,'2025　一场网络攻击',84,150,250,'left',WH],[46.6,50.2,'80–90%',230,140,480,'left',RED,1],[47,50.2,'的执行操作 由 AI 独立完成',84,150,620,'left',WH],[47,50.2,'OF TACTICAL WORK, DONE BY AI ALONE',44,153,695,'left',GR],[47.4,50.2,'约 30 家机构成为目标 · 据 Anthropic 报告　About 30 organizations targeted',34,1280,1385,'center',GR],
[51,58.6,'“降低 AI 带来的灭绝风险',92,1280,250,'center',WH],[51.8,58.6,'应与流行病和核战争一样　成为全球优先事项”',92,1280,375,'center',WH],
[52.4,58.6,'Mitigating the risk of extinction from AI should be a global priority alongside pandemics and nuclear war.',36,1280,455,'center',GR],
[54.4,58.6,'签下这句话的　包括造出它的人',72,1280,1240,'center',WH],[54.8,58.6,'SIGNED IN 2023 BY THE CEOS OF OPENAI, GOOGLE DEEPMIND AND ANTHROPIC',40,1280,1315,'center',GR],
[62.1,65.8,'约每 3.6 个月　翻一倍',130,1280,1270,'center',WH],[62.2,65.8,'DOUBLING ABOUT EVERY 3.6 MONTHS · METR',44,1280,1355,'center',GR],
[67,69.4,'它不会停下来 等我们',112,640,740,'center',WH],[67.2,69.4,'IT WILL NOT WAIT FOR US',46,640,825,'center',GR],
[69.9,72.6,'门 还没有完全关上',120,1860,740,'center',WH],[70.1,72.6,'THE DOOR IS NOT CLOSED YET',46,1860,825,'center',GR]];
async function init(aa){gl=document.getElementById('g').getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const S=(ty,s)=>{const h=gl.createShader(ty);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(h));return h};
for(const[k,f]of Object.entries({m:MONO,l:LAMP,c:CALL,t:CITY,g:GAP})){const p=gl.createProgram();gl.attachShader(p,S(gl.VERTEX_SHADER,VS));gl.attachShader(p,S(gl.FRAGMENT_SHADER,COM.replace('uniform float',`const int AA=${k=='m'||k=='g'||k=='t'?aa:4};uniform float`)+f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.log(k,gl.getProgramInfoLog(p));P[k]=p}
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);o=document.getElementById('o');x=o.getContext('2d');sm=document.createElement('canvas');sm.width=640;sm.height=360;sx=sm.getContext('2d');
for(const f of['900 40px S','900 40px SL','900 40px N','900 40px NL','500 40px N','500 40px NL'])await document.fonts.load(f,'它2');return END}
function frame(t){let i=0;while(SC[i+1][0]<=t)i++;const[a,k,u]=SC[i],L=t-a,p=P[k];gl.useProgram(p);const U=(n,...v)=>gl['uniform'+v.length+'f'](gl.getUniformLocation(p,n),...v);U('T',t);U('L',L);U('U',u||0);
if(k=='m'){if(u==0)U('K',.4,.4,.4,0);if(u==1){const e=ss((L-.25)/.35);U('K',.4+4.6*e,2.2,1.1,3)}if(u==2){const e=Math.pow(ss((L-.6)/3.1),1.15);U('K',.02+240*e,84,26,112)}if(u==3)U('K',240,78,26,150)}
if(k=='g'){let q=.004;hits.forEach(h=>{if(t>h)q+=.05*Math.exp(-(t-h)*7)});U('K',u==2?.62:gapw(t),u==2?0:q,u==2?1-.0*L:1,0)}
gl.drawArrays(gl.TRIANGLES,0,3);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(gl.canvas,0,0);
sx.globalCompositeOperation='source-over';sx.filter='brightness(.75) contrast(1.9)';sx.drawImage(o,0,0,640,360);sx.filter='none';x.globalCompositeOperation='lighter';x.filter='blur(26px)';x.globalAlpha=k=='g'||k=='m'&&u<3?.13:.55;x.drawImage(sm,0,0,W,H);x.filter='none';x.globalCompositeOperation='source-over';x.globalAlpha=1;
// 切镜黑场
let bk=0;if(t<1.2)bk=1-ss(t/1.2);if(t>11.7&&t<12.25)bk=1;if(t>20.75&&t<21.2)bk=1;if(t>28.85&&t<29.2)bk=1;if(t>35.85&&t<36.3)bk=1;if(t>65.8&&t<66.5)bk=1;if(t>66.5&&t<67)bk=1-(t-66.5)*2;if(t>71.8)bk=Math.max(bk,ss((t-71.8)/1.1));
if(bk>0){x.fillStyle=`rgba(0,0,0,${bk})`;x.fillRect(0,0,W,H)}
if(t>50.8&&t<58.8){const q=ss((t-50.8)/.6)*ss((58.8-t)/.3),g=x.createLinearGradient(0,60,0,600);g.addColorStop(0,'rgba(8,9,11,0)');g.addColorStop(.25,`rgba(8,9,11,${.78*q})`);g.addColorStop(.7,`rgba(8,9,11,${.78*q})`);g.addColorStop(1,'rgba(8,9,11,0)');x.fillStyle=g;x.fillRect(0,0,W,620)}
for(const[a,b,s,z,X,Y,al,c,f]of TX){if(t<a||t>b)continue;const q=ss((t-a)/.28)*ss((b-t)/.2);x.globalAlpha=q;x.fillStyle=c;x.textAlign=al;const cj=/[\u4e00-\u9fff]/.test(s);x.font=`${z<60?500:900} ${z}px ${f||z<60?'NL,N':'SL,S'}`;x.letterSpacing=(z<60?z*.06:z*.04)*(1+.25*(1-ss((t-a)/2.5)))+'px';if(c==WH||c==GR||c==RED){x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=26}x.fillText(s,X,Y);x.shadowBlur=0}
x.globalAlpha=1;return o.toDataURL('image/jpeg',.93).split(',')[1]}
