// 虹膜微距：极坐标纤维 + 角膜折射
float PU;
float fib(vec2 p){float r=length(p),a=atan(p.y,p.x);float k=(r-PU)/(1.-PU);
 vec2 c=vec2(cos(a),sin(a));float w=fbm2(c*3.+k*1.4,4)*.55;
 vec2 d=vec2(cos(a+w*.32),sin(a+w*.32));
 float f1=fbm2(d*26.+vec2(k*1.3),5);float f2=fbm2(d*62.+vec2(k*2.4,3.),4);
 float v=pow(1.-abs(2.*f1-1.),3.)*.75+pow(1.-abs(2.*f2-1.),3.)*.35;
 float cr=smoothstep(.0,.55,fbm2(c*5.+k*5.,3)-.42)*smoothstep(.16,.4,k)*smoothstep(1.,.6,k);
 v*=1.-1.5*cr;
 float col=.27+.05*n2(c*7.);v+=.5*exp(-pow((k-col)*13.,2.))*(0.5+f1);
 v*=.75+.25*smoothstep(0.,.1,k);return v;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;uv=rot(.05*T)*uv;
 float zoom=1.02-.13*T;vec2 p=uv*zoom*1.22-vec2(.20-.04*T,.02);
 PU=mix(.46,.27,smoothstep(.12,.75,T))+.012*sin(T*11.)*exp(-T*2.);
 float rr=length(p);vec2 q=p*(1.-.05*(1.-rr*rr));float r=length(q),a=atan(q.y,q.x);float k=clamp((r-PU)/(1.-PU),0.,1.);
 vec3 L=normalize(vec3(-.55,.6,.55));float e=.0022;
 float h=fib(q),hx=fib(q+vec2(e,0)),hy=fib(q+vec2(0,e));
 vec3 n=normalize(vec3(-(hx-h)/e*.045,-(hy-h)/e*.045,1.));
 float dl=max(dot(n,L),0.);float sp=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),28.);
 vec2 c=vec2(cos(a),sin(a));
 vec3 outer=mix(vec3(.02,.13,.24),vec3(.12,.36,.40),h);vec3 inner=mix(vec3(.28,.09,.015),vec3(1.,.52,.12),h);
 vec3 al=mix(inner,outer,smoothstep(.16,.46,k+.22*(fbm2(c*6.+k,3)-.5)));
 al*=.35+1.1*h;
 float side=.45+.95*smoothstep(.95,-.95,dot(q,normalize(L.xy))); // 角膜把光聚到对侧
 vec3 col=al*(dl*2.3*side+.12)+sp*.22*vec3(.8,.95,1.)*side;
 col*=smoothstep(1.02,.8,r)*.93+.07;
 float pm=smoothstep(PU-.012,PU+.02+.012*n2(c*30.),r);col*=pm;
 col+=vec3(.5,.2,.05)*exp(-pow((r-PU-.008)*70.,2.))*.35;
 vec3 scl=vec3(.55,.5,.5)*(.34+.25*fbm2(p*4.,4));float vein=pow(1.-abs(2.*fbm2(p*vec2(5.,9.)+2.,5)-1.),16.);scl=mix(scl,vec3(.40,.16,.13),vein*.3);
 scl*=vec3(.5,.55,.7)*.42*smoothstep(1.55,.9,length(p*vec2(.95,1.1)));
 col=mix(col,scl,smoothstep(.95,1.12,rr+.015*n2(c*12.)));
 vec2 w=p-vec2(-.27,.30);w=rot(-.12)*w;w.x+=w.y*w.y*.5;w.y+=w.x*w.x*.35;vec2 b=abs(w)-vec2(.17,.12);float wd=max(b.x,b.y);
 float win=smoothstep(.006,-.006,wd)*smoothstep(.004,.010,abs(w.x))*smoothstep(.004,.010,abs(w.y+.01));
 col+=win*vec3(.85,.95,1.1)*(.5+.9*fbm2(w*9.,3));
 col+=vec3(.5,.7,1.)*.05*smoothstep(.75,.0,length(p-vec2(.3,-.45)));
 O=vec4(col*1.35,1);}
