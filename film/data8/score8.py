import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from model8 import *
import json
pc=lambda s:s.rank(pct=True)
G={'care':['W:Assisting and Caring for Others','S:Social Perceptiveness','C:Physical Proximity','S:Service Orientation'],
'duty':['C:Health and Safety of Other Workers','C:Work Outcomes and Results of Other Workers','C:Consequence of Error','C:Impact of Decisions on Co-workers or Company Results'],
'judge':['C:Freedom to Make Decisions','C:Frequency of Decision Making','S:Judgment and Decision Making','S:Complex Problem Solving'],
'lead':['S:Negotiation','S:Persuasion','W:Resolving Conflicts and Negotiating with Others','W:Coaching and Developing Others'],
'hands':['A:Manual Dexterity','W:Performing General Physical Activities','W:Handling and Moving Objects','A:Multilimb Coordination'],
'routine':['C:Spend Time Making Repetitive Motions','C:Pace Determined by Speed of Equipment','C:Importance of Repeating Same Tasks','C:Degree of Automation']}
for g,c in G.items():
    m=[k for k in c if k not in J];assert not m,(m,[x for x in cols if 'ecision' in x or 'Respons' in x or 'utcome' in x])
    J['g_'+g]=pc(sum(pc(J[k]) for k in c))
J['Title']=e.Title.reindex(J.index);J['expo']=J.dv_rating_gamma
J['human']=pc(J.g_care+J.g_duty+J.g_judge+J.g_lead)
E=pc((J.dv_rating_beta+J.human_rating_beta)/2);J['E']=E
J['safe']=pc((1-E)+J.human+.5*(1-J.g_routine))
rng=np.random.default_rng(1);n=2000;cnt=np.zeros((len(J),2));A=np.stack([1-E,J.g_care,J.g_duty,J.g_judge,J.g_lead,J.g_hands,1-J.g_routine],1)
for w in rng.dirichlet([1]*7,n):
    r=pd.Series(A@w).rank(pct=True).values;cnt[:,0]+=r>=.75;cnt[:,1]+=r<=.25
J['top'],J['bot']=cnt[:,0]/n,cnt[:,1]/n
if __name__=='__main__':
    pd.set_option('display.width',220);sh=['Title','zone','E','human','g_routine','safe','top','bot']
    print(J.sort_values('top')[sh].tail(45).round(2).to_string(index=False));print(J.sort_values('bot')[sh].tail(35).round(2).to_string(index=False))
    q=J[(J.E>.6)&(J.human>.8)];print('LEVER',len(q));print(q.sort_values('human')[sh].tail(35).round(2).to_string(index=False))
    q=J[(J.E<.35)&(J.human<.3)];print('ROBOT',len(q));print(q.sort_values('g_routine')[sh].tail(14).round(2).to_string(index=False))
    h=.5;print('quad',{(a,b):int(((J.E>h)==a).__and__((J.human>h)==b).sum()) for a in(0,1) for b in(0,1)})
    J.to_pickle(D+'J.pkl')
