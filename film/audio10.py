import numpy as np,wave,json
sr=48000;BT=60/84;TOT=135;D=TOT*BT;N=int(sr*D);rng=np.random.default_rng(10);L=np.zeros(N);Rr=np.zeros(N)
hz=lambda m:440*2**((m-69)/12);X=lambda d:np.arange(int(d*sr))/sr
def add(b,s,g=1,pan=0):
    i=int(b*BT*sr)
    if i<0 or i>=N:return
    s=s[:N-i];L[i:i+len(s)]+=s*g*np.cos((pan+1)*np.pi/4)*1.41;Rr[i:i+len(s)]+=s*g*np.sin((pan+1)*np.pi/4)*1.41
def flt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(F/(1+(f/hi)**4)*(f**4/(f**4+lo**4+1e-9)),len(x))
nz=lambda d:rng.normal(size=int(d*sr))
def vib(m,d=2.2):x=X(d);f=hz(m);return (np.sin(2*np.pi*f*x)*np.exp(-x*2.6)+.28*np.sin(2*np.pi*f*4*x)*np.exp(-x*9)+.10*np.sin(2*np.pi*f*9.9*x)*np.exp(-x*26))*np.clip(x/.003,0,1)
def pno(m,d=4.5,b=1.):
    x=X(d);f=hz(m);s=0
    for k in range(1,11):
        fk=f*k*np.sqrt(1+.00035*k*k)
        if fk<9000:
            for q in(-.4,.35):s=s+np.sin(2*np.pi*(fk+q*.6)*x+k)*np.exp(-x*(.55+.42*k*b))/k**(1.55)
    return (s*.5+.10*flt(nz(d),100,1200)*np.exp(-x*70))*np.clip(x/.004,0,1)*np.clip((d-x)/.3,0,1)
def pad(ms,d,br=5):
    x=X(d+1.6);s=0
    for m in ms:
        for q in(-.07,.0,.06):s=s+sum(np.sin(h*(2*np.pi*hz(m+q)*x)+rng.random()*6)/h**1.9 for h in range(1,br))
    return s/len(ms)/3*np.clip(x/1.1,0,1)**1.3*np.clip((d+1.6-x)/1.5,0,1)
def kick(d=.9,f=48):x=X(d);return np.sin(2*np.pi*(f*x+60*(1-np.exp(-x*28))/28))*np.exp(-x*5)
def tick():x=X(.06);return flt(nz(.06),3500,12000)*np.exp(-x*90)
def hit(d=3.5):x=X(d);return np.sin(2*np.pi*(41*x+50*(1-np.exp(-x*14))/14))*np.exp(-x*1.5)+.35*flt(nz(d),60,700)*np.exp(-x*7)
CH={'D':(38,57,62,66,69,74),'Bm':(35,54,59,62,69,74),'G':(43,55,59,62,69,74),'A':(45,57,61,64,69,76),'Em':(40,55,59,62,67,74),'F#m':(42,57,61,64,69,73)}
PR=[(0,9,'Bm'),(9,13,'D'),(13,18,'G'),(18,22,'Em'),(22,26,'Bm'),(26,30,'G'),(30,33,'A'),(33,36,'Bm'),(36,39,'D'),(39,42,'Em'),(42,46,'G'),(46,51,'D'),(51,57,'Bm'),(57,61,'G'),(61,65,'A'),(65,71,'D'),(71,77,'G'),(77,81.5,'Em'),(81.5,86,'Bm'),(86,90,'G'),(90,96,'D'),(96,101,'A'),(101,107,'Bm'),(107,113,'D'),(113,119,'G'),(119,125,'Em'),(125,135,'D')]
at=lambda b:next(c for a,e,c in PR if a<=b<e)
for a,e,c in PR:
    g=.15 if a<9 else .20 if a<33 else .27 if a<65 else .22 if a<101 else .19
    add(a,pad(CH[c][1:5],(e-a)*BT,5 if a<65 else 4),g);add(a,pad((CH[c][0],CH[c][0]+12),(e-a)*BT,4),g*.7);add(a,pno(CH[c][0],6),.30)
# 脉冲：八分音符，9 拍后进入，逐渐加密
P=[0,3,1,4,2,5,3,4]
for i,b in enumerate(np.arange(9,65,.5)):
    k=np.clip((b-9)/36,0,1);c=CH[at(b)];add(b,vib(c[P[i%8]]+12,1.6),(.055+.055*k)*(1.25 if i%4==0 else .85),.45*np.sin(i*.9))
    if b>=33:add(b+.25,vib(c[P[(i+3)%8]]+12,1.1),.045,-.45*np.sin(i*.9))
    if b>=18:add(b,tick(),.018 if i%2 else .030,.3)
for b in np.arange(13,65,1):add(b,kick(),.16 if b<33 else .24)
# 数据：每次名次交换响一声，音高 = 新名次
YK=[(9,0),(11,3.6),(29,39.6),(33,44),(36,45),(39,46),(42,47),(46.5,50),(49.5,51.6),(57.5,61),(61.5,63),(65,65)]
inv=lambda y:float(np.interp(y,[q[1] for q in YK],[q[0] for q in YK]))
SCL=[93,90,86,85,81,78,76,74,73,69];d=json.load(open('data10.json'));n=0
for c,o in d['c'].items():
    r=o['r']
    for i in range(65):
        if r[i+1]<r[i] and r[i+1]<=10:add(inv(i+.75),vib(SCL[r[i+1]-1],2.4),.075 if c!='CHN' else .13,(r[i+1]-5)/8);n+=1
# 中国连过四席
for b,m in((36,74),(39,76),(42,78),(46,81)):add(b,hit(),.34 if b<46 else .52);add(b,pno(m,5),.34);add(b,pno(m+12,4),.18);add(b,pno(m-12,5),.2)
x=X(2.6);add(46-2.6/BT,flt(nz(2.6),500,7000)*(x/2.6)**3,.10)
# 旋律：钢琴
def mel(b0,s,g=.27):
    for b,m,dd in s:add(b0+b,pno(m,max(2.5,dd*BT+1.5)),g,-.08)
mel(.5,[(0,66,2),(2,69,1),(3,74,3),(6,73,1),(7,69,2)],.24)
mel(49,[(0,78,2),(2,76,1),(3,74,2),(5,69,3),(8,71,2),(10,74,1),(11,76,1),(12,73,2),(14,69,2)],.22)
add(65,hit(),.30);mel(65,[(0,74,3),(3,78,2),(5,76,1),(6,74,2),(8,71,2),(10,69,2)],.26)
# 曲线：随曲线上行
for i,b in enumerate(np.arange(81.5,90,.25)):
    c=CH[at(b)];k=(b-81.5)/8.5;add(b,vib(c[1+i%5]+12+(12 if k>.6 and i%2 else 0),1.6),.05+.07*k,.5*np.sin(i))
add(90,hit(),.34);mel(90,[(0,81,3),(3,78,2),(5,76,2),(7,73,3)],.27)
for b in np.arange(90,101,1):add(b,kick(),.13)
# 四个主角：同一动机换和声
for b,t in((101.6,0),(107.6,3),(113.6,-2),(119.6,-5)):add(b,hit(2.5),.26);mel(b,[(0,74+t,1),(1,78+t if t!=-2 else 79-2,1),(2,81+t,3)],.27)
for i,b in enumerate(np.arange(102,125,.5)):c=CH[at(b)];add(b,vib(c[P[i%8]]+12,1.4),.05,.4*np.sin(i*.9))
mel(125.6,[(0,69,1.5),(1.5,74,1.5),(3,78,2),(5,76,1),(6,74,3)],.27);add(131.6,pno(86,4),.12)
# 丝带摩擦
def rub(a,b,g):x=X((b-a)*BT);w=flt(nz((b-a)*BT),700,4200);w=w[:len(x)];add(a,w*(.6+.4*np.sin(2*np.pi*x*1.4))*np.clip(x/1,0,1)*np.clip((x[-1]-x)/1.2,0,1),g,-.1)
rub(8.6,65.5,.010);rub(77,82,.022);rub(100.5,103.5,.02)
t=np.arange(N)/sr;n2=int(3*sr);k=np.arange(n2)/sr;out=[]
for c in(L,Rr):
    ir=flt(rng.normal(size=n2)*np.exp(-k*1.7),150,5200);ir/=np.sqrt((ir**2).sum());M=1<<23
    out.append(c+.27*np.fft.irfft(np.fft.rfft(c,M)*np.fft.rfft(ir,M),M)[:N])
x=np.array(out);x*=np.clip(t/.3,0,1)*np.clip((D-t)/1.6,0,1);x=np.tanh(x/np.percentile(np.abs(x),99.95)*.7);x*=.89/np.abs(x).max()
w=wave.open('score10.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x.T*32767).astype('<i2').tobytes());w.close()
print(n,'swaps',[round(20*np.log10(np.sqrt((x[:,a*sr:(a+8)*sr]**2).mean())+1e-9),1) for a in range(0,int(D)-7,8)])
