const W=1920,H=804;let SS=1;let g,P={},F={},src={},atlas,ptBuf,NP;
const V=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const HD='#version 300 es\nprecision highp float;uniform vec2 R;uniform float T;uniform sampler2D A,B;uniform vec4 U;out vec4 O;\n';
const DOWN=HD+`void main(){vec2 v=gl_FragCoord.xy/R,e=.5/R;vec3 c=vec3(0);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 q=texture(A,v+vec2(i,j)*e*2.).rgb;q*=min(1.,60./max(max(q.r,q.g),max(q.b,1e-4)));c+=q*float((2-abs(i))*(2-abs(j)));}O=vec4(c/16.,1);}`;
const BLUR=HD+`void main(){vec2 v=gl_FragCoord.xy/R;vec3 c=vec3(0);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)/18.);c+=k*texture(A,v+U.xy*float(i)/R).rgb;w+=k;}O=vec4(c/w,1);}`;
// 用源代码的字符重新画出画面
const GLYPH=HD+`uniform sampler2D C;void main(){float s=U.x;vec2 cs=vec2(9.,16.)*s;vec2 px=gl_FragCoord.xy-.5*R;vec2 id=floor(px/cs),f=fract(px/cs);
 vec3 c=texture(A,((id+.5)*cs+.5*R)/R).rgb;c=pow(c,vec3(1.35))*1.15;c=c/(1.+c*.25);float l=dot(c,vec3(.3,.6,.1));
 ivec2 z=textureSize(C,0);int k=int(id.x)+500+int(400.-id.y)*213+int(U.z);k=((k%(z.x*z.y))+z.x*z.y)%(z.x*z.y);
 float ch=floor(texelFetch(C,ivec2(k%z.x,k/z.x),0).r*255.+.5)-32.;
 vec2 a=(vec2(mod(ch,16.),floor(ch/16.))+vec2(f.x,1.-f.y))/vec2(16.,6.);
 float m=textureGrad(B,a,vec2(1./cs.x/16.,0),vec2(0,1./cs.y/6.)).r;
 vec3 q=c*(m*2.9+.05)+vec3(.02,.03,.05)*m;O=vec4(mix(texture(A,gl_FragCoord.xy/R).rgb,q,U.y),1);}`;
const FIN=HD+`uniform sampler2D C,D;vec3 bc(sampler2D s,vec2 v){vec2 z=vec2(textureSize(s,0)),x=v*z-.5,i=floor(x),f=x-i;vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,a=(i-.5+w1/g0)/z,b=(i+1.5+w3/g1)/z;return g0.y*(g0.x*texture(s,a).rgb+g1.x*texture(s,vec2(b.x,a.y)).rgb)+g1.y*(g0.x*texture(s,vec2(a.x,b.y)).rgb+g1.x*texture(s,b).rgb);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 v=gl_FragCoord.xy/R,c=v-.5;v=.5+c*(1.-U.z*.04);c=v-.5;vec2 ca=c*dot(c,c)*(.004+U.z*.03);
 vec3 x=vec3(texture(A,v+ca).r,texture(A,v).g,texture(A,v-ca).b);
 x+=U.x*(bc(B,v)*.45+bc(C,v)*.3+bc(D,v)*.3);
 x*=1.-.55*smoothstep(.25,.95,length(c*vec2(1.25,1.)));x=aces(x*.82*(1.+U.z*1.2));x=pow(x,vec3(1./2.2));
 x=mix(x,x*x*(3.-2.*x),.25);x+=(h(gl_FragCoord.xy+fract(T*7.13)*917.)-.5)*.028;O=vec4(x*U.y,1);}`;
const PV=`#version 300 es
precision highp float;layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform vec2 R;uniform float T;flat out float ch;out float br;out vec3 tint;
void main(){float dl=b.x*.35;float k=clamp((T-dl)/1.3,0.,1.);k=1.-pow(1.-k,3.);
 vec3 s=vec3(a.xy,0.),e=vec3(a.zw,0.);vec2 dir=normalize(a.xy+vec2(.001,.002));float ar=b.y*6.283;
 vec3 m=vec3(a.xy*1.1+.5*vec2(cos(ar),sin(ar)),mix(-.4,3.42,pow(b.z,.55)));
 vec3 p=mix(mix(s,m,k),mix(m,e,k),k);p.z*=1.-k*k*.3;p.xy=mat2(cos((1.-k)*k*1.6),sin((1.-k)*k*1.6),-sin((1.-k)*k*1.6),cos((1.-k)*k*1.6))*p.xy;
 p.xy+=.0016*vec2(sin(T*2.+b.x*40.),cos(T*1.7+b.y*40.))*k;
 float w=1.75-p.z;gl_Position=vec4(p.xy*1.75/w*vec2(2.*R.y/R.x,2.),0,1);
 gl_PointSize=min(mix(17.,7.2,smoothstep(.6,1.,k))*1.75/w,420.);ch=b.w;br=mix(.55,1.,smoothstep(.8,1.,k))/(1.+gl_PointSize*.006);
 tint=mix(vec3(.5,.75,1.),vec3(1.,.5,.3),smoothstep(.1,.8,k));if(w<.05)gl_Position=vec4(9);}`;
const PF=`#version 300 es
precision highp float;uniform sampler2D A;flat in float ch;in float br;in vec3 tint;out vec4 O;
void main(){vec2 u=gl_PointCoord;u.x=(u.x-.5)*1.7+.5;if(u.x<0.||u.x>1.)discard;float m=texture(A,(vec2(mod(ch,16.),floor(ch/16.))+u)/vec2(16.,6.)).r;O=vec4(tint*m*br*1.5,1);}`;
function prog(v,f,n){const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw n+': '+g.getShaderInfoLog(h);g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw n+g.getProgramInfoLog(p);return p}
function fbo(w,h){const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);par(g.LINEAR);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h}}
function par(m){for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,m);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)}
function pass(p,dst,tex,T,U){g.bindFramebuffer(g.FRAMEBUFFER,dst?dst.f:null);const w=dst?dst.w:W,h=dst?dst.h:H;g.viewport(0,0,w,h);g.useProgram(p);const u=n=>g.getUniformLocation(p,n);g.uniform2f(u('R'),w,h);g.uniform1f(u('T'),T||0);if(U)g.uniform4f(u('U'),...U);(tex||[]).forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(u('ABCD'[i]),i)});g.drawArrays(g.TRIANGLES,0,3)}
async function init(s){src=s;const c=document.getElementById('g');c.width=W;c.height=H;g=c.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});g.getExtension('EXT_color_buffer_float');g.getExtension('OES_texture_float_linear');
 for(const f of['S','SL'])await document.fonts.load('500 40px '+f,f=='S'?'我地球':'Claude');
 P.down=prog(V,DOWN,'down');P.blur=prog(V,BLUR,'blur');P.fin=prog(V,FIN,'fin');P.gl=prog(V,GLYPH,'glyph');P.pt=prog(PV,PF,'pt');
 for(let i=0;i<2;i++)F['s'+i]=fbo(W*SS,H*SS);for(let i=0;i<3;i++)for(const k of'ab')F[k+i]=fbo(W>>(1+2*i),H>>(1+2*i));
 let a=document.createElement('canvas');a.width=16*36;a.height=6*64;let x=a.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,a.width,a.height);x.fillStyle='#fff';x.font='bold 54px "DejaVu Sans Mono",monospace';x.textAlign='center';x.textBaseline='middle';
 for(let i=0;i<95;i++)x.fillText(String.fromCharCode(32+i),(i%16+.5)*36,((i>>4)+.5)*64);
 atlas=g.createTexture();g.bindTexture(g.TEXTURE_2D,atlas);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,a);par(g.LINEAR);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
 const code=Object.values(s).join('').replace(/\/\/.*$/gm,'').replace(/[^\x21-\x7e]/g,'');const tw=256,th=Math.floor(code.length/256),d=new Uint8Array(tw*th*4);for(let i=0;i<tw*th;i++)d[i*4]=code.charCodeAt(i);
 F.code=g.createTexture();g.bindTexture(g.TEXTURE_2D,F.code);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,tw,th,0,g.RGBA,g.UNSIGNED_BYTE,d);par(g.NEAREST);
 // 字符落点：标题字形内的采样
 a=document.createElement('canvas');a.width=W;a.height=H;x=a.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';x.font='500 330px SL';x.fillText('Claude',W/2,H/2+95);const im=x.getImageData(0,0,W,H).data;const pts=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let yy=0;yy<H;yy+=4.2)for(let xx=0;xx<W;xx+=3.1){const X=Math.floor(xx+rn()*1.6),Y=Math.floor(yy+rn()*1.6);if(im[(Y*W+X)*4+3]>120)pts.push([X,Y])}
 for(let i=pts.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[pts[i],pts[j]]=[pts[j],pts[i]]}
 NP=pts.length;const b=new Float32Array(NP*8);const cols=Math.ceil(Math.sqrt(NP*W/H*16/9));pts.forEach((p,i)=>{const cx=(i%cols+.5)/cols-.5,cy=((Math.floor(i/cols)+.5)/Math.ceil(NP/cols))-.5;b.set([cx*W/H,cy,(p[0]-W/2)/H,(H/2-p[1])/H,rn(),rn(),rn(),code.charCodeAt(i%code.length)-32],i*8)});
 ptBuf=g.createVertexArray();g.bindVertexArray(ptBuf);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,b,g.STATIC_DRAW);for(let i=0;i<2;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,32,i*16)}g.bindVertexArray(null);
 const o=document.getElementById('o');o.width=1920;o.height=1080;return NP+' pts, code '+code.length}
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const SH={hk:.3,ny:.3,kl:.42,sg:.42};
const CUTS=[[0,4.75,'hk','香港 · 中银大厦','367 m'],[4.75,9.5,'ny','纽约 · 曼哈顿','帝国大厦 443 m'],[9.5,14.25,'kl','吉隆坡 · 双子塔','452 m'],[14.25,20.5,'sg','新加坡 · 滨海湾','']];
function frame(t){const c=CUTS.find(c=>t>=c[0]&&t<c[1]),n=c[2],lt=t-c[0];const o=document.getElementById('o').getContext('2d');
 if(!P[n])P[n]=prog(V,src.common+src.arch+src[n],n);pass(P[n],F.s0,[],lt);const kick=c[0]?Math.exp(-lt*13):0,fade=ss(0,.5,t)*(1-ss(19.9,20.45,t));
 let s=F.s0;for(let i=0;i<3;i++){pass(P.down,F['a'+i],[s.t]);if(i)pass(P.down,F['a'+i],[F['a'+(i-1)].t]);pass(P.blur,F['b'+i],[F['a'+i].t],0,[1.3,0,0,0]);pass(P.blur,F['a'+i],[F['b'+i].t],0,[0,1.3,0,0]);s=F['a'+i]}
 pass(P.fin,null,[F.s0.t,F.a0.t,F.a1.t,F.a2.t],t,[SH[n],fade,kick*.7,0]);g.finish();
 o.globalAlpha=1;o.fillStyle='#000';o.fillRect(0,0,1920,1080);o.drawImage(document.getElementById('g'),0,138);o.textBaseline='middle';o.textAlign='left';
 let a=ss(.5,.95,lt),L=c[3],M=c[4];if(n=='sg'&&lt>3.6){L='每一扇窗，都是算出来的';M='';a=ss(3.7,4.1,lt)}else if(n=='sg')a*=1-ss(3.3,3.6,lt);
 o.font='500 46px S';o.letterSpacing='5px';const w1=o.measureText(L).width;o.font='500 34px S';o.letterSpacing='2px';const w2=M?o.measureText(M).width+34:0;const x=960-(w1+w2)/2;
 o.globalAlpha=a*fade;o.fillStyle='#f1ece2';o.font='500 46px S';o.letterSpacing='5px';o.fillText(L,x,1010);if(M){o.fillStyle='#a9a397';o.font='500 34px S';o.letterSpacing='2px';o.fillText(M,x+w1+34,1013)}
 o.globalAlpha=1;return document.getElementById('o').toDataURL('image/jpeg',.96).split(',')[1]}
