// 滨海湾：三座斜腿塔楼托起空中花园；艺术科学博物馆；摩天轮；螺旋桥
const vec3 AS=vec3(-196,0,168),FL=vec3(-455,92,-40),DM=vec3(74,0,178);const float FA=.62;int mt;
float park(vec3 p){float u=(p.x+38.)/172.;float zc=8.-13.*u*u;float w=20.*sqrt(max(1.-u*u*u*u,.0));float z=p.z-zc;float lo=197.+7.*pow(clamp(abs(z)/20.,0.,1.),2.);return max(max(abs(z)-w,abs(p.x+38.)-172.),max(p.y-208.5,(lo-p.y)*.85))*.8;}
float towers(vec3 p){float d=1e9;float k=1.-clamp(p.y/197.,0.,1.);float z1=10.+34.*pow(k,1.8),z2=-9.-5.*k;float hx=33.+2.5*k;
 float x=p.x-clamp(floor(p.x/90.+.5),-1.,1.)*90.;float a=max(abs(x)-hx,max(abs(p.z-z1)-8.2,p.y-198.));float b=max(abs(x)-hx+1.5,max(abs(p.z-z2)-9.2,p.y-198.));return min(a,b)*.88;}
float lotus(vec3 p){p-=AS;float b=length(p-vec3(0,22,0))-50.;if(b>8.)return b;float d=1e9;float r=length(p.xz),an=atan(p.z,p.x);
 float N=10.;float id=floor(an/(2.*PI)*N+.5);for(int j=0;j<2;j++){float i=id+(j==0?0.:sign(an/(2.*PI)*N-id));float a0=i/N*2.*PI;float hh=h11(mod(i,N)+2.);float L=34.+9.*hh,H=26.+30.*hh;vec2 q=vec2(cos(a0)*p.x+sin(a0)*p.z,-sin(a0)*p.x+cos(a0)*p.z);
  float s=clamp(q.x/L,0.,1.1);float yc=5.+H*pow(s,1.9);float hw=2.+8.6*s;float th=1.8+7.*s;float e=length(vec2(q.y/hw,(p.y-yc)/th))-1.;e*=min(hw,th)*.72;e=max(e,max(q.x-L,-q.x));e=max(e,(q.x-L)*.6+(p.y-yc)*.45-1.);d=min(d,e*.8);}
 return min(d,cyl(p-vec3(0,3,0),9.,4.));}
float flyer(vec3 p){p-=FL;float b=length(p)-84.;if(b>10.)return b;p.xz=rot(FA)*p.xz;float r=length(p.xy);float d=length(vec2(r-75.,abs(p.z)-1.6))-.55;
 float a=atan(p.y,p.x)-.05*T;float n=28.;float ai=(fract(a/(2.*PI)*n)-.5)/n*2.*PI;vec2 q=vec2(r*cos(ai),r*sin(ai));d=min(d,length(vec3(q.x-79.,q.y,p.z)*vec3(1.,.7,.8))-1.9);
 d=min(d,cyl(p.xzy,3.,5.));d=min(d,max(length(vec2(q.y,p.z*(1.)))-.16,r-75.));vec3 s=vec3(abs(p.x),p.y,abs(p.z));d=min(d,cap(s,vec3(0,0,5),vec3(20,-92,24),1.1));return d;}
float low(vec3 p){float x=p.x-28.;float ro=15.+4.*cos(x*.055)-.010*pow(p.z-86.,2.);float d=max(max(abs(x)-150.,abs(p.z-86.)-22.),p.y-ro)*.8;d=min(d,length(p-DM)-15.);return min(d,bx(p-vec3(-20,1,70),vec3(260,1.6,78)));}
float helix(vec3 p){vec3 q=p-vec3(-330,13,196);float b=bx(q,vec3(100,8,8));if(b>5.)return b;float d=1e9;float r=length(q.yz);float a=atan(q.y,q.z);for(int i=0;i<2;i++){float s=i==0?1.:-1.;float w=mod(a*s-q.x*.21+PI/2.*0.,PI)-PI/2.;d=min(d,length(vec2(r-5.6+float(i)*.7,w*r*.72))-.32);}d=min(d,bx(q-vec3(0,-3.4,0),vec3(100,.35,3.2)));return max(d,abs(q.x)-100.)*.8;}
float map(vec3 p){float a=park(p),b=towers(p),c=lotus(p),d=flyer(p),e=low(p),f=helix(p);float m=min(min(min(a,b),min(c,d)),min(e,f));mt=m==a?1:m==b?0:m==c?2:m==d?3:m==e?4:5;return m;}
vec3 fw(vec2 p,float t,vec3 c,float sd){if(t<0.||t>2.2)return vec3(0);float o=0.;float g=.055*t*t;p.y+=g;float R0=.185*(1.-exp(-t*3.2));for(int k=0;k<3;k++){float n=20.+13.*float(k);float r=length(p)/R0;float a=atan(p.y,p.x)/(2.*PI)*n+h11(sd+float(k))*3.;float i=floor(a);float j=h21(vec2(i,sd+float(k)*7.));float rr=(.45+.27*float(k))*(.62+.5*j);float j2=h21(vec2(i,sd+40.+float(k)));float da=abs(fract(a)-.5-(j2-.5)*.75)/n*2.*PI*max(r,.05);
  float dd=length(vec2(da,max(abs(r-rr*.8)-.2*rr,0.)));o+=smoothstep(.019,.0,dd)*(.04+.96*pow(smoothstep(rr*.6,rr,r),2.))*(.5+.5*sin(t*40.+j*50.)*step(1.,t)+.3);}
 return (o*c*3.4+c*exp(-dot(p,p)*160.)*exp(-t*5.)*.6+vec3(1.5)*exp(-dot(p,p)*3e3)*exp(-t*12.))*smoothstep(2.2,.9,t);}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.17,.095,.13),vec3(.022,.042,.12),smoothstep(0.,.24,y));c=mix(c,vec3(.003,.008,.03),smoothstep(.15,.7,y));float w=fbm2(d.xz/(y+.15)*vec2(.8,1.5)+vec2(T*.03,1.),6);c+=vec3(.075,.05,.09)*smoothstep(.42,.85,w)*smoothstep(0.,.1,y)*.9;
 if(d.z<0.){vec2 q=d.xy/-d.z;c+=fw(q-vec2(-.02,.40),T-2.45,vec3(1.,.62,.22),1.);c+=fw((q-vec2(-.42,.37))*1.2,T-2.85,vec3(.3,.6,1.2),2.);c+=fw((q-vec2(.34,.38))*1.1,T-3.2,vec3(1.1,.25,.45),3.);c+=fw((q-vec2(-.22,.44))*1.05,T-3.7,vec3(.9,.5,1.1),4.);c+=fw((q-vec2(.16,.45))*.9,T-4.1,vec3(1.,.7,.3),5.);c+=fw((q-vec2(-.5,.45))*1.,T-4.5,vec3(.4,1.,.7),6.);c+=fw((q-vec2(.42,.46))*1.,T-4.8,vec3(1.,.6,.25),7.);}
 return c;}
float cityH(vec2 i){vec2 c=(i+.5)*CELL;if(c.y>-330.)return 0.;float r=h21(i+4.);return 8.+34.*r*r;}
vec3 fog(vec3 c,vec3 ro,vec3 rd,float t){return mix(c,vec3(.07,.05,.09),1.-exp(-t*.00042));}
vec3 shade(vec3 p,vec3 n,vec3 rd,float t){map(p);int m=mt;vec2 uv=fuv(p,n);vec3 c;vec3 r=reflect(rd,n);vec3 e=sky(vec3(r.x,abs(r.y),r.z));float px=t/(R.y*FOC);
 if(m==0){vec2 cl=vec2(2.2,3.55);vec2 f=fp(t,n,rd,cl);bool sd=abs(n.x)>.6;
  if(sd){c=vec3(.25,.24,.27)*.55+e*.2;c+=vec3(1.,.75,.45)*.35*smoothstep(60.,0.,p.y);}
  else{float tid=clamp(floor(p.x/90.+.5),-1.,1.);vec4 w=win(uv/cl,f,tid+4.,.32);float sl_=ln(uv.y/cl.y,.17,f.y);c=e*(.18+.5*pow(max(1.-abs(dot(n,rd)),0.),3.))+w.rgb*.8;c=mix(c,vec3(.20,.20,.26)*(.5+.5*smoothstep(200.,40.,p.y)),sl_*.6);c*=1.-.35*ln(uv.x/11.,.03,f.x*.3);
   c+=vec3(.75,.35,1.)*.55*smoothstep(172.,197.,p.y);}}
 else if(m==1){if(n.y<.35){float g=smoothstep(196.,206.,p.y);c=mix(vec3(.30,.25,.42),vec3(.62,.58,.74),g)*(.62+.35*ln(p.x/6.,.04,px/6.));c+=smoothstep(206.6,207.4,p.y)*vec3(2.2,1.5,.9);}
  else{c=vec3(.05,.09,.05)+vec3(1.4,.9,.45)*step(.8,n2(p.xz*.4));}}
 else if(m==2){vec3 q=p-AS;float r_=length(q.xz);float up=.5-.5*n.y;c=vec3(.95,.93,1.)*(.05+.72*up*up*exp(-max(q.y,0.)*.022)+.20*max(n.z*.8+n.x*.5,0.));c*=mix(vec3(1.,.82,.72),vec3(.8,.75,1.15),smoothstep(5.,50.,q.y));if(n.y>.55&&r_>18.)c=vec3(1.2,.95,.7)*.8;c*=.9+.1*ln(r_/5.,.03,px/5.);}
 else if(m==3){vec3 q=p-FL;float a=atan(q.y,length(q.xz)*sign(q.x));c=mix(vec3(.2,.5,1.6),vec3(1.5,.25,.9),.5+.5*sin(a*3.+T*3.))*1.5;if(q.y<-70.)c*=.3;}
 else if(m==4){if(length(p-DM)<15.6){vec3 q=p-DM;float a=atan(q.z,q.x),el=asin(clamp(q.y/15.,-1.,1.));float l=max(ln(a*9./PI,.05,px*.25),ln(el*12./PI,.05,px*.25));c=mix(vec3(1.7,1.25,.75)*(.55+.5*n2(vec2(a*9.,el*14.))),vec3(.25),l)+e*.2;}
  else if(p.y<3.){c=n.y>.5?vec3(.10,.08,.08)+vec3(1.2,.75,.4)*exp(-abs(p.z-142.)*.3)*.4:vec3(.05)+vec3(1.6,1.,.5)*smoothstep(1.6,2.4,p.y);c+=vec3(3.,2.,1.)*smoothstep(.92,.98,n2(vec2(p.x*.35,3.)))*step(140.,p.z);}
  else if(n.y>.45){c=vec3(.33,.32,.38)*(.5+.6*ln(p.x/7.,.06,px/7.))+e*.2+vec3(.5,.3,.7)*.12;}else{vec2 cl=vec2(3.4,5.);vec4 w=win(uv/cl,fp(t,n,rd,cl),2.,.95);c=w.rgb*1.5+vec3(.05);}}
 else c=p.y<10.5?vec3(.9,.7,.55)*.7:mix(vec3(1.6,.5,1.1),vec3(.6,.6,1.7),.5+.5*sin(p.x*.06+T*2.))*1.1;
 float rv=(clamp((T-.15)/1.55,0.,1.)*1.12-.03)*212.-p.y;return blue(c,rv,uv,t,.12);}
vec3 ground(vec3 p,vec3 rd,float t){return p.z>146.||p.x<-260.?vec3(-1):vec3(.015,.02,.018)+vec3(1.,.6,.3)*smoothstep(.9,1.,n2(p.xz*.09))*1.;}
vec3 beams(vec3 ro,vec3 rd,float tm){vec3 c=vec3(0);float on=smoothstep(1.75,2.1,T);if(on<=0.)return c;for(int i=0;i<9;i++){float f=float(i);vec3 o=vec3(-190.+38.*f,208.,8.);float a=.55*sin(T*1.5+f*.75)+.10*(f-4.);vec3 d=normalize(vec3(sin(a),.62+.25*sin(T*1.1+f*1.9),.62));
  vec3 w=ro-o;float b=dot(rd,d),dd=dot(rd,w),e=dot(d,w),q=1.-b*b;float s=(e-b*dd)/q,t=(b*e-dd)/q;if(s<0.||t<0.||t>tm)continue;float ds=length(w+rd*t-d*s);c+=mix(vec3(.15,1.,.35),vec3(.55,.2,1.3),step(.5,fract(f*.5+.1)))*(exp(-ds*ds*.28)*1.0+exp(-ds*.22)*.11)*exp(-s*.0042);}return c*on;}
void main(){CELL=60.;PL=.6;AMB=vec3(.06,.05,.09);STEP=.95;TM=1500.;vec3 ro=vec3(118.-42.*T,7.+3.5*T+1.0*T*T,600.-24.*T);
 vec3 rd=look(ro,vec3(-92.-6.*T,92.+2.*T+24.*smoothstep(1.2,3.6,T),0),0.,1.2);vec3 c=rad(ro,rd,150);
 if(c.r<0.){float t=-ro.y/rd.y;vec3 p=ro+rd*t;vec3 n=wav(p.xz,t,.13*exp(-t*.0016));vec3 r=reflect(rd,n);r.y=abs(r.y)+.002;r=normalize(r);vec3 o=p+vec3(0,.05,0);c=max(rad(o,r,95),0.)+beams(o,r,HT);c=c*(.16+.84*pow(1.-max(-rd.y,0.),4.))*.85+vec3(.004,.008,.02);HT=t;}
 c+=beams(ro,rd,HT);vec3 o_=max(c,0.)*1.12;if(any(isnan(o_))||any(isinf(o_)))o_=vec3(.05);O=vec4(clamp(o_,0.,400.),1);}
