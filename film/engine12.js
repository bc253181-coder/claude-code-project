// 《你们的生命不会呐喊吗？》 木刻：黑是沉默，刀痕是声音，颜色是别人的回应。全片没有人脸。
import{T,M,Geo,Wood}from'./wood12.js';
const W=1920,H=1080,V=(x,y,z)=>new T.Vector3(x,y,z),cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,k)=>a+(b-a)*k,st=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let sd=7;const rnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},R=(b=1,a=0)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
const hs=(i,k=0)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
let w,cam,atK,atM,atR,VC={rate:100};
// 现场原声的音量（只存音量曲线，不含声音本身）
const VO=(k,t)=>{const a=VC[k];if(!a||t<0)return 0;const x=t*VC.rate,i=Math.floor(x);return i+1<a.length?mix(a[i],a[i+1],x-i):0};
const ring=f=>{const e=w.U.uEv.value;for(let i=0;i<48;i++)e[i]=f(i*.036)};
// ---------- 模型 ----------
const c=(a,k=0,L=0)=>[a,k,L];
// 一个背对我们的女人；没有五官，头发盖住整个头
function woman(o={}){const G=new Geo,a=o.a??.6,h=o.h||1,hr=o.hr||'long',ha=o.ha??.5,hem=o.hem??.5;G.at(0,0,0,0,h);
for(const s of[-1,1]){G.seg([s*.075,.05,0],[s*.085,hem+.12,0],.036,.055,c(o.leg??.5),M.CL,8);G.sph(s*.075,.04,-.03,.045,.045,.11,c(.25),M.A,8)}
G.at(0,0,0,0,[1,1,.66]);const wst=o.wst??.185,pr=o.skirt?[[.30,hem],[.285,hem+.16],[.20,.93],[.165,1.0]]:[[.265,hem],[.25,hem+.2],[.215,.90],[wst,1.06]];
if(o.skirt){G.lathe(pr,c(o.skirt),M.CL,22);G.lathe([[.185,.92],[.18,1.04],[.205,1.24],[.20,1.34],[.13,1.42],[.055,1.47]],c(a),M.CL,22)}else G.lathe([...pr,[.215,1.25],[.21,1.34],[.14,1.42],[.055,1.47]],c(a),M.CL,22);G.pop();
for(const s of[-1,1]){const S=[s*.185,1.345,0],f=o.arm=='fwd',E=f?[s*.265,1.10,.03]:[s*.255,1.09,.03],Hn=f?[s*.10,1.10,-.24]:[s*.27,.84,-.03];if(o.arm=='up'&&s>0){const E2=[.29,1.30,-.20],H2=[.20,1.56,-.42];G.sph(...S,.082,.088,.082,c(a),M.CL,9);G.sph(...E2,.056,.056,.056,c(a),M.CL,8);G.seg(S,E2,.074,.055,c(a),M.CL,9);G.seg(E2,H2,.054,.042,c(a),M.CL,9);G.sph(...H2,.035,.05,.03,c(.95),M.A,8)}else{G.sph(...S,.078,.085,.075,c(a),M.CL,9);G.seg(S,E,.070,.056,c(a),M.CL,9);G.sph(...E,.056,.056,.056,c(a),M.CL,8);G.seg(E,Hn,.055,.040,c(a),M.CL,9);if(!f)G.sph(Hn[0],Hn[1]-.05,Hn[2],.034,.06,.035,c(.95),M.A,8)}}
G.cyl(0,1.50,0,.048,.045,.14,c(.85),M.A,10);
const y=1.635;G.sph(0,y,0,.108,.132,.122,c(ha),M.HR,20);
if(hr=='long'){G.at(0,0,.018,0,[1,1,.72]);G.lathe([[.085,1.17],[.12,1.24],[.128,1.42],[.118,1.56],[.110,1.66]],c(ha),M.HR,20);G.pop()}
if(hr=='crop'){for(const s of[-1,1])G.sph(s*.108,1.615,-.005,.016,.034,.022,c(.95),M.A,8)}
if(hr=='bob'){G.at(0,0,.006,0,[1,1,.95]);G.lathe([[.06,1.475],[.118,1.485],[.131,1.55],[.122,1.64],[.108,1.70]],c(ha),M.HR,20);G.pop()}
if(hr=='bun'){G.sph(0,1.68,.125,.055,.055,.05,c(ha),M.HR,12)}
if(hr=='low'){G.sph(0,1.555,.105,.06,.05,.045,c(ha),M.HR,12)}
if(hr=='pony'){G.sph(0,1.675,.12,.032,.032,.03,c(.2),M.A,8);let p=[0,1.68,.13];for(let i=1;i<7;i++){const q=[.004*i,1.68-.062*i,.13+.035*Math.sin(i*.55)];G.seg(p,q,.036-.003*Math.abs(i-3),.036-.003*Math.abs(i-2),c(ha),M.HR,9);p=q}}
if(hr=='braid')for(const s of[-1,1]){let p=[s*.07,1.58,.07];for(let i=1;i<9;i++){const q=[s*(.07+.012*i),1.58-.038*i,.085+.006*i];G.sph(...q,.027-.0014*i,.025,.024,c(ha),M.HR,8);p=q}G.sph(p[0],p[1]-.01,p[2],.022,.012,.022,c(1),M.A,8)}
if(hr=='perm')for(let i=0;i<46;i++){const u=hs(i,1)*6.283,v=.1+hs(i,2)*1.75;G.sph(Math.sin(u)*Math.sin(v)*.112,y+.012+Math.cos(v)*.135,Math.cos(u)*Math.sin(v)*.118,.036,.034,.036,c(ha),M.HR,8)}
if(o.bag){G.seg([.16,1.40,.07],[-.24,.98,.12],.010,.010,c(.9),M.A,5);G.box(-.27,.86,.10,.20,.24,.09,c(.35),M.HZ,.3)}
if(o.umb){const r=.62,n=8,u=[.16,1.05,-.16],t=[.10,2.02,-.02];G.seg(u,t,.010,.010,c(.9),M.A,5);G.at(t[0],t[1]-.02,t[2],0,1,-.10,.06);for(let i=0;i<n;i++){const A=i/n*6.283+.2,B=(i+1)/n*6.283+.2,f=(q,k,hh)=>[Math.cos(q)*k,hh,Math.sin(q)*k];const L=[[0,.0],[.35,-.035],[.72,-.135],[1,-.28]];for(let j=0;j<3;j++)G.quad(f(A,L[j+1][0]*r,L[j+1][1]),f(B,L[j+1][0]*r,L[j+1][1]),f(B,L[j][0]*r+1e-4,L[j][1]),f(A,L[j][0]*r+1e-4,L[j][1]),c(o.umb*(i%2?1:.72)),M.DG)}G.pop()}
G.pop();const m=G.mesh(w);m.ph=R(6.28);return m}
const put=(sc,m,x,z,ry=0,y=0)=>{m.position.set(x,y,z);m.rotation.y=ry;m.y0=y;sc.add(m);return m};
const sway=(L,t)=>L.forEach(m=>{m.rotation.z=.009*Math.sin(t*.9+m.ph);m.rotation.x=.006*Math.sin(t*.7+m.ph*2)});
const HR=['long','bob','bun','pony','low','perm','long','bob'];
const rw=(o={})=>woman({a:R(.95,.28),h:R(1.04,.91),hr:pick(HR),ha:R(.75,.35),hem:R(.62,.32),leg:R(.8,.2),bag:rnd()<.3?1:0,arm:rnd()<.6?'fwd':'dn',...o});
function sky(sc){const G=new Geo;G.sph(0,0,0,600,600,600,c(1),M.SKY,16);const m=G.mesh(w);m.nosh=1;sc.add(m);return m}
function grass(sc,n,f,hh=.8,a=1){const G=new Geo;for(let k=0;k<3;k++){const x=(k-1)*.05,b=.019,l=(k-1)*.12,q=.75+.25*(k%2);G.tri([x-b,0,0],[x+b,0,0],[x+l,q,0],c(a),M.GR);}const m=new T.InstancedMesh(G.geo(),w.mat,n);m.frustumCulled=false;const M4=new T.Matrix4,e=new T.Euler,q=new T.Quaternion;for(let i=0;i<n;i++){const[x,y,z,s=1]=f(i);e.set(0,R(.9,-.9),R(.16,-.16));M4.compose(V(x,y,z),q.setFromEuler(e),V(1,1,1).multiplyScalar(hh*s*R(1.25,.7)));m.setMatrixAt(i,M4)}m.nosh=1;sc.add(m);return m}
function notes(sc,L){const g=new T.InstancedBufferGeometry,p=new T.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);const n=L.length,P=new Float32Array(n*4),Q=new Float32Array(n*4),I=new Float32Array(n);L.forEach((a,i)=>{P.set([a.x,a.y,a.z,a.s],i*4);Q.set([a.r,a.k,a.c,a.q??hs(i,5)],i*4);I[i]=a.t??-9});const A=(k,a,s)=>{const b=new T.InstancedBufferAttribute(a,s);g.setAttribute(k,b);return b};const iP=A('iP',P,4),iR=A('iR',Q,4),iT=A('iT',I,1);g.instanceCount=n;const m=new T.Mesh(g,w.nmat);m.frustumCulled=false;m.isNote=1;m.iP=iP;m.iR=iR;m.iT=iT;m.L=L;sc.add(m);return m}
function mum(G,x,y,z,s=1,a=1){G.seg([x,y,z],[x+.06*s,y+.02*s,z-.40*s],.007*s,.005*s,c(.5),M.A,5);const ry=[[.135,.0,15,.95],[.112,.012,13,.02],[.105,.030,13,.95],[.074,.040,11,.02],[.068,.056,10,.95],[.030,.066,7,.02]];ry.forEach(([r0,h,n,L],k)=>{const r=r0*s,yy=y+(.05+h)*s;for(let i=0;i<n;i++){const A=i/n*6.283+k*.7+x*7,B=3.14/n*.80,f=(q,rr,e)=>[x+Math.cos(q)*rr,yy+e*s,z+Math.sin(q)*rr];const C=c(1,0,L);G.quad(f(A-B*.5,r*.1,0),f(A+B*.5,r*.1,0),f(A+B,r*.74,.012),f(A-B,r*.74,.012),C,M.EM);G.tri(f(A-B,r*.74,.012),f(A+B,r*.74,.012),f(A,r,.026),C,M.EM)}})}
// ---------- 场景 ----------
const SC={};
function pathSet(sc){const G=new Geo;for(let i=0;i<40;i++){const z=6-i*3,x=pth(z),x1=pth(z-3);G.quad([x-1.0,.0,z],[x+1.0,.0,z],[x1+1.0,.0,z-3],[x1-1.0,.0,z-3],c(.95),M.A)}
G.quad([-160,-.22,14],[160,-.22,14],[160,-.22,-200],[-160,-.22,-200],c(.34),M.A);
for(let k=0;k<3;k++){const z=-120-k*45,N=60;for(let i=0;i<N;i++){const f=u=>(9+k*8)*(.55+.45*Math.sin(u*.021+k*2.1)+.18*Math.sin(u*.063+k)),a=-240+i*8,b=a+8;G.quad([a,-1,z],[b,-1,z],[b,f(b),z],[a,f(a),z],c(.0,0,[.12,.24,.36][k]),M.HZ)}}
const hut=(x,z,s,l)=>{G.at(x,-.2,z,.3*Math.sign(-x),s);G.box(0,1.1,0,4.6,2.2,3,c(.5),M.BD);for(const q of[-1,1])G.quad([-2.8,2.05,q*2.1],[2.8,2.05,q*2.1],[2.5,3.5,0],[-2.5,3.5,0],c(.8),M.DG);if(l)G.box(.7,1.15,1.52,.62,.72,.04,c(1,0,1),M.EM);G.pop()};
hut(-15,-46,1,1);hut(-23,-54,1.1,0);hut(17,-60,1,1);hut(26,-52,1.1,0);hut(-34,-66,1.2,1);sc.add(G.mesh(w));sky(sc);
grass(sc,2600,()=>{const z=4.6-Math.pow(rnd(),1.35)*24,s=rnd()<.5?-1:1;return[pth(z)+s*(1.02+Math.pow(rnd(),1.7)*13),-.2,z,mix(.75,1.15,rnd())]},.82,.95);
const pg=new Geo;for(const[z,s]of[[-14,1],[-38,1],[-62,1]]){const x=pth(z)+2.4;pg.cyl(x,3,z,.09,.07,6.4,c(.4),M.BD,8);pg.box(x,5.7,z,1.3,.08,.08,c(.5),M.A)}for(const s of[-.5,.5]){let p=null;for(let i=0;i<=30;i++){const z=10-i*2.4,k=((10-z)%24)/24,q=[pth(z)+2.4+s,5.75-.5*Math.sin(k*3.14),z];if(p)pg.seg(p,q,.008,.008,c(0,0,.8),M.EM,4);p=q}}sc.add(pg.mesh(w))}
const pth=z=>.9*Math.sin(z*.045)-.02*z*0;
const PCAM=(k)=>[[.25,1.42,mix(4.9,4.3,k)],[.05,1.38,-6],mix(38,37,k)];
SC.path=()=>{sd=11;const sc=new T.Scene;pathSet(sc);const g=put(sc,woman({a:.98,skirt:.34,hr:'braid',ha:.42,hem:.40,h:.95,leg:.9}),0,0,0);const L=[g];
return{sc,L:[-.55,.75,.5],p:{uKey:.85,uAmb:.06,uRim:.5,uFog:.012,uFs:14,uFogL:.12,uWind:.16,uSky:[0,.13,.75,2.2],uMo:[.60,.665,.052,0],uDk:[.17,.37,.96,0]},sh:{c:[0,.6,-2],s:7,f:40},upd(t){sway(L,t)},cam(k){look(...PCAM(k))}}};
SC.ret=()=>{sd=11;const sc=new T.Scene;pathSet(sc);sd=77;const L=[];const g=put(sc,woman({a:.72,hr:'perm',ha:1.25,hem:.40,h:.90,arm:'dn',leg:.7}),0,0,0);L.push(g);
// 她身边，一拍一个
const S=[[-.72,.12],[.74,.05],[-1.45,-.35],[1.5,-.25],[-.40,-1.0],[.42,-1.05],[-2.2,.25],[2.25,.15],[-1.1,-1.5],[1.2,-1.6],[-2.0,-1.3],[2.1,-1.35],[-3.0,-.5],[3.05,-.6]];S.forEach(([x,z],i)=>{const m=put(sc,rw({arm:i%3?'dn':'fwd'}),x,z,R(.16,-.16));m.on=3.7+i*.31;L.push(m)});
for(let i=0;i<120;i++){const z=-2.4-Math.pow(i/120,1.15)*30,x=pth(z)*.6+R(1,-1)*(3.0+(-z)*.42);const m=put(sc,rw({a:R(1,.5)}),x,z,R(.2,-.2));m.on=7.95+i/120*2.4;L.push(m)}
// 每人手里一张彩色纸，风一起就飞起来
const N=[];for(let i=0;i<420;i++)N.push({x:R(9,-9),y:R(4.5,.2),z:R(1.5,-22),s:R(.17,.11),r:R(3,-3),k:Math.floor(R(16)),c:1+Math.floor(R(4)),t:-9});const nn=notes(sc,N);
return{sc,at:'M',L:[-.55,.75,.5],p:{uKey:.95,uAmb:.09,uRim:.5,uFog:.012,uFs:14,uFogL:.16,uWind:.2,uSky:[2,.10,1.0,1.3],uMo:[.5,.60,.075,0],uDk:[.17,.37,.96,0],uNL:.5},sh:{c:[0,.6,-3],s:9,f:46},
upd(t){sway(L,t);L.forEach(m=>{if(m.on!=null)m.visible=t>=m.on});const a=st(8.6,12.5,t);const P=nn.iP.array,Q=nn.iR.array;N.forEach((n,i)=>{const q=(t-8.2-hs(i,1)*2.2);if(q<0){P[i*4+1]=-99;return}const u=q*(.55+.5*hs(i,2));P[i*4]=n.x+Math.sin(u*1.3+i)*.7+q*.35;P[i*4+1]=-.3+q*(.75+.8*hs(i,3))+.3*Math.sin(u*2+i);P[i*4+2]=n.z+Math.cos(u+i)*.5;Q[i*4]=n.r+u*1.3*(i%2?1:-1)});nn.iP.needsUpdate=nn.iR.needsUpdate=true},
cam(k,t){const e=st(4.6,12,t),[p,q,f]=PCAM(0);look([mix(p[0],.0,e),mix(p[1],3.7,e),mix(p[2],9.4,e)],[q[0],mix(q[1],1.35,e),q[2]],f)}}};
SC.court=()=>{sd=21;const sc=new T.Scene,G=new Geo;G.quad([-12,0,8],[12,0,8],[12,0,-8],[-12,0,-8],c(.8),M.PZ);G.quad([-12,0,-7],[12,0,-7],[12,9,-7],[-12,9,-7],c(.42),M.BD);
for(let i=-5;i<=5;i++)G.box(i*2.1,4.5,-6.9,.18,9,.2,c(.6),M.BD);G.box(0,8.2,-6.8,24,.25,.4,c(.6),M.HZ);
G.box(0,.35,-5,9.6,.7,3.6,c(.7),M.HZ);G.box(0,1.75,-4.0,8.4,2.2,.5,c(.85),M.BD);G.box(0,2.92,-3.95,8.8,.16,.85,c(1),M.HZ);for(let i=-3;i<=3;i++)G.box(i*1.18,1.75,-3.73,.92,1.7,.05,c(.55),M.BD);
for(const x of[-2.5,0,2.5]){const h=x?4.6:5.3;G.box(x,(h+1)/2,-5.8,1.15,h-1,.16,c(.7),M.BD);G.box(x,h+.02,-5.8,1.3,.14,.24,c(1),M.HZ);G.box(x,(h+1)/2,-5.70,.85,h-1.35,.05,c(.32),M.DG)}
// 窗子：光从右上斜进来
for(const z of[-9,-5.6,-2.2,1.2,4.6])G.box(11,6,z+1.7,.3,12,1.6,c(.4),M.BD);G.box(11,1.3,0,.3,2.6,24,c(.4),M.BD);G.box(11,11.2,0,.3,2.0,24,c(.4),M.BD);
G.box(-3.4,.55,1.6,.9,.06,.5,c(.9),M.HZ);for(const[a,b]of[[-.4,-.2],[.4,-.2],[-.4,.2],[.4,.2]])G.box(-3.4+a,.27,1.6+b,.05,.54,.05,c(.9),M.BD);
sc.add(G.mesh(w));const g=put(sc,woman({a:.98,skirt:.4,hr:'braid',ha:.42,hem:.40,h:.95,arm:'fwd',leg:.9}),0,.4,0);
return{sc,L:[.80,.42,.30],p:{uKey:1.35,uAmb:.13,uRim:.3,uSky:[1,.05,0,1],uDk:[.17,.37,.96,0]},sh:{c:[0,2,-1],s:13,f:50},upd(t){sway([g],t)},cam(k){look([mix(.2,.0,k),mix(.62,.50,k),mix(7.4,6.2,k)],[0,mix(2.15,2.6,k),-4],45)}}};
// 江南站 10 号出口
const EX=[-4.6,4.6,.35,2.75];
function exitSet(sc){const G=new Geo;G.quad([-40,0,14],[40,0,14],[40,0,-30],[-40,0,-30],c(.55),M.A);
G.box(0,1.5,-.12,9.9,3.0,.18,c(.40),M.HZ);G.box(0,.12,0,10.1,.24,.4,c(.9),M.HZ);for(let i=0;i<=5;i++)G.box(-4.95+i*1.98,1.6,.0,.07,3.2,.1,c(1),M.A);G.box(0,3.15,-.9,10.6,.16,2.8,c(1),M.HZ);G.box(0,3.42,-.9,10.3,.36,2.5,c(.5),M.BD);
G.box(0,1.5,-2.3,9.9,3,.15,c(.3),M.HZ);
// 站牌
const x=6.1;G.cyl(x,2.2,.3,.06,.06,4.4,c(1),M.A,8);G.cyl(x,4.3,.36,.62,.62,.10,c(0,0,1),M.FL,40,Math.PI/2);G.cyl(x,4.3,.34,.70,.70,.09,c(.2),M.A,40,Math.PI/2);const d=c(0,0,.02);G.box(x-.24,4.3,.42,.12,.62,.03,d,M.FL);G.box(x-.33,4.55,.42,.12,.10,.03,d,M.FL,0,0,.6);G.at(x+.16,4.3,.42,0,[.78,1.15,1]);G.add(new T.TorusGeometry(.21,.062,8,28),d,M.FL);G.pop();
for(let i=0;i<16;i++){const bw=R(7,3.5),bh=R(26,9),bx=-34+i*4.6+R(1.5),bz=-14-R(9);G.box(bx,bh/2,bz,bw,bh,4,c(.22),M.BD);for(let a=0;a<bw/.9-1;a++)for(let b=2;b<bh/1.5-1;b++)if(rnd()<.24)G.box(bx-bw/2+.9+a*.9,b*1.5,bz+2.03,.46,.7,.04,c(0,0,.9),M.EM)}
sc.add(G.mesh(w));sky(sc)}
function wallNotes(n,o={}){const L=[];let k=0;const sx=.225,sy=.215,nx=Math.floor((EX[1]-EX[0])/sx),ny=Math.floor((EX[3]-EX[2])/sy);const cells=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)cells.push([i,j]);cells.sort((a,b)=>{const f=q=>Math.hypot((q[0]-nx*.54)*.55,(q[1]-ny*.52)*1.0)+hs(q[0]*31+q[1],3)*9;return f(a)-f(b)});return cells.slice(0,n).map(([i,j],q)=>({x:EX[0]+(i+.5)*sx+R(.05,-.05),y:EX[2]+(j+.5)*sy+R(.04,-.04),z:.02+q*.00006,s:R(.205,.165),r:R(.16,-.16),k:Math.floor(R(15.99)),c:rnd()<.5?1:1+Math.floor(R(4)),...o}))}
SC.ex1=()=>{sd=31;const sc=new T.Scene;exitSet(sc);const g=put(sc,woman({a:.62,hr:'long',ha:.5,arm:'up',hem:.45}),.02,.62,0);const N=wallNotes(26);N[0]={...N[0],x:.215,y:1.62,s:.20,r:-.05,k:1,c:1};N.forEach((n,i)=>{n.t=SH0('ex1')+(i?5.1+i*.075:2.6)});for(let i=1;i<N.length;i++)if(Math.hypot(N[i].x-.215,N[i].y-1.62)<.24)N[i].x+=.45;notes(sc,N);
return{sc,at:'K',L:[.35,.75,.75],p:{uKey:.62,uAmb:.09,uRim:.5,uFog:.03,uFs:9,uFogL:.0,uSky:[1,.04,.10,1.6],uDk:[.17,.37,.96,0],uNL:.55,uWind:.4,uCol:1},lp:[[0,2.9,1.2,.6]],sh:{c:[0,1.5,0],s:7,f:30},upd(t){sway([g],t)},cam(k,t){look([mix(1.6,.9,k),mix(1.55,1.5,k),mix(5.2,4.1,k)],[mix(.35,.2,k),1.42,0],mix(40,38,k))}}};
SC.ex2=()=>{sd=33;const sc=new T.Scene;exitSet(sc);const N=wallNotes(430);const t0=SH0('ex2');N.forEach((n,i)=>{n.t=i<30?-9:t0-.4+Math.pow(i/430,.72)*5.2});notes(sc,N);const L=[];
for(let r=0;r<4;r++)for(let i=0;i<9+r*2;i++){const n=9+r*2,x=(i-(n-1)/2)*(.98+.05*r)+R(.25,-.25)+(r%2)*.4,z=1.7+r*.95+R(.25,-.2);if(rnd()<.10)continue;const m=put(sc,rw(),x,z,R(.25,-.25));m.on=r==0?-9:(.6+(r-1)*1.25+Math.abs(i-(n-1)/2)*.12);L.push(m)}
const F=new Geo;for(let i=0;i<46;i++)mum(F,R(4.6,-4.6),.05,.35+R(.55),R(1.2,.9));sc.add(F.mesh(w));
return{sc,at:'K',L:[.35,.75,.75],p:{uKey:.40,uAmb:.04,uRim:.55,uFog:.03,uFs:11,uFogL:.0,uSky:[1,.04,.10,1.6],uDk:[.17,.33,.96,0],uNL:.6,uWind:.4},lp:[[-2.5,2.9,1.3,.55],[2.5,2.9,1.3,.55]],sh:{c:[0,1.5,1],s:8,f:32},upd(t){sway(L,t);L.forEach(m=>m.visible=t>=m.on)},cam(k){look([mix(-.6,.5,k),mix(2.35,2.75,k),mix(8.6,10.6,k)],[mix(.0,.4,k),mix(1.5,1.75,k),0],42)}}};
SC.note=()=>{sd=41;const sc=new T.Scene,G=new Geo;G.quad([-6,-4,-.02],[6,-4,-.02],[6,4,-.02],[-6,4,-.02],c(.35),M.HZ);sc.add(G.mesh(w));const N=[];for(let i=-15;i<=15;i++)for(let j=-5;j<=5;j++){if(i==0&&j==0||(Math.abs(i)<=1&&j==0))continue;N.push({x:i*.235+R(.05,-.05),y:j*.232+R(.05,-.05),z:.004+rnd()*.03,s:R(.235,.195),r:R(.18,-.18),k:Math.floor(R(15.99)),c:1+Math.floor(R(4.2))})}N.push({x:.0,y:0,z:.045,s:.30,r:-.035,k:1,c:1});N.sort((a,b)=>a.z-b.z);notes(sc,N);
return{sc,at:'K',L:[-.45,.6,.7],p:{uKey:.75,uAmb:.12,uDk:[.20,.37,1,0],uNL:.35,uWind:.55},upd(){},cam(k){const e=st(0,.62,k);look([mix(-1.15,-.02,e),mix(.16,-.06,e),mix(1.95,.98,e)+.0*k],[mix(-.95,.0,e),mix(.10,-.075,e),0],38)}}};
const BZ=[.9,2.1,3.3,4.5,5.4,6.1,6.7,7.2,7.65,8.05];
// 2018 年光化门：从发言的人背后看出去，全场用标语牌挡着脸
function rallySet(sc,o){const G=new Geo;G.quad([-9,0,5],[9,0,5],[9,0,-1.5],[-9,0,-1.5],c(.7),M.A);G.box(0,-.1,-1.5,18,.22,.12,c(1),M.HZ);G.quad([-90,-1.3,-1.5],[90,-1.3,-1.5],[90,-1.3,-60],[-90,-1.3,-60],c(.05),M.BD);G.box(0,-.2,-74,200,2.6,.4,c(.05),M.BD);
for(let i=0;i<26;i++){const sd1=i%2?1:-1,z=-26-i*6.2,x=sd1*(25+R(9)+i*.35),wd=R(13,8),h=R(17,8)+i*.12;G.box(x,h/2-1.3,z,wd,h,7,c(.26),M.BD);G.box(x,h-1.3,z,wd+.4,.35,7.3,c(.8),M.HZ);for(let a=0;a<wd/1.5-1;a++)for(let b=1;b<h/2-1;b++)if(rnd()<.16)G.box(x-wd/2+1.2+a*1.5,b*2-.6,z+3.55,.7,1.0,.05,c(0,0,.9),M.EM)}
{const z=-176,c0=c(.12),X=26;G.box(0,1.6,z,320,8,2,c0,M.BD);G.box(0,5.7,z+.1,320,.5,2.2,c(.7),M.HZ);G.box(X,5,z+2,42,15,4,c0,M.BD);G.box(X,12.6,z+2.1,43,.6,4.3,c(.8),M.HZ);
const roof=(y,w0,h,up)=>{const p=[];for(let i=0;i<=16;i++){const u=i/8-1;p.push([X+u*w0/2,y+up*Math.pow(Math.abs(u),3.2),X+u*w0*.36,y+h])}for(let i=0;i<16;i++){const a=p[i],b=p[i+1];G.quad([a[0],a[1],z+5],[b[0],b[1],z+5],[b[2],b[3],z+4],[a[2],a[3],z+4],c0,M.BD)}G.box(X,y+h,z+4.2,w0*.72,.8,1,c(.85),M.HZ)};
G.box(X,15.5,z+3,30,6,3,c0,M.BD);roof(17.2,46,4.4,2.6);G.box(X,23,z+3,24,4.4,3,c0,M.BD);roof(24.4,38,5.4,2.8)}
sc.add(G.mesh(w));sky(sc);
const P=new Geo;P.at(0,0,0,0,[1,1,.66]);P.lathe([[.22,.0],[.24,.6],[.21,1.0],[.215,1.25],[.13,1.42],[.05,1.47]],c(.55),M.CL,12);P.pop();P.sph(0,1.62,0,.105,.13,.12,c(.35),M.HR,10);P.cyl(0,1.69,0,.20,.20,.018,c(1),M.A,14);P.cyl(0,1.75,0,.115,.10,.12,c(.95),M.HZ,12);for(const s of[-1,1]){P.seg([s*.2,1.32,0],[s*.27,1.30,.22],.055,.045,c(.55),M.CL,6);P.seg([s*.27,1.30,.22],[s*.22,1.50,.27],.045,.035,c(.55),M.CL,6)}
const n=520,L=[];for(let r=0;L.length<n;r++){const z=-3.6-r*1.02-r*r*.012,hw=5.5-z*.62,k=Math.floor(hw*2/.92);for(let i=0;i<k&&L.length<n;i++)L.push([(i-(k-1)/2)*.92+R(.2,-.2)+(r%2)*.45,z+R(.25,-.25),R(1.06,.9)])}
const m=new T.InstancedMesh(P.geo(),w.mat,n);m.frustumCulled=false;const M4=new T.Matrix4,q=new T.Quaternion,e=new T.Euler;L.forEach((p,i)=>{M4.compose(V(p[0],-1.3,p[1]),q.setFromEuler(e.set(0,R(.2,-.2),0)),V(p[2],p[2],p[2]));m.setMatrixAt(i,M4);m.setColorAt(i,new T.Color(R(1.5,.5),1,1))});sc.add(m);
const N=L.map((p,i)=>{const up=rnd()<.28;return{x:p[0]+R(.03,-.03),y:-1.3+(up?1.98:1.60)*p[2],z:p[1]+.34,s:R(.60,.50),r:R(.09,-.09),k:Math.floor(R(15.99)),c:1+Math.floor(R(4.3)),t:-9}});const nn=notes(sc,N);
// 发言的人：剃短的头，白围布
const S=new Geo;S.at(0,0,0,0,[1,1,.80]);S.lathe([[.33,.60],[.345,.66],[.31,1.0],[.265,1.22],[.205,1.36],[.10,1.455],[.062,1.47]],c(1),M.CL,28);S.lathe([[.347,.60],[.350,.645]],c(0,0,.02),M.FL,28);S.lathe([[.072,1.462],[.068,1.487]],c(0,0,.02),M.FL,20);S.pop();for(const s of[-1,1])S.seg([s*.08,0,0],[s*.09,.66,0],.062,.07,c(.3),M.CL,9);S.cyl(0,1.52,0,.052,.049,.12,c(.95),M.A,14);S.sph(0,1.64,0,.100,.126,.116,c(.62),M.HR,24);for(const s of[-1,1])S.sph(s*.101,1.625,-.008,.015,.034,.022,c(1),M.A,8);
S.seg([-.25,1.20,-.10],[-.205,1.47,-.21],.044,.034,c(.95),M.A,10);S.sph(-.200,1.495,-.21,.042,.048,.042,c(1),M.A,10);S.seg([-.205,1.44,-.215],[-.150,1.585,-.20],.013,.015,c(.3),M.A,8);S.sph(-.140,1.61,-.195,.030,.034,.030,c(.55),M.DG,12);const sp=S.mesh(w);sp.ph=1;sc.add(sp);
return{nn,N,sp,bob(E){const A=nn.iP.array;N.forEach((q,i)=>{const d=-q.z/26;A[i*4+1]=q.y+.13*E(d)*(.5+hs(i,3))});nn.iP.needsUpdate=true}}}
const setMo=(o,x,y,z)=>{const v=V(x,y,z).project(cam);w.U.uMo.value.set(v.x*.5+.5,v.y*.5+.5,0,0)};
const RT=3.9,HT=.6;
SC.rally=()=>{sd=101;const sc=new T.Scene,r=rallySet(sc),E=(t,d)=>Math.max(VO('sL1',t-RT-d),.10*(1-st(RT-.6,RT,t)));
return{sc,at:'R',L:[-.45,.75,.55],p:{uKey:.95,uAmb:.07,uRim:.35,uFog:.008,uFs:16,uFogL:.05,uSky:[3,.035,1.0,0],uDk:[.17,.36,.97,0],uNL:.45,uWind:.25},sh:{c:[0,.6,0],s:4.5,f:24},upd(t){sway([r.sp],t);ring(d=>E(t,d));r.bob(d=>E(t,d))},cam(k,t){look([mix(.95,.72,k),mix(1.78,1.72,k),mix(3.5,2.9,k)],[mix(-.55,-.42,k),mix(1.50,1.56,k),-4],42);setMo(0,-.02,1.62,-.12)}}};
SC.hair=()=>{sd=101;const sc=new T.Scene,r=rallySet(sc),E=(t,d)=>VO('sL5',t-HT-d);
const g=new Geo;for(let i=0;i<6;i++){const f=k=>[.22*Math.sin(k*2.3)*.5,k-.5,.12*Math.sin(k*3.1)],a=f(i/6),b=f((i+1)/6),q=.030*Math.sin((i/6)*3.14)+.004,q1=.030*Math.sin(((i+1)/6)*3.14)+.004;g.quad([a[0]-q,a[1],a[2]],[a[0]+q,a[1],a[2]],[b[0]+q1,b[1],b[2]],[b[0]-q1,b[1],b[2]],c(0,0,1),M.EM)}
const n=300,m=new T.InstancedMesh(g.geo(),w.mat,n);m.frustumCulled=false;m.nosh=1;sc.add(m);const M4=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,D=Array.from({length:n},()=>[R(1.1,-1.1),R(1),R(.35,-1.6),R(.085,.035),R(6.28),R(.42,.22)]);
return{sc,at:'R',L:[-.45,.75,.55],p:{uKey:1.0,uAmb:.08,uRim:.35,uFog:.008,uFs:16,uFogL:.05,uSky:[3,.03,1.05,0],uDk:[.17,.36,.97,0],uNL:.40,uWind:.25},sh:{c:[0,.9,0],s:3.2,f:20},upd(t){sway([r.sp],t);ring(d=>E(t,d));r.bob(d=>E(t,d));D.forEach((d,i)=>{const f=(d[1]+t*d[5]*.62)%1,on=t>.35+hs(i,9)*2.2;M4.compose(V(d[0]+.07*Math.sin(t*1.6+d[4]),2.45-f*1.75,d[2]),q.setFromEuler(e.set(t*1.1+d[4],t*.8+d[4]*2,t*.9+d[4]*3)),V(1,1,1).multiplyScalar(on?d[3]:1e-4));m.setMatrixAt(i,M4)});m.instanceMatrix.needsUpdate=true},cam(k,t){look([mix(.42,.30,k),mix(1.73,1.70,k),mix(1.62,1.25,k)],[mix(-.12,-.08,k),mix(1.545,1.55,k),-1.5],40);setMo(0,-.02,1.62,-.12)}}};
SC.table=()=>{sd=51;const sc=new T.Scene,G=new Geo;G.quad([-3,0,2],[3,0,2],[3,0,-2.2],[-3,0,-2.2],c(.72),M.PZ);G.quad([-6,-1,-3.2],[6,-1,-3.2],[6,4,-3.2],[-6,4,-3.2],c(.28),M.HZ);
// 百叶窗的影子
for(let i=0;i<14;i++)G.box(-3.2,.35+i*.24,0,.04,.12,7,c(.3),M.HZ);sc.add(G.mesh(w));
const A=new Geo;A.lathe([[.083,.004],[.086,.02],[.102,.30],[.097,.30],[.081,.03]],c(1),M.BD,28);const gl=A.mesh(w);gl.position.set(.36,0,-.16);sc.add(gl);const wt=new Geo;wt.cyl(0,.0,0,.093,.093,.004,c(.75),M.A,28);const wm=wt.mesh(w);wm.position.set(.36,.215,-.16);sc.add(wm);
const P=new Geo;P.box(0,.012,0,.215,.022,.43,c(.85),M.DG);P.box(0,.0236,0,.196,.002,.405,c(0,0,.02),M.FL);const ph=P.mesh(w);sc.add(ph);
const S=new Geo;S.box(0,.0250,0,.186,.002,.392,c(1,0,1),M.EM);const scr=S.mesh(w);ph.add(scr);const bars=BZ.map((_,i)=>{const B=new Geo;B.box(0,.0268,.165-i*.034,.150,.002,.021,c(0,0,.02),M.FL);const m=B.mesh(w);ph.add(m);return m});
const rg=[0,1,2].map(i=>{const g=new Geo;g.add(new T.TorusGeometry(1,.035,5,40),c(0,0,.02),M.FL);const m=g.mesh(w);m.rotation.x=Math.PI/2;m.position.set(.36,.221,-.16);sc.add(m);return m});
const o={sc,L:[-.75,.42,.30],p:{uKey:1.0,uAmb:.07,uRim:.2,uDk:[.24,.40,.97,0]},lp:[[-.10,.26,-.10,0]],sh:{c:[0,.3,0],s:3.2,f:16},upd(t){let b=0,n=0;for(const x of BZ){b=Math.max(b,st(x,x+.03,t)*(1-st(x+.42,x+.5,t)));if(x<=t)n++}ph.position.set(-.13+.0035*Math.sin(t*190)*b+.006*n,0,-.02);ph.rotation.y=.30+.010*Math.sin(t*170)*b-.018*n;scr.visible=b>.3;bars.forEach((m,i)=>m.visible=b>.3&&i>=BZ.length-n);o.lp[0][3]=b*.5;const l=BZ.filter(x=>x<=t).pop();rg.forEach((m,i)=>{const q=l==null?-1:(t-l-i*.13)/.7;m.visible=q>0&&q<1;const r=.092*cl(q);m.scale.set(r,r,.10)})},cam(k){look([mix(.13,.10,k),mix(1.02,.92,k),mix(.92,.80,k)],[.10,-.02,.035],40)}};return o};
SC.corr=()=>{sd=61;const sc=new T.Scene,G=new Geo;G.quad([-3,0,6],[3,0,6],[3,0,-40],[-3,0,-40],c(.8),M.A);G.quad([-3,2.9,6],[3,2.9,6],[3,2.9,-40],[-3,2.9,-40],c(.25),M.PZ);for(const s of[-1,1])G.quad([s*3,0,6],[s*3,0,-40],[s*3,2.9,-40],[s*3,2.9,6],c(.62),M.HZ);G.quad([-3,0,-40],[3,0,-40],[3,2.9,-40],[-3,2.9,-40],c(0,0,.02),M.FL);
for(let i=0;i<9;i++){const z=3-i*5;for(const s of[-1,1])G.box(s*2.7,1.45,z,.5,2.9,.5,c(.8),M.BD);G.box(0,2.86,z-2.5,1.5,.05,.28,c(0,0,i<4?1:.02),M.EM)}
for(let i=0;i<150;i++){const a=rnd(),z=-.6-a*4.2,x=2.5-Math.pow(rnd(),1.5)*1.6;mum(G,x,.03+R(.22)*(x>1.7?1:.25),z,R(1.35,.95))}
sc.add(G.mesh(w));const N=[];for(let i=0;i<64;i++)N.push({x:-1*0+R(-1.0,-4.6),y:R(1.95,.75),z:0,s:R(.17,.14),r:R(.2,-.2),k:Math.floor(R(15.99)),c:1+Math.floor(R(4))});const nn=notes(sc,N);nn.position.set(2.42,0,0);nn.rotation.y=-Math.PI/2;nn.position.set(2.96,0,0);N.forEach((n,i)=>{nn.iP.array[i*4]=n.x});
return{sc,at:'K',L:[-.3,.9,.3],p:{uKey:.34,uAmb:.05,uFog:.05,uFs:5,uFogL:0,uDk:[.17,.37,.96,0],uNL:.35,uWind:.2},lp:[[.6,2.5,-1.4,2.2],[0,2.6,-6,1.0],[0,2.6,-11,.6]],upd(){},cam(k){look([mix(-.9,-.6,k),mix(1.3,1.15,k),mix(3.0,2.2,k)],[mix(.9,1.2,k),.85,-3.2],44)}}};
// 389 扇窗：每一扇是一个人（137 灭，252 有刀口但还亮着）
const NC=24,NR=17,WX=1.5,WY=1.55;let ORD=null;
function wins(){if(ORD)return ORD;const L=[];for(let r=0;r<NR;r++)for(let i=0;i<NC;i++){if(r==0&&i>=6&&i<=16)continue;if(r==1&&i>=8&&i<=15)continue;L.push([i,r])}while(L.length>389)L.splice(Math.floor(hs(L.length,9)*L.length),1);const p=L.map((a,i)=>[a,hs(i,21)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);ORD=p;return p}
function tower(G,o={}){const Wd=NC*WX+1.6,Hh=NR*WY+1.8;G.box(0,Hh/2,-3,Wd,Hh,6,c(.30),M.HZ);for(let r=0;r<=NR;r++)G.box(0,.55+r*WY,.12,Wd,.12,.3,c(.75),M.HZ);for(let i=0;i<=NC;i+=4)G.box(-NC*WX/2+i*WX,Hh/2,.14,.16,Hh,.34,c(.8),M.BD);G.box(0,Hh+.2,-3,Wd+.6,.4,6.4,c(.8),M.HZ);G.box(-6,Hh+1.4,-3,4,2.4,3,c(.5),M.BD);G.box(-.7,1.3,.3,3.2,2.6,.4,c(.8),M.BD);G.box(-.7,1.2,.52,2.0,2.2,.06,c(0,0,.02),M.FL)}
const wpos=([i,r])=>[(i-(NC-1)/2)*WX,1.38+r*WY,.03];
function winMesh(n,W2=.92,H2=.86){const G=new Geo;G.box(0,0,0,W2/2-.03,H2,.05,c(1,1,1),M.EM);const g=new Geo;g.box(-W2/4,0,0,W2/2-.04,H2,.05,c(1,1,1),M.EM);g.box(W2/4,0,0,W2/2-.04,H2,.05,c(1,1,1),M.EM);const m=new T.InstancedMesh(g.geo(),w.mat,n);m.frustumCulled=false;m.setColorAt(0,new T.Color(1,1,0));m.nosh=1;return m}
SC.apt=()=>{sd=71;const sc=new T.Scene,G=new Geo;tower(G);G.quad([-90,0,40],[90,0,40],[90,0,-30],[-90,0,-30],c(.4),M.A);sc.add(G.mesh(w));sky(sc);const P=wins(),m=winMesh(P.length);const M4=new T.Matrix4,C=new T.Color;P.forEach((p,i)=>{M4.setPosition(...wpos(p));m.setMatrixAt(i,M4)});sc.add(m);
// 刀口
const K=new Geo;P.slice(137).forEach((p,i)=>{const[x,y]=wpos(p);K.box(x,y,.075,.09,1.12,.02,c(0,0,.02),M.FL,0,0,.7*(i%2?1:-1)+hs(i,8)*.2)});
const km=new T.InstancedMesh((()=>{const g=new Geo;g.box(0,0,0,.10,1.14,.02,c(0,0,.02),M.FL);return g.geo()})(),w.mat,252);km.frustumCulled=false;km.nosh=1;const e=new T.Euler,q=new T.Quaternion;sc.add(km);const T0=3.7,T1=9.7;const tm=[];const all=P.map((_,i)=>i).sort((a,b)=>hs(a,31)-hs(b,31));all.forEach((id,j)=>{tm[id]=T0+Math.pow(j/389,.62)*(T1-T0)});
return{sc,L:[-.6,.5,.6],p:{uKey:.42,uAmb:.03,uSky:[1,.05,.22,1.8],uDk:[.17,.36,.96,0],uCol:0},upd(t){P.forEach((_,i)=>{const d=t>=tm[i];const L=i<137?(d?.02:1):1;C.setRGB(1,L,0);m.setColorAt(i,C)});m.instanceColor.needsUpdate=true;for(let i=0;i<252;i++){const p=wpos(P[137+i]),on=t>=tm[137+i];M4.compose(V(p[0],p[1],p[2]+.05),q.setFromEuler(e.set(0,0,.72*(i%2?1:-1)+hs(i,8)*.2)),on?V(1,1,1):V(1e-4,1e-4,1e-4));km.setMatrixAt(i,M4)}km.instanceMatrix.needsUpdate=true},cam(k,t){const e=st(9.5,14,t);const z=st(0,4.2,t);look([mix(-3,0,z),mix(11,13,z),mix(36,mix(53.5,56,e),z)],[mix(-1,0,z),mix(12.5,10.9,z),0],40)}}};
SC.ask=()=>{sd=81;const sc=new T.Scene,G=new Geo;tower(G);G.quad([-190,0,60],[190,0,60],[190,0,-160],[-190,0,-160],c(.32),M.A);
const FW=wins().map((p,i)=>[i<137?99:Math.hypot(p[0]-15,p[1]-10),i]).sort((a,b)=>a[0]-b[0])[0][1];const W2=[];const bl=(x,z,nx,ny,a)=>{const wd=nx*1.7+1,hh=ny*1.7+1.6;G.box(x,hh/2,z-3,wd,hh,6,c(a),M.HZ);G.box(x,hh+.2,z-3,wd+.6,.4,6.4,c(.8),M.HZ);for(let i=0;i<=nx;i+=3)G.box(x-nx*.85+i*1.7,hh/2,z+.1,.14,hh,.24,c(.7),M.BD);for(let i=0;i<nx;i++)for(let r=0;r<ny;r++)W2.push([x+(i-(nx-1)/2)*1.7,1.5+r*1.7,z+.06])};
bl(-34,-6,12,12,.28);bl(34,-5,12,13,.28);bl(-60,-16,14,17,.24);bl(61,-17,14,16,.24);bl(-20,-32,10,24,.2);bl(22,-36,11,25,.2);bl(-44,-46,10,27,.18);bl(46,-48,10,28,.18);bl(-88,-40,12,20,.18);bl(90,-42,12,22,.18);
sc.add(G.mesh(w));sky(sc);const P=wins(),a=winMesh(P.length),b=winMesh(W2.length);const M4=new T.Matrix4,C=new T.Color;P.forEach((p,i)=>{M4.setPosition(...wpos(p));a.setMatrixAt(i,M4)});W2.forEach((p,i)=>{M4.setPosition(...p);b.setMatrixAt(i,M4)});sc.add(a,b);
// 窗里的人影：只有轮廓
const S=new Geo;const sil=(x,y,z,s)=>{S.sph(x,y+.04*s,z,.105*s,.13*s,.02,c(0,0,.02),M.FL,12);S.sph(x,y-.30*s,z,.22*s,.24*s,.02,c(0,0,.02),M.FL,12)};P.forEach((p,i)=>{if(i>=137&&hs(i,4)<.55){const q=wpos(p);sil(q[0]+(hs(i,6)-.5)*.2,q[1]-.06,.08,1)}});W2.forEach((p,i)=>{if(hs(i,14)<.45)sil(p[0]+(hs(i,16)-.5)*.2,p[1]-.06,p[2]+.05,1)});sc.add(S.mesh(w));
const A0=9.9;return{sc,L:[-.6,.5,.6],p:{uKey:.30,uAmb:.02,uSky:[1,.03,.16,1.8],uDk:[.0,.09,.8,0],uCol:1,uFog:.004,uFs:50,uFogL:.02},upd(t){const f=(m,i,d)=>{const on=t>d;C.setRGB(1,on?1:.02,i==FW?1:1+Math.floor(hs(i,40)*4.6));m.setColorAt(i,C)};P.forEach((p,i)=>{if(i<137){C.setRGB(1,.02,0);a.setColorAt(i,C)}else{const q=wpos(p),r=Math.hypot(q[0]-6,q[1]-14);f(a,i,A0+(i==FW?-1.5:.4+r*.11+hs(i,2)*1.6))}});W2.forEach((q,i)=>{const r=Math.hypot(q[0]-6,(q[1]-14)*1.0,q[2]*.6);f(b,i+500,A0+.4+r*.055+hs(i,3)*1.8)});for(let i=0;i<W2.length;i++){const r=Math.hypot(W2[i][0]-6,W2[i][1]-14,W2[i][2]*.6);const on=t>A0+.4+r*.055+hs(i,3)*1.8;C.setRGB(1,on?1:.02,1+Math.floor(hs(i,41)*4.6));b.setColorAt(i,C)}a.instanceColor.needsUpdate=b.instanceColor.needsUpdate=true},cam(k,t){const e=st(8.5,18,t);look([mix(3,0,e),mix(14,17,e),mix(44,70,e)],[mix(1.5,0,e),mix(23.6,22.8,e),0],42)}}};
// 纸条组成一道声波
const env=(x,t)=>{const a=Math.abs(x);return(.10+.90*Math.exp(-Math.pow((x-.05)*3.1,2))+.55*Math.exp(-Math.pow((x+.55)*7,2))+.62*Math.exp(-Math.pow((x-.58)*6.5,2)))*(1-.55*st(.8,1,a))};
const WT=1.5;
SC.wave=()=>{sd=91;const sc=new T.Scene;const N=[],nx=61;for(let i=0;i<nx;i++){const x=(i-(nx-1)/2)/((nx-1)/2);for(let s of[-1,1])for(let j=0;j<9;j++)N.push({u:x,j,sg:s,x:0,y:0,z:0,s:.205,r:0,k:Math.floor(R(15.99)),c:1+Math.floor(R(4.2)),q:rnd(),a:[R(9,-9),R(6,-3),R(3,-5)],d:rnd()})}const nn=notes(sc,N);
return{sc,at:'M',L:[0,.4,1],p:{uKey:.9,uAmb:.2,uNL:.5,uWind:.8,uEdge:.0,uSky:[1,.05,0,1]},upd(t){const P=nn.iP.array,Q=nn.iR.array;N.forEach((n,i)=>{const e=st(0,1,(t-.1-n.d*1.1-Math.abs(n.u)*.5)/1.5);const vv=VO('mL3',t-WT-Math.abs(n.u)*.75)*(1-.45*Math.abs(n.u))*(.86+.14*Math.sin(n.u*37+t*9));const g=t-WT-4.3;const am=Math.max(vv*.98*st(WT-.2,WT+.1,t),env(n.u,t)*(.62+.20*Math.sin(t*7.2+n.u*23)+.16*Math.sin(t*11.3-n.u*41)+.14*Math.sin(t*3.1+n.u*9))*st(0,.9,g)*(1+.35*st(2.8,3.8,g)*(1-st(5.4,7.4,g))));const hN=Math.max(.6,am*9.2);const vis=n.j<hN;const y=n.sg*(n.j+.5)*.228,tx=n.u*7.15;const k=vis?1:0;P[i*4]=mix(n.a[0],tx,e);P[i*4+1]=mix(n.a[1],y,e);P[i*4+2]=mix(n.a[2],0,e)+n.d*.02;P[i*4+3]=n.s*(e<.999?1:1)*(vis||e<.5?1:Math.max(0,1-(n.j-hN)*2.2))*(e<.5?1:1);if(!vis&&e>=.5){const s=cl(1-(n.j-hN)*1.6)*(1)+(1-st(.5,.95,e));P[i*4+3]=n.s*cl(s)}Q[i*4]=mix(n.a[0],(n.q-.5)*.22,e)+.05*Math.sin(t*9+i)*st(2,4,t)});nn.iP.needsUpdate=nn.iR.needsUpdate=true},cam(k,t){look([0,.35,mix(9.6,10.6,k)],[0,-.28,0],44)}}};
SC.end=()=>{sd=95;const sc=new T.Scene,N=[];for(let i=0;i<34;i++){const x=(i-16.5)*.222+R(.03,-.03);N.push({x,y:1.36+.05*Math.sin(i*.9)+R(.03,-.03)-(i%5==2?.02:0),z:rnd()*.02,s:R(.2,.175),r:R(.13,-.13),k:i%16,c:1+Math.floor(R(4.4)),t:SH0('end')+.2+Math.abs(i-16.5)*.045})}notes(sc,N);return{sc,at:'M',L:[0,.4,1],p:{uSm:1,uKey:.9,uAmb:.2,uNL:.5,uWind:.7,uEdge:0},upd(){},cam(){look([0,0,4.2],[0,0,0],41)}}};
// ---------- 时间线 ----------
const B4=60/66; // 66 拍/分
const TL=[['open',10.6],['path',11.2],['court',9.4],['tally',7.2],['ex1',8.0],['ex2',7.6],['note',7.6],['rally',7],['hair',10],['table',9.6],['corr',6.6],['apt',15.0],['ret',14.6],['wave',9.2+92/24],['ask',20.6],['end',9.0]];let q0=0;const SH=TL.map(([n,d])=>{const r={n,a:q0,b:q0+d};q0+=d;return r});const DUR=q0;const SH0=n=>SH.find(s=>s.n==n).a;
// ---------- 字 ----------
let g2;const F={zh:s=>`900 ${s}px SF`,z6:s=>`600 ${s}px SF`,en:s=>`500 ${s}px LT`,it:s=>`italic 500 ${s}px LT`,kr:s=>`900 ${s}px KR,SF`};
function wipe(x0,x1,y0,y1,a,b){const g=g2,n=9;g.beginPath();const xa=mix(x0,x1,a),xb=mix(x0,x1,b);g.moveTo(xa,y0);for(let i=0;i<=n;i++)g.lineTo(xb+(a==0&&b<1?14*(hs(i,55)-.5)+((i%2)*10):40*(b>=1)),mix(y0,y1,i/n));for(let i=n;i>=0;i--)g.lineTo(xa+(a>0?14*(hs(i,56)-.5):-40),mix(y0,y1,i/n));g.closePath();g.clip()}
function line(s,x,y,font,o={}){const g=g2;g.font=font;g.textAlign=o.al||'center';g.textBaseline='alphabetic';if('letterSpacing'in g)g.letterSpacing=(o.ls||0)+'px';const ww=g.measureText(s).width,x0=o.al=='left'?x:x-ww/2,k=o.k??1,q=o.q??0;if(k<=0||q>=1)return ww;g.save();wipe(x0-10,x0+ww+10,y-170,y+60,q,k);if(o.ink){g.globalCompositeOperation='lighter';g.fillStyle='#0f0';g.fillText(s,x,y)}else{g.lineJoin='round';g.globalCompositeOperation='lighter';g.strokeStyle='#00f';g.lineWidth=o.lw??16;g.strokeText(s,x,y);g.fillStyle='#f00';g.fillText(s,x,y)}g.restore();return ww}
function cap(t,a,b,zh,en,o={}){if(t<a||t>b)return;const k=st(0,1,(t-a)/(o.d||.75)),k2=st(0,1,(t-a-.25)/(o.d||.85)),q=st(0,1,(t-b+.4)/.4);const X=o.x??960,Y=o.y??906,zs=o.zs||52,es=o.es||28;zh=[].concat(zh);en=[].concat(en||[]);let y=Y-(zh.length-1)*(zs*1.36)-(en.length-1)*(es*1.36);for(const s of zh){line(s,X,y,o.zf||F.zh(zs),{k,q,al:o.al,ls:o.ls??2});y+=zs*1.36}y+=es*1.42-zs*1.36+zs*.36;for(const s of en){line(s,X,y,o.ef||F.en(es),{k:k2,q,al:o.al,lw:12});y+=es*1.36}}
const CAP=[
['open',.0,0,()=>{}],
['open',3.0,6.2,'她们常被问到同一个问题。','They are often asked the same question.',{y:700}],
['open',6.7,10.3,'“你当时，为什么不喊？”','“Why didn’t you scream?”',{y:570,zs:104,es:42,ls:4}],
['path',.7,3.5,'1964 年，韩国金海。','Gimhae, South Korea, 1964.'],
['path',3.8,7.3,'十八岁的崔末子，被一个陌生男人绊倒、强吻。','A stranger tripped Choi Mal-ja, 18, and forced kisses on her.'],
['path',7.6,10.9,'她咬伤他的舌头，挣脱了。','She bit his tongue and broke free.'],
['court',.5,3.9,'受审的，是她。','She was the one put on trial.'],
['court',4.2,9.1,'她记得，审判长在庭上说：“嫁给他，事情不就了结了？”','She recalls the judge saying: “If you marry him, won’t that be the end of it?”',{zs:48}],
['ex1',.5,3.4,'2016 年，首尔。','Seoul, 2016.'],
['ex1',3.7,7.7,'江南站附近，一名 23 岁女性被陌生男子杀害。','A 23-year-old woman was killed by a stranger near Gangnam Station.'],
['ex2',.4,3.6,'人们来到 10 号出口，贴上纸条。','People came to Exit 10, and left notes.'],
['ex2',3.9,7.3,'几天之内，一万多张。','Within days, more than ten thousand.'],
['note',2.6,7.3,'“我只是碰巧，活了下来。”','“I survived by chance.”',{zs:62,es:32}],
['rally',.4,3.7,'2018 年 8 月，光化门。数万名女性走上街头，抗议偷拍。','Gwanghwamun, Seoul, August 2018. Tens of thousands of women rallied against spycam crimes.',{zs:46}],
['rally',3.9,6.85,'“我们不只是女性，我们是人！”','“We are not just women. We are human beings!”',{zs:58,es:32}],
['hair',.6,3.75,'“我剪掉的头发，还会再长出来。”','“The hair I cut off will grow back.”',{zs:54,es:30}],
['hair',4.0,8.9,'“可是那些已经离开的受害者，再也回不来了。”','“But the victims who are gone can never come back.”',{zs:54,es:30}],
['table',.5,4.5,'2022 年，新堂站。一名女职员被长期跟踪她的前同事杀害。','Sindang Station, 2022. A subway worker was killed by the ex-colleague who stalked her.',{zs:46}],
['table',4.8,9.3,['此前，她两次提出控告。','第一次，法院驳回逮捕令；第二次，警方没有申请。'],['She had filed complaints twice. The first time, a court refused to order','his arrest. The second time, the police did not ask for it.'],{zs:46,y:884}],
['corr',.8,6.3,'她喊过。两次。','She did cry out. Twice.',{zs:72,es:34}],
['apt',.6,3.5,'2025 年，韩国。每一扇窗，是一个女人。','South Korea, 2025. Each window is one woman.'],
['apt',3.8,9.0,'137 人被现任或前任男性伴侣杀害，252 人险些被杀。','137 killed by a current or former male partner. 252 more nearly killed.',{zs:48}],
['apt',9.3,11.7,'这只是媒体报道过的。','And these are only the cases that made the news.'],
['apt',12.0,14.7,'全世界，近三分之一的女性遭受过伴侣暴力或性暴力。','Worldwide, nearly one in three women has lived through partner or sexual violence.',{zs:46}],
['ret',.6,3.6,'2025 年 9 月，釜山。','Busan, September 2025.'],
['ret',3.9,7.4,'六十一年后，崔末子被宣告无罪。','Sixty-one years later, Choi Mal-ja was found not guilty.'],
['ret',11.0,14.3,'宣判那天，人们替她喊出了这一句。','On the day of the verdict, people shouted it for her.',{y:930,zs:42,es:26}],
['wave',1.5,5.8,'“这个世界，为什么不肯听女性的声音？”','“Why won’t the world listen to women’s voices?”',{y:968,zs:54,es:30}],
['wave',6.1,8.6,'她们一直在喊。','They have been crying out all along.',{y:968,zs:56,es:28}],
['wave',8.9,12.7,'沉默的，从来不是她们。','The silence was never theirs.',{y:968,zs:56,es:28}],
['ask',.9,3.3,'所以，别再问她为什么不喊。','So stop asking her why she didn’t scream.',{y:560,zs:60,es:32}],
['ask',3.6,6.1,'该问的，是听见的人。','Ask the ones who heard.',{y:560,zs:60,es:32}],
];
function rough(x0,y0,x1,y1,wd,sd0,k=1){const g=g2,n=7;const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;const p=[],q=[];for(let i=0;i<=n;i++){const u=i/n*k,s=Math.pow(Math.sin(Math.min(1,u*1.0+.02)*Math.PI),.45)*wd*(.85+.3*hs(sd0*9+i,2));const j=(hs(sd0*7+i,3)-.5)*wd*.35;p.push([x0+dx*u+nx*(s/2+j),y0+dy*u+ny*(s/2+j)]);q.push([x0+dx*u-nx*(s/2-j),y0+dy*u-ny*(s/2-j)])}g.beginPath();p.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));q.reverse().forEach(a=>g.lineTo(...a));g.closePath();g.fill()}
// 一道刻出来的声波
function carve(t,o){const g=g2;g.fillStyle='#f00';const n=150,k=o.k*(n+1);for(let i=0;i<n;i++){if(i>k)break;const x=170+i*(1580/n),u=i/n*2-1,e=(o.e?o.e(u):0),v=Math.max(.018,e*(.45+.55*Math.abs(Math.sin(i*1.7)+.6*Math.sin(i*2.9))*.62));const h=v*o.h*cl(k-i);const q=o.q?1-st(0,1,(o.q*1.6-Math.abs(u)*.6)):1;if(h*q<.4)continue;rough(x+(hs(i,1)-.5)*3,o.y-h*q-2,x+(hs(i,2)-.5)*3,o.y+h*q+2,5.4,i+Math.floor(t*4)%3*200)}}
function tally(t){const g=g2;const A=(n,x,y,t0,dt)=>{for(let i=0;i<n;i++){const k=cl((t-t0-i*dt)/.11);if(k<=0)continue;g.fillStyle='#f00';const X=x+i*74;rough(X+(hs(i,1)-.5)*10,y-118,X+(hs(i,2)-.5)*12,y+118,23,i+n*40,k)}};const q=1;A(10,840,350,.7,.17);A(6,840,720,3.0,.17);
const f=(s,e,y,a)=>{if(t<a)return;const k=st(0,1,(t-a)/.6);line(s,300,y,F.zh(74),{al:'left',k});line(e,302,y+48,F.en(30),{al:'left',k})};f('她','Her',350,.5);f('他','Him',720,2.8);
const h=(s,e,x,y,a)=>{if(t<a)return;const k=st(0,1,(t-a)/.7);line(s,x,y,F.z6(38),{al:'left',k});line(e,x,y+42,F.en(25),{al:'left',k})};h('重伤害罪　徒刑 10 个月，缓刑 2 年','Aggravated bodily injury · 10 months, suspended for 2 years',816,530,2.2);h('侵入住宅、胁迫　徒刑 6 个月，缓刑 2 年','Trespass and intimidation · 6 months, suspended for 2 years',816,900,4.2)}
function shade(y0,y1,a,e=60){const g=g2,G=g.createLinearGradient(0,y0-e,0,y1+e),d=y1-y0+2*e;const A=`rgba(0,0,255,${a})`;G.addColorStop(0,'rgba(0,0,255,0)');G.addColorStop(e/d,A);G.addColorStop(1-e/d,A);G.addColorStop(1,'rgba(0,0,255,0)');g.globalCompositeOperation='lighter';g.fillStyle=G;g.fillRect(0,y0-e,W,y1-y0+2*e)}
function overlay(s,t){const g=g2;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H);
if(s.n=='open'){const o=st(0,1,(t-5.9)/.8);if(t<6.9)carve(t,{k:cl((t-1.1)/3.4),h:190,y:430,e:u=>Math.exp(-Math.pow((u-.12)*5.2,2))*(1)+.05,q:o})}
if(s.n=='tally')tally(t);
if(s.n=='rally'&&t>RT-.1||s.n=='hair'){const k=s.n=='hair'?1:st(0,1,(t-RT+.1)/.6),q=s.n=='hair'?st(0,1,(t-9)/.5):0;line('现场原声  Original recording from the rally',90,106,F.zh(26),{al:'left',k,q,lw:18})}
if(s.n=='ret'&&t>8.0){const a=t-8.0,q=st(0,1,(t-14.2)/.3);shade(384,428,.86*st(0,1,(a-.3)/.5),34);const S='최말자는 무죄다!';line(S,960,330,F.kr(168),{k:st(0,1,a/.5),q,lw:26,ls:4});line('“崔末子，无罪！”   “Choi Mal-ja is innocent!”',960,416,F.z6(38),{k:st(0,1,(a-.5)/.7),q,lw:16})}
if(s.n=='ask'&&t>6.9){const q=st(0,1,(t-13.3)/.5);line('你们的生命不会呐喊吗？',960,196,F.zh(146),{k:st(0,1,(t-6.9)/1.3),q,lw:30,ls:2});line('Will your lives not cry out?',960,268,F.it(44),{k:st(0,1,(t-7.8)/1.0),q,lw:20});
const L=(a,b,z,e)=>{const Q=st(0,1,(t-b+.4)/.4);line(z,960,176,F.zh(66),{k:st(0,1,(t-a)/.8),q:Q,lw:26});line(e,960,240,F.en(34),{k:st(0,1,(t-a-.3)/.9),q:Q,lw:18})};if(t>13.9)L(13.9,17.0,'有 137 扇窗，再也不会亮。','137 windows will never light again.');if(t>17.2)L(17.2,99,'其余的，还来得及。','For the rest of us, there is still time.')}
if(s.n=='end'){const k=(a,d=.7)=>st(0,1,(t-a)/d);line('不是你的错。',960,346,F.zh(92),{k:k(.4,.9)});line('It was not your fault.',960,410,F.en(38),{k:k(.8,.9)});
const R3=[['中国','China','12338','妇女维权热线','110'],['马来西亚','Malaysia','15999','Talian Kasih','999'],['韩国','South Korea','1366','女性紧急热线','112']];R3.forEach((r,i)=>{const x=430+i*530,a=1.6+i*.35;line(r[0]+' '+r[1],x,560,F.z6(32),{k:k(a)});line(r[2],x,660,F.zh(96),{k:k(a+.1)});line(r[3],x,712,F.zh(27),{k:k(a+.2)});line('报警 Police '+r[4],x,758,F.zh(27),{k:k(a+.3)})});
line('数据：韩国女性热线 2026（据媒体报道统计）· 世界卫生组织 2025　史实：日刊 ILDA、纽西斯、CBS、京乡新闻',960,924,F.zh(24),{k:k(3.0,1)});line('现场原声：2018 年 8 月 4 日首尔光化门集会发言，主办方 불편한 용기',960,962,'900 24px SF,KR',{k:k(3.15,1)});line((location.hash.includes('score')?'画面与配乐':'画面')+'由代码生成，与 AI（Claude）合作完成。人物、标语与纸条为艺术再现。',960,1000,F.zh(24),{k:k(3.3,1)})}
for(const[n,a,b,zh,en,o]of CAP)if(n==s.n&&b)cap(t,a,b,zh,en,o)}
// ---------- 出帧 ----------
const look=(p,q,f)=>{cam.position.set(...p);cam.up.set(0,1,0);cam.lookAt(...q);cam.fov=f;cam.near=.05;cam.far=1400;cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const DEF={uKey:1,uAmb:.05,uRim:0,uFog:0,uFs:10,uFogL:0,uWind:1,uCol:1,uPx:10,uCv:0,uSky:[1,.05,0,1],uMo:[.5,2,0,0],uDk:[0,0,0,0],uNL:.3};const PD={uSm:0,uEdge:1,uWh:0,uRain:0,uSnow:0,uFade:1};
const cache={};const FI={open:.01,tally:.01,ask:1.2,wave:.5,ret:.8,path:.9,rally:.6,hair:.01,table:.7,end:.01,ex2:.01,note:.01},FO={open:.35,ask:1.2,end:1.6,apt:.9,wave:.25,ex1:.01,ex2:.01,court:.01,rally:.01,hair:.7};
const setU=(U,o)=>{for(const[a,v]of Object.entries(o)){if(!(a in U))continue;Array.isArray(v)?U[a].value.set(...v):U[a].value=v}};
function atlas(L){const cv=document.createElement('canvas');cv.width=cv.height=2048;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2048,2048);g.fillStyle=g.strokeStyle='#fff';g.textAlign='center';g.textBaseline='middle';L.forEach((s,i)=>{const x=(i%4)*512+256,y=Math.floor(i/4)*512+262,a=s.split('\n');let z=a.length>2?118:134;const cn=/[\u4e00-\u9fff]/.test(s);if(cn)z*=.92;g.font=`400 ${z}px ${cn?'"Long Cang"':'PN'}`;const m=Math.max(...a.map(q=>g.measureText(q).width));if(m>440){z*=440/m;g.font=`400 ${z}px ${cn?'"Long Cang"':'PN'}`}g.save();g.translate(x,y);g.rotate((hs(i,3)-.5)*.07);g.lineWidth=3;a.forEach((q,j)=>{const yy=(j-(a.length-1)/2)*z*1.02;g.fillText(q,0,yy);g.strokeText(q,0,yy)});g.restore()});const t=new T.CanvasTexture(cv);t.anisotropy=4;t.colorSpace=T.NoColorSpace;return t}
export const KR=['당신의 잘못이\n아닙니다','나는\n우연히\n살아남았다','기억할게요','혼자가\n아니에요','운이 좋아\n살아남았다','미안해요\n잊지\n않을게요','함께\n걸을게요','더 이상\n침묵하지\n않겠다','여자라서\n죽었다','편히\n쉬세요','듣고\n있어요','우리는\n연결될수록\n강하다','살아남은\n우리가\n말하겠습니다','당신은 나였을\n수도 있다','곁에\n있을게요','조심해야 할\n사람은\n우리가\n아니다'];
const RA=['우리는\n사람이다','여성의\n목소리를\n들어라','불법촬영\n처벌하라','나의 일상은\n너의 포르노가\n아니다','동일범죄\n동일처벌','함께\n분노하라','듣고\n있는가','우리는\n돌아가지\n않는다','여성의\n목소리를\n들어라','우리는\n사람이다','불법촬영\n처벌하라','기억하라','멈추지\n않는다','동일범죄\n동일처벌','함께\n분노하라','나의 일상은\n너의 포르노가\n아니다'];
const MX=['당신의 잘못이\n아닙니다','不是\n你的错','I hear\nyou','혼자가\n아니에요','我听见了','You are\nnot alone','기억할게요','你不是\n一个人','Kau tidak\nbersendirian','듣고\n있어요','我相信你','It was not\nyour fault','함께\n걸을게요','我在','I believe\nyou','곁에\n있을게요'];
window.init=async()=>{const el=document.getElementById('g');w=new Wood(el,W,H);g2=w.g;cam=new T.PerspectiveCamera(40,W/H,.05,1400);const all=CAP.map(a=>[a[3],a[4]].flat().join('')).join('');await Promise.all([document.fonts.load('900 50px SF',all+'徒刑缓妇女维权热线报警重伤害罪侵入住宅胁迫'),document.fonts.load('600 50px SF','徒刑'),document.fonts.load('500 40px LT'),document.fonts.load('italic 500 40px LT'),document.fonts.load('900 50px KR','최말자는 무죄다불편한 용기'),document.fonts.load('400 50px PN','당신'),document.fonts.load('400 50px "Long Cang"',MX.join(''))]);atK=atlas(KR);atM=atlas(MX);atR=atlas(RA);try{VC=await(await fetch('voice12.json')).json()}catch{};return JSON.stringify({DUR,frames:Math.round(DUR*24),shots:SH.map(s=>[s.n,+s.a.toFixed(2)])})};
window.frame=T0=>{const s=SH.find(s=>T0<s.b)||SH[SH.length-1],t=T0-s.a,k=t/(s.b-s.a);const U=w.U,P=w.PU;U.T.value=T0;U.uBoil.value=Math.floor(T0*4)%4;overlay(s,t);let sc=null,sh=null;const noS=s.n=='ask'&&t<6.4;setU(U,DEF);setU(P,PD);w.PU.uShk.value.set(0,0);
if(SC[s.n]&&!noS){let o=cache[s.n];if(!o){for(const q in cache)delete cache[q];o=cache[s.n]=SC[s.n]()}setU(U,o.p);setU(P,o.p);U.uL.value.set(...(o.L||[-.5,.8,.5]));const lp=o.lp||[];U.uLn.value=lp.length;lp.forEach((v,i)=>U.uLp.value[i].set(...v));U.tN.value=o.at=='M'?atM:o.at=='R'?atR:atK;o.upd(t,k);o.cam(k,t);if(o.b)P.uShk.value.set(2.2*Math.sin(T0*180)*o.b,1.6*Math.cos(T0*150)*o.b);sc=o.sc;sh=o.sh}
const t1=s.n=='ask'?t-6.4:t;P.uFade.value=Math.min(cl(t1/(FI[s.n]??.5)+.02),cl((s.b-T0)/(FO[s.n]??.45)+.0));if(noS)P.uFade.value=1;w.draw(sc,cam,sh);return document.getElementById('g').toDataURL('image/jpeg',.95).split(',')[1]};
