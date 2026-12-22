const PP=[['xi','习近平',2012,'中共十八大',0.45,0.39,'XI JINPING','18th Party Congress'],['putin','普京',2022,'俄乌战争',0.47,0.32,'VLADIMIR PUTIN','Russia–Ukraine War'],['trump','特朗普',2016,'当选总统',0.51,0.445,'DONALD TRUMP','Elected President'],['911','9·11',2001,'本·拉登 恐怖袭击',.5,.42,'SEPTEMBER 11','Bin Laden Terror Attacks'],['jobs','乔布斯',2007,'iPhone 发布',0.34,0.465,'STEVE JOBS','iPhone Launch'],['zuck','扎克伯格',2004,'Facebook 上线',0.53,0.295,'MARK ZUCKERBERG','Facebook Launch'],['musk','马斯克',2015,'火箭回收',0.5,0.306,'ELON MUSK','Rocket Landing'],['gates','比尔·盖茨',2000,'盖茨基金会',0.5,0.37,'BILL GATES','Gates Foundation'],['altman','奥特曼',2022,'ChatGPT 发布',0.56,0.355,'SAM ALTMAN','ChatGPT Launch'],['bush','小布什',2003,'伊拉克战争',0.55,0.32,'GEORGE W. BUSH','Iraq War']];
const b=.6,W=2560,H=1440,P0=16*b,SEG=8*b,$=i=>document.getElementById(i);let gl,PR,A,G=[],F,n,TW,END,off,pulse=[];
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
float d=mode<.5?r1:mode<1.5?clamp(e.x/2560.,0.,1.):mode<2.5?clamp(length(e-foc)/1100.,0.,1.):1.-clamp(e.y/1440.,0.,1.);d=d*.7+r2*.3;
float a=clamp((kin-d*.5)/.5,0.,1.),o=clamp((kout-d*.5)/.5,0.,1.);a=1.-pow(1.-a,3.);o=o*o;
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
function beams(){const[c,x]=cv(900,1200);let g;for(const X of[395,505]){g=x.createLinearGradient(0,60,0,960);g.addColorStop(0,'rgba(120,170,255,0)');g.addColorStop(.35,'rgba(130,180,255,.75)');g.addColorStop(1,'rgba(225,240,255,1)');x.fillStyle=g;x.fillRect(X-27,60,54,900)}
let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let X=20;X<880;){const w=34+r()*46,e=1-Math.abs(X-450)/450,h=60+r()*150*(.5+e);x.fillStyle='#1c2a42';x.fillRect(X,1040-h,w-5,h);x.fillStyle='#ffd48a';for(let i=0;i<w*h/330;i++)x.fillRect(X+4+r()*(w-16),1044-h+r()*(h-12),6,8);X+=w}
g=x.createLinearGradient(0,1050,0,1190);g.addColorStop(0,'rgba(70,105,170,.8)');g.addColorStop(1,'rgba(70,105,170,0)');x.fillStyle=g;x.fillRect(20,1048,860,140);g=x.createLinearGradient(0,0,900,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.18,'#000');g.addColorStop(.82,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,900,1200);return c}
async function init(xi){F=PP.filter(p=>xi||p[0]!='xi');n=F.length;off=xi?0:SEG;TW=P0+n*SEG;END=TW+16*b;
await document.fonts.load('900 40px B','二习');await document.fonts.load('900 40px BL','iPhone');
gl=$('g').getContext('webgl2',{preserveDrawingBuffer:true,alpha:false,antialias:false});PR=prog(VS,FS);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const[gc,x]=cv(128,96);x.fillStyle='#000';x.fillRect(0,0,128,96);x.fillStyle='#fff';x.font='800 100px "JetBrains Mono"';x.textAlign='center';x.fillText('0',32,84);x.fillText('1',96,84);A=tex(gc);
text('THE 21ST CENTURY',190,1280,960,8,11,'#63e6ae',{on:6*b,off:9.2*b,di:.8,mode:3});text('WHO SHAPED THE WORLD',180,1280,950,8,11,'#63e6ae',{on:11*b,off:15.1*b,di:.45,mode:0});text('二十一世纪',430,1280,620,13,18,'#eafff6',{on:5*b,off:9.2*b,di:1.8,mode:3});text('谁影响了世界',380,1280,620,12,16,'#ffffff',{on:10*b,off:15.1*b,di:.55,mode:0});
const cols=5,rows=2,cw=490,ch=650,[wc,wx]=cv(cols*cw,rows*ch);
for(let i=0;i<n;i++){const[f,nm,yr,ev,ex,ey,en,ee]=F[i],P=P0+i*SEG;let c;if(f=='911')c=beams();else{const im=new Image;im.src='ppl/'+f+'.png';await im.decode();let q;[c,q]=cv(900,1200);q.filter='contrast(1.12) brightness(1.06)';q.drawImage(im,0,0);q.filter='none';q.globalCompositeOperation='destination-in';const g=q.createLinearGradient(0,930,0,1195);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,900,1200)}
const[c2,q2]=cv(990,1320);q2.imageSmoothingQuality='high';q2.drawImage(c,0,0,990,1320);const X=130,Y=110;
group(c2,X,Y,10,14,{on:P,off:P+7.25*b,mode:[2,0,1][PP.indexOf(F[i])%3],por:1,foc:[X+ex*990,Y+ey*1320],P,q:f=='911',fill:.3});
const T={off:P+7.25*b,P};text(nm,350,1215,370,9,12,'#ffffff',{...T,on:P+2*b,di:.3,mode:1},1230,true);text(en,140,1222,618,7,9,'#dfe8f2',{...T,on:P+2.5*b,di:.35,mode:1},1190,true);
const l2=f=='911'?ev:yr+' '+ev;const cc=f=='911'?'#c3d4ff':'#ffc46b';text(l2,140,1222,828,7,9,cc,{...T,on:P+3*b,di:.35,mode:0},1210,true);text(ee,100,1222,966,6,8,cc,{...T,on:P+3.5*b,di:.35,mode:0,fill:.4},1210,true);
text(yr.toString(2),140,1222,1160,7,9,'#63e6ae',{...T,on:P+4*b,di:.35,mode:3},1210,true);
const row=n<=9?(i<5?0:1):(i/5|0),k=row?i-5:i,cnt=row?n-5:5;wx.drawImage(c,(cols*cw-cnt*cw)/2+k*cw+10,row*ch+15,465,620)}
group(wc,(W-cols*cw)/2,(H-rows*ch)/2,9,12,{on:TW,off:TW+7*b,di:1,mode:2,foc:[1280,720],fill:.4,wall:1});
text('INFLUENCE CUTS BOTH WAYS',125,1280,640,7,9,'#ffffff',{on:TW+9*b,off:99,di:.4,mode:1});text('HISTORY IS STILL BEING WRITTEN',125,1280,1170,7,9,'#63e6ae',{on:TW+11*b,off:99,di:.4,mode:1});text('影响 有好有坏',280,1280,410,10,14,'#ffffff',{on:TW+8*b,off:99,di:.5,mode:1},2200);text('历史 仍在书写',280,1280,940,10,14,'#63e6ae',{on:TW+10*b,off:99,di:.5,mode:1},2200);
return[n,END,G.reduce((s,g)=>s+g.n,0)]}
const E=x=>{x=Math.min(1,Math.max(0,x));return 1-Math.pow(1-x,4)};
function frame(t){const T=t+(t>P0-.001?off:0);gl.viewport(0,0,W,H);gl.clearColor(.010,.013,.018,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(PR.p);const u=(k,v)=>gl.uniform1f(PR.u(k),v);
gl.uniform1i(PR.u('tb'),0);gl.uniform1i(PR.u('gt'),1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,A);gl.activeTexture(gl.TEXTURE0);u('t',T);
const br=.13+.87*(1-E((t-2.0)/2.2));u('bg',1+br);gl.bindVertexArray(G[0].va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,3600);u('bg',0);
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
