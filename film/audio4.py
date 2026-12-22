import sys
XI=sys.argv[1]=='1';n=10 if XI else 9;B=.6;P0=16*B;W=P0+n*8*B;D=W+16*B
src=open('audio.py').read();pre,tail=src.split("hz=lambda")[0],src[src.index("x=np.stack([L,Rr])"):]
exec(pre.replace("D=16;","").replace("N=sr*D","N=int(round(sr*D))"))
hz=lambda m:440*2**((m-69)/12)
x=np.arange(int(.5*sr))/sr;K=np.sin(2*np.pi*(44*x+9*(1-np.exp(-x*28))))*np.exp(-x*6)
x=np.arange(int(.3*sr))/sr;SN=(lambda w:w-lp(w,900))(rng.normal(size=len(x)))*np.exp(-x*17)
x=np.arange(int(.08*sr))/sr;HH=(lambda w:w-lp(w,7000))(rng.normal(size=len(x)))*np.exp(-x*65)
def pl(m,d=.5,b=6):
    x=np.arange(int(d*sr))/sr;return sum(np.sin(2*np.pi*hz(m)*k*x)*np.exp(-x*(b+3*k))/k for k in(1,2,3,4,5))
def bass(m,d=.28):
    x=np.arange(int(d*sr))/sr;return np.tanh(2.2*sum(np.sin(2*np.pi*hz(m)*k*x)/k for k in range(1,7)))*np.exp(-x*4)*np.clip((d-x)/.04,0,1)
def brass(m,d):
    x=np.arange(int(d*sr))/sr;e=np.clip(x/.03,0,1)*np.exp(-x*1.6)*np.clip((d-x)/.1,0,1);return np.tanh(1.5*sum(np.sin(2*np.pi*hz(m)*k*(1+q)*x)*np.exp(-x*k*.5)/k for k in range(1,9) for q in(-.003,.003))/2)*e
def bip(f):
    x=np.arange(int(.03*sr))/sr;return np.sign(np.sin(2*np.pi*f*x))*np.exp(-x*95)
def bell(m,d=4):
    x=np.arange(int(d*sr))/sr;return sum(np.sin(2*np.pi*hz(m)*r*x)*np.exp(-x*(.8+r*.5))*g for r,g in((1,1),(2.0,.5),(2.76,.35),(5.4,.12)))
def fall(at,d,k,g=.03):
    for i in range(k):add(at+d*rng.random(),bip((880,1320,1760)[rng.integers(3)]),g,rng.uniform(-.9,.9))
CH=[(38,50,57,62,65),(34,46,53,58,65),(41,53,57,60,65),(36,48,55,60,64)]
for i,m in enumerate((38,45,50,57)):add(0,tone(hz(m),9.6,2.5,.6),.075,(-1)**i*.5)
fall(.2,2.8,90);add(3*B-.6,riser(1.8),.45);add(5*B,boom(3,40),.95);add(5*B,hit(),.6);[add(5*B,brass(m,2.4),.12,(-1)**m*.4) for m in(38,50,57,62)]
add(6*B,K,.5);fall(9.2*B,.5,25);add(10*B-.6,riser(.6),.3);add(10*B,boom(2.4,44),.85);[add(10*B,brass(m,2.4),.12,(-1)**m*.4) for m in(34,46,58,65)];add(11*B,K,.5)
for q in range(8):add((12+q*.5)*B,K,.25+.05*q);add((12+q*.5)*B,SN,.05+.04*q)
add(P0-1.8,riser(1.8),.6)
order=([0] if XI else [])+list(range(1,10))
for z,pid in enumerate(order):
    P=P0+z*8*B;c=CH[z%4];lev=.7+.3*min(1,z/5)
    if pid==3: # 9·11：鼓全停，只留钟声
        for i,m in enumerate((38,45,50,53)):add(P,tone(hz(m),8*B+.2,.8,.9),.085,(-1)**i*.5)
        for q in(0,3,6):add(P+q*B,bell(62 if q!=3 else 57),.2)
        add(P+7*B,riser(B),.4);continue
    add(P,boom(2.2,44),.75);add(P,hit(),.5);add(P+B,K,.9);add(P+B,hit(),.5);add(P+2*B,boom(2,48),.7);add(P+2*B,hit(),.6)
    for m in c[1:4]:add(P,brass(m,.9),.10*lev,(-1)**m*.4);add(P+2*B,brass(m+(12 if m==c[3] else 0),1.6),.13*lev,(-1)**m*.4)
    for i,m in enumerate(c):add(P,tone(hz(m),8*B,.05,.4),.05,(-1)**i*.6)
    for q in range(3,8):
        add(P+q*B,K,.85)
        if q%2:add(P+q*B,SN,.4*lev)
    for q in(2.5,3,3.5,4):add(P+q*B,pl(c[2+int(q*2)%3]+24,.6,5),.11,.4*(-1)**int(q*2))
    for q in range(16):
        a=P+q*B/2
        if q>=4:add(a,bass(c[0]+(12 if q%4==3 else 0)),.2*lev);add(a+B/4,HH,.32*lev,.3);add(a,pl(c[1+(q*3)%4]+12,.3,10),.06*lev,.7*np.sin(q*1.9));add(a+B/4,pl(c[1+(q*3+1)%4]+12,.3,10),.045*lev,-.7*np.sin(q*1.9))
    fall(P+7.25*B,.5,22,.025);add(P+7*B,riser(B),.32)
add(W-1.8,riser(1.8),.5);add(W,boom(3.2,40),1);add(W,hit(),.7);[add(W,brass(m,3.4),.13,(-1)**m*.4) for m in(38,50,57,62,66)]
for i,m in enumerate((38,50,57,62,66,69)):add(W,tone(hz(m),7.2*B,.05,1),.06,(-1)**i*.5)
for q in range(14):
    add(W+q*B/2,pl((62,66,69,74)[q%4]+12,.5,5),.08,.6*np.sin(q));
    if q%2==0:add(W+q*B/2,K,.6)
fall(W+7*B,.5,40)
for q,cc in((8,(35,47,54,62,66)),(10,(38,50,57,62,69))):
    add(W+q*B,boom(3,42),.85);add(W+q*B,hit(),.5);[add(W+q*B,brass(m,2.4),.11,(-1)**m*.4) for m in cc]
    for i,m in enumerate(cc):add(W+q*B,tone(hz(m),(2 if q==8 else 6)*B+.2,.05,.8),.07,(-1)**i*.5)
for i,m in enumerate((74,78,81,86)):add(W+(11+i*.5)*B,bell(m,3),.05,-.5+.33*i)
exec(tail.replace("1<<21","1<<23").replace("(16-t)/.7","(D-t)/1.1").replace("score.wav",f"score4{'b' if XI else 'a'}.wav"))
