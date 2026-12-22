// 曼哈顿：大道峡谷 + 悬日 + 帝国大厦
const vec3 S=normalize(vec3(-.012,.052,1.));const vec3 EB=vec3(56,0,640);int mt;vec3 lp;float lid;
vec3 sky(vec3 d){float m=max(dot(d,S),0.),y=max(d.y,0.);vec3 c=mix(vec3(1.0,.46,.18),vec3(.42,.28,.33),smoothstep(0.,.3,y));c=mix(c,vec3(.10,.19,.40),smoothstep(.16,.7,y));
 c+=vec3(1.,.5,.18)*(.7*pow(m,12.)+1.6*pow(m,140.));c+=vec3(1.,.75,.4)*60.*smoothstep(.99962,.99978,m);
 float w=fbm2(d.xz/(y+.1)*vec2(1.3,.35)+2.,6);c+=vec3(1.,.5,.3)*smoothstep(.48,.8,w)*.4*smoothstep(.03,.2,y);return c;}
float esb(vec3 p){p-=EB;float b=bx(p-vec3(0,222,0),vec3(42,224,32));if(b>14.)return b;
 float d=bx(p-vec3(0,12,0),vec3(41,12,30));d=min(d,bx(p-vec3(0,45,0),vec3(34,45,25)));d=min(d,bx(p-vec3(0,55,0),vec3(29,60,22)));
 float sh=max(bx(p-vec3(0,150,0),vec3(26,170,19)),-bx(p-vec3(0,200,-20),vec3(9,190,3.2)));d=min(d,sh);d=min(d,bx(p-vec3(0,160,0),vec3(20,170,21)));
 d=min(d,bx(p-vec3(0,335,0),vec3(15,8,13)));d=min(d,cyl(p-vec3(0,355,0),6.2,22.));vec2 q=abs(p.xz);d=min(d,max(max(min(q.x-1.3,q.y-1.3),max(q.x,q.y)-9.+(p.y-343.)*.16),abs(p.y-355.)-20.));
 float hh=p.y-377.;d=min(d,max(length(p.xz)-6.2+hh*.55,max(-hh,hh-8.))*.85);d=min(d,cap(p,vec3(0,380,0),vec3(0,441,0),.75+.9*step(p.y,412.)));return d;}
float car(vec3 q,float id){float b=bx(q-vec3(0,.72,0),vec3(.62,.12,2.0))-.27;vec3 c=q-vec3(0,1.24,.15);c.xz*=1.+max(c.y,0.)*.35;return min(b,(bx(c,vec3(.52,.18,.95))-.2)*.8);}
float cars(vec3 p){float d=1e9;if(p.y>6.)return p.y-3.;float lx=clamp(floor((p.x+9.)/3.6),0.,4.);p.x-=-7.2+lx*3.6;float v=6.+2.*h11(lx+2.);float z=p.z-v*T-lx*5.7;float id=floor(z/11.);z=z-(id+.5)*11.;float r=h21(vec2(id,lx+4.));
 vec3 q=vec3(p.x,p.y,z-1.2*(h21(vec2(id,lx))-.5));d=r<.72?car(q,r):1e9;lp=q;lid=r;return min(d,min(max(5.6-abs(z),.35)+.6,length(vec2(abs(p.x)-3.0,0.))+1.2));}
float lots(vec3 p){if(p.y>200.)return p.y-184.;float s=sign(p.x);float x=abs(p.x);float id=floor(p.z/21.);float z=p.z-(id+.5)*21.;float k=mod(id,4.);float edge=10.5-abs(z)+1.1;
 if(k>2.5)return max(edge,min(edge,1e3));float r=h21(vec2(id,s+7.)),r2=h21(vec2(id*3.1,s+17.));
 bool eb=s>0.&&p.z>EB.z-45.&&p.z<EB.z+45.;if(eb)return edge+1.;
 float gl=step(.66,r2);float H=gl>.5?60.+55.*r:22.+48.*r;if(id<9.)H+=gl>.5?60.*r:35.*r2;float d=bx(vec3(x-35.,p.y-H*.5,z),vec3(19.,H*.5,10.1));
 if(gl<.5){float H2=H+(8.+26.*r2);d=min(d,bx(vec3(x-39.,p.y-H2*.5,z),vec3(17.,H2*.5,7.6)));if(r>.55)d=min(d,bx(vec3(x-41.,p.y-(H2+14.)*.5,z),vec3(12.,(H2+14.)*.5,5.)));
  d=min(d,bx(vec3(x-34.6,p.y-H+.2,z),vec3(19.,.45,10.4)));
  if(r<.55){vec3 q=vec3(x-24.,p.y-H2-6.5,z);q.x=x-27.;float w=cyl(q,2.1,2.4);w=min(w,max(length(q.xz)*.75+(q.y-4.2)*.75,2.4-q.y));q.xz=abs(q.xz)-1.4;w=min(w,max(length(q.xz)-.14,abs(q.y+4.)-2.));d=min(d,w);}}
 lid=mt==1?lid:lid;return min(d,edge+.0);}
float furn(vec3 p){if(p.y>12.)return p.y-10.;float x=abs(p.x);float z=mod(p.z,42.)-21.;vec3 q=vec3(x-12.6,p.y,z);
 float d=max(length(q.xz)-.09,p.y-8.6);d=min(d,cap(q,vec3(0,8.6,0),vec3(-2.4,9.1,0),.07));d=min(d,bx(q-vec3(-2.6,9.05,0),vec3(.5,.06,.16)));
 float zz=mod(p.z,84.)-62.;q=vec3(x-11.9,p.y,zz);d=min(d,max(length(q.xz)-.1,p.y-6.8));d=min(d,cap(q,vec3(0,6.7,0),vec3(-6.4,6.9,0),.07));d=min(d,bx(q-vec3(-6.2,6.2,0),vec3(.17,.52,.17)));return d;}
float map(vec3 p){mt=0;float a=lots(p),b=esb(p);float c=cars(p);vec3 cl=lp;float ci=lid;float f=furn(p);float d=min(min(a,b),min(c,f));mt=d==b?1:d==c?2:d==f?3:0;lp=cl;lid=ci;return d;}
float cityH(vec2 i){vec2 c=(i+.5)*CELL;if(abs(c.x)<78.||c.y<60.)return 0.;if(distance(c,EB.xz)<90.)return 0.;float r=h21(i+2.);float k=smoothstep(150.,420.,abs(c.x));float fr=c.y>760.?1.:.45+.55*k;return (40.+200.*r*r*r+50.*r)*fr;}
vec3 fog(vec3 c,vec3 ro,vec3 rd,float t){float m=max(dot(rd,S),0.);float a=1.-exp(-pow(max(t,0.)*.00062,1.25));return mix(c,mix(vec3(.34,.25,.27),vec3(1.05,.50,.20),pow(m,6.)),a)+vec3(1.,.55,.22)*pow(m,30.)*.22*(1.-exp(-t*.01));}
vec3 env(vec3 p,vec3 r){if(r.y<0.)return vec3(.10,.08,.08);float k=abs(r.x)/max(length(r.xz),.01);float el=r.y/max(abs(r.x),.03);float sk=smoothstep(2.2,4.5,el+(p.y-30.)*.03);vec3 b=vec3(.16,.12,.115)*(.5+n2(vec2(r.z/max(abs(r.x),.1)*6.,el*9.)));return mix(b,sky(r),sk);}
vec3 facade(vec3 p,vec3 n,vec3 rd,float t,bool es){float s=sign(p.x);float id=es?77.:floor(p.z/21.);float r=h21(vec2(id,s+7.)),r2=h21(vec2(id*3.1,s+17.)),r3=h21(vec2(id,s+40.));
 vec3 al=r3<.33?vec3(.34,.17,.12):r3<.62?vec3(.46,.40,.33):vec3(.30,.28,.27);if(es)al=vec3(.55,.49,.42);
 float side=clamp(.5+p.y/90.,.35,1.4);float gz=max(dot(n,S),0.);vec3 amb=vec3(.34,.33,.42)*side+vec3(.75,.36,.15)*(.5+.5*n.z)*.55;
 if(n.y>.5)return al*(vec3(.5,.45,.5)+vec3(1.4,.7,.3)*gz);
 vec2 uv=fuv(p,n);bool gl=r2>.66&&!es;vec2 cl=gl?vec2(1.5,3.7):es?vec2(1.9,3.75):vec2(1.75+.6*r3,3.4);vec2 f=fp(t,n,rd,cl);
 if(p.y<5.&&!es){vec2 q=uv/vec2(7.,5.);float m=(1.-ln(q.x,.05,f.x*.4))*smoothstep(.95,.85,q.y);vec3 sc=mix(vec3(1.5,.95,.5),vec3(.9,1.,1.2),h11(floor(q.x)+id));float in_=.45+.75*smoothstep(0.,3.6,p.y)*(.6+.4*sin(uv.x*1.3+id))-.35*smoothstep(.45,.6,n2(vec2(uv.x*1.5,id)))*smoothstep(2.1,1.6,p.y);
  float sg=step(3.7,p.y)*step(p.y,4.6)*step(.4,h11(floor(q.x)*3.+id));return al*amb*.6+m*sc*in_*in_*.42*(1.-.6*ln(uv.x/1.6,.03,f.x))+sg*mix(vec3(1.6,.2,.15),vec3(.2,.7,1.7),h11(floor(q.x)+9.))*.3;}
 if(gl){vec2 i=floor(uv/cl);vec3 nn=normalize(n+(vec3(h21(i),h21(i+7.),h21(i+13.))-.5)*.03*(1.-smoothstep(.4,1.,max(f.x,f.y))));vec3 e=env(p,reflect(rd,nn));vec4 w=win(uv/cl,f,id+s,.22);float fr=.28+.72*pow(max(1.-abs(dot(n,rd)),0.),4.);
  return mix(vec3(.10,.10,.11)*amb,e*fr*vec3(.8,.95,1.05)*1.15+w.rgb*vec3(1.,.82,.6)*.42,w.a);}
 vec2 q=uv/cl,g=fract(q);float wx=es?.27:.27,wy=.31;float mx=1.-ln(q.x,.5-wx,f.x),my=1.-ln(q.y,.5-wy,f.y);float m=mx*my;vec4 w=win(q,f,id*1.7+s,.24);
 float sh=smoothstep(.0,.12,g.y-.2)*.0;vec3 e=env(p,reflect(rd,n));vec3 wall=al*amb*(.82+.3*fbm2(uv*.5,4))*(1.-.18*ln(uv.y/.45,.1,f.y*8.)*(1.-smoothstep(.2,.8,f.y*4.)));
 if(es){wall=mix(wall,vec3(.34,.33,.36)*amb,mx*.8);}
 float ed=ln(q.y,.5-wy+.05,f.y)-ln(q.y,.5-wy,f.y);wall*=1.+.35*max(-ed,0.);
 if(!es){float bc=ln(uv.y/(cl.y*6.),.03,f.y/6.);wall*=1.+.45*bc;wall*=1.-.35*smoothstep(.0,.08,g.y-.81)*mx*(1.-smoothstep(.3,1.,f.y));float sh2=smoothstep(.72,.8,g.y)*(1.-smoothstep(.3,1.,f.y));w.rgb*=1.-.6*sh2;w.rgb*=1.-.8*ln(g.y,.0,1.)-.75*smoothstep(.025,.01,abs(g.y-.5))*(1.-smoothstep(.1,.4,f.y));}
 return mix(wall,e*(.10+.75*pow(max(1.-abs(dot(n,rd)),0.),3.))+w.rgb/max(w.a,.3)*vec3(1.,.8,.55)*.5*(.7+.5*n2(uv*3.))*step(.01,w.a),m);}
vec3 shade(vec3 p,vec3 n,vec3 rd,float t){map(p);int m=mt;vec3 q=lp;float id=lid;vec3 c;vec2 uv=fuv(p,n);
 if(m==2){vec3 pa=id<.40?vec3(1.,.55,.03):id<.5?vec3(.55,.55,.56):id<.6?vec3(.03):vec3(.25,.03,.03);vec3 r=reflect(rd,n);float fr=.05+.6*pow(1.-max(dot(-rd,n),0.),4.);float gls=step(1.02,q.y)*step(abs(n.y),.8);
  c=mix(pa*(vec3(.30,.29,.36)+vec3(.9,.45,.2)*max(n.z,0.)+.35*max(n.y,0.)),vec3(.02),gls)+env(p,r)*fr;if(q.y<.42)c*=.12;
  float tl=step(q.z,-1.9)*smoothstep(.24,.12,length(vec2(abs(q.x)-.66,(q.y-.82)*1.6)));c+=tl*vec3(7.,.35,.15);if(id<.40&&q.y>1.55&&abs(q.x)<.4)c+=vec3(1.6,1.2,.6);return c*1.;}
 else if(m==3){c=vec3(.03);if(p.y>8.9)c+=vec3(3.,2.,1.);if(p.y>5.6&&p.y<6.75&&abs(abs(p.x)-5.7)<.24)c=vec3(.6,.38,.02)+step(6.35,p.y)*vec3(6.,.3,.15);return c;}
 else c=facade(p,n,rd,t,m==1);
 float rv=(T-.1)*(T-.1)*560.+T*60.-(p.z-6.)-p.y*.25;if(m==1&&p.y>340.)c=c*.7+vec3(1.,.72,.42)*(p.y>378.?1.2:.55)*(.6+.4*n.x);return blue(c,rv,uv,t,.035);}
vec3 ground(vec3 p,vec3 rd,float t){float x=abs(p.x);float f=t/R.y/max(-rd.y,.05);bool wk=x>10.8;float n=fbm2(p.xz*.8,5);vec3 al=wk?vec3(.20,.18,.17)*(1.-.25*(ln(p.x/1.5,.02,f/1.5)+ln(p.z/1.5,.02,f/1.5))):vec3(.05,.05,.055)*(.7+.6*n);
 float la=ln((p.x+9.)/3.6,.022,f/3.6)*step(x,9.2)*(1.-ln(p.z/9.,.32,f/9.));float zz=mod(p.z,84.);float cw=step(63.5,zz)*step(zz,67.5)*(1.-ln(p.x/1.3,.26,f/1.3))*step(x,10.5);
 al=mix(al,vec3(.6),max(la,cw)*.8);vec3 nn=normalize(vec3((n-.5)*.05,1.,(n2(p.xz*1.9)-.5)*.05));vec3 r=reflect(rd,nn);float wet=smoothstep(.42,.6,fbm2(p.xz*.16+9.,4))*(wk?.3:1.);
 vec3 e=env(vec3(p.x,8.,p.z),r);float g=pow(max(dot(normalize(vec3(rd.x*2.,rd.y,rd.z)),normalize(vec3(S.x*2.,-S.y,S.z))),0.),50.);
 vec3 c=al*(vec3(.36,.33,.40)+vec3(1.4,.65,.22)*.5)+ (e+vec3(2.6,1.2,.4)*g)*(.03+.6*pow(1.-max(-rd.y,0.),5.))*(.35+wet)*.8;
 float cr=cars(p+vec3(0,.3,0));c*=.35+.65*smoothstep(.0,.9,cr);
 float rv=(T-.1)*(T-.1)*560.+T*60.-(p.z-6.);return blue(c,rv,p.xz,t,.035);}
void main(){CELL=62.;PL=.3;AMB=vec3(.30,.22,.21);STEP=.85;TM=1400.;float k=smoothstep(.9,4.3,T);vec3 ro=vec3(1.8-1.6*T+2.*k,3.0+.5*T+178.*k*k,-6.+30.*T+30.*k);
 vec3 rd=look(ro,ro+vec3(.05+.035*k,.235-.10*k,1.),.02-.02*T*.3,1.02);vec3 c=rad(ro,rd,240);
 float t=HT;for(int i=0;i<3;i++){vec3 sp=vec3(-5.+5.*float(i),0.,74.+84.*float(i));float tt=(sp.z-ro.z)/rd.z;if(tt>0.&&tt<t){vec3 q=ro+rd*tt-sp;float w=1.+q.y*.22;float x=(q.x-.12*q.y-.6*sin(q.y*.5-T))/w;float a=smoothstep(1.4,0.,abs(x))*smoothstep(-.2,1.,q.y)*smoothstep(13.,2.,q.y)*smoothstep(.3,.75,fbm2(vec2(x*1.1,q.y*.35-T*1.7)+float(i)*9.,5));c=mix(c,vec3(1.25,.78,.5),a*.75*smoothstep(1.,1.8,T));}}
 vec3 o_=c*.92;if(any(isnan(o_))||any(isinf(o_)))o_=vec3(.05);O=vec4(clamp(o_,0.,400.),1);}
