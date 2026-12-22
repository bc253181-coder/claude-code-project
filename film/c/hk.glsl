// 香港中银大厦：正方形平面沿对角线切成四根三角柱，各自收于不同高度
const vec4 HQ=vec4(108,160,289,212); // +x +z -x -z
float quad(vec2 q,float y,float H){return max(max(q.x-26.,(abs(q.y)-q.x)*.7071),(y-H-(26.-q.x))*.7071);}
float map(vec3 p){float b=bx(p-vec3(0,190,0),vec3(28,192,28));if(b>12.)return b;
 float d=min(min(quad(p.xz,p.y,HQ.x),quad(p.zx,p.y,HQ.y)),min(quad(vec2(-p.x,p.z),p.y,HQ.z),quad(vec2(-p.z,p.x),p.y,HQ.w)));
 d=min(d,min(cap(p,vec3(-5,300,0),vec3(-5,367,0),.55),cap(p,vec3(-13,295,0),vec3(-13,367,0),.55)));return d;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.95,.42,.22),vec3(.20,.24,.40),smoothstep(0.,.2,y));c=mix(c,vec3(.018,.06,.17),smoothstep(.12,.6,y));
 c*=.55+.6*smoothstep(-.6,.9,dot(normalize(d.xz+1e-5),normalize(vec2(-.8,-.6))));
 vec2 q=d.xz/(y+.13);float w=fbm2(q*vec2(1.1,.6)+vec2(.02*T,3.),6);c+=mix(vec3(1.1,.45,.25),vec3(.16,.17,.28),smoothstep(0.,.4,y))*smoothstep(.45,.8,w)*.42*smoothstep(0.,.07,y);
 float a=atan(d.x,-d.z);float rg=.125+.12*fbm2(vec2(a*2.2+4.,1.),6)+.05*exp(-pow((a+.35)*2.2,2.));
 if(d.y<rg){vec3 m=vec3(.035,.04,.075)*(1.+.7*fbm2(vec2(a*30.,d.y*60.),4))+vec3(.12,.06,.09)*smoothstep(rg-.09,0.,d.y);vec2 g=vec2(a*420.,d.y*420.);m+=step(.965,h21(floor(g)))*smoothstep(.55,.1,length(fract(g)-.5))*vec3(1.,.7,.4)*smoothstep(rg-.02,.02,d.y);c=mix(m,c,smoothstep(rg-.0015,rg,d.y));}
 return c;}
float cityH(vec2 i){vec2 c=(i+.5)*CELL;float r=h21(i*1.37+5.);if(length(c)<75.)return 0.;if(c.y>250.)return 0.;float k=c.y>20.?mix(18.,62.,r):mix(60.,215.,r*r+.12*r);if(abs(c.x)<150.&&c.y<0.)k*=.62;return k;}
vec3 ground(vec3 p,vec3 rd,float t){if(p.z>262.){vec3 n=wav(p.xz,t,.35*exp(-t*.002));vec3 r=reflect(rd,n);return sky(abs(r))*.35+vec3(.01,.02,.04);}
 float s=ln(p.x/CELL,.16,t/R.y/40.)+ln(p.z/CELL,.16,t/R.y/40.);float c=n2(p.xz*.35);return vec3(.02,.022,.03)+min(s,1.)*vec3(1.,.5,.2)*(.12+.8*smoothstep(.62,.95,c));}
vec3 fog(vec3 c,vec3 ro,vec3 rd,float t){float a=1.-exp(-t*.00042);return mix(c,vec3(.22,.17,.24),a);}
vec3 shade(vec3 p,vec3 n,vec3 rd,float t){
 if(p.y>318.||(p.y>300.&&length(p.xz-vec2(-9,0))<6.&&n.y<.3))return vec3(.7,.72,.8)*.8+smoothstep(364.,367.,p.y)*vec3(6,.4,.2);
 float w=t/(R.y*FOC)/max(abs(dot(n,rd)),.2);float br;vec2 uv;float vm=mod(p.y-4.,52.);
 bool dg=abs(abs(n.x)-abs(n.z))<.15&&n.y<.3;bool rf=n.y>.3;
 float ex=max(abs(p.x),abs(p.z)),am=min(abs(p.x),abs(p.z));
 if(rf){uv=vec2(abs(n.x)>abs(n.z)?p.z:p.x,ex*1.414);br=max(sl(ex-am,1.3,w),sl(ex-25.6,.9,w));br=max(br,sl(abs(fract(uv.x/13.)-.5)*13.-6.5,.35,w)*.6);}
 else if(dg){float u=length(p.xz);uv=vec2(u,p.y);float z=abs(mod(p.y-4.,104.)-52.)/52.*36.77;br=max(sl((u-z)*.8,.95,w),max(sl(u-36.2,1.1,w),sl(u-.4,1.1,w)));}
 else{float u=abs(n.x)>abs(n.z)?p.z:p.x;uv=vec2(u,p.y);br=max(sl((abs(u)-abs(vm-26.))*.7071,.95,w),sl(abs(u)-25.4,1.1,w));}
 vec2 cl=vec2(1.85,4.);vec2 f=fp(t,n,rd,cl);vec2 id=floor(uv/cl);
 float fa=1.-smoothstep(.4,1.,max(f.x,f.y));vec3 nn=normalize(n+(vec3(h21(id),h21(id+7.),h21(id+13.))-.5)*.035*fa);
 vec3 r=reflect(rd,nn);vec3 e=sky(normalize(vec3(r.x,abs(r.y)+.22,r.z)))*vec3(.9,1.1,1.25)+vec3(.03,.07,.12)*(.3+p.y/300.);e+=vec3(.9,.42,.2)*.55*smoothstep(.42,.62,fbm2(vec2(r.x*5.+uv.x*.01,r.y*6.+p.y*.012),4))*smoothstep(260.,40.,p.y);
 float fr=.55+.45*pow(1.-max(dot(-rd,n),0.),4.);
 vec4 q=win(uv/cl,f,3.,.13);vec3 c=e*vec3(.72,.86,1.05)*fr*(.75+.25*q.a)*1.12+q.rgb*.55;
 c*=1.-.45*ln(uv.y/4.,.1,f.y);
 c=mix(c,vec3(1.02,1.05,1.12)*1.35,br);
 if(p.y<20.){float ar=smoothstep(.9,1.1,length(vec2(uv.x/9.,p.y/16.)));c=mix(vec3(1.3,.8,.4),vec3(.18,.16,.17)*(.7+.5*ln(uv.y/3.,.04,f.y)),ar);}
 float rv=(clamp((T-.15)/1.55,0.,1.)*1.12-.03)*330.-p.y;return blue(c+br*step(rv,0.)*0.,rv,uv,t,.09)+br*vec3(.25,.8,1.6)*step(rv,0.);}
void main(){CELL=46.;PL=.3;AMB=vec3(.13,.14,.22);float a=.98-.115*T;float D=408.-4.*T;vec3 ro=vec3(sin(a)*D,46.+30.*T,cos(a)*D);
 vec3 rd=look(ro,vec3(-6.-40.*cos(a)*.6,190.+5.5*T,40.*sin(a)*.6),0.,1.13);vec3 o_=rad(ro,rd,110)*.95;if(any(isnan(o_))||any(isinf(o_)))o_=vec3(.05);O=vec4(clamp(o_,0.,400.),1);}
