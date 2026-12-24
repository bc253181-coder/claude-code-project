# 《你们的生命不会呐喊吗？》配乐：刀刻声、鼓、伽倻琴式拨弦、奚琴式弓弦、女声哼唱（全部合成，没有采样）
import numpy as np,wave,json,subprocess
sr=48000;TL=[('open',10.6),('path',11.2),('court',9.4),('tally',7.2),('ex1',8.0),('ex2',7.6),('note',7.6),('table',9.6),('corr',6.6),('apt',15.0),('ret',14.6),('wave',9.2),('ask',20.6),('end',9.0)]
S={};q=0
for n,d in TL:S[n]=q;q+=d
D=q;N=int(sr*D);rng=np.random.default_rng(12);dry=np.zeros((2,N));wet=np.zeros((2,N))
hz=lambda m:440*2**((m-69)/12);X=lambda d:np.arange(int(d*sr))/sr
def add(t,s,g=1,pan=0,w=.3):
    i=int(t*sr)
    if i<0 or i>=N:return
    s=s[:N-i];a,b=np.cos((pan+1)*np.pi/4)*1.41,np.sin((pan+1)*np.pi/4)*1.41
    for k,p in((0,a),(1,b)):dry[k,i:i+len(s)]+=s*g*p;wet[k,i:i+len(s)]+=s*g*p*w
def flt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(F/(1+(f/hi)**4)*(f**4/(f**4+lo**4+1e-9)),len(x))
nz=lambda d:rng.normal(size=int(d*sr))
def env(x,a,d,r):return np.clip(x/a,0,1)**1.4*np.clip((d-x)/r,0,1)**1.2
FM=[(360,90,1.),(820,130,.42),(2650,300,.10),(3300,350,.06)]
FA=[(620,120,1.),(1080,150,.6),(2800,300,.16),(3600,400,.08)]
def voice(m,d,a=.8,r=1.,F=FM,op=None):
    x=X(d);f0=hz(m);vb=np.clip((x-.5)/1.2,0,1)*.0055*np.sin(2*np.pi*(5.1+rng.random()*.5)*x+rng.random()*6);dr=np.interp(x,np.linspace(0,d,int(d*3)+2),rng.normal(size=int(d*3)+2)*.0022)
    f=f0*(1+vb+dr-.012*np.exp(-x*7));ph=2*np.pi*np.cumsum(f)/sr;s=np.zeros_like(x)
    for k in range(1,int(min(24,4200/f0))+1):
        fk=f0*k;g=sum(A/(1+((fk-c)/b)**2) for c,b,A in F)
        if op is not None:g=g*(1-op)+op*sum(A/(1+((fk-c)/b)**2) for c,b,A in FA)
        s=s+g*np.sin(ph*k+k*1.3)/k**.55
    s=s+.05*flt(nz(d)[:len(x)],600,3500)
    return s*env(x,a,d,r)*.32
def choir(t,ms,d,g=.1,n=4,a=1.2,r=1.6,op=None,w=.9):
    for m in ms:
        for i in range(n):add(t+rng.random()*.08,voice(m+rng.normal()*.06,d,a*(.8+.4*rng.random()),r,op=op),g/np.sqrt(n),rng.uniform(-.85,.85),w)
def pluck(m,d=2.6,b=1.):
    x=X(d);f=hz(m)*(1+.010*np.exp(-x*26)+.0022*np.sin(2*np.pi*5*x)*np.clip(x-.25,0,1));ph=2*np.pi*np.cumsum(f)/sr;s=0
    for k in range(1,14):s=s+np.sin(ph*k*(1+.0004*k*k))*np.exp(-x*(1.5+.62*k*b))*abs(np.sin(k*.62))/k**.85
    return (s*.4+.16*flt(nz(d)[:len(x)],900,5000)*np.exp(-x*190))*np.clip(x/.0015,0,1)*np.clip((d-x)/.2,0,1)
def bow(seq,g=.11,pan=.1,w=.7):
    # seq: (时刻, 音高, 时长)
    for t,m,d in seq:
        x=X(d+.35);gl=-1.1*np.exp(-x*9);vb=np.clip((x-.35)/.6,0,1)*.32*np.sin(2*np.pi*5.4*x);f=hz(m)*2**((gl+vb)/12);ph=2*np.pi*np.cumsum(f)/sr;s=0
        for k in range(1,16):
            fk=hz(m)*k;s=s+np.sin(ph*k)/k*(.25+1.0/(1+((fk-950)/260)**2)+.7/(1+((fk-2100)/500)**2))
        s=s+.10*flt(nz(d+.35)[:len(x)],1500,6000);add(t,s*env(x,.16,d+.35,.35)*.5,g,pan,w)
def drum(f=62,d=1.6,k=1.):x=X(d);return np.sin(2*np.pi*(f*x+38*(1-np.exp(-x*24))/24))*np.exp(-x*3.4)+.35*k*flt(nz(d)[:len(x)],120,1400)*np.exp(-x*34)
def boom(d=5):x=X(d);return np.sin(2*np.pi*(36*x+44*(1-np.exp(-x*12))/12))*np.exp(-x*1.0)+.28*flt(nz(d)[:len(x)],50,500)*np.exp(-x*5)
def bell(m,d=7):x=X(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*x+r)*np.exp(-x*k) for r,a,k in((.5,.5,.45),(1,1,.7),(1.19,.35,.9),(2.0,.4,1.4),(2.74,.25,2.2),(4.1,.12,4)))*np.clip(x/.003,0,1)
def cut(d=.13,b=1.):x=X(d);n=len(x);s=flt(nz(d)[:n],900*b,6500*b)*np.exp(-((x-d*.35)/(d*.28))**2);return s+.5*flt(nz(d)[:n],200,900)*np.exp(-((x-d*.5)/(d*.2))**2)
def drone(t,ms,d,g,a=2.,r=2.,hc=5):
    x=X(d);s=0
    for m in ms:
        for z in(-.06,.05):s=s+sum(np.sin(h*2*np.pi*hz(m+z)*x+rng.random()*6)/h**1.7 for h in range(1,hc))
    add(t,s/len(ms)*env(x,a,d,r),g,0,.4)
def wind(t,d,g,lo=180,hi=900):
    x=X(d);l=np.interp(x,np.arange(0,d+1,.7),rng.random(len(np.arange(0,d+1,.7)))*.8+.2);add(t,flt(nz(d)[:len(x)],lo,hi)*l*env(x,1.5,d,1.5),g,-.3,.3);add(t,flt(nz(d)[:len(x)],lo*1.3,hi*1.2)*l[::-1]*env(x,1.5,d,1.5),g,.3,.3)
hs=lambda i,k=0:(np.sin(i*127.1+k*311.7)*43758.5453)%1
o=S['open']
# 刀刻出一道声波：刻痕越长，声音越响
for i in range(150):
    t=1.1+i/151*3.4;u=i/150*2-1;e=np.exp(-((u-.12)*5.2)**2)+.05;add(o+t,cut(.05+.08*e,.8+.5*e),.05+.34*e,u*.6,.35)
x=X(3.2);add(o+1.9,sum(np.sin(2*np.pi*hz(m)*x+3*np.sin(2*np.pi*.7*x)) for m in(62,63,69,70))*np.exp(-((x-1.55)/.62)**2),.075,0,1.)
add(o+4.62,boom(3),.20);add(o+6.7,boom(5),.62);add(o+6.7,bell(38,7),.13,0,.8)
# 1964
p=S['path'];wind(p-.3,12,.085);drone(p,(38,45),11.5,.075,2.5,1.5,5)
bow([(p+.9,69,1.5),(p+2.5,67,.7),(p+3.3,65,2.2),(p+5.9,62,.9),(p+6.9,65,.6)],.12)
add(p+7.55,cut(.16,1.2),.5,0,.5);add(p+7.55,drum(70),.55,0,.5);bow([(p+8.3,74,.7),(p+9.0,72,1.8)],.12)
# 法庭
c=S['court'];add(c,boom(6),.72);drone(c,(33,34,40),9.6,.085,1.2,.8,6)
for i in range(9):add(c+.5+i,flt(nz(.05),1500,5000)*np.exp(-X(.05)*110),.16 if i%2 else .22,.3,.6)
for t in(3.95,4.2):add(c+t,drum(180,.5,2.),.42,-.1,.8)
bow([(c+5.1,58,1.6),(c+6.9,57,2.0)],.085,-.2)
# 刑期：十刀，六刀
y=S['tally']
for i in range(10):add(y+.7+.17*i,cut(.15,.9),.62,-.3+.06*i,.35);add(y+.7+.17*i,drum(56,.5),.20,0,.2)
for i in range(6):add(y+3.0+.17*i,cut(.15,.9),.62,-.3+.06*i,.35);add(y+3.0+.17*i,drum(56,.5),.20,0,.2)
drone(y+4.4,(38,44),2.8,.06,.8,1.,4)
# 第一张纸条
a=S['ex1'];wind(a,8,.035,300,1500);add(a+2.6,pluck(69,4),.42,.1,.9);add(a+2.6,bell(69,5),.07,.1,1.);add(a+4.0,pluck(62,3.5),.24,-.1,.9)
PT=[62,65,67,69,72,74,77,79,81,84]
for i in range(1,26):add(a+5.1+i*.075,pluck(PT[int(hs(i,3)*8)],1.8),.075+.002*i,hs(i,4)*1.4-.7,.8)
b=S['ex2']
for i in range(30,430,3):add(b-.4+(i/430)**.72*5.2,pluck(PT[int(hs(i,3)*10)],1.5),.040+.030*i/430,hs(i,4)*1.6-.8,.7)
choir(b+.3,(50,57),4.2,.085);choir(b+3.4,(46,58,62),4.6,.085);drone(b,(38,50),4,.05,1.5,1.5,4);drone(b+3.6,(34,46),4.4,.05,1.,1.5,4);add(b+3.9,drum(58),.35,0,.6)
n=S['note'];choir(n+.2,(43,55,62,65),4.0,.085);choir(n+3.6,(45,57,61,64),4.4,.080,r=2.2);drone(n,(43,),3.8,.055,.8,1.);drone(n+3.6,(45,),4.2,.055,.8,1.5)
for t,m in((.4,74),(1.1,72),(1.8,70),(2.6,69),(3.9,67),(4.6,69),(5.6,64)):add(n+t,pluck(m,3.4),.26,.15,.9)
# 手机
T=S['table'];BZ=[.9,2.1,3.3,4.5,5.4,6.1,6.7,7.2,7.65,8.05]
for i,t in enumerate(BZ):
    x=X(.46);v=(np.sign(np.sin(2*np.pi*158*x))*.5+np.sin(2*np.pi*316*x))*(.75+.25*np.sin(2*np.pi*31*x))*env(x,.02,.46,.05);add(T+t,flt(v,120,1500),.13+.012*i,-.25,.25)
    x=X(1.2);add(T+t+.03,np.sin(2*np.pi*2310*x)*np.exp(-x*5)*.5+np.sin(2*np.pi*3640*x)*np.exp(-x*8)*.3,.030,.35,.8)
drone(T,(38,39),9.6,.055,3.,.3,6);x=X(3.4);add(T+6.1,flt(nz(3.4),200,2400)*(x/3.4)**3*(x<3.38),.12,0,.5)
# 菊花
k=S['corr'];add(k,boom(5),.45);x=X(6.4);add(k,(np.sin(2*np.pi*100*x)+.4*np.sin(2*np.pi*200*x)+.2*np.sin(2*np.pi*400*x))*env(x,.4,6.4,1.),.018,.2,.2)
add(k+.8,voice(62,2.4,.5,1.2),.20,0,1.);add(k+3.0,voice(65,2.9,.5,1.6),.22,0,1.)
# 389 扇窗
w=S['apt'];drone(w,(38,50),4.4,.05,1.5,1.,4);order=sorted(range(389),key=lambda i:hs(i,31))
for j,i in enumerate(order):
    t=w+3.7+(j/389)**.62*6;pn=hs(i,6)*1.6-.8
    if i<137:add(t,pluck(38+[0,3,5,7,10][i%5]+(12 if i%3 else 0),.9,1.6),.085,pn,.5)
    else:add(t,cut(.07,1.3),.075,pn,.3)
x=X(6.2);f=hz(50)*2**(-x/6.2);add(w+3.7,sum(np.sin(2*np.pi*np.cumsum(f)/sr*h)/h**1.5 for h in range(1,7))*env(x,2.5,6.2,.12),.10,0,.6)
choir(w+11.6,(45,52),3.4,.055,3,1.,1.2)
# 2025
r=S['ret'];wind(r,14,.045);drone(r,(38,45),8.2,.06,2.,.6,5);add(r+.8,voice(69,2.6,.6,1.2),.16,0,1.);bow([(r+3.4,69,1.3),(r+4.8,72,1.2),(r+6.1,74,1.7)],.10)
for i in range(14):add(r+3.7+i*.31,drum(60+i*.6,1.2),.24+.028*i,(-1)**i*.35,.5)
for i in range(16):add(r+7.75+i*.018,drum(75+i,.4),.04+.01*i,0,.4)
add(r+8.0,boom(6),.85);add(r+8.0,bell(50,7),.16,0,.8)
CH=[(8.0,3.4,(38,50,57,62,66,69,74)),(11.2,3.5,(43,50,59,62,67,71,74))]
for t,d,m in CH:choir(r+t,m[1:],d+1,.082,4,.25,1.2,op=.55);drone(r+t,m[:2],d+.6,.09,.2,.8,6)
for i in range(13):add(r+8.0+i*.4545,drum(64,1.1),.42 if i%4==0 else .20,.2*(-1)**i,.5)
for i in range(40):add(r+8.2+i*.155,pluck([74,78,81,86,69,66][i%6],1.4),.07,.8*np.sin(i*1.9),.8)
# 声波
v=S['wave'];CH=[(0,2.4,(35,47,54,62,66,71)),(2.2,2.5,(43,55,59,62,67,74)),(4.5,4.5,(45,57,61,64,69,76))]
for t,d,m in CH:choir(v+t,m[1:],d+.5,.085+.012*t/2,4,.25,.35 if t>4 else .9,op=.35+.12*t);drone(v+t,m[:2],d+.2,.10,.2,.25,6)
for i in range(19):
    if .4545*i<8.6:add(v+i*.4545,drum(64,1.),(.40 if i%4==0 else .22)*(1+.02*i),.2*(-1)**i,.5)
for i in range(170):add(v+1.2+i*.044,pluck([69,74,76,81,85,88][int(hs(i,2)*6)],.7),.020+.028*i/170,hs(i,3)*1.6-.8,.6)
cutT=v+8.98
# 静默之后
z=S['ask'];add(z+.9,pluck(50,5),.20,0,.9);add(z+3.6,pluck(45,5),.20,0,.9);add(z+6.9,boom(6),.70);add(z+6.9,bell(38,9),.20,0,.9)
add(z+8.4,pluck(69,4),.44,.1,.9);add(z+8.4,bell(69,5),.07,.1,1.)
for i in range(150):add(z+9.9+3.6*(i/150)**.8,pluck([62,66,69,74,78,81,86][int(hs(i,7)*7)],1.6),.045,hs(i,8)*1.6-.8,.8)
choir(z+10.0,(50,57,62,66),4.4,.085,4,1.,1.2,op=.2);drone(z+10,(38,),4.2,.06,1.,1.,4)
add(z+14.1,voice(66,3.0,.4,1.2),.20,0,1.);add(z+14.1,pluck(43,4),.22,0,.8);drone(z+13.8,(43,50),3.6,.05,.8,1.,4)
choir(z+17.1,(45,57,61,64,69),2.3,.080,4,.5,.9,op=.3);drone(z+17.1,(45,),2.2,.06,.4,.8,4)
choir(z+19.0,(38,50,57,62,66,69),4.8,.085,4,.7,2.6,op=.3);drone(z+19.0,(38,45),5.,.06,.6,2.5,4)
e=S['end']
for i,m in enumerate((74,69,66,62)):add(e+2.6+i*.9,pluck(m,4),.20,.3-.2*i,.95)
add(e+6.4,pluck(69,3),.24,0,1.)
# 混响
ir=X(3.2);L=[]
for ch in range(2):
    h=rng.normal(size=len(ir))*np.exp(-ir*2.1)*np.clip(ir/.012,0,1);h=flt(h,180,5200);h/=np.sqrt((h**2).sum());n2=1<<int(np.ceil(np.log2(N+len(h))));w2=wet[ch].copy();L.append(np.fft.irfft(np.fft.rfft(w2,n2)*np.fft.rfft(h,n2),n2)[:N]*.85)
rv=np.array(L);tt=np.arange(N)/sr
# 声波被一刀切断：干声与混响一起停
gate=1-np.clip((tt-cutT)/.03,0,1)+np.clip((tt-(S['ask']+.55))/.3,0,1);gate=np.clip(gate,0,1)
m=(dry+rv)*gate;m=np.tanh(m*1.05)/1.05;m*=np.clip((D-tt)/1.8,0,1);m=m/np.abs(m).max()*.9
wv=wave.open('score12.wav','wb');wv.setnchannels(2);wv.setsampwidth(2);wv.setframerate(sr);wv.writeframes((m.T*32767).astype('<i2').tobytes());wv.close();print('ok',D)
