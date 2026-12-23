import pandas as pd,numpy as np,warnings;warnings.filterwarnings('ignore')
from sklearn.linear_model import LogisticRegression,LinearRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import RepeatedStratifiedKFold,cross_val_predict,StratifiedKFold,KFold,RepeatedKFold,cross_val_score
from sklearn.metrics import roc_auc_score,accuracy_score,balanced_accuracy_score
d=pd.read_csv('raw/cmu-sleep.csv')
for thr in(2.5,3.0):
    y=(d.term_gpa<thr).astype(int);print('GPA<',thr,'n=',y.sum())
    for nm,c in dict(prev=['cum_gpa'],sleep=['TotalSleepTime'],prev_sleep=['cum_gpa','TotalSleepTime']).items():
        A=[];B=[];C=[]
        for s in range(20):
            p=cross_val_predict(make_pipeline(StandardScaler(),LogisticRegression()),d[c],y,cv=StratifiedKFold(5,shuffle=True,random_state=s),method='predict_proba')[:,1]
            A.append(roc_auc_score(y,p));B.append(accuracy_score(y,p>.5));C.append(balanced_accuracy_score(y,p>y.mean()))
        print(f'  {nm:11s} AUC {np.mean(A):.3f}±{np.std(A):.3f} acc {np.mean(B):.4f} bal {np.mean(C):.3f}')
for nm,c in dict(prev=['cum_gpa'],prev_sleep=['cum_gpa','TotalSleepTime']).items():
    print(nm,'R2',cross_val_score(LinearRegression(),d[c],d.term_gpa,cv=RepeatedKFold(n_splits=5,n_repeats=20,random_state=0)).mean().round(4))
