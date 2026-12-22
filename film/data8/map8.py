# 职业地图：布局 + 地形 + 2000 次权重模拟的收敛过程
import sys,json,pandas as pd,numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
from scipy.spatial import cKDTree
D,O=sys.argv[1]+'/',sys.argv[2]+'/';J=pd.read_pickle(D+'J.pkl');X=J[[c for c in J if c[1:2]==':']]
a,g=J.dv_rating_alpha.values,J.dv_rating_gamma.values
el=np.where(a>.5,-.10-.25*(a-.5),1-g)
P=TSNE(2,perplexity=28,init='pca',random_state=4,learning_rate='auto').fit_transform(PCA(30,random_state=0).fit_transform(StandardScaler().fit_transform(X)))
P-=P.mean(0);w=np.linalg.lstsq(P,el-el.mean(),rcond=None)[0];w/=np.linalg.norm(w);P=np.stack([P@[-w[1],w[0]],-P@w],1) # 高处朝远端 (z 负)
for i,h in((0,1.12),(1,.66)):
    lo,hi=np.percentile(P[:,i],[1,99]);P[:,i]=np.clip((P[:,i]-(lo+hi)/2)/((hi-lo)/2),-1.12,1.12)*h
Q=P.copy()
for _ in range(160):
    t=cKDTree(Q);pr=t.query_pairs(.036,output_type='ndarray');d=Q[pr[:,0]]-Q[pr[:,1]];l=np.linalg.norm(d,axis=1)+1e-6;f=(d/l[:,None])*((.036-l)*.45)[:,None]
    np.add.at(Q,pr[:,0],f);np.add.at(Q,pr[:,1],-f);Q+=(P-Q)*.01
GW,GH,EX,EZ=1280,832,1.6,1.04
gx,gz=np.meshgrid((np.arange(GW)+.5)/GW*2*EX-EX,(np.arange(GH)+.5)/GH*2*EZ-EZ);G=np.stack([gx.ravel(),gz.ravel()],1)
d,ix=cKDTree(Q).query(G,14);W=1/(d+.004)**2.6;W/=W.sum(1,keepdims=True)
rng=np.random.default_rng(2);n=sum(np.kron(rng.normal(size=(GH//s+1,GW//s+1)),np.ones((s,s)))[:GH,:GW]*k for s,k in((64,.5),(32,.3)))
from scipy.ndimage import gaussian_filter as gf
n=gf(n,14);n/=n.std();H=gf((el[ix]*W).sum(1).reshape(GH,GW),2.2)
dd=d[:,0].reshape(GH,GW)+n*.006;k=np.clip((dd-.035)/.10,0,1);k=k*k*(3-2*k);H=H*(1-k)+(-.62)*k
B=gf(H,14);pr=lambda c:np.rint(((J[c].rank(pct=True).values[ix]*W).sum(1).reshape(GH,GW)*(1-k))*255).astype('u1')
np.stack([H,B],2).astype('<f4').tofile(O+'map8.bin');np.stack([pr('S:Writing'),pr('A:Manual Dexterity'),pr('g_care'),pr('g_routine')],2).tofile(O+'feat8.bin')
E=J.E.values;A=np.stack([1-E]+[J['g_'+q].values for q in('care','duty','judge','lead','hands')]+[1-J.g_routine.values],1)
R=np.random.default_rng(1).dirichlet([1]*7,2000);S=np.stack([pd.Series(A@w).rank(pct=True).values>=.75 for w in R]).cumsum(0)
cp=np.unique(np.rint(np.geomspace(1,2000,90)).astype(int));C=np.rint(S[cp-1]/cp[:,None]*100).astype(int)
assert np.allclose(S[-1]/2000,J.top.values)
json.dump(dict(t=list(J.Title),x=Q[:,0].round(4).tolist(),z=Q[:,1].round(4).tolist(),el=el.round(4).tolist(),g=g.round(3).tolist(),hum=J.human.round(3).tolist(),rt=J.g_routine.round(3).tolist(),care=J.g_care.round(3).tolist(),wr=J['S:Writing'].rank(pct=True).round(3).tolist(),hd=J['A:Manual Dexterity'].rank(pct=True).round(3).tolist(),zone=J.zone.astype(int).tolist(),top=J.top.round(3).tolist(),cp=cp.tolist(),C=C.tolist()),open(O+'jobs8.json','w'),separators=(',',':'))
print('min gap',cKDTree(Q).query(Q,2)[0][:,1].min().round(3),'H',H.min().round(2),H.max().round(2),'err@pts',np.abs(H[((Q[:,1]+EZ)/2/EZ*GH).astype(int).clip(0,GH-1),((Q[:,0]+EX)/2/EX*GW).astype(int).clip(0,GW-1)]-el).mean().round(3))
f=J.dv_rating_gamma>.5
sh=lambda q,n:print(q[['Title','dv_rating_gamma','human','g_routine','top']].round(2).head(n).to_string(index=False))
print('ROBUST');sh(J[J.top>=.95].sort_values('top',ascending=False),31);print('ROBOT');sh(J[~f&(J.g_routine>.667)&(J.human<.35)].sort_values('g_routine',ascending=False).iloc[::3],16)
try:
    from PIL import Image
except ImportError: sys.exit()
v=np.floor(H*24)/24;im=np.where(H[...,None]>.5,np.array([[[235,225,200]]])*(v[...,None]*.6+.4),np.array([[[40,90,130]]])*(np.clip(v[...,None]+.62,0,1)*.8+.2));Image.fromarray(im.clip(0,255).astype('u1')).save(O+'map8.png')
