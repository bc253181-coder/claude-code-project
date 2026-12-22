import numpy as np,wave
sr=48000;D=16;N=sr*D;t=np.arange(N)/sr;rng=np.random.default_rng(3);L=np.zeros(N);Rr=np.zeros(N)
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
# D 小调 -> 结尾 D 大调
for a,b,ch in[(0,3.4,(38,45,57,62)),(2.75,3.2,(34,46,53,62,65)),(5.25,3,(43,50,58,62,67)),(7.5,2.6,(39,51,58,63,67)),(9.25,2.6,(41,48,57,60,65)),(11.25,2,(45,52,57,61,64,69)),(13.3,2.7,(38,50,57,62,66,69,74))]:
    for i,m in enumerate(ch):add(a,tone(hz(m),b,.35 if a>0 else 1.3,.9),.085,(-1)**i*.45)
arp=[62,69,74,77,74,69]
for i in range(int((11.25-2.75)/.25)):
    at=2.75+i*.25;m=arp[i%6]+(0 if at<5.25 else 5 if at<7.5 else 1 if at<9.25 else 3);x=np.arange(int(.9*sr))/sr
    add(at,(np.sin(2*np.pi*hz(m)*x)+.4*np.sin(4*np.pi*hz(m)*x))*np.exp(-x*6),.05+.03*i/34,.6*np.sin(i*1.9))
for a in(2.75,5.25,7.5,9.25,11.25):add(a,boom(),.55);add(a,hit(),.5)
for a in(11.75,12.1,12.42,12.72):add(a,boom(.5,60),.4);add(a,hit(),.7)
for e,d in((2.75,1.3),(5.25,.8),(7.5,.8),(9.25,.7),(11.25,1.4),(13,1.7)):add(e-d,riser(d),.42 if e in(2.75,11.25,13) else .25)
add(13,boom(3,41),.95);add(13,hit(),.8)
for i,m in enumerate((74,78,81,86,90)):
    x=np.arange(int(2.6*sr))/sr;add(14.0+i*.11,np.sin(2*np.pi*hz(m)*x)*np.exp(-x*1.9),.07,-.6+.3*i)
x=np.stack([L,Rr]);n=int(2.4*sr);k=np.arange(n)/sr
out=[]
for c in x:
    ir=rng.normal(size=n)*np.exp(-k*2.6);ir=lp(ir,4200);ir/=np.sqrt((ir**2).sum());M=1<<21
    out.append(c+.33*np.fft.irfft(np.fft.rfft(c,M)*np.fft.rfft(ir,M),M)[:N])
x=np.array(out);x*=np.clip(t/.3,0,1)*np.clip((16-t)/.7,0,1);x=np.tanh(x/np.abs(x).max()*1.9);x*=.89/np.abs(x).max()
w=wave.open('score.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x.T*32767).astype('<i2').tobytes());w.close()
