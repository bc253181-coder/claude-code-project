# 纯原声版音轨：没有配乐和音效，只有三句现场原声；停顿处的底噪压低，不加回声
import numpy as np,wave
sr=48000;D=167+1/30;N=int(sr*D);out=np.zeros(N);Z=np.load('voice12.npz')
AT={'L1':61.6+3.9,'L5':68.6+.6,'L3':61.6+7+10+9.6+6.6+15+14.6+1.5}
def denoise(x,n=2048,h=512):
    # 频谱减噪：用最安静的 8% 片段估计底噪，每个频段最多压 20 dB
    w=np.sqrt(np.hanning(n+1)[:n]);p=np.concatenate([np.zeros(n),x,np.zeros(n+h)]);F=np.array([np.fft.rfft(p[i:i+n]*w) for i in range(0,len(p)-n,h)]);A=abs(F);e=A[4:-5].sum(1);q=np.argsort(e)[:max(4,int(len(e)*.08))]+4
    nf=np.median(A[q],0)*1.6;G=np.clip(1-(nf/np.maximum(A,1e-9))**2,.01,1)**.5;k=np.array([.25,.5,.25]);G=np.apply_along_axis(lambda v:np.convolve(v,np.ones(5)/5,'same'),1,G);G=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),0,G);G=np.maximum(G,.1)
    y=np.zeros(len(p));s=np.zeros(len(p))
    for j,i in enumerate(range(0,len(p)-n,h)):y[i:i+n]+=np.fft.irfft(F[j]*G[j],n)*w;s[i:i+n]+=w*w
    return (y/np.maximum(s,1e-3))[n:n+len(x)]
def gate(x):
    r=np.sqrt(np.convolve(x**2,np.ones(1440)/1440,'same'));d=20*np.log10(r+1e-7);T=20*np.log10(np.percentile(r,90))-19;g=np.clip((d-T)/9+1,0,1)*18-18;g=np.minimum(g,0)
    k=np.hanning(5760);return x*10**(np.convolve(np.pad(g,2880,'edge'),k/k.sum(),'same')[2880:-2880]/20)
db=lambda v:round(20*np.log10(np.sqrt((v**2).mean())+1e-9),1)
for k,t in AT.items():
    x=Z[k];y=gate(denoise(x));m=len(y);T=np.arange(m)/sr;y=y*np.clip(T/.03,0,1)*np.clip((m/sr-T)/.15,0,1)
    f=2400;R=lambda v:np.array([np.sqrt((v[i:i+f]**2).mean()) for i in range(0,m-f,f)]);a,b=R(x),R(y);q=np.argsort(a)[:max(3,len(a)//12)];l=np.argsort(a)[len(a)//3:]
    y*=db(x)and 10**((-17-db(y))/20);b=R(y);print(k,'停顿比说话低：处理前',round(db(a[l])-db(a[q]),1),'处理后',round(db(b[l])-db(b[q]),1),'dB')
    i=int(t*sr);out[i:i+m]+=y
w=wave.open('score12v.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.stack([out,out],1).clip(-1,1)*32767).astype('<i2').tobytes());w.close();print('峰值',round(20*np.log10(abs(out).max()),1))
