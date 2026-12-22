import numpy as np,wave
sr=48000;D=83;N=sr*D;t=np.arange(N)/sr;rng=np.random.default_rng(3);L=np.zeros(N);Rr=np.zeros(N)
def add(at,s,g=1,pan=0):
    i=int(at*sr);s=s[:N-i];L[i:i+len(s)]+=s*g*np.cos((pan+1)*np.pi/4)*1.41;Rr[i:i+len(s)]+=s*g*np.sin((pan+1)*np.pi/4)*1.41
def lp(x,f0,f1=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X/(1+(f/f0)**4),len(x))
def tone(f,d,a,r,h=6,det=.003):
    n=int(d*sr);x=np.arange(n)/sr;s=0
    for k in range(1,h+1):
        for q in(-1,0,1):s=s+np.sin(2*np.pi*f*k*(1+q*det)*x+rng.random()*6)/k**1.7
    return s/3*np.clip(x/a,0,1)**1.5*np.clip((d-x)/r,0,1)**1.5
def boom(d=2.2,f=46):
    x=np.arange(int(d*sr))/sr;ph=2*np.pi*(f*x+38*(1-np.exp(-x*16))/16*1.6)
    return np.sin(ph)*np.exp(-x*2.6)+.5*lp(rng.normal(size=len(x)),420)*np.exp(-x*14)*3
def hit():
    x=np.arange(int(.35*sr))/sr;return lp(rng.normal(size=len(x)),3500)*np.exp(-x*30)
def riser(d):
    x=np.arange(int(d*sr))/sr;w=rng.normal(size=len(x));k=x/d;return (lp(w,900)*(1-k)+lp(w,6000)*k)*k**2.6
hz=lambda m:440*2**((m-69)/12)

def n_(d):return rng.normal(size=int(d*sr))
def X_(d):return np.arange(int(d*sr))/sr

def sub_(f0,f1,d):
    x=X_(d);return np.sin(2*np.pi*(f1*x+(f0-f1)*(1-np.exp(-x*6))/6))*np.exp(-x*3.2/d)*np.clip((d-x)/.2,0,1)
def pn(m,d=3.5,b=1.):# 毛毡钢琴
    x=X_(d);s=sum(np.sin(2*np.pi*hz(m)*k*x*(1+.0003*k*k))*np.exp(-x*(1.1+.8*k)*b)/k**1.9 for k in range(1,8));return (s+.12*lp(n_(d),900)*np.exp(-x*60))*np.clip(x/.005,0,1)*np.clip((d-x)/.1,0,1)
def mr(m,d=.8):# 马林巴
    x=X_(d);return (np.sin(2*np.pi*hz(m)*x)*np.exp(-x*7)+.3*np.sin(2*np.pi*hz(m)*3.93*x)*np.exp(-x*22))*np.clip(x/.002,0,1)
def clap():
    x=X_(.16);w=n_(.16);w=lp(w,3800)-lp(w,700);return w*(np.exp(-x*45)+.7*np.exp(-np.abs(x-.012)*300))
def st_(m,d,a=.8):
    x=X_(d);return sum(np.sin(2*np.pi*hz(m)*k*(1+q)*x+.004*k*np.sin(2*np.pi*5.1*x)*20+q*900)/k**1.6 for k in range(1,7) for q in(-.0025,0,.0025))/3*np.clip(x/a,0,1)**1.3*np.clip((d-x)/1.,0,1)
B=.5
def tick(g=1):
    x=X_(.05);return (np.sin(2*np.pi*2600*x)*np.exp(-x*190)+.6*np.sin(2*np.pi*1150*x)*np.exp(-x*120))*g
# 环境：纸面沙沙
w=lp(n_(D),2600)-lp(n_(D),500);add(0,w*np.interp(t,[0,2,81,83],[0,1,1,0]),.018)
# 1 两边各弹各的：左耳 D 小调三拍，右耳 E 大调四拍
LM=[62,65,69];RM=[64,68,71,75]
q=1.;i=0
while q<28.2:
    g=np.interp(q,[0,7,11,19.5,28],[.7,.7,.45,.75,1.25]);add(q,mr(LM[i%3]+(12 if i%9==8 else 0)),.27*g,-.92);q+=B/1.5 if q>19.5 else B;i+=1
q=1.25;i=0
while q<28.2:
    g=np.interp(q,[0,7,11,19.5,28],[.6,.6,.45,.75,1.25]);add(q,mr(RM[i%4]),.27*g,.92);q+=(B*.75)/1.5 if q>19.5 else B*.75;i+=1
for at in(2.2,4.4):add(at,pn(38,3),.22);add(at,hit(),.12)
add(6.9,riser(4),.12);add(11,sub_(70,45,1),.3)
# 2 放大：每一圈声波一记重击，越来越刺耳
for k,at in enumerate((19.7,21.8,23.9,25.75)):
    add(at,sub_(110,34,1.6),.75+.1*k);add(at,hit(),.4+.08*k)
    x=X_(1.6);b=sum(np.sin(2*np.pi*hz(m)*h*x)/h for m in(50,51,57,63) for h in range(1,7));add(at,np.tanh(b*(.5+.25*k))*np.exp(-x*2.6),.09+.035*k)
    v=lp(n_(1.4),2400)-lp(n_(1.4),500);x=X_(1.4);add(at,v*(np.sin(2*np.pi*(5+k)*x)>0)*np.exp(-x*2),.12+.04*k,(-1)**k*.5)
add(25.9,riser(2.4),.35)
# 3 安静。两架钢琴一问一答，左、右，慢慢靠近中间
qa=[(30,62,-.85),(31.5,69,.85),(33,65,-.75),(34.2,72,.75),(35.4,67,-.6),(36.6,74,.6),(37.8,69,-.45),(38.8,76,.45),(39.8,70,-.3),(40.6,77,.3)]
for a,m,p in qa:add(a,pn(m,4),.30,p);add(a,pn(m-12,4),.10,p)
f=33.
while f<41.2:add(f,sub_(90,60,.09),.10,-.5+.06*(f-33));add(f+.27,sub_(95,62,.09),.10,.5-.06*(f-33));f+=.55
add(41.6,pn(58,4),.2,-.1);add(41.6,pn(65,4),.2,.1);add(43.4,pn(57,4),.2,-.1);add(43.4,pn(64,4),.2,.1)
# 牌子落地
add(45.35,hit(),.35,-.2);add(45.42,sub_(120,60,.25),.4);add(45.55,hit(),.35,.2);
# 4 合成一首：F - C - Dm - Bb  120bpm
PR_=[(41,57,60,65,69),(36,55,60,64,67),(38,57,62,65,69),(34,58,62,65,70)]
MEL=[72,None,69,72,74,None,72,69,67,None,64,67,72,None,None,None,69,None,65,69,72,None,69,65,70,None,69,65,67,None,None,None]
T0=45.6
for bar in range(18):
    a=T0+bar*4*B;c=PR_[bar%4]
    if a>81:break
    fin=a>=69.5;lev=np.interp(a,[45,50,58,64,69,69.6,83],[.55,.7,.95,1.15,1.15,.5,.5])
    for m in c[1:]:add(a,pn(m,3.6),.12*lev,(m%5-2)*.18)
    add(a,pn(c[0],3.6),.26*lev);add(a+2*B,pn(c[0]+12,2),.12*lev)
    if a>53 and not fin:
        for i,m in enumerate(c[1:]):add(a-.2,st_(m,4*B+1),.045*lev,(-1)**i*.5)
    if fin:
        for i,m in enumerate(c[1:]):add(a-.2,st_(m,4*B+1),.035,(-1)**i*.5)
    if a>49.5 and not fin:
        for e in range(8):add(a+e*B/2,mr(c[1+(e*3)%4]+12),.10*lev,-.6 if e%2 else .6)
    if a>53.5 and not fin:
        for e in(0,1,2,3):add(a+e*B,sub_(95,46,.28),.42*lev)
        for e in(1,3):add(a+e*B,clap(),.30*lev,.1)
    if a>57.5 and not fin:
        for e in range(16):add(a+e*B/4,tick(.5),.05*lev*(1.3 if e%4==2 else .7),.4*(-1)**e)
    for e in range(8):
        m=MEL[(bar%4)*8+e]
        if m and a>47 and not(fin and e%2):add(a+e*B/2,pn(m+(12 if 61<a<69 else 0),2.6),.17*lev,(-1)**e*.25)
add(64.4,riser(1.2),.2);add(65.6,sub_(90,38,2),.5)
for i,m in enumerate((65,69,72,77,81)):add(80.6+i*.12,pn(m,2.6),.13,-.4+.2*i)
add(80.6,pn(41,2.6),.25)
x=np.stack([L,Rr]);n=int(2.4*sr);k=np.arange(n)/sr
out=[]
for c in x:
    ir=rng.normal(size=n)*np.exp(-k*1.7);ir=lp(ir,4200);ir/=np.sqrt((ir**2).sum());M=1<<23
    out.append(c+.33*np.fft.irfft(np.fft.rfft(c,M)*np.fft.rfft(ir,M),M)[:N])
x=np.array(out);x*=np.clip(t/.3,0,1)*np.clip((D-t)/1.,0,1);x=np.tanh(x/np.abs(x).max()*1.7);x*=.89/np.abs(x).max()
w=wave.open('score7.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x.T*32767).astype('<i2').tobytes());w.close()
