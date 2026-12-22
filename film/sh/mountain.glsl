// 云海群山：带侵蚀的分形地形
vec3 nd(vec2 x){vec2 i=floor(x),f=fract(x);vec2 u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
 float a=h21(i),b=h21(i+vec2(1,0)),c=h21(i+vec2(0,1)),d=h21(i+vec2(1,1));
 return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
float ter(vec2 x,int o){vec2 p=x*.42;float a=0.,b=1.;vec2 d=vec2(0);
 for(int i=0;i<o;i++){vec3 n=nd(p);d+=n.yz;a+=b*n.x/(1.+dot(d,d));b*=.5;p=mat2(.8,.6,-.6,.8)*p*2.;}
 return a*1.75-.35;}
vec3 nor(vec2 p,float t){float e=.0012*t+.0006;return normalize(vec3(ter(p-vec2(e,0),11)-ter(p+vec2(e,0),11),2.*e,ter(p-vec2(0,e),11)-ter(p+vec2(0,e),11)));}
const vec3 S=normalize(vec3(.62,.2,.72));
vec3 sky(vec3 d){float m=max(dot(d,S),0.);float y=max(d.y,0.);
 vec3 c=mix(vec3(1.05,.52,.26),vec3(.10,.2,.42),smoothstep(-.02,.42,y));
 c=mix(c,vec3(.35,.36,.52),.45*(1.-m)*(1.-smoothstep(0.,.4,y)));
 c+=vec3(1.,.55,.2)*(.55*pow(m,7.)+.9*pow(m,60.));c+=vec3(1.,.8,.5)*40.*smoothstep(.99965,.99985,m);
 float w=fbm2(d.xz/(d.y+.12)*vec2(.5,1.7),5);c+=vec3(1.,.5,.3)*smoothstep(.5,.85,w)*.35*smoothstep(.02,.2,y);return c;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
 /*RO*/vec3 ro=vec3(31.+.2*T,2.42-.19*T,14.+.95*T);/*E*/
 vec3 f=normalize(vec3(.42+.03*T,-.2,1.)),r=normalize(cross(vec3(.05,1,0),f)),u=cross(f,r);
 vec3 rd=normalize(f*1.35+uv.x*r+uv.y*u);
 float t=.05,h=0.;float fog=0.;vec3 fc=vec3(0);bool hit=false;float mu=max(dot(rd,S),0.);
 float jit=h21(gl_FragCoord.xy)*.5+.5;
 for(int i=0;i<210;i++){vec3 p=ro+rd*t;h=p.y-ter(p.xz,7);if(h<.0009*t){hit=true;break;}
  if(t>26.||(p.y>3.2&&rd.y>0.))break;
  float st=max(h*.42,.004*t)*(i==0?jit:1.);
  float top=.30+.34*n2(p.xz*1.3+vec2(.1*T,0))+.14*n2(p.xz*4.1-.1*T)+.06*n2(p.xz*11.);
  float de=smoothstep(.10,-.12,p.y-top)*3.4;
  if(de>0.){st=min(st,.05+.02*t);float a=(1.-exp(-de*st))*(1.-fog);
   float lit=smoothstep(-.35,.1,p.y-top);
   fc+=a*mix(vec3(.17,.2,.34),vec3(1.05,.66,.46)*(1.+1.3*pow(mu,5.)),lit);fog+=a;if(fog>.985)break;}
  t+=st;}
 vec3 col=sky(rd);
 if(hit){vec3 p=ro+rd*t;vec3 n=nor(p.xz,t);float dl=max(dot(n,S),0.);
  float sh=1.;if(dl>0.){float q=.02;for(int i=0;i<34;i++){vec3 s=p+S*q;float k=s.y-ter(s.xz,6);sh=min(sh,14.*k/q);if(sh<0.||s.y>3.2)break;q+=max(.02,k*.6);}sh=clamp(sh,0.,1.);}
  float str=fbm2(vec2(p.x*2.+p.z*2.,p.y*22.),4);
  vec3 rock=mix(vec3(.085,.07,.066),vec3(.22,.17,.15),str);
  float sn=smoothstep(.42,.72,n.y+.28*(fbm2(p.xz*14.,4)-.5))*smoothstep(.45,.95,p.y+.3*n2(p.xz*3.));
  vec3 al=mix(rock,vec3(.8,.85,.95),sn);
  float amb=.5+.5*n.y;float bk=max(dot(n,normalize(vec3(-S.x,.1,-S.z))),0.);
  vec3 c=al*(dl*sh*vec3(1.,.56,.29)*5.2+amb*vec3(.16,.22,.4)*.85+bk*vec3(.3,.2,.2)*.25);
  float a=1.-exp(-pow(t*.075,1.5));col=mix(c,mix(vec3(.3,.31,.46),vec3(1.1,.58,.32),pow(mu,3.)),a);}
 col=col*(1.-fog)+fc;
 O=vec4(col*.95,1);}
