// 鹦鹉螺：对数螺线，每转一圈恰好放大三倍
const float B=.17484956;const float K=.5;float PH;int mid;
float map(vec3 p){float r=max(length(p.xy),1e-4),th=atan(p.y,p.x);float n=(log(r)-B*th)/(2.*PI*B);float d=1e9;mid=0;
 for(int i=0;i<2;i++){float m=floor(n)+float(i);float f=th+2.*PI*m;float Rn=exp(B*f);vec2 q=vec2(r-Rn,p.z)/Rn;
  float l=length(q);float tb=l-K;float sh=(abs(tb+.018)-.02)*Rn;
  float g=f*17./(2.*PI)+PH;float bow=.62*(1.-l*l/(K*K));float x=g+bow;float se=(abs(fract(x)-.5)*2.*PI/17.*.9-.010)*Rn*.8;
  float hole=(length(q-vec2(-.04,0))-.055)*Rn;se=max(max(se,tb*Rn),-hole);
  if(sh<d){d=sh;mid=1;}if(se<d){d=se;mid=2;}}
 return max(d,p.z-.0);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
 float z=exp(-.55*T-.05*T*T);
 vec3 ro=vec3(.55,-1.75,2.25)*1.5,ta=vec3(.12,.16,0.);vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 vec2 v=rot(.25*T-.2)*uv;vec3 rd=normalize(f*1.55+v.x*r+v.y*u);ro*=z;ta*=z;PH=0.;
 float t=(ro.z-.001)/-rd.z*.999;float d=0.;for(int i=0;i<150;i++){d=map(ro+rd*t);if(d<.0004*z||t>12.*z)break;t+=d*.55;}
 vec3 p=ro+rd*t;int id=mid;float e=.0009*t;vec2 h=vec2(1,-1);
 vec3 n=normalize(h.xyy*map(p+h.xyy*e)+h.yyx*map(p+h.yyx*e)+h.yxy*map(p+h.yxy*e)+h.xxx*map(p+h.xxx*e));
 float sc=max(length(p.xy),.02);
 vec3 L=normalize(vec3(-.55,.42,.95));
 float ao=0.,w=1.;for(int i=1;i<=6;i++){float q=.035*float(i)*sc;ao+=w*(q-map(p+n*q))/sc;w*=.78;}ao=clamp(1.-3.4*ao,0.,1.);
 float sh=1.,q=.012*sc;for(int i=0;i<44;i++){vec3 s=p+L*q;if(s.z>0.)break;float k=map(s);sh=min(sh,11.*k/q);if(sh<.005)break;q+=max(k*.6,.008*sc);}sh=clamp(sh,0.,1.);
 float fr=pow(1.-max(dot(n,-rd),0.),3.);float cutf=smoothstep(.93,.99,n.z)*step(-.004*sc,p.z);
 float dp=clamp(-p.z/(K*sc),0.,1.);
 float film=dot(n,-rd)*2.2+fbm3(p/sc*5.,4)*1.5+dp*.8;
 vec3 iri=.5+.5*cos(6.2831*(film+vec3(.0,.33,.62)));
 vec3 al=mix(vec3(.86,.74,.62),iri*vec3(1.,.9,1.05),.42);
 float th=atan(p.y,p.x);al=mix(al,vec3(.8,.70,.58)*(.8+.4*fbm3(p/sc*vec3(30.),3)),cutf);
 float df=max(dot(n,L),0.);vec3 H=normalize(L-rd);float sp=pow(max(dot(n,H),0.),70.);
 vec3 c=al*(df*sh*vec3(1.,.84,.64)*3.3+(.35+.65*ao)*vec3(.20,.24,.36)*2.3);
 c+=al*vec3(1.,.42,.16)*1.5*(.4+.6*ao)*(1.-dp*.3)*(1.-cutf)*pow(1.-abs(dot(n,L)),2.); // 壳壁透光
 c+=sp*sh*vec3(1.,.95,.85)*2.4*(1.-cutf*.7)+iri*fr*.7*ao;
 c*=.5+.5*ao;
 c*=smoothstep(5.5*z,.8*z,length(p.xy-ta.xy));
 O=vec4(c*.58,1);}
