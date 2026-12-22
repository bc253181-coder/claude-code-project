// 深海水母：体积发光积分
vec3 acc(vec3 p,float ph,out float d){ // 单位水母，伞半径约 1
 float pul=sin(ph);float pu=.5+.5*pul;
 float th=atan(p.z,p.x),r=length(p.xz);
 float sq=mix(.86,1.1,pu);vec3 q=p;q.xz/=sq;q.y/=mix(1.12,.9,pu);
 float R0=length(q*vec3(1.,1.25,1.));
 float rim=-.18+.035*cos(th*16.)+.02*sin(th*5.+ph);
 float cut=smoothstep(rim-.05,rim+.03,q.y);
 float shell=abs(R0-1.-.012*cos(th*32.)*smoothstep(.2,1.,r));
 float below=max(rim-q.y,0.);
 vec3 c=vec3(0);
 float ribs=.45+.55*pow(.5+.5*cos(th*16.),6.);
 c+=vec3(.16,.42,1.)*cut*(exp(-shell*shell*2600.)*1.5*ribs+exp(-shell*26.)*.16);
 c+=vec3(1.,.42,.5)*exp(-pow(length(vec2(R0-1.,q.y-rim))*20.,2.))*2.6*(.5+.5*cos(th*48.));
 float in2=length((q-vec3(0,.14,0))*vec3(1.,1.6,1.));
 c+=vec3(.1,.2,.7)*smoothstep(.95,.0,in2)*.14*cut;
 float a4=atan(sin(th*4.),cos(th*4.))/4.;vec2 g=vec2(r*cos(a4)-.36,r*sin(a4));
 float ring=length(vec2(length(g)-.17,(q.y-.36)*1.3));
 c+=vec3(1.,.38,.75)*exp(-ring*ring*900.)*2.2;
 d=min(max(shell,below),abs(ring));
 if(p.y<.1){float dn=.1-p.y;
  float n=22.;float id=floor(th/(2.*PI)*n+.5);float hh=h11(id+3.);float len=2.6+2.2*hh;
  float wv=.10*sin(dn*2.4-ph*1.+id*1.7)*min(dn,1.6);float wv2=.07*sin(dn*4.1-ph*1.3+id*2.9)*min(dn,1.4);
  float tr=.93*sq*(1.-.16*min(dn,2.5))+wv;float ta=id/n*2.*PI+wv2;
  float dd=length(p.xz-tr*vec2(cos(ta),sin(ta)));float f=smoothstep(len,len*.3,dn)*smoothstep(.1,.35,dn);
  c+=vec3(.35,.55,1.)*f*(exp(-dd*dd*9000.)*3.4+exp(-dd*34.)*.12);
  c+=vec3(1.,.6,.6)*f*exp(-dd*dd*4000.)*2.*pow(.5+.5*sin(dn*46.+id),12.);
  d=min(d,mix(9.,dd,step(.001,f)));
  float b4=floor(th/(2.*PI)*4.+.5)/4.*2.*PI+.5*sin(dn*1.5-ph*.8);
  vec2 oc=.17*(1.+.35*dn)*vec2(cos(b4),sin(b4))+.09*vec2(sin(dn*3.-ph),cos(dn*2.6-ph*.9))*min(dn,1.);
  float od=length(p.xz-oc);float fr=.06+.075*n3(vec3(p.xz*9.,p.y*7.+ph*.4));fr*=smoothstep(3.1,.6,dn);
  c+=vec3(1.,.5,.62)*exp(-pow(max(abs(od-fr),0.)*52.,2.))*.95*smoothstep(3.1,.8,dn);
  d=min(d,abs(od-fr));}
 return c;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
 vec3 ro=vec3(-.5+.22*T,-1.15+.22*T,3.7-.34*T);vec3 f=normalize(vec3(.12,.02,0.)+vec3(0,-.28,0)-ro),r=normalize(cross(f,vec3(.12,1,0))),u=cross(r,f);
 vec3 rd=normalize(f*1.15+uv.x*r+uv.y*u);
 float up=.5+.5*rd.y;
 vec3 col=mix(vec3(.0012,.004,.014),vec3(.006,.07,.13),pow(up,2.6)*1.5);
 float an=atan(uv.x+.25,1.25-uv.y);float ray=fbm2(vec2(an*13.,T*.25),4)*fbm2(vec2(an*31.+4.,T*.4),3);
 col+=vec3(.05,.34,.5)*ray*smoothstep(-.6,.7,uv.y)*.75;
 for(int j=4;j>=0;j--){vec3 c;float s;float ph;
  if(j==0){c=vec3(.18,.02+.05*T,0.);s=1.;ph=T*3.1+.6;}
  if(j==1){c=vec3(-4.1,1.3+.05*T,-4.2);s=1.;ph=T*2.6+2.;}
  if(j==2){c=vec3(5.4,-.2+.05*T,-5.5);s=1.05;ph=T*2.8+4.;}
  if(j==3){c=vec3(2.6,3.4,-9.);s=1.;ph=T*2.4+1.;}
  if(j==4){c=vec3(-8.5,-1.4,-10.);s=1.;ph=T*2.5+5.;}
  mat2 tl=rot(j==0?-.26:.3*sin(float(j)*2.));
  vec3 o=(ro-c)/s,d=rd;o.xy=tl*o.xy;d.xy=tl*d.xy;
  vec3 cc=vec3(0,-1.7,0);vec3 k=vec3(1.45,3.1,1.45);vec3 oo=(o-cc)/k,dd=d/k;float A=dot(dd,dd),B=dot(oo,dd),C=dot(oo,oo)-1.,H=B*B-A*C;
  if(H>0.){H=sqrt(H);float t=max((-B-H)/A,.0),te=(-B+H)/A;float mn=j==0?.011:.024;t+=mn*h21(gl_FragCoord.xy+float(j));
   vec3 s2=vec3(0);for(int i=0;i<230;i++){if(t>te)break;float di;vec3 e=acc(o+d*t,ph,di);float st=clamp(di*.45,mn,.16);s2+=e*st;t+=st;}
   float fade=exp(-length(c-ro)*.16+.55);col=col*(1.-.25*clamp(s2.b,0.,1.))+s2*fade*(j==0?5.:4.);}}
 for(int i=0;i<6;i++){float z=1.+float(i)*.8;vec2 q=uv*z*5.+vec2(float(i)*7.3+.2*T,-.25*T*z);vec2 id=floor(q);vec2 o=vec2(h21(id),h21(id+5.))*.6+.2;float s=h21(id+9.);
  float dd=length(fract(q)-o);col+=vec3(.35,.6,.8)*smoothstep(.05*s,.0,dd)*step(.62,s)*.35/z;}
 O=vec4(col,1);}
