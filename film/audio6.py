import numpy as np,wave
sr=48000;D=73;N=sr*D;t=np.arange(N)/sr;rng=np.random.default_rng(3);L=np.zeros(N);Rr=np.zeros(N)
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
def braam(m,d=3.2):
    x=X_(d);e=np.clip(x/.04,0,1)*np.exp(-x*1.1)*np.clip((d-x)/.3,0,1);s=sum(np.sin(2*np.pi*hz(m+o)*k*(1+q)*x+k*q*90)*np.exp(-x*k*.22)/k**.8 for o in(0,7,12) for k in range(1,11) for q in(-.006,0,.005));return np.tanh(s*.55)*e
def sub_(f0,f1,d):
    x=X_(d);return np.sin(2*np.pi*(f1*x+(f0-f1)*(1-np.exp(-x*6))/6))*np.exp(-x*3.2/d)*np.clip((d-x)/.2,0,1)
def tick(g=1):
    x=X_(.05);return (np.sin(2*np.pi*2600*x)*np.exp(-x*190)+.6*np.sin(2*np.pi*1150*x)*np.exp(-x*120))*g
def heart(at,g):
    for o,k in((0,1),(.27,.7)):add(at+o,sub_(70,42,.35),g*k)
def grind(d):
    w=lp(n_(d),160)*6;x=X_(d);return np.tanh(w*(1+.6*np.sin(2*np.pi*11*x)))*np.clip(x/.03,0,1)*np.exp(-x*3)
def drone(a,b,ms,g,at=1.5):
    for i,m in enumerate(ms):add(a,tone(hz(m),b-a,at,.5,8,.006),g,(-1)**i*.6)
# 风
w=lp(n_(D),500)-lp(n_(D),90);w*=.35*(1+.5*np.sin(t*.7)*np.sin(t*.23));env=np.interp(t,[0,2,12,21,22,36,50,59,65.7,65.8,67,71,73],[0,.5,.6,.9,.1,.1,.35,.5,.9,0,.12,.12,0]);add(0,w*env,.9)
# 谢帕德音：永远在上升
ph=np.zeros((8,N));cyc=11.;pos=t/cyc
S=np.zeros(N)
for k in range(8):
    o=(pos+k)%8;f=27.5*2**o;S+=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-((o-3.4)/1.7)**2)
env=np.interp(t,[0,11.7,11.8,12.6,17,20.7,20.8,29,36,44,50.4,51,59,65.7,65.75,73],[0,0,0,.05,.42,.5,.0,.16,.26,.34,.42,.22,.4,.95,0,0]);add(0,S*env,.23)
# 秒针 越来越快
a=1.;
while a<65.7:
    if not(11.6<a<12.7 or 20.7<a<21.6 or 28.8<a<29.4):add(a,tick(),.10+.10*a/66,.25*(-1)**int(a*2))
    a+=np.interp(a,[0,12,36,50,59,64,66],[1,1,.5,.5,.4,.14,.07])
drone(0,11.7,(26,38,45),.10,3);[heart(q,.55) for q in np.arange(1.5,11.2,1.25)]
add(7.25,sub_(90,34,2.2),.8);add(7.28,hit(),.9);add(7.3,braam(26,3),.16)
# 巨碑升起
add(12.55,sub_(120,26,3),1);add(12.6,np.tanh(lp(n_(4.2),110)*9)*np.interp(X_(4.2),[0,.4,3,4.2],[0,1,.8,0]),.65);add(12.6,riser(2.6),.5)
add(15.2,boom(3.4,38),1.2);add(15.2,hit(),1.1);add(15.2,braam(26,5),.36);add(17.2,boom(2.6,42),.8);add(17.2,braam(27,3.6),.28);drone(12.6,20.75,(26,27,38,45),.10,2)
# 灯
drone(21.2,28.85,(38,45,53,57),.055,1);[add(21.8+i*.9,np.sin(2*np.pi*hz(m)*X_(2))*np.exp(-X_(2)*2),.07,-.4+.3*i) for i,m in enumerate((69,65,64))]
for i in range(420):add(24.6+3.3*rng.power(1.4),tick(.5+rng.random()),.055,rng.uniform(-.95,.95))
add(24.6,sub_(110,28,3.6),.7);add(26.35,boom(3,36),1);add(26.35,braam(24,2.6),.22)
# 会议
drone(29.2,35.9,(33,40,41,52),.07,.6)
for k in range(9):
    if k==4:continue
    q=29+2.1+((k*5+2)%9)*.17;x=X_(.22);g=np.sign(np.sin(2*np.pi*(180+700*rng.random())*x*(1+np.floor(x*40)%3)))*np.exp(-x*9)*(rng.random(len(x))>.25);add(q-.12,lp(g,5000),.12,-.7+.7*(k%3));add(q,sub_(95,45,.4),.45)
add(32.7,boom(3,40),1);add(32.7,braam(27,3),.26)
# 红窗
drone(36.2,44,(24,31,36,37,42),.075,1.2);[add(37.2+i*.027,tick(1.2),.06,.6*np.sin(i)) for i in range(96)];add(38.6,riser(1.4),.55)
add(40,boom(3.6,34),1.3);add(40,hit(),1);add(40,braam(25,3.9),.40);add(42,braam(24,2),.2)
# 塔
drone(44,50.45,(26,33,38,39),.07,.6);h1=lambda a,b:(lambda q:(q-np.floor(q)))(np.sin(a*12.9+b*78.2)*43758.5)
for i in range(30):add(45+i*.082,sub_(100,40,.35),.30,-.6+1.2*rng.random());add(45+i*.082,hit(),.22,-.6+1.2*rng.random())
add(46.6,boom(3,38),1.1);add(46.6,braam(26,3.8),.33)
# 引文
drone(50.6,65.75,(26,38,45,50,53),.075,2.5);add(51,boom(3.6,36),.8);add(54.4,boom(3,36),.8);[heart(q,.6) for q in np.arange(52,59,1.1)]
# 合拢
for i,h in enumerate((59.6,60.8,61.9,62.9,63.8,64.6)):
    g=.8+.12*i;add(h-.12,grind(1),.75*g);add(h,boom(1.8,40),1.05*g);add(h,hit(),g);add(h,braam(26+i,1.6),.22+.03*i,.2*(-1)**i)
add(63.6,riser(2.15),.9)
# 寂静之后
def pn(m,d=5):
    x=X_(d);return sum(np.sin(2*np.pi*hz(m)*k*x*(1+.0004*k*k))*np.exp(-x*(.7+.55*k))/k**1.5 for k in range(1,8))*np.clip(x/.004,0,1)
add(67,pn(38),.26);add(67.02,pn(45),.13);add(69.9,pn(50,3),.20);add(69.92,pn(57,3),.16);add(69.95,pn(66,3),.13,.3);heart(68.3,.35);heart(71.2,.3)
x=np.stack([L,Rr]);n=int(2.4*sr);k=np.arange(n)/sr
out=[]
for c in x:
    ir=rng.normal(size=n)*np.exp(-k*2.6);ir=lp(ir,4200);ir/=np.sqrt((ir**2).sum());M=1<<23
    out.append(c+.33*np.fft.irfft(np.fft.rfft(c,M)*np.fft.rfft(ir,M),M)[:N])
x=np.array(out);x*=np.clip(t/.3,0,1)*np.clip((D-t)/1.,0,1);x=np.tanh(x/np.abs(x).max()*2.6);x*=.89/np.abs(x).max()
w=wave.open('score6.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x.T*32767).astype('<i2').tobytes());w.close()
