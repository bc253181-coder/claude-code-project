// 地球日出：真实的瑞利 + 米氏散射积分
const vec3 BR=vec3(9.,21.,52.);const float BM=5.;const float HR=.0052,HM=.0022,RA=1.032;
vec2 sph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
vec2 od(vec3 p,vec3 s){float L=sph(p,s,RA).y/7.;vec2 a=vec2(0);for(int i=0;i<7;i++){float h=length(p+s*L*(float(i)+.5))-1.;a+=exp(-max(h,0.)/vec2(HR,HM))*L;}return a;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;uv=rot(-.16)*uv;
 float d=1.42-.03*T;vec3 ro=vec3(0,0,d);float ft=asin(1./d);
 float ca=ft-.02;vec3 f=vec3(0,sin(ca),-cos(ca)),u=vec3(0,cos(ca),sin(ca)),r=vec3(1,0,0);
 vec3 rd=normalize(f*1.25+uv.x*r+uv.y*u);
 float sa=ft-.012+.021*T;vec3 s=normalize(vec3(.24,sin(sa),-cos(sa)));
 vec3 col=vec3(0);
 vec2 g=sph(ro,rd,1.),a=sph(ro,rd,RA);bool hit=g.x>0.&&g.x<1e8;
 if(!hit){vec3 q=rd*260.;vec3 id=floor(q);float st=h31(id);vec3 c=fract(q)-.5;
  col+=step(.988,st)*exp(-dot(c,c)*60.)*pow(h31(id+9.),3.)*vec3(.8,.9,1.2)*1.6;}
 else{vec3 p=ro+rd*g.x;p.yz=rot(.05*T+.9)*p.yz;p.xz=rot(.6)*p.xz;
  float land=smoothstep(.49,.53,fbm3(p*3.1+2.,7));
  float pop=smoothstep(.44,.8,fbm3(p*13.+5.,5));
  float road=pow(1.-abs(2.*fbm3(p*34.,4)-.95),14.);
  float dots=smoothstep(.62,.95,n3(p*950.))*smoothstep(.35,.7,n3(p*170.));
  float cl=smoothstep(.5,.75,fbm3(p*vec3(6,9,6)+fbm3(p*7.,4)*1.6,6));
  col+=land*pop*(dots*3.4+road*.3)*vec3(1.,.55,.2)*1.5*(1.-.85*cl);
  float nl=dot(normalize(ro+rd*g.x),s);
  col+=vec3(.012,.02,.04)*(.25+cl*1.4+land*.2);
  col+=max(nl+.06,0.)*mix(vec3(.02,.04,.08),vec3(1.,.72,.5),cl)*5.;}
 if(a.y>0.){float t0=max(a.x,0.),t1=hit?g.x:a.y;float dt=(t1-t0)/28.;vec2 acc=vec2(0);vec3 sr=vec3(0),sm=vec3(0);
  for(int i=0;i<28;i++){vec3 p=ro+rd*(t0+dt*(float(i)+.5));float h=length(p)-1.;vec2 de=exp(-max(h,0.)/vec2(HR,HM))*dt;acc+=de;
   float b=dot(p,s);float pr=sqrt(max(dot(p,p)-b*b,0.));float vis=b>0.?1.:smoothstep(.994,1.004,pr);
   if(vis>0.){vec2 l=od(p,s);vec3 at=exp(-(BR*(acc.x+l.x)+BM*1.1*(acc.y+l.y)));sr+=de.x*at*vis;sm+=de.y*at*vis;}}
  float mu=dot(rd,s),gg=.8;float pr=3./(16.*PI)*(1.+mu*mu),pm=3./(8.*PI)*(1.-gg*gg)*(1.+mu*mu)/((2.+gg*gg)*pow(1.+gg*gg-2.*gg*mu,1.5));
  vec3 tr=exp(-(BR*acc.x+BM*acc.y));col=col*tr+26.*(sr*BR*pr+sm*BM*pm);
  if(!hit)col+=tr*vec3(1.,.74,.46)*230.*smoothstep(.0145,.012,acos(clamp(mu,-1.,1.)));
 }else if(dot(rd,s)>.9)col+=vec3(1.,.74,.46)*230.*smoothstep(.0145,.012,acos(clamp(dot(rd,s),-1.,1.)));
 O=vec4(col,1);}
