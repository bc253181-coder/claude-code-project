import re
src=open('audio.py').read().split("hz=lambda")[0].replace("D=16;","D=20.5;").replace("N=sr*D","N=int(sr*D)")
exec(src)
hz=lambda m:440*2**((m-69)/12);B=.475
def kick():
    x=np.arange(int(.4*sr))/sr;return np.sin(2*np.pi*(48*x+7*(1-np.exp(-x*32))))*np.exp(-x*8)
def pluck(m,d=.7):
    x=np.arange(int(d*sr))/sr;return sum(np.sin(2*np.pi*hz(m)*k*x)*np.exp(-x*(5+3*k))/k for k in(1,2,3,4))
C=[0,4.75,9.5,14.25]
ch=[((45,52,60,64,69),(41,48,57,60,69)),((48,55,64,67,72),(43,50,59,62,71)),((38,50,57,62,65),(46,53,58,62,70)),((41,53,60,65,69),(48,55,64,67,76))]
for c,(p,q) in zip(C,ch):
    for j,h in enumerate((p,q)):
        for i,m in enumerate(h):add(c+j*5*B,tone(hz(m),5*B+.5,.12 if c else .8*(1-j)+.1,.55),.085,(-1)**i*.5)
    for k in range(20):
        at=c+k*B/2;h=p if k<10 else q;m=h[2+(k*2)%3]+12*(1+(k%4==3));add(at,pluck(m),.075+.02*(c>9),.65*np.sin(k*1.7+c))
        if c or k>=8:add(at,hit()*np.exp(-np.arange(int(.35*sr))/sr*40),.13 if k%2 else .05,.3)
    for k in range(10):
        if c or k>=6:add(c+k*B,kick(),.5)
add(19,sum(tone(hz(m),1.5,.05,1.2) for m in(41,53,60,65,69,77)),.075)
for c in C[1:]:add(c,boom(),.7);add(c,hit(),.55);add(c-1.2,riser(1.2),.32)
add(12.25,boom(1.8,38),.5);x=np.arange(int(1.6*sr))/sr;add(12.3,lp(rng.normal(size=len(x)),300)*np.exp(-x*2.2)*(1+.6*np.sin(x*31)),1.3)
for k,at in enumerate((16.7,17.1,17.45,17.95,18.35,18.75,19.05)):add(at,boom(.8,62),.3,.5*(-1)**k);x=np.arange(int(.9*sr))/sr;w=rng.normal(size=len(x));add(at+.12,(w-lp(w,3000))*(rng.random(len(x))>.985)*np.exp(-x*3.5),.55,.5*(-1)**k)
tail=open('audio.py').read();i=tail.index("x=np.stack([L,Rr])");exec(tail[i:].replace("(16-t)/.7","(20.5-t)/.8").replace("score.wav","score2.wav"))
