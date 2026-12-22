const ALL=`cn 中国 China|mn 蒙古 Mongolia|kp 朝鲜 North Korea|kr 韩国 South Korea|jp 日本 Japan|tw 台湾 Taiwan|vn 越南 Vietnam|la 老挝 Laos|kh 柬埔寨 Cambodia|th 泰国 Thailand|mm 缅甸 Myanmar|my 马来西亚 Malaysia|sg 新加坡 Singapore|id 印度尼西亚 Indonesia|bn 文莱 Brunei|ph 菲律宾 Philippines|tl 东帝汶 Timor-Leste|in 印度 India|pk 巴基斯坦 Pakistan|bd 孟加拉国 Bangladesh|np 尼泊尔 Nepal|bt 不丹 Bhutan|lk 斯里兰卡 Sri Lanka|mv 马尔代夫 Maldives|kz 哈萨克斯坦 Kazakhstan|uz 乌兹别克斯坦 Uzbekistan|tm 土库曼斯坦 Turkmenistan|kg 吉尔吉斯斯坦 Kyrgyzstan|tj 塔吉克斯坦 Tajikistan|af 阿富汗 Afghanistan|ir 伊朗 Iran|iq 伊拉克 Iraq|az 阿塞拜疆 Azerbaijan|ge 格鲁吉亚 Georgia|am 亚美尼亚 Armenia|tr 土耳其 Türkiye|sy 叙利亚 Syria|jo 约旦 Jordan|il 以色列 Israel|ps 巴勒斯坦 Palestine|sa 沙特阿拉伯 Saudi Arabia|bh 巴林 Bahrain|qa 卡塔尔 Qatar|ye 也门 Yemen|om 阿曼 Oman|ae 阿联酋 United Arab Emirates|kw 科威特 Kuwait|lb 黎巴嫩 Lebanon|cy 塞浦路斯 Cyprus`.split('|').map(s=>{const[c,z,...e]=s.split(' ');return{c,z,e:e.join(' ')}});
const T0=4.8,B=.8,N=7600,CW=12,CH=17,CY=452;let F,n,TW,END,gl,P,Q,A,fb,ac,wall;const $=i=>document.getElementById(i);
const VS=`#version 300 es
precision highp float;uniform vec4 pr,nx;uniform vec4 gd;uniform float u,t,mode,rainP,bg,sway,pul;uniform vec2 dr;
out vec2 g,ua,ub;flat out float k,bit,al,rn;
float h(float a,float b){uvec2 q=uvec2(uint(a),uint(b));q=q*1664525u+1013904223u;q.x+=q.y*1664525u;q.y+=q.x*1664525u;q^=q>>16u;q.x+=q.y*1664525u;q.y+=q.x*1664525u;q^=q>>16u;return float(q.x>>8u)/16777216.;}
void main(){float p=float(gl_InstanceID);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);g=q;
float r1=h(p,1.),r2=h(p,2.),r3=h(p,3.),r4=h(p,4.);
float na=gd.x*gd.y,nb=gd.z*gd.w;float sa=p<na?p:floor(h(p,5.)*na),sb=p<nb?p:floor(h(p,6.)*nb);
vec2 ca=vec2(mod(sa,gd.x),floor(sa/gd.x)),cb=vec2(mod(sb,gd.z),floor(sb/gd.z));
ua=(ca+q)/gd.xy;ub=(cb+q)/gd.zw;vec2 fa=(ca+.5)/gd.xy-.5,fb_=(cb+.5)/gd.zw-.5;
vec3 a=vec3(fa*pr.xy,0),b=vec3(fb_*nx.xy,0);float sz=1.;al=1.;
vec3 rain;{float col=floor(r1*110.);float s=.35+h(col,9.)*.8;rain=vec3((col+.5)/110.*2200.-1100.,mod(r2*1500.+t*s*520.,1500.)-750.,-.5+h(col,8.)*.75);rain.y=floor(rain.y/22.)*22.;}
float d,md=mode;if(md<.5)d=fb_.x+.5;else if(md<1.5)d=length(fb_)*1.35;else if(md<2.5)d=r1;else if(md<3.5)d=.5-fb_.y;else if(md<4.5)d=1.-length(fb_)*1.35;else d=(fb_.x+fb_.y+1.)*.5;
d=clamp(d,0.,1.)*.75+r2*.25;k=clamp((u-d*.5)/.5,0.,1.);k=k*k*(3.-2.*k);if(rainP>.5){a=rain;sz=mix(1.7,1.,k);al=mix(step(r4,.5)*(.25+.75*r3),1.,k);}
if(p>=nb)al*=1.-k;if(p>=na&&rainP<.5)al*=k;float w=sin(3.14159*k);vec3 o;float an=r1*6.283;
if(md<.5)o=vec3(90.*(r1-.5),260.*sin(fb_.x*9.+r2),.35*r3);else if(md<1.5)o=vec3(fb_*900.*r3,.55*r1);else if(md<2.5)o=vec3(cos(an)*520.*r2,sin(an)*330.*r2,.75*r3);else if(md<3.5)o=vec3(40.*(r1-.5),-420.*r2,.3*r3);else if(md<4.5)o=vec3(-fb_.y*900.,fb_.x*900.,.45*r3);else o=vec3(300.*(r1-.5),-300.*r1,.6*r2*r3);
vec3 v=mix(a,b,k)+o*w*(rainP>.5?.8:1.);
if(bg>.5){v=rain;v.z-=.35;sz=1.5;al=.16*step(r3,.8);k=0.;}
v.xy*=pul;v.z+=v.x*sway/1000.;float ps=1./(1.-v.z*.8);vec2 c=v.xy*ps+(q-.5)*vec2(${CW}.,${CH}.)*sz*ps*pul;
rn=r4;bit=step(.5,h(p,20.+floor(t*mix(2.5,14.,max(w,rainP*(1.-k)))+r1*7.)));
gl_Position=vec4(c.x/960.,-(c.y+${CY}.-540.)/540.,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 g,ua,ub;flat in float k,bit,al,rn;uniform sampler2D ta,tb,gt;uniform float rainP,bg;out vec4 O;
vec3 li(vec3 c){float m=max(c.r,max(c.g,c.b));return c*1.12+vec3(.17,.18,.21)*(1.-smoothstep(0.,.5,m));}
void main(){float m=texture(gt,vec2((bit+g.x)*.5,g.y)).r;vec4 A=texture(ta,ua),B=texture(tb,ub);vec3 rc=mix(vec3(.25,.95,.65),vec3(.85,1.,.95),rn*rn);if(rainP>.5||bg>.5)A=vec4(rc,1);
vec4 c=mix(vec4(li(A.rgb),A.a),vec4(li(B.rgb),B.a),k);float w=sin(3.14159*k);c.rgb+=w*.3*(.4+c.rgb);O=vec4(c.rgb,1)*(m*c.a*al);}`;
const QV=`#version 300 es
uniform vec4 nx;uniform float sway,pul;out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 p=(v-.5)*nx.xy*pul;float ps=1./(1.-p.x*sway/1000.*.8);gl_Position=vec4(p.x/960.,-(p.y+(${CY}.-540.)/ps)/540.,0,1./ps);}`;
const QF=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D tb;uniform float a;out vec4 O;void main(){vec4 c=texture(tb,v);c.rgb+=vec3(.03);O=vec4(c.rgb*a,.9)*c.a;}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(h);gl.attachShader(p,h)}gl.linkProgram(p);const u={};return{p,u:n=>u[n]??(u[n]=gl.getUniformLocation(p,n))}}
function tex(c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
async function init(tw){F=ALL.filter(f=>tw||f.c!='tw');n=F.length;TW=T0+(n-1)*B+1.6;END=TW+4.8;
for(const f of['S','SL'])await document.fonts.load('40px '+f,f=='S'?'中国':'China');
gl=$('g').getContext('webgl2',{preserveDrawingBuffer:true,alpha:false,antialias:false});P=prog(VS,FS);Q=prog(QV,QF);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const[gc,x]=cv(128,96);x.fillStyle='#000';x.fillRect(0,0,128,96);x.fillStyle='#fff';x.font='700 98px "JetBrains Mono"';x.textAlign='center';x.textBaseline='alphabetic';x.fillText('0',32,85);x.fillText('1',96,85);A=tex(gc);
const cols=n==49?7:8,rows=n/cols,gw=1800,gh=Math.min(850,rows==7?850:830);const[wc,wx]=cv(gw,gh);wx.imageSmoothingQuality='high';
for(let i=0;i<n;i++){const f=F[i],im=new Image;im.src='flags/src/'+f.c+'.svg';await im.decode();const r=im.width/im.height;f.w=Math.min(1420,790*r);f.h=f.w/r;const[c,q]=cv(Math.round(f.w),Math.round(f.h));q.imageSmoothingQuality='high';q.drawImage(im,0,0,c.width,c.height);f.t=tex(c);
 const cw=gw/cols,ch=gh/rows,s=Math.min((cw-26)/r,ch-20);wx.drawImage(im,(i%cols+.5)*cw-s*r/2,((i/cols|0)+.5)*ch-s/2,s*r,s)}
wall={w:gw,h:gh,t:tex(wc)};return[n,END]}
const grid=f=>[Math.round(f.w/CW),Math.round(f.h/CH)];
function frame(t){const seq=[...F,wall],bt=i=>i<n?T0+i*B:TW,dur=i=>i==0?2.6:i==n?1.2:.46;
let i=0;while(i<n&&t>=bt(i)&&t>=bt(i+1)-dur(i+1))i++;const nx=seq[i],pv=i?seq[i-1]:nx,u=Math.min(1,Math.max(0,(t-(bt(i)-dur(i)))/dur(i)));const s=t-bt(i),on=s>=0;
const pul=1+(on?.028*Math.exp(-s*9):0)+(i==n&&on?.012*s/4.8:0),sway=(i==n?.04:.08)*Math.sin(t*.9);
gl.viewport(0,0,1920,1080);gl.clearColor(.012,.014,.02,1);gl.clear(gl.COLOR_BUFFER_BIT);
const set=(p)=>{gl.useProgram(p.p);gl.uniform4f(p.u('nx'),nx.w,nx.h,0,0);gl.uniform1f(p.u('sway'),sway);gl.uniform1f(p.u('pul'),pul)};
const bind=(k,x)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,x)};bind(0,pv.t);bind(1,nx.t);bind(2,A);
set(P);gl.uniform1i(P.u('ta'),0);gl.uniform1i(P.u('tb'),1);gl.uniform1i(P.u('gt'),2);gl.uniform4f(P.u('pr'),pv.w,pv.h,0,0);gl.uniform4f(P.u('gd'),...grid(pv),...grid(nx));gl.uniform1f(P.u('u'),u);gl.uniform1f(P.u('t'),t);gl.uniform1f(P.u('mode'),i==0?2:i==n?2:[0,1,2,3,4,5][i%6]);gl.uniform1f(P.u('rainP'),i==0?1:0);
if(i>0||u>0){gl.uniform1f(P.u('bg'),1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,2200)}
const U=i==n?.5:.34,ua=on?U+.45*Math.exp(-s*8):U*Math.max(0,(u-.86)/.14);
if(ua>0){set(Q);gl.uniform1i(Q.u('tb'),1);gl.uniform1f(Q.u('a'),ua);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);set(P)}
else if(i>0&&u<.12){gl.useProgram(Q.p);gl.uniform4f(Q.u('nx'),pv.w,pv.h,0,0);gl.uniform1f(Q.u('sway'),sway);gl.uniform1f(Q.u('pul'),1);gl.uniform1i(Q.u('tb'),0);gl.uniform1f(Q.u('a'),.34*(1-u/.12));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
gl.useProgram(P.p);gl.uniform1f(P.u('bg'),0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,N);
const o=$('o').getContext('2d');o.globalCompositeOperation='source-over';o.globalAlpha=1;o.filter='none';o.drawImage($('g'),0,0);
const[bc,bx]=window.BC||(window.BC=cv(480,270));bx.filter='blur(5px)';bx.drawImage($('g'),0,0,480,270);o.globalCompositeOperation='lighter';o.globalAlpha=.3;o.drawImage(bc,0,0,1920,1080);o.globalCompositeOperation='source-over';o.globalAlpha=1;
// 字幕
const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};o.textBaseline='alphabetic';o.textAlign='left';
let L,M,rev=1,al=1;if(i==0&&u<.55){L='';M='';al=0}else if(i==n){L='亚洲';M='Asia';rev=on?1:(u-.7)/.3}else{L=nx.z;M=nx.e;rev=on?1:(u-.45)/.55;if(!on&&rev<=0&&i>0){L=pv.z;M=pv.e;rev=1}}
if(rev>0&&al>0){const sc=(q,o_)=>[...q].map((c,j)=>c==' '||(j+1)/q.length<=rev*1.02?c:(rnd(j+o_,Math.floor(t*15))>.5?'1':'0')).join('');const f1='500 54px SL,S',f2='34px SL,S';o.font=f1;const w1=o.measureText(L).width;o.font=f2;const w2=M?o.measureText(M).width+26:0;let x=960-(w1+w2)/2;o.globalAlpha=al;o.fillStyle='#fff';o.font=f1;o.fillText(sc(L,3),x,968);o.fillStyle='#a8b0bb';o.font=f2;o.fillText(sc(M,40),x+w1+26,966)}
const done=i==n?n:on?i+1:i;const st=26,x0=960-(n-1)*st/2;o.textAlign='center';o.globalAlpha=Math.min(1,Math.max(0,(t-3.2)/1));
for(let j=0;j<n;j++){const h=j==done-1&&on&&i<n?Math.exp(-s*5):0;o.font=`700 ${19+h*12}px "JetBrains Mono"`;o.fillStyle=j<done?(h>.05?'#fff':'#8fe8c0'):'#39424d';o.fillText(j<done?'1':'0',x0+j*st,1036+h*4)}
o.globalAlpha=1;const fd=Math.max(Math.max(0,1-t/.5),Math.min(1,Math.max(0,(t-(END-.7))/.6)));if(fd>0){o.fillStyle=`rgba(0,0,0,${fd})`;o.fillRect(0,0,1920,1080)}
return $('o').toDataURL('image/jpeg',.94).slice(23)}
