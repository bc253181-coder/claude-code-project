import numpy as np,wave
sr=48000;D=110;N=sr*D;rng=np.random.default_rng(9);L=np.zeros(N);Rr=np.zeros(N);BT=60/72;BAR=4*BT
hz=lambda m:440*2**((m-69)/12);X=lambda d:np.arange(int(d*sr))/sr
def add(at,s,g=1,pan=0):
    i=int(at*sr)
    if i>=N:return
    s=s[:N-i];L[i:i+len(s)]+=s*g*np.cos((pan+1)*np.pi/4)*1.41;Rr[i:i+len(s)]+=s*g*np.sin((pan+1)*np.pi/4)*1.41
def flt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(F/(1+(f/hi)**4)*(f**4/(f**4+lo**4+1e-9)),len(x))
nz=lambda d:rng.normal(size=int(d*sr))
def pl(m,d=3.2,br=.5,bend=0,vib=0):# 古筝：Karplus-Strong 拨弦
    f=hz(m);P=max(8,int(sr/f));b=rng.uniform(-1,1,P);w=max(1,int(P*.13));b=b-np.roll(b,w)
    for _ in range(int(3-2*br)):b=.5*(b+np.roll(b,1))
    n=int(d*f)+3;o=np.empty((n,P));dc=.9985**(220/f) if f>220 else .9985
    for i in range(n):o[i]=b;b=dc*((1-.5*br*.55-.12)*b+(.5*br*.55+.12)*np.roll(b,1)*1.0) if False else dc*(.72*b+.28*np.roll(b,1))
    x=X(d);r=2**((bend*np.clip((x-.12)/.18,0,1)+vib*np.sin(2*np.pi*5.2*x)*np.clip((x-.3)/.3,0,1))/12);ph=np.cumsum(r)*f/sr*P
    y=np.interp(ph,np.arange(o.size),o.ravel(),right=0);y/=np.abs(y).max()+1e-9
    return y*np.exp(-x*.9)*np.clip((d-x)/.25,0,1)
def fl(m,d,prev=None):# 笛
    x=X(d+.18);k=np.clip((x-.25)/.4,0,1);g=(-.9 if prev is None else np.clip(prev-m,-3,3))*np.exp(-x*26)
    ph=2*np.pi*np.cumsum(hz(m+g+.16*k*np.sin(2*np.pi*5.1*x)))/sr
    y=np.sin(ph)+.34*np.sin(2*ph+.4)+.16*np.sin(3*ph)+.05*np.sin(4*ph);br=flt(nz(d+.18)[:len(x)],1500,5200)
    e=np.clip(x/.055,0,1)*np.clip((d+.18-x)/.16,0,1)*(1+.10*k*np.sin(2*np.pi*5.1*x+1));return (y*.62+br*.10+br*.35*np.exp(-x*30))*e
def eh(m,d,prev=None):# 二胡
    x=X(d+.25);k=np.clip((x-.18)/.35,0,1);g=(0 if prev is None else np.clip(prev-m,-5,5))*np.exp(-x*15)
    ph=2*np.pi*np.cumsum(hz(m+g+.24*k*np.sin(2*np.pi*5.6*x)))/sr;f=hz(m)
    y=sum(np.sin(h*ph)/h**1.05*(.35+1.1*np.exp(-((h*f-850)/420)**2)+.75*np.exp(-((h*f-2300)/800)**2)) for h in range(1,15) if h*f<9000)
    return (y*.5+flt(nz(d+.25)[:len(x)],900,4200)*.03)*np.clip(x/.09,0,1)*np.clip((d+.25-x)/.22,0,1)*(.86+.14*k)
def pad(ms,d):
    x=X(d+1.2);s=0
    for m in ms:
        for q in(-.06,0,.05):
            p=2*np.pi*hz(m+q)*x+rng.random()*6;s=s+sum(np.sin(h*p)/h**2 for h in range(1,6))
    return s/len(ms)/3*np.clip(x/1.0,0,1)**1.4*np.clip((d+1.2-x)/1.2,0,1)
def drum(f=62,d=1.4):x=X(d);return np.sin(2*np.pi*(f*x+24*(1-np.exp(-x*22))/22))*np.exp(-x*4)+.35*flt(nz(d),120,900)*np.exp(-x*22)
def wood(f=900):x=X(.25);return np.sin(2*np.pi*f*x)*np.exp(-x*42)+.4*np.sin(2*np.pi*f*2.7*x)*np.exp(-x*70)
def chime(f,d=3.):x=X(d);return sum(np.sin(2*np.pi*f*r*x)*np.exp(-x*(1.4+r))/(i+1) for i,r in enumerate((1,2.76,5.4)))
def bell(f=130,d=6):x=X(d);return sum(np.sin(2*np.pi*f*r*x+i)*np.exp(-x*(.5+.35*i))/(i+1) for i,r in enumerate((1,2.0,2.4,3.01,4.5)))
def mel(b0,seq,fn,g,pan=0,up=0):
    p=None
    for b,m,d in seq:add((b0+b)*BT,fn(m+up,d*BT*.98,p),g,pan);p=m+up
def zmel(b0,seq,g,up=0,pan=-.15):
    for b,m,d in seq:add((b0+b)*BT,pl(m+up,max(2.2,d*BT+1.4),.5,vib=.18 if d>=1.5 else 0),g,pan);
CH={'Em':(40,52,59,64,67,71),'C':(36,48,55,64,67,74),'G':(43,50,59,62,67,71),'D':(38,50,57,62,66,69),'Am':(45,52,57,60,64,69),'Ds':(38,50,57,62,67,69),'Bm':(47,54,59,62,66,71)}
def arp(bar,c,g=.16,pat=(0,2,3,4,5,4,3,2),step=.5,up=0):
    for i,p in enumerate(pat):
        if p is not None:add((bar*4+i*step)*BT+rng.uniform(0,.012),pl(CH[c][p]+up,2.8),g*(1.15 if i%4==0 else .85)*rng.uniform(.9,1.05),.35*np.sin(i*1.7))
def gliss(at,a,b,g=.07,dt=.045):
    s=[m for m in range(min(a,b),max(a,b)+1) if m%12 in(2,4,7,9,11)];s=s if a<b else s[::-1]
    for i,m in enumerate(s):add(at+i*dt,pl(m,2.2),g*(.6+.5*i/len(s)),-.4+.8*i/len(s))
def pd(bar,c,n=1,g=.20,up=0):add(bar*BAR,pad([m+up for m in CH[c][1:5]],n*BAR),g)
A=[(0,71,1.5),(1.5,74,.5),(2,76,2),(4,74,1),(5,71,.5),(5.5,69,.5),(6,67,2),(8,69,1.5),(9.5,71,.5),(10,74,1),(11,69,1),(12,71,3)]
B=[(0,79,1.5),(1.5,81,.5),(2,83,1.5),(3.5,81,.5),(4,79,1),(5,76,1),(6,74,2),(8,76,1.5),(9.5,79,.5),(10,81,1),(11,76,1),(12,79,2),(14,76,1),(15,74,1)]
# 窗
for b,m in((0,64),(1,71),(1.5,76),(3,74),(4,60),(5,67),(6,74),(6.5,76),(8,62),(9,69),(10,74),(10.5,71)):add(b*BT+.25,pl(m,4,vib=.15),.26,-.1)
for b,c in((0,'Em'),(1,'C'),(2,'Ds')):pd(b,c,1,.13)
for a,f in((1.1,1568),(4.9,1976),(7.6,1760)):add(a,chime(f),.035,.5)
# 雨巷：男声位置用二胡
for i,c in enumerate(('Em','G','D','Em')):arp(3+i,c,.15);pd(3+i,c,1,.15)
mel(12,A,eh,.15,.12,-12);
for b in range(12,28):add(b*BT,wood(760 if b%2 else 980),.035,.3)
gliss(6.75*BAR,62,91)
# 炊烟月圆：笛
for i,c in enumerate(('C','D','Em')):arp(7+i,c,.14,(0,None,2,3,None,4,5,None));pd(7+i,c,1,.20)
mel(28,[(0,76,2),(2,79,1),(3,76,1),(4,74,2.5),(6.5,71,.5),(7,69,1),(8,71,3.6)],fl,.17,-.1);add(9.0*BAR+.2,bell(147),.10)
# 鸳鸯：笛与二胡对答
for i,c in enumerate(('C','G','Ds')):arp(10+i,c,.13,(0,3,5,4,3,4,5,3));pd(10+i,c,1,.16)
mel(40,[(0,79,1),(1,76,.5),(1.5,74,.5),(2,76,1.6)],fl,.14,-.35);mel(44,[(0,71,1),(1,74,.5),(1.5,71,.5),(2,69,1.6)],eh,.13,.35,-0);mel(48,[(0,74,1.5),(1.5,76,.5),(2,79,1)],fl,.13,-.35);mel(48,[(0,62,1.5),(1.5,64,.5),(2,67,1)],eh,.11,.35)
# 弦断
q=13*BAR
for h,m in((0,52),(.42,59),(.83,64),(1.25,71)):add(q+h,pl(m,2 if h<1.2 else .42,.2),.30,.1)
x=X(1.6);add(q+1.67,(pl(71,1.6,.1,bend=9)*.7+flt(nz(1.6),900,7000)*np.exp(-x*60)*1.2),.34,.15);add(q+1.68,bell(98,4),.10)
# 四季：主题高潮
gliss(14*BAR-.42,55,88,.08)
for i,c in enumerate(('C','G','Am','D')):arp(14+i,c,.16);pd(14+i,c,1,.24);add((14+i)*BAR,pad((CH[c][0],CH[c][1]),BAR*.9),.16)
mel(56,B,fl,.17,-.15);mel(56,B,eh,.14,.2,-12)
for b in range(56,72):
    if b%4==0:add(b*BT,drum(58),.30)
    elif b%4==2:add(b*BT,drum(76,.8),.15,.15);add((b+.5)*BT,drum(76,.6),.09,-.15)
pd(18,'Em',1,.14);zmel(72,[(0,71,1),(1,69,1),(2,64,2)],.24)
# 牧笛
for i,c in enumerate(('G','Em','D')):arp(19+i,c,.12,(0,None,3,None,2,None,4,None));pd(19+i,c,1,.13)
mel(76,[(0,74,.5),(.5,76,.25),(.75,74,.25),(1,71,1),(2,74,.5),(2.5,79,1.4),(4,76,.5),(4.5,79,.25),(4.75,76,.25),(5,74,.5),(5.5,71,.5),(6,69,1.8),(8,71,.5),(8.5,74,.5),(9,76,.25),(9.25,74,.25),(9.5,76,.5),(10,74,1.8)],fl,.20,-.1,12-0 if 0 else 0)
for b in range(76,88,2):add((b+1)*BT,wood(640),.05,-.3)
# 绣梅
for i,c in enumerate(('Em','C')):arp(22+i,c,.10,(2,4,5,4)*4,.25,12);pd(22+i,c,1,.15)
mel(88,[(0,76,1.5),(1.5,74,.5),(2,71,2),(4,72-1,1),(5,74,1),(6,76,1.8)],eh,.14,.1,-0);gliss(23.6*BAR,71,95,.05,.06)
# 牌坊
for i,c in enumerate(('Am','D')):arp(24+i,c,.15);pd(24+i,c,1,.22);add((24+i)*BAR,pad((CH[c][0],CH[c][1]),BAR),.16)
mel(96,[(0,69,1),(1,71,1),(2,74,2),(4,76,1),(5,79,1),(6,81,1.9)],eh,.16,.15,-12+12*0)
for i in range(16):add((96+i*.5)*BT,drum(60 if i%4==0 else 80,.7),.06+.013*i,.2*(-1)**i)
gliss(26*BAR-.6,50,91,.09)
# 重逢
for i,c in enumerate(('C','G','Am','D')):arp(26+i,c,.17);pd(26+i,c,1,.27);add((26+i)*BAR,pad((CH[c][0],CH[c][1]),BAR*.95),.18);add((26+i)*BAR,drum(56),.30);add((26+i)*BAR+2*BT,drum(74,.9),.14)
mel(104,B[:-3]+[(12,79,3.6)],eh,.16,.2);mel(104,B[:-3]+[(12,79,3.6)],fl,.15,-.2,0);add(26*BAR,bell(110),.13)
for a in np.arange(26*BAR+.4,30*BAR,1.27):add(a,chime(rng.choice([1568,1760,1976,2349])),.022,rng.uniform(-.7,.7))
# 不落款
z=30*BAR;pd(30,'G',1,.13);pd(31,'Em',1,.11)
for h,m in((.0,55),(.05,62),(.9,71),(1.9,74),(2.5,76),(4.2,74),(5.0,71),(5.6,69)):add(z+h,pl(m,4,vib=.15),.24,-.05)
add(z+8.2,pl(83,1.9,.3),.24,.1);add(z+8.2,pl(64,1.9),.18,-.1);add(z+8.2,chime(1976,1.8),.05)
# 环境声：雨、水、虫、鸟
def bed(a,b,lo,hi,g,f=1.2):
    d=b-a;x=X(d)
    for pn in(-.8,.8):add(a,flt(nz(d),lo,hi)*np.clip(x/f,0,1)*np.clip((d-x)/f,0,1),g,pn)
bed(3*BAR-.6,7*BAR+.6,1400,9000,.020);bed(10*BAR-.6,13*BAR+.1,1400,9000,.016);bed(15.2*BAR,16.6*BAR,1400,9000,.010);bed(10*BAR,13*BAR,200,700,.035);bed(17.7*BAR,19*BAR,250,900,.045,.8)
for _ in range(70):add(rng.uniform(10,23),wood(rng.uniform(1500,3400)),rng.uniform(.004,.014),rng.uniform(-.9,.9))
for a in(33.33+k*1.963 for k in range(5)):add(a+.5,flt(nz(.2),200,1400)*np.exp(-X(.2)*30),.20,-.45)
def bird(f):x=X(.16);return np.sin(2*np.pi*(f*x+2200*x*x*np.sin(x*60)))*np.sin(np.pi*x/.16)**2
for a in(47.2,47.42,49.6,64.2,64.4,64.6,67.9,68.1,71.0,71.25):add(a,bird(rng.uniform(3000,3900)),.022,rng.uniform(-.7,.7))
def cric(d=.35):x=X(d);return np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*32*x)>0)*np.sin(np.pi*x/d)
for a in list(np.arange(29.5,33,.83))+list(np.arange(87,99.5,.91)):add(a,cric(),.006,rng.uniform(-.8,.8))
t=np.arange(N)/sr;out=[];n=int(2.8*sr);k=np.arange(n)/sr
for c in(L,Rr):
    ir=flt(rng.normal(size=n)*np.exp(-k*1.9),180,4600);ir/=np.sqrt((ir**2).sum());M=1<<23
    out.append(c+.30*np.fft.irfft(np.fft.rfft(c,M)*np.fft.rfft(ir,M),M)[:N])
x=np.array(out);x*=np.clip(t/.2,0,1)*np.clip((D-t)/1.2,0,1);x=np.tanh(x/np.percentile(np.abs(x),99.95)*.62);x*=.89/np.abs(x).max()
w=wave.open('score9.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x.T*32767).astype('<i2').tobytes());w.close()
for a in range(0,110,10):print(a,round(20*np.log10(np.sqrt((x[:,a*sr:(a+10)*sr]**2).mean())+1e-9),1),end=' | ')
