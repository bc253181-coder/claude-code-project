// 3520 人的走动：每帧存 x,y,朝向,步相 (int16)
const fs=require('fs');const FPS=30,D=83,F=FPS*D,C=1.5,NC=40,NR=44,N=NC*NR*2;let sd=7;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
const st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const X=new Float64Array(N),Y=new Float64Array(N),H=new Float64Array(N),PH=new Float64Array(N),VX=new Float64Array(N),VY=new Float64Array(N),hx=new Float64Array(N),hy=new Float64Array(N),TR=new Float64Array(N),gx=new Float64Array(N),gy=new Float64Array(N),sp=new Float64Array(N);
let i=0;for(const s of[-1,1])for(let r=0;r<NR;r++)for(let c=0;c<NC;c++,i++){hx[i]=s*(5.75+c*C);hy[i]=(r-(NR-1)/2)*C;X[i]=hx[i];Y[i]=hy[i];H[i]=s<0?0:Math.PI;sp[i]=.8+rnd()*.5}
const A=(NR/2)*NC,B=A+NC*NR;// 两位主角：前排
const push=t=>8*(st(19.5,20.3,t)+st(21.6,22.4,t)*.9+st(23.7,24.5,t)*.8+st(25.6,26.3,t)*.7)/3.4;
for(let k=0;k<N;k++){const d=Math.hypot(Math.abs(hx[k])+2,hy[k]);TR[k]=47.4+12.5*Math.pow(d/74,.95)+rnd()*1.7;gx[k]=(rnd()-.5)*168;gy[k]=(rnd()-.5)*94;if(d<26){gx[k]=(rnd()-.5)*24;gy[k]=(rnd()-.42)*13;sp[k]=1.75}}
TR[A]=TR[B]=45.2;
const out=new Int16Array(F*N*4),G=1.6,W=140,cell=new Map();
for(let f=0;f<F;f++){const t=f/FPS,dt=1/FPS,p=push(t);cell.clear();
for(let k=0;k<N;k++){const c=(Math.floor(X[k]/G)+500)*1000+Math.floor(Y[k]/G)+500;let a=cell.get(c);if(!a)cell.set(c,a=[]);a.push(k)}
const fast=1+2.1*st(57.5,63,t)-2.4*st(68,71,t);
for(let k=0;k<N;k++){let tx,ty,v;const s=k<N/2?-1:1;
if(k==A||k==B){const h0=s*(5.75+p);if(t<32.2){tx=h0;ty=hy[k];v=9}else if(t<58){tx=s*(t<49?.85:.62);ty=0;v=1.55}else{tx=s*.62;ty=0;v=1}}
else if(t<TR[k]){tx=hx[k]+s*p+Math.sin(t*.7+k)*.03;ty=hy[k]+Math.cos(t*.6+k*1.7)*.03;v=9}
else{if(Math.hypot(gx[k]-X[k],gy[k]-Y[k])<1.5){if(t<57.5){gx[k]=X[k]+(rnd()-.5)*12;gy[k]=Y[k]+(rnd()-.5)*8;sp[k]=.7}else{gx[k]=(rnd()-.5)*130;gy[k]=(rnd()-.5)*76;sp[k]=.8+rnd()*.5}gx[k]=Math.max(-84,Math.min(84,gx[k]));gy[k]=Math.max(-47,Math.min(47,gy[k]))}tx=gx[k];ty=gy[k];if(t>57.5&&sp[k]<.71){gx[k]=(rnd()-.5)*110;gy[k]=(rnd()-.5)*66;sp[k]=1.2}v=sp[k]*1.25*fast*st(0,1.2,t-TR[k])}
let dx=tx-X[k],dy=ty-Y[k],d=Math.hypot(dx,dy)||1e-6;let vd=Math.min(v,d*3),ux=dx/d*vd,uy=dy/d*vd;
if(t>=TR[k]&&k!=A&&k!=B||((k==A||k==B)&&t>32&&t<40)){const cx=Math.floor(X[k]/G)+500,cy=Math.floor(Y[k]/G)+500;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const L=cell.get((cx+a)*1000+cy+b);if(L)for(const j of L){if(j==k)continue;const ex=X[k]-X[j],ey=Y[k]-Y[j],e=Math.hypot(ex,ey)||.01;if(e<1.25){const w=(1.25-e)/1.25*2.6*(.6+.4*fast);ux+=(ex/e-ey/e*.5)*w;uy+=(ey/e+ex/e*.5)*w}}}
if(k!=A&&k!=B&&t>TR[k]){const e=Math.hypot(X[k],Y[k]*1.);if(e<3.4){const w=(3.4-e)*2;ux+=X[k]/e*w;uy+=Y[k]/e*w}}}
const lag=v==9?.12:.16;VX[k]+=(ux-VX[k])*lag;VY[k]+=(uy-VY[k])*lag;let vv=Math.hypot(VX[k],VY[k]);const cap=v==9?6:4.6;if(vv>cap){VX[k]*=cap/vv;VY[k]*=cap/vv;vv=cap}X[k]+=VX[k]*dt;Y[k]+=VY[k]*dt;PH[k]+=vv*dt*4.4;
let want=H[k];if(vv>.35&&!(v==9&&t<31))want=Math.atan2(VY[k],VX[k]);if((k==A||k==B)&&t>41)want=t<58?(s<0?0:Math.PI):Math.PI*.63+(s<0?-.12:.1);let q=want-H[k];q=Math.atan2(Math.sin(q),Math.cos(q));H[k]+=q*.12;
const o=(f*N+k)*4;out[o]=X[k]*300;out[o+1]=Y[k]*300;out[o+2]=Math.atan2(Math.sin(H[k]),Math.cos(H[k]))*10000;out[o+3]=(PH[k]%(2*Math.PI))*5000*(1)}
}
fs.writeFileSync('sim7.bin',Buffer.from(out.buffer));fs.writeFileSync('sim7.json',JSON.stringify({N,F,FPS,A,B,TR:[...TR].map(v=>+v.toFixed(2))}));
const at=(k,t)=>{const o=(Math.round(t*30)*N+k)*4;return[out[o]/300,out[o+1]/300].map(v=>v.toFixed(2))};for(const t of[0,28,36,40,42,60,75])console.log(t,at(A,t),at(B,t),at(500,t));
