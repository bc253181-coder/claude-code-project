# 从集会录音里取三句人声：先用 sherpa-onnx + UVR-MDX-NET-Voc_FT 去掉背景音乐，再剪句、导出音量曲线。
# 用法：python voice12.py 录音.wav UVR-MDX-NET-Voc_FT.onnx
# 录音是别人的素材，不在仓库里；仓库只有音量曲线 voice12.json（供画面用）。没有 voice12.npz 时 audio12.py 不能直接运行。
import sys,json,math,numpy as np,soundfile as sf,sherpa_onnx as so
def rs(x,a,b):
    n=int(len(x)*b/a);X=np.fft.rfft(x,axis=0);k=n//2+1
    if len(X)<k:X=np.concatenate([X,np.zeros((k-len(X),)+X.shape[1:])])
    return np.fft.irfft(X[:k],n,axis=0)*(n/len(x))
x,sr=sf.read(sys.argv[1],dtype='float32');x44=rs(x,sr,44100).astype('float32')
M=so.OfflineSourceSeparationModelConfig(uvr=so.OfflineSourceSeparationUvrModelConfig(model=sys.argv[2]),num_threads=4,provider='cpu')
o=so.OfflineSourceSeparation(so.OfflineSourceSeparationConfig(model=M)).process(sample_rate=44100,samples=np.ascontiguousarray(x44.T))
x=rs(np.array(o.stems[0].data).mean(0),o.sample_rate,48000);sr=48000;n=len(x)
f=np.fft.rfftfreq(n,1/sr);G=1/(1+(230/np.maximum(f,1))**6);G*=1-.28*np.exp(-((f-3300)/1300)**2);x=np.fft.irfft(np.fft.rfft(x)*G,n)
C={'L1':(0,2.96),'L3':(8.42,12.72),'L5':(19.86,27.52)};out={};env={'rate':100}
for k,(a,b) in C.items():
    s=x[int(a*sr):int(b*sr)].copy();m=len(s);t=np.arange(m)/sr;s*=np.clip(t/.03,0,1)*np.clip((m/sr-t)/.08,0,1)
    r=np.sqrt(np.convolve(s**2,np.ones(960)/960,'same'));s=s/np.maximum(r/.16,1)**.35;s*=.5/np.percentile(abs(s),99.7);out[k]=np.tanh(s*1.1)
    e=np.array([np.sqrt((s[max(0,i-960):i+960]**2).mean()) for i in range(0,m,480)]);env[k]=[round(float(v),3) for v in np.clip(e/np.percentile(e,95),0,1)**.8]
    # 平滑版给大面积的天空用：按词组起伏，不按音节闪，避免刺激光敏感观众
    A=env[k]+[0]*45;K=np.exp(-(np.arange(-40,41)/13)**2/2);B=np.convolve(A,K/K.sum(),'same');env['s'+k]=[round(float(v),3) for v in (B/B.max())**1.25]
    if k=='L3':K=np.exp(-(np.arange(-40,41)/8)**2/2);B=np.convolve(A,K/K.sum(),'same');env['mL3']=[round(float(v),3) for v in (B/B.max())**2.4]  # 便条声波用
np.savez('voice12.npz',**out);json.dump(env,open('voice12.json','w'))
