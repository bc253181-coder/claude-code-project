float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r;}
float cyl(vec3 p,float r,float h){vec2 q=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(q.x,q.y),0.)+length(max(q,0.));}
float I_(float x,float w){return floor(x)*2.*w+clamp(fract(x)-(.5-w),0.,2.*w);}
float ln(float x,float w,float f){x+=.5;f=max(f,1e-3);return clamp((I_(x+.5*f,w)-I_(x-.5*f,w))/f,0.,1.);}
float sl(float d,float w,float f){return clamp((w-abs(d))/max(f,.02)+.5,0.,1.)*min(1.,2.*w/max(f,.02));}
vec3 temp(float r){return mix(vec3(1.,.6,.28),vec3(.8,.92,1.12),smoothstep(.35,.95,r));}
vec4 win(vec2 uv,vec2 f,float sd,float pl){vec2 id=floor(uv),g=fract(uv);float r=h21(id+sd*17.3),q=h21(id*1.7+sd*3.1+3.);
 float fa=smoothstep(.5,1.4,max(f.x,f.y));float fl=h21(vec2(id.y*1.3,sd*7.));float on=step(1.-pl*(.4+1.2*fl),r);
 vec3 c=mix(on*(.3+q)*(.6+.55*g.y)*temp(q),pl*.7*vec3(1.,.8,.58)*(.5+fl),fa);
 float m=(1.-ln(uv.x,.09,f.x))*(1.-ln(uv.y,.14,f.y));return vec4(c*m,m);}
float FOC;
vec2 fp(float t,vec3 n,vec3 rd,vec2 cell){return t/(R.y*FOC)/max(abs(dot(n,rd)),.12)/cell;}
vec2 fuv(vec3 p,vec3 n){return abs(n.x)>abs(n.z)?vec2(p.z,p.y):vec2(p.x,p.y);}
// 蓝图：rv<0 尚未建成
vec3 blue(vec3 col,float rv,vec2 uv,float t,float k){vec2 f=vec2(t/(R.y*FOC));
 float l=ln(uv.x/8.,.02,f.x/8.*1.5)+.8*ln(uv.y/8.,.02,f.y/8.*1.5)+.25*ln(uv.x/2.,.03,f.x/2.)+.25*ln(uv.y/2.,.03,f.y/2.);
 vec3 b=vec3(.004,.012,.03)+l*vec3(.10,.55,1.25)*1.3*exp(-t*.0007);
 float ho=exp(-abs(rv)*k);return mix(b,col,smoothstep(-.5/k,.5/k,rv))+ho*vec3(1.,.55,.2)*2.2*(.35+l);}
vec3 look(vec3 ro,vec3 ta,float roll,float foc){FOC=foc;vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(sin(roll),cos(roll),0))),u=cross(r,f);return normalize(f*foc+uv.x*r+uv.y*u);}
// 接口：每个城市实现
float map(vec3 p);vec3 sky(vec3 d);vec3 shade(vec3 p,vec3 n,vec3 rd,float t);float cityH(vec2 id);vec3 ground(vec3 p,vec3 rd,float t);vec3 fog(vec3 c,vec3 ro,vec3 rd,float t);
float CELL=60.,PL=.35;vec3 AMB=vec3(.05);float CFR=9e9;
float cyT;vec3 cyN;vec2 cyI;float cyH;
void city(vec3 ro,vec3 rd,float tm){cyT=1e9;vec2 p=ro.xz/CELL,d=rd.xz/CELL;d+=vec2(equal(d,vec2(0)))*1e-6;vec2 id=floor(p),s=sign(d),dl=abs(1./d),sd=(s*(id-p)+s*.5+.5)*dl;float t0=0.;
 for(int i=0;i<64;i++){float H=cityH(id);if(H>0.){vec2 rn=vec2(h21(id+3.),h21(id+8.));vec3 b=vec3((.27+.17*rn.x)*CELL,H*.5,(.27+.17*rn.y)*CELL);vec3 o=ro-vec3((id.x+.5)*CELL,H*.5,(id.y+.5)*CELL);
   vec3 m=1./(rd+vec3(equal(rd,vec3(0)))*1e-6),n=m*o,k=abs(m)*b,a=-n-k,z=-n+k;float tn=max(max(a.x,a.y),a.z),tf=min(min(z.x,z.y),z.z);
   if(tn<tf&&tn>0.){if(tn<tm){cyT=tn;cyN=-sign(rd)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);cyI=id;cyH=H;}return;}}
  if(sd.x<sd.y){t0=sd.x;sd.x+=dl.x;id.x+=s.x;}else{t0=sd.y;sd.y+=dl.y;id.y+=s.y;}
  if(t0>tm||t0>CFR||(rd.y>0.&&ro.y+rd.y*t0>420.))return;}}
vec3 cityShade(vec3 p,vec3 n,vec3 rd,float t){float s=h21(cyI+20.),s2=h21(cyI+31.);vec3 al=mix(vec3(.20,.21,.24),vec3(.34,.29,.25),s);
 if(n.y>.5)return al*AMB*1.2;vec2 c=vec2(1.5+1.3*s2,3.3);vec2 q=fuv(p,n);vec4 w=win(q/c,fp(t,n,rd,c),s*91.,PL*(.5+s2));
 vec3 rf=reflect(rd,n);vec3 gl=sky(rf)*(.08+.6*pow(max(1.-abs(dot(n,rd)),0.),4.))*step(.0,rf.y);
 vec3 o=mix(al*AMB*(.6+.4*n.x),al*AMB*.25+gl,w.a)+w.rgb*.62;
 float cr=.55*smoothstep(1.3,.4,cyH-p.y);o+=cr*step(.8,s2)*mix(vec3(.1,.5,1.3),vec3(1.3,.25,.5),step(.5,s))*1.4;return o;}
vec3 nrm(vec3 p,float e){vec2 h=vec2(1,-1);return normalize(h.xyy*map(p+h.xyy*e)+h.yyx*map(p+h.yyx*e)+h.yxy*map(p+h.yxy*e)+h.xxx*map(p+h.xxx*e));}
float STEP=.9,TM=2600.;float HT;
vec3 rad(vec3 ro,vec3 rd,int N){float t=.5,d;bool h=false;for(int i=0;i<N;i++){vec3 p=ro+rd*t;d=map(p);if(d<.0005*t+.004){h=true;break;}t+=d*STEP;if(t>TM||(p.y>470.&&rd.y>0.)||p.y<-2.)break;}
 if(h)for(int i=0;i<5;i++){d=map(ro+rd*t);if(d>=0.)break;t+=d*1.05;}
 if(!h)t=1e9;float g=rd.y<0.?-ro.y/rd.y:1e9;city(ro,rd,min(t,g));float m=min(t,min(g,cyT));HT=m;vec3 c;
 if(m>9e8)c=sky(rd);else{vec3 p=ro+rd*m;if(m==cyT)c=cityShade(p,cyN,rd,m);else if(m==t)c=shade(p,nrm(p,.0006*t+.01),rd,m);else c=ground(p,rd,m);c=fog(c,ro,rd,m);}return c;}
vec3 wav(vec2 p,float t,float a){vec2 e=vec2(.15,0);
 #define WH(q) (n2((q)*.22+vec2(T*.5,T*.3))+.5*n2((q)*.61-vec2(T*.6,-T*.4))+.25*n2((q)*1.7+T*.9))
 float h=WH(p);return normalize(vec3(-(WH(p+e.xy)-h)/.15*a,1.,-(WH(p+e.yx)-h)/.15*a));}
