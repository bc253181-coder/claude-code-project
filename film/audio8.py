import numpy as np,wave,json
sr=48000;D=103;N=sr*D;t=np.arange(N)/sr;rng=np.random.default_rng(3);L=np.zeros(N);Rr=np.zeros(N)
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
# 数据变成声音：每盏灯一个音，音高 = 地形高度
J=json.load(open('jobs8.json'));X=np.array(J['x']);Z=np.array(J['z']);el=np.array(J['el']);g=np.array(J['g']);hum=np.array(J['hum']);top=np.array(J['top']);I=np.arange(len(X))
he=J['t'].index('Elementary School Teachers, Except Special Education');hd=np.hypot(X-X[he],Z-Z[he])
PEN=[50,53,55,57,60,62,65,67,69,72,74,77,79,81,84,86];note=lambda e:PEN[int(np.clip((e+.3)/1.3,0,.999)*len(PEN))]
ss=lambda a,b,v:(lambda k:k*k*(3-2*k))(np.clip((v-a)/(b-a),0,1))
wl=lambda q:-.42+.37*ss(13.6,17.6,q)+.55*ss(21,31,q)
def bell(m,d=1.6):
    x=X_(d);f=hz(m);return (np.sin(2*np.pi*f*x)*np.exp(-x*3.4)+.35*np.sin(2*np.pi*f*2.76*x)*np.exp(-x*7)+.12*np.sin(2*np.pi*f*5.4*x)*np.exp(-x*15))*np.clip(x/.003,0,1)
def drip(m):# 被水淹：音往下滑、闷掉
    x=X_(.9);f=hz(m-12)*(1-.28*x/.9);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-x*5)*np.clip(x/.006,0,1)
def pad(ms,d,a=1.4):return sum(st_(m,d,a) for m in ms)/len(ms)
# 海
w=lp(n_(D),700)-lp(n_(D),90);add(0,w*(.6+.4*np.sin(2*np.pi*t/7.3))*np.interp(t,[0,2,13,31,33,55,90,101,103],[0,.8,.8,1.5,.8,.7,.9,.9,0]),.05,-.3)
w=lp(n_(D),420)-lp(n_(D),60);add(0,w*(.6+.4*np.sin(2*np.pi*t/9.1+1)),.05,.3)
add(.8,pn(62,5),.42);add(2.2,pn(69,4),.22,.2);add(.8,pad((38,45),5,2),.10)
on=4+hd*1.35+((I*37)%17)/17*.35
for i in I[::5]:add(on[i],bell(note(el[i])),.052,X[i]/1.4)
for a,ms in((4,(38,50,57,62)),(9,(34,50,58,65))):add(a,pad(ms,5.8),.30)
add(9.7,pn(46,4),.3);add(11.5,pn(65,4),.2,.2)
# 水涨
add(13.3,pad((38,45,50,56),8.6,3),.26);add(13.6,sub_(34,58,4),.45);add(17.5,boom(),.42)
x=X_(10);sw=(np.sin(2*np.pi*(36*x+1.9*x*x/2))+.4*np.sin(2*np.pi*(72*x+3.8*x*x/2)))*(x/10)**1.6*np.clip((10-x)/.15,0,1);add(21,sw,.36)
add(21,pad((38,45,51,57),10.2,4),.30);add(24.5,riser(6.4),.20)
tq=np.linspace(13.6,31,4000);W_=wl(tq);dr=np.where(el<.5,tq[np.minimum(np.searchsorted(W_,el),3999)],1e9)
rng2=np.random.default_rng(5);last=0
for i in np.argsort(dr):
    if dr[i]>31 or dr[i]-last<.045:continue
    last=dr[i];add(dr[i],drip(note(el[i])),.10,X[i]/1.3)
for k,at in enumerate((15.8,16.4,17,17.4,22.4,22.8,23.4,23.8,25,25.8,26.4,28,28.8)):add(at,sub_(80,40,.7),.22+.012*k);add(at,tick(),.12)
add(31,boom(2.6,40),.95)
add(31.7,pn(50,5),.32);add(31.7,pn(57,5),.22);add(33.6,pn(53,4),.24)
# 能力：水下 / 水上
for i,m in enumerate((74,72,69)):add(36.8+i*.55,pn(m,3),.26,-.3);add(36.8+i*.55,sub_(70,45,.6),.25)
add(36.6,pad((46,53,58,62),5,1),.30)
for i,m in enumerate((57,50)):add(41.4+i*.55,pn(m,3.4),.36,.2);add(41.4+i*.55,sub_(80,40,.8),.38)
add(41.2,pad((43,50,55,58),5.6,1),.30)
# 机器：机械的八分音符，冷
q=47.4;k=0
while q<54.6:
    lv=np.interp(q,[47.4,50,54.6],[.5,1,1.1]);add(q,tick(1),.16*lv,.5*(-1)**k)
    if k%4==0:add(q,sub_(75,42,.35),.40*lv);add(q,hit(),.10*lv)
    if k%8==6:add(q,mr(51),.14*lv,.6)
    q+=.25;k+=1
add(47.2,pad((38,39,45),7.6,1.5),.30)
# 地震：2000 次
x=X_(6.6);k=x/6.6;rb=(lp(n_(6.6),70)*5+lp(n_(6.6),240)*.8)*np.clip(x/.8,0,1)*np.clip((6.6-x)/.12,0,1);add(55.2,rb,.42);add(55.2,boom(),.6)
q=55.6
while q<61.55:
    f=(q-55.6)/6;add(q,mr(PEN[rng2.integers(4,16)],.3),.07+.05*f,rng2.uniform(-.8,.8));add(q,tick(.6),.06+.05*f,rng2.uniform(-.8,.8));q+=max(.03,.24*(1-f)**1.5)
add(58,riser(3.7),.26);add(61.75,boom(2.8,38),1.)
sv=np.where(top>=.95)[0]
for j,i in enumerate(sv[np.argsort(el[sv])]):add(62.6+j*.13,bell(note(el[i])+0,2.4),.13,X[i]/1.2)
for a,ms in((62.6,(41,53,57,60)),(68,(43,50,58,62))):add(a,pad(ms,6.8,1.2),.34)
for k,m in enumerate((65,69,72,74)):add(67.8+k*.62,pn(m,3.4),.25,-.3+.2*k)
# 同样高学历：冷暖两声部
add(74.5,pad((46,53,58,65),7.2,1.2),.32);
for k,m in enumerate((77,74,72,70,69,65)):add(75.2+k*.9,pn(m,3),.20,.35*(-1)**k)
# 船浮起来
bt=82.1+hd*1.1+((I*53)%19)/19*.6;B_=I[(g>.5)&(hum>.75)]
for i in B_[::2]:add(bt[i],bell(note(el[i]+.35),1.8),.085,X[i]/1.2)
add(81.4,pn(74,4),.34);add(81.4,sub_(45,60,1.6),.3)
CH=[(81.4,(41,53,57,60,69)),(85.6,(36,52,55,60,67)),(89.8,(38,53,57,62,69)),(94,(34,50,58,62,65)),(98.2,(41,53,57,60,69))]
for k,(a,ms) in enumerate(CH):
    add(a,pad(ms,5.4 if k<4 else 4.6,1.),.46);add(a,sub_(58,40,1.2),.32);add(a,pn(ms[0],4),.3)
    for e in range(8 if k<4 else 5):add(a+e*.525,pn(ms[1+(e*2)%4]+12,2.6),.13 if a>89 else .10,.3*(-1)**e)
for a,m in((90.7,72),(92.2,69),(95.4,77),(96.7,69),(97.32,72),(97.94,74),(98.56,77),(100.3,69)):add(a,pn(m,4),.30)
x=np.stack([L,Rr]);n=int(2.4*sr);k=np.arange(n)/sr
out=[]
for c in x:
    ir=rng.normal(size=n)*np.exp(-k*1.7);ir=lp(ir,4200);ir/=np.sqrt((ir**2).sum());M=1<<23
    out.append(c+.33*np.fft.irfft(np.fft.rfft(c,M)*np.fft.rfft(ir,M),M)[:N])
x=np.array(out);x*=np.clip(t/.3,0,1)*np.clip((D-t)/1.,0,1);x=np.tanh(x/np.abs(x).max()*1.7);x*=.89/np.abs(x).max()
w=wave.open('score8.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x.T*32767).astype('<i2').tobytes());w.close()
