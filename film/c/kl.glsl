// 双子塔：两个正方形叠成八角星，凹角补圆弧，向上六次收分
const float X0=50.;float LV;
float plan(vec2 p,float A){float a=max(abs(p.x),abs(p.y)),b=(abs(p.x)+abs(p.y))*.7071;float d=min(a,b)-A;float an=atan(p.y,p.x);an=mod(an,PI/4.)-PI/8.;float r=length(p);return min(d,length(vec2(r*cos(an)-A*.96,r*sin(an)))-A*.235);}
float tw(vec3 p){float b=cyl(p-vec3(0,226,0),25.,228.);if(b>10.)return b;float A=16.4;
 float d=max(plan(p.xz,A),p.y-246.);
 d=min(d,max(plan(p.xz,A*.885),p.y-292.));d=min(d,max(plan(p.xz,A*.77),p.y-330.));d=min(d,max(plan(p.xz,A*.60),p.y-350.));d=min(d,max(plan(p.xz,A*.44),p.y-366.));d=min(d,max(plan(p.xz,A*.29),p.y-379.));
 d=min(d,max(length(p.xz)-max(4.6-(p.y-376.)*.13,.3),abs(p.y-395.)-22.)*.95);d=min(d,length(p-vec3(0,421,0))-2.3);d=min(d,cap(p,vec3(0,380,0),vec3(0,452,0),.42));
 for(int i=0;i<4;i++)d=min(d,length(vec2(length(p.xz)-3.6+float(i)*.45,p.y-398.-float(i)*4.))-.32);return d;}
float map(vec3 p){float s=sign(p.x);vec3 q=vec3(abs(p.x)-X0,p.yz);float d=tw(q);
 vec3 b=q-vec3(15.,0,-24.);float bb=cyl(b-vec3(0,95,0),12.5,96.);if(bb<6.){bb=max(plan(b.xz,8.6),p.y-172.);bb=min(bb,max(plan(b.xz,6.6),p.y-186.));}d=min(d,bb);
 float e=bx(p-vec3(0,174.5,0),vec3(X0-14.,5.4,3.));if(e<8.){e=min(bx(p-vec3(0,171.6,0),vec3(X0-14.,1.9,2.4)),bx(p-vec3(0,177.3,0),vec3(X0-14.,1.9,2.4)));e=min(e,bx(p-vec3(0,174.4,0),vec3(X0-14.,.35,2.9)));e=min(e,bx(p-vec3(0,179.6,0),vec3(X0-14.,.3,2.9)));}
 d=min(d,e);vec3 g=vec3(abs(p.x),p.y,abs(p.z));d=min(d,cap(g,vec3(1.5,170,1.2),vec3(X0-17.,124,1.2),.75));
 d=min(d,bx(p-vec3(0,9,-14),vec3(92,9,30)));return d;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.12,.075,.09),vec3(.008,.014,.036),smoothstep(0.,.55,y));vec2 q=d.xz/(y+.22);float w=fbm2(q*1.3+vec2(.05*T,.02*T)+fbm2(q*2.1,4),6);float w2=fbm2(q*3.1+5.,5);
 c+=vec3(.13,.082,.088)*smoothstep(.32,.8,w)*(.35+w2)*(.35+.65*smoothstep(.7,.05,y));
 float fl=exp(-max(T-2.75,0.)*7.)*step(2.75,T)+.7*exp(-max(T-3.0,0.)*5.)*step(3.0,T);
 c+=vec3(.55,.62,1.1)*fl*1.1*smoothstep(.25,.75,w)*exp(-dot(d.xy-vec2(-.42,.42),d.xy-vec2(-.42,.42))*5.);
 float bx_=d.x/max(-d.z,.05)+.62;float by=d.y/max(-d.z,.05);float pth=.10*(fbm2(vec2(by*5.,2.),5)-.5)*2.+.05*(n2(vec2(by*38.,4.))-.5);float bo=abs(bx_-pth);
 if(d.z<0.)c+=vec3(.75,.8,1.3)*fl*(smoothstep(.0045,.0,bo)*7.+exp(-bo*38.)*.5)*smoothstep(1.05,.8,by)*step(.0,by);return c;}
float cityH(vec2 i){vec2 c=(i+.5)*CELL;if(abs(c.x)<150.&&c.y>-110.)return 0.;if(c.y>0.)return 0.;float r=h21(i*1.3+11.);return (18.+130.*r*r*r+26.*r)*(c.y>-260.?.6:1.);}
vec3 fog(vec3 c,vec3 ro,vec3 rd,float t){float a=1.-exp(-t*.00055);return mix(c,vec3(.10,.07,.09),a);}
vec3 shade(vec3 p,vec3 n,vec3 rd,float t){vec3 q=vec3(abs(p.x)-X0,p.yz);float an=atan(q.z,q.x);vec2 uv;vec3 c;
 float rv=(clamp((T-.15)/1.6,0.,1.)*1.1-.02)*452.-p.y;
 if(p.y<18.5&&abs(p.x)<92.5&&p.z<16.5&&p.z>-45.){uv=fuv(p,n);vec2 cl=vec2(4.,4.5);vec4 w=win(uv/cl,fp(t,n,rd,cl),5.,.85);c=n.y>.5?vec3(.03):w.rgb*.9+vec3(.03);return blue(c,rv,uv,t,.07);}
 bool br=abs(p.x)<X0-15.5&&p.y>120.&&abs(p.z)<4.5;
 if(br){uv=vec2(p.x,p.y);float w=ln(p.x/2.4,.07,t/(R.y*FOC)/2.4);bool leg=p.y<169.;c=leg?vec3(.75,.8,.9)*.75:(n.y<-.5?vec3(.5,.55,.65)*.7:mix(vec3(1.5,1.25,.9),vec3(.4),max(w,step(1.55,abs(p.y-(p.y>174.4?177.3:171.6))))));return blue(c,rv,uv,t,.07);}
 float rr=length(q.xz);uv=vec2(an*20.,p.y);float fh=4.;float f=t/(R.y*FOC)/fh;float g=fract(p.y/fh);
 float fa=smoothstep(.35,1.,f);float gls=mix(smoothstep(.36,.42,g)*smoothstep(.98,.92,g),.5,fa);
 float bul=mix(sin(clamp(g/.36,0.,1.)*PI),.4,fa); // 不锈钢遮阳环
 // 每个收分平台向上的泛光
 float L[7]=float[7](18.,246.,292.,330.,350.,366.,379.);float up=0.;for(int i=0;i<7;i++){float h=p.y-L[i];if(h>=0.)up=exp(-h/(i==0?120.:26.))*(i==0?.75:1.35);}
 float se=.5+.5*dot(n,normalize(vec3(-sign(p.x)*.2,-.25,.9)));vec3 st=vec3(.80,.90,1.08);
 vec3 r=reflect(rd,normalize(n+vec3(0,(g-.18)*1.6*(1.-fa),0)));
 float cor=.55+.45*smoothstep(-.02,.25,abs(sin(an*8.)));
 c=st*(.10+.62*up)*(.15+1.05*se)*(.25+.95*bul)*cor+sky(vec3(r.x,abs(r.y),r.z))*.6;
 vec2 cl=vec2(1.9,fh);vec4 w=win(vec2(an*rr/1.9,p.y/fh),vec2(f*2.),7.+sign(p.x),.55);
 vec3 gc=vec3(.02,.03,.05)+sky(vec3(r.x,abs(r.y),r.z))*.5+mix(w.rgb*vec3(1.,.95,.85)*.8,vec3(.27,.23,.18),fa)+st*up*.10*se;
 c=mix(c,gc,gls);if(n.y>.6)c=st*1.6*up+vec3(.1);
 if(p.y>380.){c=st*(1.5+1.2*max(n.x*-.3+n.z,0.));if(p.y>450.)c=vec3(8,.5,.3);}
 return blue(c,rv,uv,t,.07);}
vec3 ground(vec3 p,vec3 rd,float t){
 bool pool=abs(p.x)<150.&&p.z>40.&&p.z<420.;
 if(!pool){float tr=fbm2(p.xz*.06,5);return vec3(.012,.02,.014)*(1.+2.*tr)+vec3(1.,.6,.25)*smoothstep(.985,1.,n2(p.xz*.12))*1.5;}
 return vec3(-1);}
void main(){CELL=52.;PL=.26;AMB=vec3(.05,.045,.07);STEP=.85;vec3 ro=vec3(-120.+34.*T,5.+7.*T+1.5*T*T,440.-19.*T);
 vec3 rd=look(ro,vec3(-4.,172.+3.*T,0),.0,.86);vec3 c=rad(ro,rd,150);
 if(c.r<-.5||(rd.y<0.&&HT==-ro.y/rd.y&&c.r<0.)){float t=-ro.y/rd.y;vec3 p=ro+rd*t;vec3 n=wav(p.xz,t,.085*exp(-t*.0012));
  float ft=0.;for(int i=0;i<9;i++){vec2 q=vec2(-64.+16.*float(i),150.);ft+=exp(-length(p.xz-q)*.16);}
  vec3 r=reflect(rd,n);r.y=abs(r.y)+.002;c=rad(p+vec3(0,.05,0),normalize(r),100);c=max(c,0.)*(.18+.8*pow(1.-max(-rd.y,0.),4.))+vec3(.003,.006,.012)+ft*vec3(.25,.5,1.)*.5;HT=t;}
 for(int i=0;i<9;i++){vec3 sp=vec3(-64.+16.*float(i),0.,150.);float tt=(sp.z-ro.z)/rd.z;if(tt>0.&&tt<HT+1.){vec3 q=ro+rd*tt-sp;float H=(15.+13.*sin(float(i)*.75+T*3.2))*(.05+.95*smoothstep(1.,1.9,T));if(q.y>34.||q.y<0.)continue;float w=.35+.05*max(q.y,0.);
   c+=mix(vec3(.25,.55,1.3),vec3(1.1,.35,.9),.5+.5*sin(float(i)*.7+T*2.))*smoothstep(w*2.4,0.,abs(q.x))*step(0.,q.y)*smoothstep(H,H*.4,q.y)*(.45+.9*n2(vec2(q.x*3.,q.y*.9-T*14.)+float(i)*5.));}}
 vec3 o_=max(c,0.)*1.15;if(any(isnan(o_))||any(isinf(o_)))o_=vec3(.05);O=vec4(clamp(o_,0.,400.),1);}
