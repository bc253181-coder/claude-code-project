import{T,Geo,mesh,XR}from'./xr11.js';import*as M from'./mod11.js';
const W=1920,H=1080,BT=60/72,cv=document.getElementById('g'),x=cv.getContext('2d');let X,sc,O={},GR={};const cam=new T.PerspectiveCamera(30,W/H,.05,300);
const cl=v=>Math.max(0,Math.min(1,v)),sst=v=>{v=cl(v);return v*v*(3-2*v)},ram=(b,a,e)=>sst((b-a)/(e-a)),mix=(a,b,k)=>a+(b-a)*k,win=(b,a,e,i=.8,o=.6)=>Math.min(ram(b,a,a+i),1-ram(b,e-o,e)),v3=(...a)=>new T.Vector3(...a);
const LIT=90;
// 镜头表：[起, 止, 组, 相机/动作]
const SH=[
[0,10,'chest'],[10,22,'three'],[22,32,'virus'],[32,42,'hund'],[42,59,'camel'],[59,70,'fade'],[70,81,'korea'],[81,90,'cont'],[90,93,'virus2'],[93,99,'mask'],[99,104,'hands'],[104,109.5,'pot'],[109.5,115.5,'old'],[115.5,126,'end']];
const INST=400;const dm=new T.Object3D();
window.init=async()=>{await document.fonts.load('900 60px SF','源');await document.fonts.load('400 30px SC','源');await document.fonts.load('700 30px SC','源');await document.fonts.load('500 60px IT','0');
X=new XR(W,H,1.25);sc=new T.Scene();const S0=1/.13,G=(g,s=S0)=>{const m=mesh(g);m.material.uniforms.uS.value=s;return m},R=M.rng(21);
const sk=M.skin(new Geo(),.0095).build(),bn=new Geo();M.skull(bn);M.thorax(bn,1.4);M.limbs(bn);const bnB=bn.build(),lu=M.lungs(new Geo()).build(),ve=M.vessels(new Geo()).build(),he=M.heart(new Geo()).build(),les=[5,17,40].map(s=>M.lesion(new Geo(),s,95).build());
const person=(l)=>{const g=new T.Group(),p={sk:G(sk),bn:G(bnB),lu:G(lu),ve:G(ve),he:G(he)};if(l!=null)p.le=G(les[l]);for(const k in p)g.add(p[k]);g.p=p;return g};
const grp=(n,...o)=>{const g=GR[n]=new T.Group();for(const q of o)g.add(q);sc.add(g);g.o=o;return g};
grp('chest',person(0));grp('three',person(0),person(1),person(2));grp('mask',person(null),G(M.mask(new Geo())));grp('end',person(null));
const vb=M.virus(new Geo()).build();const vs=[];for(let i=0;i<16;i++)vs.push(G(vb,1));grp('virus',...vs);const v2=[];for(let i=0;i<3;i++)v2.push(G(vb,1));grp('virus2',...v2);
const[c1,c2]=M.camel(new Geo(),new Geo()),cs=c1.build(),cb=c2.build();const cam1=new T.Group();cam1.add(G(cs,1.6),G(cb,1.6));grp('camel',cam1);
const cr=M.crowd(new Geo()).build();const mk=n=>{const m=mesh(cr.clone(),n);m.material.uniforms.uS.value=S0;return m};grp('hund',mk(100));grp('fade',mk(181));grp('korea',mk(186));grp('cont',mk(370));
const[h1,h2]=M.hand(new Geo(),new Geo()),hs=h1.build(),hb=h2.build(),HA=new T.Group(),HB=new T.Group();HA.add(G(hs,1.5),G(hb,1.5));HB.add(G(hs,1.5),G(hb,1.5));const bub=new Geo();bub.geom(new T.SphereGeometry(1,20,14),[.0,0,0,.75]);const bb=mesh(bub,90);bb.material.uniforms.uS.value=1;grp('hands',HA,HB,bb);
const bu2=mesh(bub,70);bu2.material.uniforms.uS.value=1;grp('pot',G(M.pot(new Geo()),1),G(M.flame(new Geo()),2.4),bu2);
const om=person(null),oc=new T.Group();oc.add(G(cs,1.6),G(cb,1.6));om.add(G(M.organs(new Geo())),G(M.cane(new Geo())));grp('old',om,oc);
// 点阵布局
const L=GR.hund.L=[];for(let i=0;i<100;i++)L.push([(i%20-9.5+((i/20|0)%2?.25:-.25))*1.0,0,-(i/20|0)*2.3,(R()-.5)*.5]);const od=[...Array(100).keys()].map(i=>[R(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);GR.hund.dead=new Map(od.slice(0,37).map((i,k)=>[i,k]));
const FL=GR.fade.L=[],gen=GR.fade.gen=[100,45,20,9,4,2,1];let gx=0;GR.fade.cx=[];gen.forEach((n,g)=>{const w=[10,5,4,3,2,1,1][g];for(let i=0;i<n;i++)FL.push([gx+(i%w)*.78,0,-(i/w|0)*.95,(R()-.5)*.5,g,(i/w|0)]);GR.fade.cx.push(gx+(w-1)*.39);gx+=w*.78+1.15});
const sun=(n,s)=>Array.from({length:n},(_,i)=>{const r=s*Math.sqrt(i+.15),a=i*2.39996;return[r*Math.cos(a),0,r*Math.sin(a),R()*6.28]});GR.korea.L=sun(186,.72);GR.cont.L=sun(370,.62);GR.cont.L[0]=[-.75,0,.1,.3];GR.cont.L[1]=[0,0,.75,-.2];GR.cont.L[2]=[.75,0,.0,.1];for(let i=3;i<370;i++){const p=GR.cont.L[i],r=Math.hypot(p[0],p[2]),k=Math.sqrt(r*r+2.6)/r;p[0]*=k;p[2]*=k}GR.korea.dead=new Set([...Array(185).keys()].map(i=>[R(),i+1]).sort((a,b)=>a[0]-b[0]).slice(0,38).map(a=>a[1]));
let n=0;sc.traverse(m=>{if(m.isMesh)n+=m.geometry.index.count/3*(m.count||1)});return 'tri '+n};
const look=(p,t,ox=0,oy=0,fov=30)=>{cam.fov=fov;cam.setViewOffset(W,H,ox,oy,W,H);cam.position.set(...p);cam.lookAt(...t);cam.updateProjectionMatrix();cam.updateMatrixWorld();return v3(...p).distanceTo(v3(...t))};
const gain=(o,t=1,b=1,a=1,m=1)=>o.traverse(q=>{if(q.isMesh)q.material.uniforms.uG.value.set(t,b,a,m)});
const inst=(m,i,p,s,g,bg,ac,ry=0)=>{dm.position.set(p[0],p[1],p[2]);dm.rotation.set(0,ry,0);dm.scale.setScalar(s);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.iA.setXYZW(i,g,bg,ac,1)};
const done=m=>{m.instanceMatrix.needsUpdate=true;m.iA.needsUpdate=true};
const breath=(g,b,a=.012)=>{const k=1+a*Math.sin(b*1.5);for(const n of['bn','lu','ve','he','le','sk'])if(g.p[n])g.p[n].scale.set(1+(k-1)*(n=='sk'?.4:1),1,1+(k-1)*(n=='sk'?.6:1.6))};
const PO=(b,g,G,s)=>{const u=(b-s[0])/(s[1]-s[0]),q=b-s[0];switch(s[2]){
case'chest':{const p=G.o[0];breath(p,b);gain(p,1,1,1);p.p.le.material.uniforms.uG.value.z=1.15*ram(b,2.6,8);const a=mix(.62,-.10,sst(u*.9)),d=mix(1.62,1.18,sst(u));return look([Math.sin(a)*d,1.36,Math.cos(a)*d],[0,1.325,0],mix(-330,-360,u))}
case'three':{const dd=ram(b,16.4,18.4);G.o.forEach((p,i)=>{p.position.set((i-1)*.70,0,0);p.rotation.y=.25*Math.sin(b*.10+i);breath(p,b+i*1.3,i==2?.012*(1-dd):.012);const m=ram(b,10+i*.5,11.4+i*.5)*(i==2?1-.80*dd:1);gain(p,1,1,i==2?1-dd:1,m)});return look([0,1.22,mix(4.5,4.15,u)],[0,1.17,0],-370,0)}
case'virus':{const R=M.rng(5);G.o.forEach((m,i)=>{if(!i){m.position.set(0,0,0);m.scale.setScalar(1);m.rotation.set(b*.05,b*.11,.2);gain(m,1,1,1,1);return}const a=R()*6.3,r=3+R()*7;m.position.set(Math.cos(a)*r+1.5,Math.sin(a)*r*.6,-3-R()*14+q*.10);m.scale.setScalar(.7+R()*.3);m.rotation.set(R()*6+b*.06,R()*6+b*.08,0);gain(m,1,1,.75,.40)});const d=mix(4.0,7.4,1-Math.pow(1-cl(u*1.25),3));return look([.5,.35,d],[0,0,0],mix(-60,-420,ram(q,0,4)),0,32)}
case'virus2':{G.o.forEach((m,i)=>{m.position.set([0,-3.6,3.3][i],[0,1.5,-1.3][i],[0,-5,-4][i]);m.rotation.set(b*.05+i,b*.1+i,0);gain(m,1,1,1,i?.5:1)});return look([0,.2,8.2],[0,0,0],-420,0,32)}
case'hund':{const m=G.o[0];G.L.forEach((p,i)=>{const k=G.dead.get(i),d=k==null?0:ram(b,34.2+k*.075,35.2+k*.075);inst(m,i,p,1,mix(1,.26,d),mix(1,.10,d),d*4.5,p[3])});done(m);gain(m,.9,.9,1.4);return look([mix(-1.0,1.0,u),11,mix(25,23.6,u)],[0,.6,-4.4],0,-70,27)}
case'camel':{const c=G.o[0],e=ram(b,54.2,57.2);c.rotation.y=mix(.55,-.42,sst(u));c.position.y=.012*Math.sin(b*1.2);gain(c,1,1,1,1-.86*e);return look([0,1.55,mix(7.6,6.7,u)],[.35,1.16,0],mix(-330,-300,u),0)}
case'fade':{const m=G.o[0];G.L.forEach((p,i)=>{const t0=62.2+p[4]*.95,a=ram(b,t0+p[5]*.022,t0+.6+p[5]*.022),o=ram(b,t0+1.5,t0+3.2);inst(m,i,p,mix(.9,1,a),p[4]?a:mix(.0,1,ram(b,59.2,60.6)),1*(p[4]?a:1),a*mix(.62,.16,o),p[3])});done(m);gain(m,.95,.95,1.3);return look([mix(12.4,13.0,u),30,mix(47,45,u)],[12.75,0,-3.6],0,-95,20)}
case'korea':{const m=G.o[0];G.L.forEach((p,i)=>{const t0=i?74.6+Math.pow(i/186,.62)*3.0:70,a=i?ram(b,t0,t0+.45):1,d=G.dead.has(i)?ram(b,78.0+(i%19)*.05,79.2+(i%19)*.05):0;const pre=i?.22*ram(b,71,73):1;inst(m,i,p,1,mix(mix(pre,1,a),.17,d),mix(mix(pre,1,a),.05,d),a*mix(.62,3.4,d),p[3])});done(m);gain(m,.95,.95,1.4);const a=mix(.2,-.2,u);const d=mix(9,24,ram(b,70,77));return look([Math.sin(a)*d,mix(3.2,14.5,ram(b,70,77)),Math.cos(a)*d],[0,.7,0],-420,0,34)}
case'cont':{const m=G.o[0];G.L.forEach((p,i)=>{const c=i<3,o=i-3<281,a=c?0:ram(b,81.2+i*.006,82.2+i*.006),k=o?ram(b,85.4+i*.004,86.2+i*.004):0;inst(m,i,p,c?1.08:1,c?1.2:a*mix(.40,1.05,k),c?1:a*mix(.28,1.1,k),c?.62:0,p[3])});done(m);gain(m,.95,.95,1.4);const a=mix(-.15,.2,u);return look([Math.sin(a)*27,18,Math.cos(a)*27],[0,.4,0],-440,0,34)}
case'mask':{const p=G.o[0];breath(p,b,.006);gain(p,.8,.78,1,1);const k=ram(b,94.0,95.4),m=G.o[1];m.position.set(0,0,mix(.16,0,k));gain(m,1,1,1,1.35*k);const a=mix(.98,.48,sst(u));return look([Math.sin(a)*.92,1.61,Math.cos(a)*.92],[0,1.585,0],-430,0)}
case'hands':{const y=Math.sin(b*3.77)*.20,A=G.o[0],B=G.o[1],bb=G.o[2],R=M.rng(12);A.position.set(-.06,y,-.19);A.rotation.set(.03,0,.12);B.position.set(.06,-y,.19);B.rotation.set(-.03,Math.PI,-.12);gain(A,.8,.8,1,1);gain(B,.8,.8,1,1);for(let i=0;i<90;i++){const t=(R()+q*.05*(1+R()))%1,a=R()*6.28,r=.25+R()*1.15;inst(bb,i,[Math.cos(a)*r,-.7+t*2.9,Math.sin(a)*r*.7],(.03+.10*R()*R())*Math.min(1,t*6),1.1*(1-ram(t,.75,1)),1,0)}done(bb);gain(bb);const a=mix(.95,.55,u);return look([Math.sin(a)*8,1.2,Math.cos(a)*8],[0,.42,0],-380,0)}
case'pot':{const R=M.rng(4),bb=G.o[2];gain(G.o[0],.8,.8,1,1);gain(G.o[1],1,.9,1.1+.12*Math.sin(b*9),1);G.o[1].scale.y=1+.08*Math.sin(b*7);for(let i=0;i<70;i++){const t=(R()+q*(.32+.25*R()))%1,a=R()*6.28,r=Math.sqrt(R())*.82;inst(bb,i,[Math.cos(a)*r+.02*Math.sin(t*20+i),.1+t*.66,Math.sin(a)*r],(.02+.055*R())*(.5+t*.7),1.3,1,0)}done(bb);gain(bb);const a=mix(-.35,.0,u);return look([Math.sin(a)*8,mix(2.6,2.1,u),Math.cos(a)*8],[.55,.36,0],-300,0)}
case'old':{const[p,c]=G.o;p.rotation.y=.35;breath(p,b,.008);gain(p,.8,.62,1,1);p.p.lu.material.uniforms.uG.value.x=.6;p.children[5].material.uniforms.uG.value.set(1,1,1.1*ram(b,111,112.4),1);p.children[6].material.uniforms.uG.value.set(1,1,1,1);p.position.set(0,0,0);c.position.set(mix(2.0,2.9,sst(u)),0,-9.5);c.rotation.y=-.12;gain(c,.6,.6,1,.55*(1-.5*u));return look([0,1.12,mix(3.75,3.5,u)],[0,.90,0],-190,0)}
case'end':{const p=G.o[0];breath(p,b,.016);gain(p,.85,.9,1,1-.78*ram(b,120.4,121.6));const a=mix(-.35,.28,sst(u));return look([Math.sin(a)*1.5,1.36,Math.cos(a)*1.5],[0,1.325,0],-420)}}};
// 文字
let inv=0;const COL=()=>inv>.5?['#0b2230','#3f5963','#c23c0c']:['#eef7f8','#a3bcc4','#ff9c5a'];
const tx=(s,px,py,sz,k,o={})=>{if(k<=0)return;x.save();x.globalAlpha=k;x.fillStyle=COL()[o.c||0];x.textAlign=o.al||'left';x.textBaseline='alphabetic';x.font=`${o.w||900} ${sz}px ${o.f||'SF'}`;if(o.ls)x.letterSpacing=o.ls+'px';if(k<1&&!o.nb)x.filter=`blur(${((1-k)*7).toFixed(1)}px)`;x.fillText(s,px,py);x.restore()};
const say=(b,a,e,lines,sub,o={})=>{const px=o.x||120,sz=o.sz||78,lh=sz*1.36;let y=o.y||(540-(lines.length-1)*lh/2+(sub?-14:18));lines.forEach((l,i)=>tx(l,px,y+i*lh,sz,win(b,a+i*.35,e),o));y+=(lines.length-1)*lh+72;(sub||[]).forEach((l,i)=>tx(l,px,y+i*50,34,win(b,a+.8+i*.3,e),{w:400,f:'SC',c:1,al:o.al}))};
const num=(s,px,py,sz,k,o={})=>tx(s,px,py,sz,k,{f:'IT,SC',w:500,ls:-sz*.03,...o});
function hud(b){
say(b,.7,9.9,['十一月，乌鲁木齐。'],null,{y:470});say(b,3.4,9.9,['三个人因为肺炎，','住进了医院。'],null,{y:576});
{const k=win(b,0,21.6);tx('X 光示意图，非患者影像',120,H-64,24,k*.9,{w:400,f:'SC',c:1})}
[['11.17','第一个人住院'],['11.30','测出病毒的基因序列'],['12.02','一人去世'],['12.17','专家组确诊，共 3 例']].forEach((r,i)=>{const t=10.6+[0,2.4,5.6,7.6][i],k=win(b,t,21.8),y=330+i*82;num(r[0],120,y,50,k,{c:i==2?2:0});tx(r[1],282,y-3,38,k,{w:400,f:'SC',c:i==2?2:0})});
say(b,19,21.9,['从住院到确诊，三十天。'],null,{y:736,sz:58});
num('MERS',112,430,230,win(b,23.4,31.8));tx('中东呼吸综合征',122,512,50,win(b,24.2,31.8),{w:700,f:'SC'});say(b,26.6,31.9,['中国第一次出现','查不到旅行来源的病例。'],['2015 年那一例，由韩国疫情的旅客带入'],{y:656,sz:56});
{const k=win(b,33.2,41.8);tx('已确诊的人里，约',120,190,62,k);num('37%',640,190,130,win(b,33.8,41.8),{c:2});tx('去世',912,190,62,k)}
tx('全球 2649 例确诊，967 人死亡。轻症容易漏查，真实比例可能更低。',120,258,34,win(b,35.2,41.8),{w:400,f:'SC',c:1});tx('没有获批的疫苗，也没有特效药。',W-120,1000,58,win(b,37.8,41.8),{al:'right'});
say(b,42.8,46.9,['已知的源头，','是骆驼。']);say(b,47,51.3,['可这三个人，','都没报告接触过骆驼。'],['发病前 14 天没离开过乌鲁木齐','彼此之间也没查到关联'],{sz:66});
num('99.87%',114,500,170,win(b,51.4,55.0));{const k=win(b,51.9,55);tx('与哈萨克斯坦骆驼身上的病毒基因相似',120,574,36,k,{w:700,f:'SC'});tx('相似，不等于就是从那里来的',120,628,34,k,{w:400,f:'SC',c:1})}
tx('来源不明',W/2,610,190,win(b,55.4,58.9,1.2),{al:'center',ls:18});
say(b,59.3,61.9,['它会变成下一个新冠吗？'],null,{y:176,sz:66});say(b,62,69.8,['目前看，可能性低。'],['过去的疫情里，平均 100 个病人只再传给约 45 人。一轮比一轮少，容易自己断掉。'],{y:176,sz:66});
{const g=GR.fade;if(b>61.6&&b<70)g.gen.forEach((n,i)=>{const v=v3(g.cx[i],0,1.0).project(cam);num(String(n),(v.x*.5+.5)*W,(.5-v.y*.5)*H+50,56,Math.min(ram(b,62.3+i*.95,63+i*.95),1-ram(b,69.4,70)),{al:'center',c:i?0:0})});tx('传播数据：沙特 2013 至 2014 年病例的估算，PNAS，2016',W-64,H-44,24,win(b,63,69.8),{w:400,f:'SC',c:1,al:'right'})}
say(b,70.5,74.2,['真正要防的，','是医院里没认出来的','那一个。'],null,{sz:70});{const k=win(b,74.5,80.9);tx('2015 年，韩国',120,330,46,k,{w:700,f:'SC'});tx('一个人带回病毒',120,398,46,k,{w:700,f:'SC'});num(String(Math.round(mix(1,186,ram(b,74.8,77.8)))),112,590,190,k);tx('人感染',440,586,46,k,{w:700,f:'SC'});const j=win(b,78,80.9);num('38',114,750,130,j,{c:2});tx('人去世',290,746,46,j,{w:700,f:'SC',c:2})}
say(b,81.4,89.7,['这一次，查到','367 名接触者。'],null,{y:372,sz:70});say(b,84.8,89.7,['目前没有发现新的感染。'],['截至 12 月 16 日：','281 人观察期满，86 人还在观察','调查没结束，不排除有漏掉的病例'],{y:590,sz:54});
say(b,90.4,92.8,['那我们该做什么？'],null,{sz:80});
const P=(a,e,n,l,s)=>{num(n,120,322,44,win(b,a+.3,e-.1),{c:2});say(b,a+.5,e-.1,l,s,{y:430,sz:70})};
P(93,99,'1',['发烧、咳嗽、喘不上气？','戴好口罩，尽早就医。'],['主动告诉医生：','最近去过哪里，接触过什么人和动物']);P(99,104,'2',['碰过动物，','马上洗手。'],['生病的动物，不要碰']);P(104,109.5,'3',['驼奶煮开再喝，','肉要熟透再吃。'],['煮沸几分钟，就能灭活病毒']);P(109.5,115.5,'4',['老人和慢性病人，','离骆驼远一点。'],['有糖尿病、肾病、慢性肺病的人','感染后更容易变成重症']);
say(b,116.2,125.4,['源头还在查。'],null,{y:500,sz:84});say(b,118.2,125.4,['手，今天就能洗。'],null,{y:618,sz:84});
['信息截至 2026 年 12 月 23 日，请以官方最新通报为准','来源：世界卫生组织疾病暴发新闻 DON638','乌鲁木齐市人民政府 12 月 18 日通报'].forEach((s,i)=>tx(s,122,760+i*44,28,Math.min(ram(b,120.6+i*.2,121.6+i*.2),1-ram(b,125,125.8)),{w:400,f:'SC',c:1}));}
// 双语字幕：中文在上，英文在下
const E=(s,px,py,sz,k,o={})=>tx(s,px,py,sz,k,{f:'IT',w:500,c:1,...o});
// 一组：中文标题、英文标题、中文小字、英文小字；y 为首行基线
const duo=(b,a,e,y,zh,en,sz=76,sub=[],se=[],x0=120)=>{let i=0;for(const l of zh){tx(l,x0,y,sz,win(b,a+.35*i++,e));y+=sz*1.32}y+=-sz*1.32+58;for(const l of en){E(l,x0,y,34,win(b,a+.35+.2*i++,e),{c:0});y+=43}y+=sub.length?19:0;for(const l of sub){tx(l,x0,y,32,win(b,a+.4+.2*i++,e),{w:400,f:'SC',c:1});y+=45}y-=sub.length?1:0;for(const l of se){E(l,x0,y,26,win(b,a+.4+.2*i++,e));y+=35}};
function hudEN(b){
duo(b,.7,9.9,400,['十一月，乌鲁木齐。'],['Urumqi, November.']);duo(b,3.4,9.9,580,['三个人因为肺炎，','住进了医院。'],['Three people hospitalized with pneumonia.']);
{const k=win(b,0,21.6)*.9;tx('X 光示意图，非患者影像',120,H-78,24,k,{w:400,f:'SC',c:1});E('Illustration, not patient imaging',120,H-46,22,k)}
[['11.17','第一个人住院','First patient hospitalized'],['11.30','测出病毒的基因序列','Viral gene sequences detected'],['12.02','一人去世','One patient dies'],['12.17','专家组确诊，共 3 例','Experts confirm three cases']].forEach((r,i)=>{const t=10.6+[0,2.4,5.6,7.6][i],k=win(b,t,21.8),y=250+i*104,c=i==2?2:0;num(r[0],120,y,50,k,{c});tx(r[1],282,y-3,38,k,{w:400,f:'SC',c});E(r[2],283,y+34,25,k,{c:i==2?2:1})});
duo(b,19,21.9,710,['从住院到确诊，三十天。'],[],58);E('Thirty days from admission to confirmation',120,762,31,win(b,19.4,21.9),{c:0});
num('MERS',112,370,230,win(b,23.4,31.8));tx('中东呼吸综合征',122,448,50,win(b,24.2,31.8),{w:700,f:'SC'});E('Middle East respiratory syndrome',122,496,34,win(b,24.4,31.8),{c:0});
duo(b,26.6,31.9,620,['中国第一次出现','查不到旅行来源的病例。'],['China’s first cases with no known travel link'],56,['2015 年那一例，由韩国疫情的旅客带入'],['The 2015 case was a traveler from South Korea’s outbreak']);
{const k=win(b,33.2,41.8);tx('已确诊的人里，约',120,150,62,k);num('37%',640,150,130,win(b,33.8,41.8),{c:2});tx('去世',912,150,62,k);E('About 37% of confirmed patients died',122,208,34,win(b,34.2,41.8),{c:0});tx('全球 2649 例确诊，967 人死亡。轻症容易漏查，真实比例可能更低。',120,272,32,win(b,35.2,41.8),{w:400,f:'SC',c:1});E('2,649 cases and 967 deaths worldwide. Mild cases are easily missed, so the true rate may be lower.',122,312,26,win(b,35.4,41.8))}
tx('没有获批的疫苗，也没有特效药。',W-120,960,58,win(b,37.8,41.8),{al:'right'});E('No licensed vaccine. No specific treatment.',W-128,1014,34,win(b,38.1,41.8),{al:'right',c:0});
duo(b,42.8,46.9,470,['已知的源头，','是骆驼。'],['The known source is camels.']);
duo(b,47,51.3,400,['可这三个人，','都没报告接触过骆驼。'],['Yet none of the three reported','any contact with camels.'],66,['发病前 14 天没离开过乌鲁木齐','彼此之间也没查到关联'],['None left Urumqi in the 14 days before falling ill','No link between them has been found']);
num('99.87%',114,450,170,win(b,51.4,55.0));{const k=win(b,51.9,55);tx('与哈萨克斯坦骆驼身上的病毒基因相似',120,524,36,k,{w:700,f:'SC'});E('genetic match with virus from camels in Kazakhstan',121,570,29,k,{c:0});tx('相似，不等于就是从那里来的',120,640,32,k,{w:400,f:'SC',c:1});E('A match alone does not prove where it came from',121,680,26,k)}
{const k=win(b,55.4,58.9,1.2);tx('来源不明',W/2,590,190,k,{al:'center',ls:18});E('SOURCE UNKNOWN',W/2+6,690,46,win(b,55.9,58.9,1.2),{al:'center',ls:13,c:0})}
duo(b,59.3,61.9,150,['它会变成下一个新冠吗？'],['Could it become the next COVID?'],66);
duo(b,62,69.8,150,['目前看，可能性低。'],['For now, that looks unlikely.'],66,['过去的疫情里，平均 100 个病人只再传给约 45 人。一轮比一轮少，容易自己断掉。'],['In past outbreaks, 100 patients infected about 45 others on average. Each round shrinks, so it tends to die out.']);
{const g=GR.fade;if(b>61.6&&b<70)g.gen.forEach((n,i)=>{const v=v3(g.cx[i],0,1.0).project(cam);num(String(n),(v.x*.5+.5)*W,(.5-v.y*.5)*H+50,56,Math.min(ram(b,62.3+i*.95,63+i*.95),1-ram(b,69.4,70)),{al:'center'})});const k=win(b,63,69.8);tx('传播数据：沙特 2013 至 2014 年病例的估算，PNAS，2016',W-64,H-78,24,k,{w:400,f:'SC',c:1,al:'right'});E('Estimate from Saudi cases, 2013–2014. PNAS, 2016',W-64,H-46,22,k,{al:'right'})}
duo(b,70.5,74.2,400,['真正要防的，','是医院里没认出来的','那一个。'],['The real danger is the one patient','a hospital fails to recognize.'],70);
{const k=win(b,74.5,80.9);tx('2015 年，韩国',120,270,46,k,{w:700,f:'SC'});tx('一个人带回病毒',120,336,46,k,{w:700,f:'SC'});E('South Korea, 2015: one traveler',121,390,32,k,{c:0});E('brought the virus home',121,431,32,k,{c:0});num(String(Math.round(mix(1,186,ram(b,74.8,77.8)))),112,624,190,k);tx('人感染',440,586,46,k,{w:700,f:'SC'});E('infected',441,624,32,k,{c:0});const j=win(b,78,80.9);num('38',114,790,130,j,{c:2});tx('人去世',290,752,46,j,{w:700,f:'SC',c:2});E('died',291,790,32,j,{c:2})}
duo(b,81.4,89.7,290,['这一次，查到','367 名接触者。'],['This time, 367 contacts were traced.'],70);
duo(b,84.4,89.7,555,['目前没有发现新的感染。'],['No new infections found so far'],54,['截至 12 月 16 日：','281 人观察期满，86 人还在观察','调查没结束，不排除有漏掉的病例'],['As of Dec 16: 281 cleared, 86 still monitored','Missed cases cannot be ruled out']);
duo(b,90.4,92.8,520,['那我们该做什么？'],['So what should we do?'],80);
const P=(a,e,n,...r)=>{num(n,120,292,44,win(b,a+.3,e-.1),{c:2});duo(b,a+.4,e-.1,396,...r)};
P(93,99,'1',['发烧、咳嗽、喘不上气？','戴好口罩，尽早就医。'],['Fever, cough, short of breath?','Wear a mask and see a doctor early.'],70,['主动告诉医生：','最近去过哪里，接触过什么人和动物'],['Tell them where you have been, and which','people and animals you have been near']);
P(99,104,'2',['碰过动物，','马上洗手。'],['Touched an animal?','Wash your hands right away.'],70,['生病的动物，不要碰'],['Do not touch sick animals']);
P(104,109.5,'3',['驼奶煮开再喝，','肉要熟透再吃。'],['Boil camel milk before drinking.','Cook meat all the way through.'],70,['煮沸几分钟，就能灭活病毒'],['A few minutes of boiling inactivates the virus']);
P(109.5,115.5,'4',['老人和慢性病人，','离骆驼远一点。'],['Older or chronically ill?','Keep away from camels.'],70,['有糖尿病、肾病、慢性肺病的人','感染后更容易变成重症'],['Diabetes, kidney and chronic lung disease','raise the risk of severe illness']);
duo(b,116.2,125.4,350,['源头还在查。'],['The source is still being traced.'],84);duo(b,118.2,125.4,530,['手，今天就能洗。'],['You can wash your hands today.'],84);
const z=i=>Math.min(ram(b,120.6+i*.2,121.6+i*.2),1-ram(b,125,125.8));['信息截至 2026 年 12 月 23 日，请以官方最新通报为准','来源：世界卫生组织疾病暴发新闻 DON638','乌鲁木齐市人民政府 12 月 18 日通报'].forEach((s,i)=>tx(s,122,700+i*42,27,z(i),{w:400,f:'SC',c:1}));['As of 23 December 2026. Check the latest official notices.','Sources: WHO Disease Outbreak News DON638;','Urumqi Municipal Government notice, 18 December'].forEach((s,i)=>E(s,122,840+i*34,24,z(i+1)));}
const HUD=location.hash=='#en'?hudEN:hud;
window.frame=t=>{const b=t/BT,s=SH.find(s=>b<s[1])||SH[SH.length-1];for(const k in GR)GR[k].visible=k==s[2];const ref=PO(b,t,GR[s[2]],s);inv=ram(b,LIT-.25,LIT+.35);
const m=Math.min(ram(b,s[0]-(s[0]?.05:.6),s[0]+.75),s[1]>=126?1-ram(b,125,126):1-ram(b,s[1]-.35,s[1]));const co=X.co.uniforms;GR[s[2]].traverse(q=>{if(q.isMesh)q.material.uniforms.uG.value.w*=m});
X.draw(sc,cam,{ref,t,inv,lc:s[2]=='hund'||s[2]=='fade'?[.5,.45]:[.66,.5]});x.filter='none';x.drawImage(X.r.domElement,0,0);HUD(b);const e=ram(b,125.1,126);if(e>0){x.fillStyle=`rgba(4,9,13,${e})`;x.fillRect(0,0,W,H)}return cv.toDataURL('image/jpeg',.93).split(',')[1]};
