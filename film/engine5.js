const b=.6,W=2560,H=1440,END=107*b,$=i=>document.getElementById(i);let gl,PR,A,G=[];
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const VS=`#version 300 es
precision highp float;layout(location=0)in vec4 pc;layout(location=1)in vec4 uvr;layout(location=2)in float lum;
uniform float kin,kout,t,mode,bg,bt;uniform vec4 cam;uniform vec2 foc;uniform float relief,mono,wave;
out vec2 g,uv;flat out float bit,al,fil,mo,hot,rn;
float h(float a,float b){uvec2 q=uvec2(uint(a),uint(b));q=q*1664525u+1013904223u;q.x+=q.y*1664525u;q.y+=q.x*1664525u;q^=q>>16u;q.x+=q.y*1664525u;q.y+=q.x*1664525u;q^=q>>16u;return float(q.x>>8u)/16777216.;}
void main(){float p=float(gl_InstanceID);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);g=q;float r1=h(p,1.),r2=h(p,2.),r3=h(p,3.),r4=h(p,4.);rn=r4;
if(bg>.5){float col=floor(r1*130.),s=.35+h(col,9.)*.8,z=.35+.65*h(col,8.);vec2 c=vec2((col+.5)/130.*2700.-70.,mod(r2*2000.+t*s*620.,2000.)-280.);c.y=floor(c.y/30.)*30.;uv=q;bit=step(.5,h(p,20.+floor(t*4.+r1*7.)));al=bg-1.;al*=z*(.3+.7*r3);fil=0.;mo=2.;hot=0.;
 vec2 v=c+(q-.5)*vec2(20.,30.)*(.6+z*.8);gl_Position=vec4(v.x/1280.-1.,1.-v.y/720.,0,1);return;}
uv=mix(uvr.xy,uvr.zw,q);vec2 e=pc.xy;
float d=mode<.5?r1:mode<1.5?clamp(e.x/2560.,0.,1.):mode<2.5?clamp(length(e-foc)/1100.,0.,1.):mode<3.5?1.-clamp(e.y/1440.,0.,1.):clamp((e.y-60.)/1320.,0.,1.);d=mode>3.5?d*.985+r2*.015:d*.7+r2*.3;
float a=mode>3.5?clamp((kin-d*.93)/.07,0.,1.):clamp((kin-d*.5)/.5,0.,1.),o=clamp((kout-d*.5)/.5,0.,1.);a=1.-pow(1.-a,3.);o=o*o;
float an=r1*6.283,m=.25+r3;vec2 S=vec2(cos(an),sin(an))*vec2(900.,520.)*m;if(mode>.5&&mode<1.5)S=vec2(-700.*m,320.*sin(e.x*.01+r2*3.));if(mode>2.5)S=vec2(120.*(r1-.5),-900.*m);
vec2 X=vec2(cos(an+1.),sin(an+1.))*vec2(1000.,600.)*m;X.x+=400.*r2;
vec2 rr=(e-foc)/vec2(430.,560.);float dz=exp(-dot(rr,rr));vec2 v=e+vec2(dz*relief*sin(t*1.1),dz*relief*.4*cos(t*.8));v=cam.xy+(v-foc)*cam.z;
v+=S*(1.-a)+X*o;float fly=max(1.-a,o),z=1.+fly*r4*2.2;
float ring=wave<0.?0.:exp(-pow((length(e-foc)-wave*2600.)/90.,2.))*exp(-wave*3.);
float sz=(relief>0.?.86+.3*lum:1.)*cam.z*z*(1.+ring*.35);v+=(q-.5)*pc.zw*sz;
al=min(1.,a*2.5)*(1.-smoothstep(.55,1.,o));fil=(1.-smoothstep(0.,.12,fly));hot=ring+fly*.35;mo=clamp((mono-d*.6)/.4,0.,1.);
bit=step(.5,h(p,20.+floor(t*mix(1.6,14.,fly)+r1*7.)+bt*37.));
gl_Position=vec4(v.x/1280.-1.,1.-v.y/720.,0,1);if(al<.01)gl_Position=vec4(9.);}`;
const FS=`#version 300 es
precision highp float;in vec2 g,uv;flat in float bit,al,fil,mo,hot,rn;uniform sampler2D tb,gt;uniform float fillv;out vec4 O;
void main(){float m=texture(gt,vec2((bit+g.x)*.5,g.y)).r;if(mo>1.5){O=vec4(mix(vec3(.2,.9,.6),vec3(.85,1,.95),rn*rn),1)*m*al;return;}
vec4 c=texture(tb,uv);if(c.a>0.)c.rgb/=1.;float l=dot(c.rgb,vec3(.3,.59,.11));vec3 k=c.rgb*1.3+vec3(.05,.065,.08);vec3 mm=pow(l,1.55)*vec3(.55,1.4,1.0)+vec3(.01,.05,.04);k=mix(mm,k,mo);k+=hot*(.10+k*.45);
float v=m+(1.-m)*fillv*fil;O=vec4(k*v,max(m,fil*.75))*c.a*al;}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(h);gl.attachShader(p,h)}gl.linkProgram(p);const u={};return{p,u:n=>u[n]??(u[n]=gl.getUniformLocation(p,n))}}
function tex(c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t}
// 把一张画布切成数字格
function group(c,x,y,cw,ch,o){const w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data,nx=Math.round(w/cw),ny=Math.round(h/ch),v=[];
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let a=0,l=0,m=0;for(let q=0;q<4;q++)for(let r=0;r<4;r++){const X=Math.min(w-1,((i+(r+.5)/4)/nx*w)|0),Y=Math.min(h-1,((j+(q+.5)/4)/ny*h)|0),k=(Y*w+X)*4;a+=D[k+3];l+=D[k]*.3+D[k+1]*.59+D[k+2]*.11;m++}a/=m*255;l/=m*255;if(a<.06)continue;v.push(x+(i+.5)/nx*w,y+(j+.5)/ny*h,w/nx,h/ny,i/nx,j/ny,(i+1)/nx,(j+1)/ny,l)}
const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);[[0,4,0],[1,4,16],[2,1,32]].forEach(([l,s,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,36,f);gl.vertexAttribDivisor(l,1)});gl.bindVertexArray(null);
G.push({va,n:v.length/9,t:tex(c),di:.5,do_:.55,mode:0,fill:.3,...o})}
function text(s,size,cx,cy,cw,ch,col,o,maxw=9e9,left=false){let[c,x]=cv(8,8);const f=z=>`900 ${z}px BL,B`;x.font=f(size);let w=x.measureText(s).width;if(w>maxw){size*=maxw/w;w=maxw}const h=Math.ceil(size*1.24);[c,x]=cv(Math.ceil(w)+12,h);x.font=f(size);x.textBaseline='middle';x.fillStyle=col;x.fillText(s,6,h*.53);group(c,left?cx:cx-c.width/2,cy-h/2,cw,ch,o)}

const OR='#ff9d6e',MI='#63e6ae',WH='#ffffff',GY='#aeb9c6';
const col=n=>/Claude/.test(n)?OR:MI;
// [节拍, 名称, 日期(年,月,日)]
const REL=[[34,'ChatGPT',2022,11,30],[37,'GPT-4',2023,3,14],[39,'Claude 3',2024,3,4],[41,'GPT-4o',2024,5,13],[43,'OpenAI o1',2024,9,12],[45,'Claude 4',2025,5,22],[47,'GPT-5',2025,8,7],[49,'Claude Opus 4.5',2025,11,24],[51,'Claude Opus 4.6',2026,2,5],[52,'GPT-5.4',2026,3,5],[53,'Claude Opus 4.7',2026,4,16],[54,'GPT-5.5',2026,4,23],[55,'Claude Opus 4.8',2026,5,28],[56,'Claude Fable 5',2026,6,9],[57,'Claude Opus 5',2026,7,24],[58,'GPT-6 Astra',2026,9,3],[59,'Claude Opus 5.5',2026,9,22],[60,'Claude Fable 5.2',2026,11,9],[61,'GPT-6.3 Astra',2026,12,11],[62,'Claude Opus 5.6',2026,12,21],[62.5,'Claude Sonnet 5.6',2026,12,21],[63,'GPT-Ada',2026,12,21],[63.5,'GPT-6.2 Cyber',2026,12,21]];
const X=(y,m,d)=>180+(y+(m-1+(d-1)/31)/12-2022.75)/(2027-2022.75)*2200;
function solid(w,h,x,y,cw,ch,c,o){const[k,q]=cv(w,h);q.fillStyle=c;q.fillRect(0,0,w,h);group(k,x,y,cw,ch,o)}
async function init(){await document.fonts.load('900 40px B','你睡');await document.fonts.load('900 40px BL','GPT');
gl=$('g').getContext('webgl2',{preserveDrawingBuffer:true,alpha:false,antialias:false});PR=prog(VS,FS);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const[gc,x]=cv(128,96);x.fillStyle='#000';x.fillRect(0,0,128,96);x.fillStyle='#fff';x.font='800 100px "JetBrains Mono"';x.textAlign='center';x.fillText('0',32,84);x.fillText('1',96,84);A=tex(gc);
const T=(s,z,cx,cy,c,on,off,o={},mw=2360,left=false)=>text(s,z,cx,cy,z>250?12:z>130?8:z>75?6:5,z>250?16:z>130?11:z>75?8:7,c,{on:on*b,off:off*b,di:.45,mode:1,fill:z>130?.3:.42,...o},mw,left);
const two=(z,e,on,off,c=WH,c2=MI,o={})=>{T(z,380,1280,620,c,on,off,{di:.6,mode:0,...o});T(e,170,1280,940,c2,on+1,off)};
two('你睡觉的时候','WHILE YOU WERE ASLEEP',4,10.5,WH,MI,{di:1.6,mode:3});
two('四款大模型 同日发布','FOUR AI MODELS, ONE DAY',12,15.3);
T('2026.12.21',130,1280,190,GY,16,27.2,{mode:0});
[[16,'Claude','Opus 5.6','正式发布 Released',700,520],[18,'Claude','Sonnet 5.6','正式发布 Released',1860,520],[20,'OpenAI','GPT-Ada','仅限受邀 Invite only',700,1040],[22,'OpenAI','GPT-6.2 Cyber','抢先体验 Early access',1860,1040]].forEach(([k,p,n,s,cx,cy])=>{const c=p=='Claude'?OR:MI;T(p,100,cx,cy-160,c,k,27.2,{di:.3});T(n,210,cx,cy,WH,k,27.2,{di:.35,mode:2,foc:[cx,cy]},1060);T(s,76,cx,cy+172,GY,k+.5,27.2,{di:.3})});
two('倒回四年前','REWIND FOUR YEARS',29,32.6,WH,MI,{di:.5});
// 时间线
solid(2240,17,180,1300,12,17,'#33414f',{on:34*b,off:65.6*b,di:.5,mode:1,fill:.1});
for(const y of[2023,2024,2025,2026])T(String(y),80,X(y,7,1),1375,GY,34,65.6,{mode:1});
T('部分代表型号 SELECTED MODELS',72,1280,130,GY,34,65.6,{mode:1});
REL.forEach(([k,n,y,m,d],i)=>{const nx=i+1<REL.length?REL[i+1][0]:65.6,f=nx-k<1.5,o={di:f?.16:.3,do_:f?.14:.3,mode:f?0:2,foc:[1280,600]};const last=k>=62;
if(!last){T(n,360,1280,560,WH,k,nx-(f?.12:.35),o,2300);T(y+'.'+String(m).padStart(2,'0'),200,1280,890,col(n),k,nx-(f?.12:.35),{...o,foc:null})}
else{const q=i-(REL.length-4);T(n,210,q%2?1890:670,q<2?420:800,WH,k,65.6,{di:.2,mode:0},1130)}
const h=last?170:120;solid(24,h,X(y,m,d)-12+(last?(i-REL.length+2.5)*0:0),1290-h,12,17,col(n),{on:k*b,off:65.6*b,di:.25,mode:3,fill:.35})});
T('同一天 SAME DAY',130,1280,1040,MI,64,65.6,{di:.3});
// 每个数字=1分钟
two('AI 能独自干多久的活？','HOW LONG A TASK CAN AI DO ALONE?',67,70.6);
const gx=120,gy=60,E0=89.4;const R=(s,z,y,c,on,off,o)=>T(s,z,1722,y,c,on,off,{di:.3,...o},760,true);
solid(100,33,gx,gy,25,33,MI,{on:72*b,off:76*b,di:.4,mode:0,fill:.05,do_:.2});solid(1250,33,gx,gy,25,33,OR,{on:76*b,off:80*b,di:.5,mode:1,fill:.05,do_:.2});solid(1500,1320,gx,gy,25,33,MI,{on:84*b,off:E0*b,di:4*b,mode:4,fill:.05});
[[72,76,'GPT-4','2023','4','分钟 MINUTES',MI],[76,80,'Claude 3.7 Sonnet','2025','~50','分钟 MINUTES',OR],[80,E0,'GPT-6 Astra','2026','~40','小时 HOURS',MI]].forEach(([p,q,n,y,v,un,c])=>{q-=.3;R(y,130,190,GY,p,q);R(n,130,330,c,p,q);R(v,420,610,WH,p+(p==80?4:.5),q,{mode:2,foc:[1950,610]});R(un,120,880,WH,p+(p==80?4:.5),q)});
R('每个数字 = 1 分钟',84,1090,GY,72.5,E0);R('1 DIGIT = 1 MINUTE',70,1180,GY,72.5,E0);R('人类专家所需时长，AI 成功率 50%',50,1290,GY,73,E0);R('Human-expert time, 50% success · METR',44,1350,GY,73,E0);
T('大约每 3.6 个月 翻一倍',330,1280,560,WH,91,96.8,{mode:0,di:.5});T('DOUBLING ABOUT EVERY 3.6 MONTHS',150,1280,840,MI,92,96.8);T('METR 2026.11 估算，误差范围很大  Estimate, wide uncertainty',68,1280,1080,GY,93,96.8);
T('下次醒来 又会是什么？',330,1280,600,WH,99,999,{di:.9,mode:3});T('WHAT WILL YOU WAKE UP TO NEXT?',160,1280,900,MI,101,999);
return[G.length,END,G.reduce((s,g)=>s+g.n,0)]}
const E=x=>{x=Math.min(1,Math.max(0,x));return 1-Math.pow(1-x,4)};
function frame(t){const T=t;gl.viewport(0,0,W,H);gl.clearColor(.010,.013,.018,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(PR.p);const u=(k,v)=>gl.uniform1f(PR.u(k),v);
gl.uniform1i(PR.u('tb'),0);gl.uniform1i(PR.u('gt'),1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,A);gl.activeTexture(gl.TEXTURE0);u('t',T);
const B_=t/b,rw=B_>27.3&&B_<33.6,br=Math.max(.13+.87*(1-E((t-1.6)/2.2)),rw?.13+.6*Math.min(1,(B_-27.3)/.8,(33.6-B_)/.8):0,.13);u('t',200+(B_<27.3?t:B_<33.6?27.3*b-(t-27.3*b)*5:t));u('bg',1+br);gl.bindVertexArray(G[0].va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,3600);u('t',T);u('bg',0);
for(const g of G){if(t<g.on-g.di||t>g.off+g.do_)continue;const kin=Math.min(1,(t-g.on+g.di)/g.di),kout=Math.max(0,(t-g.off)/g.do_);
const bi=Math.floor(t/b+1e-6),bs=t-bi*b,s=t-g.on;let cx,cy,z=1,f=g.foc||[1280,720],mono=9;const pu=s>=0?Math.exp(-(t-(g.on+Math.floor(s/b+1e-6)*b))*9):0;
if(g.por){const q=(t-g.P)/b,e1=E((q-1)/.45),e2=E((q-1.55)/.6),Z=g.q?[1.5,1.25]:[2.5,1.6];z=Z[0]+(Z[1]-Z[0])*e1+(1-Z[1])*e2-.05*Math.min(1,Math.max(0,q))*(1-e2)+.03*Math.max(0,q-2)/5;cx=1280+(f[0]-1280)*e2;cy=700+(f[1]-700)*e2;mono=g.q?9:Math.max(0,(q-1.85)/.8)}else{cx=f[0];cy=f[1];if(g.wall)z=1+.02*s/4}
z*=1+(g.q?.004:.014)*pu;gl.uniform4f(PR.u('cam'),cx,cy,z,0);gl.uniform2f(PR.u('foc'),f[0],f[1]);u('relief',g.por&&!g.q?46:0);u('mono',mono);u('kin',kin);u('kout',kout);u('mode',g.mode);u('fillv',g.fill);u('bt',s>=0?bi+Math.round(T/b-t/b):0);
u('wave',s>=0&&!g.q&&!g.wall&&(g.por?s>=2*b-.001:true)?t-(g.on+Math.floor(s/b+1e-6)*b):-1);
gl.bindTexture(gl.TEXTURE_2D,g.t);gl.bindVertexArray(g.va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,g.n)}
const o=$('o').getContext('2d');o.globalAlpha=1;o.globalCompositeOperation='source-over';o.drawImage($('g'),0,0);const[bc,bx]=window.BC||(window.BC=cv(640,360));bx.filter='blur(6px)';bx.drawImage($('g'),0,0,640,360);o.globalCompositeOperation='lighter';o.globalAlpha=.3;o.drawImage(bc,0,0,W,H);o.globalCompositeOperation='source-over';o.globalAlpha=1;
if(!window.VG){const[c,x]=cv(W,H),g=x.createRadialGradient(1280,720,700,1280,720,1650);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.75)');x.fillStyle=g;x.fillRect(0,0,W,H);window.VG=c}o.drawImage(VG,0,0);
const fd=Math.max(0,1-t/.6,Math.min(1,(t-(END-1))/.9));if(fd>0){o.fillStyle=`rgba(0,0,0,${fd})`;o.fillRect(0,0,W,H)}
return $('o').toDataURL('image/jpeg',.93).slice(23)}
