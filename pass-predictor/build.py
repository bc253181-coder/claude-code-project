# 从 OULAD 原始表生成“课程上到三分之一时”的特征表
import pandas as pd,numpy as np,zipfile,sys
z=zipfile.ZipFile(sys.argv[1]);K=['code_module','code_presentation','id_student'];C=K[:2]
r=lambda n,**k:pd.read_csv(z.open(n),na_values='?',**k)
info=r('studentInfo.csv');co=r('courses.csv');a=r('assessments.csv');sa=r('studentAssessment.csv');rg=r('studentRegistration.csv')
co['cut']=(co.module_presentation_length/3).round().astype(int)
d=info.merge(co,on=C).merge(rg,on=K);print('全部记录',len(d))
N=dict(raw=len(d));d=d[d.date_registration.fillna(0)<=0];print('开课前已注册',len(d));N['on_time']=len(d)
d=d[~(d.date_unregistration<=d.cut)];print('到三分之一时仍在读',len(d));N['eligible']=len(d);import json;json.dump(N,open('counts.json','w'))
d['fail']=d.final_result.isin(['Fail','Withdrawn']).astype(int)
a=a.merge(co[C+['cut']],on=C);due=a[(a.date<=a.cut)&(a.assessment_type!='Exam')].copy()
print(due.groupby(C).size().unstack().to_string())
n=due.groupby(C).size().rename('due');d=d.merge(n,on=C,how='left').fillna({'due':0})
s=sa.merge(due[['id_assessment','date','cut']+C],on='id_assessment');s=s[(s.is_banked==0)|(s.is_banked==1)]
s=s[s.date_submitted<=s.cut];s['late']=(s.date_submitted>s.date).astype(int)
g=s.groupby(K).agg(sub=('id_assessment','size'),avg=('score','mean'),late=('late','sum'),banked=('is_banked','sum')).reset_index()
d=d.merge(g,on=K,how='left').fillna({'sub':0,'late':0,'banked':0})
# 计分作业：占分为 0 的不算；若一门课到此时全部为 0，则都算、等权
due['tot']=due.groupby(C).weight.transform('sum');due['w']=np.where(due.tot>0,due.weight,1.0);due=due[due.w>0]
d=d.merge(due.groupby(C).agg(cdue=('w','size'),wtot=('w','sum')).reset_index(),on=C,how='left')
s=s.merge(due[['id_assessment','w']],on='id_assessment');s['ws']=s.w*s.score;s['wk']=s.w.where(s.score.notna())
g=s.groupby(K).agg(csub=('w','size'),wsub=('w','sum'),ws=('ws','sum'),wk=('wk','sum'),cavg=('score','mean')).reset_index();g['wavg']=(g.ws/g.wk.where(g.wk>0))
d=d.merge(g[K+['csub','wsub','cavg','wavg']],on=K,how='left').fillna({'csub':0,'wsub':0});d['wrate']=d.wsub/d.wtot
v=[]
for ch in pd.read_csv(z.open('studentVle.csv'),usecols=K+['date','sum_click'],dtype={'code_module':'category','code_presentation':'category','id_student':'int32','date':'int16','sum_click':'int32'},chunksize=2_000_000):
    v.append(ch.groupby(K+['date'],observed=True).sum_click.sum().reset_index())
v=pd.concat(v);v[C]=v[C].astype(str);v=v.groupby(K+['date']).sum_click.sum().reset_index().merge(co[C+['cut']],on=C)
v=v[(v.date>=0)&(v.date<=v.cut)]
v['r']=(v.date>v.cut-28).astype(int)
g=v.groupby(K).agg(days=('date','size'),clicks=('sum_click','sum'),last=('date','max'),recent=('r','sum')).reset_index()
d=d.merge(g,on=K,how='left').fillna({'days':0,'clicks':0,'recent':0})
d['dpw']=d.days/((d.cut+1)/7);d['rpw']=d.recent/4;d['gap']=(d.cut-d['last']).fillna(d.cut)
d=d[K+['cut','final_result','fail','due','sub','avg','cdue','csub','cavg','wavg','wrate','late','banked','days','dpw','rpw','clicks','gap','num_of_prev_attempts','studied_credits']]
d.to_csv('feat.csv',index=False);print(d.describe().T.round(2).to_string());print(d.groupby('code_presentation').fail.agg(['size','mean']))
print(d.groupby('code_module').agg(n=('fail','size'),f=('fail','mean'),due=('due','mean')))
