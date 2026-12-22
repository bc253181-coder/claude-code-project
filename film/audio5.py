import sys
B=.6;D=107*B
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
def fall(at,d,k,g=.03):
    for i in range(k):add(at+d*rng.random(),bip((880,1320,1760)[rng.integers(3)]),g,rng.uniform(-.9,.9))
def imp(q,c,g=1,d=1.8):
    add(q*B,boom(2.4,44),.8*g);add(q*B,hit(),.5*g)
    for m in c[1:]:add(q*B,brass(m,d),.12*g,(-1)**m*.4)
def pad(q,n,c,g=.06):
    for i,m in enumerate(c):add(q*B,tone(hz(m),n*B,.1,.5),g,(-1)**i*.5)
def groove(q0,q1,lev,dense=1):
    for h in range(int((q1-q0)*2)):
        q=q0+h/2;c=CH[int((q-q0)//4)%4];a=q*B
        if h%2==0:add(a,K,.8*lev)
        if h%4==2:add(a,SN,.38*lev)
        add(a,bass(c[0]+(12 if h%4==3 else 0)),.2*lev);add(a+B/4,HH,.3*lev,.3)
        for u in range(dense):add(a+u*B/4,pl(c[1+(h*3+u)%4]+12,.3,10),.055*lev,.7*np.sin(h*1.9+u*2))
# 开场
pad(0,11,(38,45,50,57),.075);fall(.2,2.6,80);add(4*B-1.2,riser(1.2),.35);imp(5,CH[0],1,2.4);add(6*B,K,.5);add(8*B,bell(69,3),.08)
add(11*B,riser(B),.4);imp(12,CH[1],.9);add(13*B,K,.6);[add((14+q/4)*B,SN,.06+.03*q) for q in range(8)]
for i,q in enumerate((16,18,20,22)):imp(q,CH[i],.85+.05*i,1.1);pad(q,2,CH[i])
groove(16,24,.8);groove(24,27,.9,2)
# 倒带：下行音阶
add(27.3*B,riser(3.6)[::-1],.4);fall(27.3*B,3.4,110,.035)
for i in range(22):add((27.3+i*.27)*B,pl(86-i*2,.25,12),.08,.7*np.sin(i))
add(29*B,boom(2,40),.7);add(33*B-.3,riser(.9),.5)
# 时间线：每个型号一击，越来越密
ks=[34,37,39,41,43,45,47,49]+list(range(51,63))+[62.5,63,63.5]
for i,q in enumerate(ks):
    c=CH[(i//2)%4];g=.55+.45*i/len(ks);add(q*B,boom(1.2,48),.55*g);add(q*B,hit(),.42*g)
    for m in c[2:]:add(q*B,brass(m+(12 if i>14 else 0),.5 if q>50 else 1),.1*g,(-1)**m*.4)
groove(34,51,.62);groove(51,60,.85,2);groove(60,64,1,2)
[add((60+q/4)*B,SN,.05+.022*q) for q in range(14)]
for i in range(8):pad(34+i*4,4,CH[i%4],.045)
imp(64,CH[0],1.1,1.6);add(65.6*B-.3,riser(.8),.3)
# 数字格
pad(66,6,(38,45,50,53),.08);add(67*B,boom(3,40),.8);add(68*B,bell(74,3),.1);add(71*B,riser(B),.3)
[add((72+i*.12)*B,bip(880),.12) for i in range(4)];add(72.5*B,boom(1.5,48),.5);pad(72,4,CH[0]);[add((72+q)*B,K,.5) for q in range(4)]
fall(76*B,.6,50,.05);imp(76.5,CH[1],.7);groove(76,80,.6);pad(76,4,CH[1])
add(80*B,riser(4*B),.6);groove(80,84,.75,2);fall(80*B,4*B,260,.028);[add((82+q/4)*B,SN,.06+.03*q) for q in range(8)]
imp(84,CH[0],1.2,2.6);groove(84,89,1,2);pad(84,5,CH[0],.07)
add(90*B,riser(B),.45);imp(91,CH[1],1);imp(92,CH[2],.8);groove(91,97,.9,2);pad(91,3,CH[1]);pad(94,3,CH[2])
# 结尾
add(98*B,riser(B),.4);imp(100,(38,50,57,62,69),1.05,3.4);pad(98.5,8.4,(38,45,50,57,62),.07);[add((101+i*.75)*B,bell(m,3),.07,-.5+.3*i) for i,m in enumerate((74,78,81,86))]
exec(tail.replace("1<<21","1<<23").replace("(16-t)/.7","(D-t)/1.1").replace("score.wav","score5.wav"))
