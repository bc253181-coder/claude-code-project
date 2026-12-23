import numpy as np,wave,json
sr=48000;BT=60/72;TOT=126;D=TOT*BT;N=int(sr*D);rng=np.random.default_rng(11);L=np.zeros(N);Rr=np.zeros(N)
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
CH={'Dm':(38,50,57,62,65,69),'Bb':(34,50,58,62,65,70),'Gm':(43,50,58,62,67,70),'A':(33,49,57,61,64,69),'Am':(33,52,57,60,64,69),'F':(41,53,57,60,65,69),'C':(36,52,55,60,64,67),'D':(38,50,57,62,66,69),'G':(43,50,59,62,67,71),'Bm':(35,54,59,62,66,71),'Asus':(33,52,57,62,64,69),'Em':(40,52,55,59,64,67)}
PR=[(0,10,'Dm'),(10,16,'Bb'),(16,22,'Gm'),(22,27,'Dm'),(27,32,'Bb'),(32,37,'Gm'),(37,42,'A'),(42,47,'Dm'),(47,51.4,'Bb'),(51.4,55.2,'Gm'),(59.3,62,'Dm'),(62,66,'F'),(66,70,'C'),(70,74.4,'Dm'),(74.4,78,'Bb'),(78,81,'A'),(81,85,'F'),(85,90,'C'),(90,93,'D'),(93,96,'G'),(96,99,'D'),(99,104,'Bm'),(104,107,'G'),(107,109.5,'D'),(109.5,112.5,'Em'),(112.5,115.5,'Asus'),(115.5,120,'G'),(120,126,'D')]
for a,e,c in PR:
    lit=a>=90;g=.17 if a<22 else .24 if a<59 else .19 if a<70 else .25 if a<81 else .20
    add(a,pad(CH[c][1:5],(e-a)*BT,3 if a<22 else 5 if not lit else 4),g);add(a,pad((CH[c][0],CH[c][0]+12),(e-a)*BT,5 if not lit else 3),g*(.85 if not lit else .6))
def heart(b,g):add(b,kick(.7,44),g);add(b+.36,kick(.6,40),g*.62)
for b in np.arange(1,16.2,1.5):heart(b,.26)
for b in np.arange(22,42,1.25):heart(b,.22+.06*(b-22)/20)
for b in np.arange(43,55,1.5):heart(b,.20)
for b in np.arange(70.5,78,1.25-.0):heart(b,.28)
# 呼吸
def br(d):x=X(d);return flt(nz(d),260,1500)*np.sin(np.pi*x/d)**2
for b in np.arange(0,15,4.2):add(b,br(1.5),.10,-.25);add(b+2,br(1.7),.065,.25)
def bell(m,d=5):x=X(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in((.5,.4,.6),(1,1,.9),(2.01,.45,1.6),(2.76,.32,2.4),(5.4,.12,5)))*np.clip(x/.003,0,1)
def mel(b0,s,g=.27):
    for b,m,dd in s:add(b0+b,pno(m,max(2.6,dd*BT+1.6)),g,-.08)
mel(.7,[(0,69,2.7),(2.7,65,2),(5,64,1),(6,62,3)],.27)
for b,m in((10.6,74),(13,77),(18.2,69)):add(b,vib(m,3),.13);add(b,pno(m-12,5),.26)
add(16.2,bell(50,7),.30);add(19,pno(57,6),.25);add(19,pno(45,6),.25)
def rise(b,d,g):x=X(d*BT);add(b-d,flt(nz(d*BT),400,5000)*(x/(d*BT))**3,g)
rise(22,2,.13);add(22,hit(4.5),.75);add(23.4,pno(38,7),.42);add(23.4,pno(50,7),.3);mel(26.6,[(0,65,1.5),(1.5,64,1.5),(3,62,2)],.24)
add(33.8,hit(),.38)
for k in range(37):add(34.4+k*.075,vib(81-k*.65,1.5),.075,.6*np.sin(k*2.4))
add(37.8,pno(45,6),.36);add(37.8,pno(61,6),.25);add(37.8,pno(64,6),.2)
mel(42.8,[(0,74,2),(2,69,2),(4.2,70,1.6),(5.8,65,2.4)],.25);add(51.4,vib(86,3),.13);add(51.4,pno(43,6),.36);add(51.4,pno(62,6),.24)
rise(55.4,2.6,.20);add(55.4,hit(6),.95);add(55.4,bell(38,8),.36);add(55.4,bell(45,8),.18)
mel(59.3,[(0,69,1),(1,72,2)],.24)
for i,m in enumerate((77,76,72,69,67,65,64)):add(62.3+i*.95,vib(m,3),.15*(.88**i),-.5+i*.16);add(62.3+i*.95,pno(m-12,4),.25*(.88**i))
add(70,hit(4),.5);mel(70.5,[(0,65,1.5),(1.5,64,1),(2.5,62,1.5)],.24)
for i in range(1,186,2):add(74.7+(i/186)**.62*3,vib(62+[0,3,7,8,12,15][i%6]+(12 if i>90 else 0),.9),.022+.035*i/186,.8*np.sin(i*1.7))
rise(77.9,3.2,.17);add(78,hit(5),.8);add(78,bell(45,7),.28)
mel(81.4,[(0,72,2),(2,69,2),(4,76,2),(6,72,2.4)],.24)
for i in range(48):add(85.4+i*.03,vib([72,76,79,84,88][i%5],1.4),.030,.8*np.sin(i))
rise(90,1.2,.09);add(90,hit(3),.25)
for k,m in enumerate((62,66,69,74,78)):add(90+k*.06,pno(m,6),.24)
AR=[1,3,4,2,5,3,4,2]
for i,b in enumerate(np.arange(93,115.5,.5)):
    c=next(CH[c] for a,e,c in PR if a<=b<e);add(b,vib(c[AR[i%8]]+12,1.5),.060*(1.25 if i%4==0 else .85),.45*np.sin(i*.9))
    if i%2==0:add(b,tick(),.018,.3)
for b in np.arange(93,115.5,2):add(b,kick(),.16)
mel(93.3,[(0,74,1.5),(1.5,71,1.5),(3,78,3),(5.9,74,2),(8,73,2.6),(10.9,79,2),(12.9,78,2),(14,74,1.8),(16.4,76,1.5),(18,71,1.5),(19.4,74,2.6)],.27)
mel(116.2,[(0,71,2),(2,78,2.4),(4.4,74,4)],.27);add(120.4,pno(38,7),.3);add(120.4,pno(50,7),.2)

t=np.arange(N)/sr;n2=int(3*sr);k=np.arange(n2)/sr;out=[]
for c in(L,Rr):
    ir=flt(rng.normal(size=n2)*np.exp(-k*1.7),150,5200);ir/=np.sqrt((ir**2).sum());M=1<<23
    out.append(c+.27*np.fft.irfft(np.fft.rfft(c,M)*np.fft.rfft(ir,M),M)[:N])
x=np.array(out);x*=np.clip(t/.3,0,1)*np.clip((D-t)/1.6,0,1);x=np.tanh(x/np.percentile(np.abs(x),99.95)*.7);x*=.89/np.abs(x).max()
w=wave.open('score11.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x.T*32767).astype('<i2').tobytes());w.close()
print([round(20*np.log10(np.sqrt((x[:,a*sr:(a+8)*sr]**2).mean())+1e-9),1) for a in range(0,int(D)-7,8)])
