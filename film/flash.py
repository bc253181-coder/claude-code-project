# 光敏检查：逐块统计每秒明暗来回次数（相对亮度变化>=10% 且暗端<0.8），看同时超过 3 次/秒的面积
import subprocess,sys,numpy as np
a,b=int(sys.argv[1]),int(sys.argv[2]);W,H=48,27
r=subprocess.run(['ffmpeg','-v','error','-start_number',str(a),'-framerate','24','-i','out12/a_%04d.jpg','-frames:v',str(b-a),'-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
x=np.frombuffer(r,np.uint8).reshape(-1,H,W,3)/255.;x=np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4);L=x@np.array([.2126,.7152,.0722]);n=len(L)
def tr(v):
    # 记录每次 >=0.1 的反向变化发生的帧
    out=[];lo=hi=v[0];d=0
    for i,q in enumerate(v):
        if d>=0:
            hi=max(hi,q)
            if hi-q>=.1 and q<.8:out.append(i);d=-1;lo=q
        if d<=0:
            lo=min(lo,q)
            if q-lo>=.1 and lo<.8:out.append(i);d=1;hi=q
    return out
C=np.zeros((n,H,W))
for j in range(H):
    for i in range(W):
        for f in tr(L[:,j,i]):C[f:f+24,j,i]+=1
fl=C/2;ar=(fl>3).mean((1,2));print(f'{a}-{b}: 超过3次/秒的面积最大 {ar.max()*100:.1f}%（第 {a+int(ar.argmax())} 帧），单块最多 {fl.max():.1f} 次/秒，全画面平均亮度最多',max([0]+[len([1 for g in tr(L.mean((1,2))) if f<=g<f+24])/2 for f in range(0,n,6)]),'次/秒')
