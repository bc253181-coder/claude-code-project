import sys
TW=sys.argv[1]=='1';n=49 if TW else 48;B=.8;T0=4.8;W=T0+(n-1)*B+1.6;D=W+4.8
src=open('audio.py').read();pre,tail=src.split("hz=lambda")[0],src[src.index("x=np.stack([L,Rr])"):]
exec(pre.replace("D=16;","").replace("N=sr*D","N=int(round(sr*D))"))
hz=lambda m:440*2**((m-69)/12)
xk=np.arange(int(.42*sr))/sr;K=np.sin(2*np.pi*(47*xk+8*(1-np.exp(-xk*30))))*np.exp(-xk*7)
xs=np.arange(int(.25*sr))/sr;SN=(lambda w:w-lp(w,1200))(rng.normal(size=len(xs)))*np.exp(-xs*22)
xh=np.arange(int(.09*sr))/sr;H=(lambda w:w-lp(w,7000))(rng.normal(size=len(xh)))*np.exp(-xh*60)
def pl(m,d=.5,b=6):
    x=np.arange(int(d*sr))/sr;return sum(np.sin(2*np.pi*hz(m)*k*x)*np.exp(-x*(b+3*k))/k for k in(1,2,3,4,5))
def bass(m,d=.36):
    x=np.arange(int(d*sr))/sr;return np.tanh(2*sum(np.sin(2*np.pi*hz(m)*k*x)/k for k in range(1,6)))*np.exp(-x*4)*np.clip((d-x)/.04,0,1)
def bip(f):
    x=np.arange(int(.035*sr))/sr;return np.sign(np.sin(2*np.pi*f*x))*np.exp(-x*90)
CH=[(45,57,60,64,71),(41,53,57,60,67),(48,55,60,64,71),(43,55,59,62,69)]
# 开场：数码雨 + 上升
for i,m in enumerate((45,52,57,64)):add(0,tone(hz(m),5.2,2.2,.5),.08,(-1)**i*.5)
for i in range(110):
    q=.3+4.3*np.sqrt(i/110);add(q,bip((880,1320)[rng.integers(2)]*(1+(i>70))),.03+.03*i/110,rng.uniform(-.9,.9))
add(T0-2.4,riser(2.4),.5)
for j in range(n+1):
    a=T0+j*B;c=CH[(j//4)%4];lev=min(1,.55+j/40)
    if j%4==0:
        for i,m in enumerate(c):add(a,tone(hz(m),min(4*B,W-a)+.3,.05,.3),.055+.02*lev,(-1)**i*.55)
    add(a,K,.95);add(a,hit(),.4)
    if j<n:
        add(a,pl(c[1+j%4]+24,.7,4),.13,.4*(-1)**j)
        for q in range(3):add(a-.12+.04*q,bip(1760+440*q),.035,-.5+.5*q)
    if j>=4:add(a+.4,SN,.42*lev)
    if j>=12:add(a+.4,K,.45)
    for q in range(4):
        add(a+q*.2,bass(c[0]-12+(12 if q==3 else 0)),.2*lev)
        if j>=8:add(a+q*.2+.1,H,.3*lev,.3)
    if j>=4:
        for q in range(8):add(a+q*.1,pl(c[1+(q*3+j)%4]+12+12*(q%4==3),.3,10),.04+.03*lev,.7*np.sin(q*1.9+j))
for j in(12,24,36):add(T0+j*B,boom(),.55);add(T0+j*B-.8,riser(.8),.25)
add(T0,boom(),.8);add(W-1.2,riser(1.2),.55);add(W,boom(3,41),1.0);add(W,hit(),.7)
for i,m in enumerate((41,53,60,64,67,72,76)):add(W,tone(hz(m),4.6,.04,2.6),.08,(-1)**i*.5)
for i,m in enumerate((72,76,79,84,88,91)):add(W+.2*i,pl(m,2,1.2),.09,-.6+.24*i)
exec(tail.replace("1<<21","1<<22").replace("(16-t)/.7","(D-t)/.9").replace("score.wav",f"score3{'b' if TW else 'a'}.wav").replace("max()*1.9","max()*2.1"))
