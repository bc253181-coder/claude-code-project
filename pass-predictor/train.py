# 训练第一版与修复版，全部成绩在从未参与训练的 2014 年 10 月届上计算，写出 model.json
import pandas as pd,numpy as np,json,base64
from math import comb
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import roc_auc_score,brier_score_loss
d=pd.read_csv('feat.csv');d['csub']=d[['csub','cdue']].min(axis=1).astype(int);d['cdue']=d.cdue.astype(int);d['rate']=d.csub/d.cdue;d['prev']=d.num_of_prev_attempts.clip(upper=3)
te=d[d.code_presentation=='2014J'].reset_index(drop=True);tr=d[(d.code_presentation!='2014J')&~d.id_student.isin(te.id_student)]
va=tr[tr.code_presentation=='2014B'];f=tr[(tr.code_presentation!='2014B')&~tr.id_student.isin(va.id_student)]
def fit(c,F):
    m=F[c[1]].mean();q=make_pipeline(StandardScaler(),LogisticRegression()).fit(F[c].fillna(m),F.fail);s,l=q[0],q[1]
    w=l.coef_[0]/s.scale_;return dict(c=c,w=w.tolist(),b=float(l.intercept_[0]-(w*s.mean_).sum()),mean=s.mean_.tolist(),sd=s.scale_.tolist(),fill=float(m))
def pr(M,V):return 1/(1+np.exp(-(V[M['c']].fillna(M['fill']).values@np.array(M['w'])+M['b'])))
C1=['dpw','avg'];C2=['dpw','wavg','rate','gap','prev'];y=te.fail.values
def sc(p,y):h=p>.5;return dict(acc=float((h==y).mean()),auc=float(roc_auc_score(y,p)),brier=float(brier_score_loss(y,p)),rec=float(h[y==1].mean()),prec=float(y[h].mean()),spec=float((~h)[y==0].mean()))
M1,M2=fit(C1,tr),fit(C2,tr);p1,p2=pr(M1,te),pr(M2,te);R=dict(v1=M1,v2=M2,n=dict(train=len(tr),test=len(te),raw=32593,elig=len(d)),base=float(1-y.mean()),s1=sc(p1,y),s2=sc(p2,y))
R['ladder']=[]
for nm,c in(('v1',C1),('weight',['dpw','wavg']),('miss',['dpw','wavg','rate']),('gap',C2)):R['ladder'].append([nm,sc(pr(fit(c,tr),te),y)['acc'],sc(pr(fit(c,f),va),va.fail.values)['acc']])
r1,r2=(p1>.5)==y,(p2>.5)==y;fixd,brk=int((~r1&r2).sum()),int((r1&~r2).sum());R['fixed'],R['broke']=fixd,brk
g=np.random.default_rng(0);bs=[(r2[i].mean()-r1[i].mean()) for i in(g.integers(0,len(y),len(y)) for _ in range(4000))];R['diff_ci']=np.percentile(bs,[2.5,97.5]).tolist()
G={'交齐':te.rate==1,'缺交过但交过至少一次':(te.rate<1)&(te.csub>0),'一次没交':te.csub==0};R['groups']=[[k,int(m.sum()),float(y[m].mean()),float(r1[m].mean()),float(r2[m].mean()),float(p1[m].mean()),float(p2[m].mean())] for k,m in G.items()]
R['cal']=[]
for lo in np.arange(0,1,.1):
    m=(p2>=lo)&(p2<lo+.1);R['cal'].append([round(float(lo),1),int(m.sum()),float(p2[m].mean()),float(y[m].mean())] if m.sum()>=30 else [round(float(lo),1),int(m.sum()),None,None])
cf=np.maximum(p2,1-p2);R['conf']=[[lo,hi,int(((cf>=lo)&(cf<hi)).sum()),float(r2[(cf>=lo)&(cf<hi)].mean())] for lo,hi in((.5,.6),(.6,.7),(.7,.8),(.8,.9),(.9,1.001))]
R['mod']=[[k,int(len(q)),float(r1[q.index].mean()),float(r2[q.index].mean())] for k,q in te.groupby('code_module')]
R['bbb']=[float((te.avg[te.code_module=='BBB']>=99.5).mean())];R['gradefail']=float((te.final_result=='Fail').mean());R['withdrawn']=float((te.final_result=='Withdrawn').mean())
te['p1'],te['p2']=p1,p2
# 案例规则：最终挂科（非退课）、首次修读、第一版判“能过”、修复版判“会挂”，取第一版最自信的一位
q=te[(te.final_result=='Fail')&(te.prev==0)&(p1<.5)&(p2>.5)].sort_values('p1');k=['code_module','due','sub','avg','cdue','csub','wavg','dpw','days','gap','prev','p1','p2','final_result'];print(q[k].head(8).to_string());R['case']=json.loads(q[k].iloc[0].to_json());R['case_pool']=len(q)
q=te[(te.final_result=='Fail')].sort_values('p2');print(q[k].head(4).to_string());R['still']=json.loads(q[k].iloc[0].to_json());print('still-wrong missed fails',int(((p2<.5)&(y==1)).sum()),'false alarms',int(((p2>.5)&(y==0)).sum()),'of fails',int(y.sum()))
# 同学查找表（仅测试届，5 字节/人，不含编号与人口信息）
a=np.zeros((len(te),5),np.uint8);a[:,0]=te.cdue*8+te.csub;a[:,1]=te.wavg.round().fillna(255);a[:,2]=(te.dpw*36).round();a[:,3]=te.gap;a[:,4]=te.prev*2+te.fail
a=a[np.random.default_rng(1).permutation(len(a))];R['peers']=base64.b64encode(a.tobytes()).decode()
R['missed'],R['alarm'],R['nfail']=int(((p2<.5)&(y==1)).sum()),int(((p2>.5)&(y==0)).sum()),int(y.sum());R['missed1'],R['alarm1']=int(((p1<.5)&(y==1)).sum()),int(((p1>.5)&(y==0)).sum())
# 样本核对：合格 = 训练 + 考试 + 因学生重叠而剔除的旧届记录
N=json.load(open('counts.json'));old=d[d.code_presentation!='2014J'];ov=old[old.id_student.isin(te.id_student)]
N.update(earlier=len(old),test=len(te),test_students=int(te.id_student.nunique()),overlap=len(ov),overlap_students=int(ov.id_student.nunique()),train=len(tr));assert N['eligible']==N['train']+N['test']+N['overlap'];R['counts']=N
# 临界区：四舍五入后 45% 到 55%
b=np.floor(p2*100+.5);b=(b>=45)&(b<=55);R['border']=[int(b.sum()),float(r2[b].mean())]
json.dump(R,open('model.json','w'),ensure_ascii=False);R.pop('peers');print(json.dumps(R,ensure_ascii=False,indent=None)[:7000])
