# 从世界银行下载 GDP 数据，算出每年前十名，写入 data10.json
import json,subprocess as sp
get=lambda u:json.loads(sp.run(['curl','-sS','-m','90','https://api.worldbank.org/v2/'+u],capture_output=True,check=True).stdout)
real={x['id'] for x in get('country?format=json&per_page=400')[1] if x['region']['id']!='NA'};Y=range(1960,2026)
def load(i):
    D={}
    for x in get(f'country/all/indicator/{i}?format=json&per_page=20000&date=1960:2025')[1]:
        if x['value'] is not None:D.setdefault(x['countryiso3code'],{})[int(x['date'])]=x['value']
    return D
N=load('NY.GDP.MKTP.CD');K=load('NY.GDP.MKTP.KD')
top={y:[a for v,a in sorted(((N[a][y],a) for a in real if a in N and y in N[a]),reverse=True)] for y in Y};ever=[]
for y in Y:ever+=[a for a in top[y][:10] if a not in ever]
json.dump({'years':list(Y),'c':{a:{'n':[N[a].get(y) for y in Y],'k':[K[a].get(y) for y in Y],'r':[top[y].index(a)+1 if a in top[y] else 99 for y in Y]} for a in ever},'w':[N['WLD'][y] for y in Y]},open('data10.json','w'))
