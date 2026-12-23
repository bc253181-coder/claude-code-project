import pandas as pd,numpy as np,warnings;warnings.filterwarnings('ignore')
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import roc_auc_score as R,accuracy_score as A,brier_score_loss as B
d=pd.read_csv('feat.csv');d['sub']=d[['sub','due']].min(axis=1);d['rate']=d['sub']/d.due;d['miss']=d.due-d['sub'];d['prev']=d.num_of_prev_attempts.clip(upper=3)
d['sdpw']=np.sqrt(d.dpw);d['lgap']=np.log1p(d.gap);d['lrate']=(d.late/d['sub'].replace(0,np.nan)).fillna(0).clip(upper=1);d['cr']=d.studied_credits.clip(upper=180)
te=d[d.code_presentation=='2014J'];tr=d[(d.code_presentation!='2014J')&~d.id_student.isin(te.id_student)]
va=tr[tr.code_presentation=='2014B'];f=tr[(tr.code_presentation!='2014B')&~tr.id_student.isin(va.id_student)]
def go(c,F,V):
    m=F[c[1]].mean();q=make_pipeline(StandardScaler(),LogisticRegression()).fit(F[c].fillna(m),F.fail);p=q.predict_proba(V[c].fillna(m))[:,1];return A(V.fail,p>.5),R(V.fail,p),B(V.fail,p),dict(zip(c,q[-1].coef_[0].round(2)))

d2=d;
for q in(tr,va,f):q['crate']=q.csub/q.cdue
T=['gap','prev']
for c in(['dpw','avg'],['dpw','avg','rate']+T,['dpw','avg','crate']+T,['dpw','cavg','crate']+T,['dpw','wavg','crate']+T,['dpw','wavg','wrate']+T,['dpw','wavg','rate']+T):
    a=go(c,f,va);print('+'.join(c).ljust(30),'VAL(2014B) acc %.4f auc %.4f brier %.4f'%a[:3],a[3])
# 旧届内部轮换：每届轮流当考题
P=['2013B','2013J','2014B']
for c in(['dpw','avg'],['dpw','avg','rate']+T,['dpw','cavg','crate']+T,['dpw','wavg','crate']+T,['dpw','wavg','wrate']+T):
    o=[]
    for p in P:
        V=tr[tr.code_presentation==p];F=tr[(tr.code_presentation!=p)&~tr.id_student.isin(V.id_student)];o.append(go(c,F,V)[:3])
    print('+'.join(c).ljust(30),'rotate',np.mean(o,0).round(4))
