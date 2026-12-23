import pandas as pd,numpy as np,json
M=json.load(open('model.json'));d=pd.read_csv('feat.csv');d['csub']=d[['csub','cdue']].min(axis=1);d['rate']=d.csub/d.cdue;d['prev']=d.num_of_prev_attempts.clip(upper=3)
t=d[d.code_presentation=='2014J'].sample(2500,random_state=5)
f=lambda m:1/(1+np.exp(-(t[m['c']].fillna(m['fill']).values@np.array(m['w'])+m['b'])))
t['p1'],t['p2']=f(M['v1']),f(M['v2']);print('考试届与旧届的学生重叠已剔除；抽查',len(t));t[['cdue','csub','wavg','avg','dpw','gap','prev','p1','p2']].to_json('ref.json',orient='records')
