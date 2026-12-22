import pandas as pd,numpy as np,sys
D=sys.argv[1]+'/'
from sklearn.linear_model import RidgeCV
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_predict,KFold
from scipy.stats import spearmanr
F=[]
for f,s in(('Skills','IM'),('Abilities','IM'),('Work Activities','IM'),('Work Context','CX')):
    d=pd.read_csv(D+f'onet/{f}.txt',sep='\t');d=d[d['Scale ID']==s];p=d.pivot_table(index='O*NET-SOC Code',columns='Element Name',values='Data Value');p.columns=[f[:1] if f!='Work Context' else 'C' for _ in p.columns]+pd.Index([':']*p.shape[1])+p.columns;F.append(p)
X=pd.concat(F,axis=1).dropna()
e=pd.read_csv(D+'occ_level.csv').set_index('O*NET-SOC Code')
z=pd.read_csv(D+'onet/Job Zones.txt',sep='\t').set_index('O*NET-SOC Code')['Job Zone']
J=X.join(e,how='inner').join(z.rename('zone'));cols=list(X.columns);print('occupations',len(J),'features',len(cols))
if __name__=='__main__':
    kf=KFold(10,shuffle=True,random_state=0)
    for y in('dv_rating_beta','human_rating_beta','dv_rating_gamma'):
        for n,m in(('ridge',make_pipeline(StandardScaler(),RidgeCV(np.logspace(1,4,20)))),('rf',RandomForestRegressor(200,min_samples_leaf=3,max_features=.3,n_jobs=4,random_state=0))):
            p=cross_val_predict(m,J[cols],J[y],cv=kf);print(y,n,'CV R2 %.3f'%(1-((J[y]-p)**2).sum()/((J[y]-J[y].mean())**2).sum()))
    for nm,S in(('ALL',J),('ZONE4-5',J[J.zone>=4])):
        print('==',nm,len(S));r=pd.Series({c:spearmanr(S[c],S.dv_rating_beta)[0] for c in cols}).sort_values();h=pd.Series({c:spearmanr(S[c],S.human_rating_beta)[0] for c in cols})
        print('PROTECT');print(pd.DataFrame({'model':r.head(22),'human':h}).dropna().sort_values('model').round(2).to_string());print('EXPOSE');print(pd.DataFrame({'model':r.tail(16),'human':h}).dropna().sort_values('model').round(2).to_string())
