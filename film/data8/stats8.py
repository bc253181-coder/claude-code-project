import sys,pandas as pd,numpy as np
from scipy.stats import spearmanr
D=sys.argv[1]+'/';J=pd.read_pickle(D+'J.pkl')
for a in('dv_rating_alpha','dv_rating_beta','dv_rating_gamma','human_rating_alpha','human_rating_beta','human_rating_gamma'):print(a,'>=.5:',int((J[a]>=.5).sum()),'>.5:',int((J[a]>.5).sum()))
print('top>=.95',int((J.top>=.95).sum()),'top>=.9',int((J.top>=.9).sum()),'bot>=.95',int((J.bot>=.95).sum()))
fl=J.dv_rating_gamma>.5
print('flooded',fl.sum(),'dry',(~fl).sum(),'dry&routine>2/3',int((~fl&(J.g_routine>.667)).sum()),'dry&routine top half',int((~fl&(J.g_routine>.5)).sum()),'dry & moat low half',int((~fl&(J.human<.5)).sum()),'flooded&moat>.75',int((fl&(J.human>.75)).sum()),'flooded&moat<.25',int((fl&(J.human<.25)).sum()),'flooded & moat>.5',int((fl&(J.human>.5)).sum()))
c=['g_care','g_duty','g_judge','g_lead','g_hands','g_routine']
for n,S in(('all',J),('zone4-5',J[J.zone>=4])):
    print(n,{k:tuple(round(spearmanr(S[k],S[y])[0],2) for y in('dv_rating_gamma','dv_rating_beta','human_rating_beta')) for k in c})
print('robust means',J[J.top>=.95][c+['E']].mean().round(2).to_dict())
print('robust by zone',J[J.top>=.95].zone.value_counts().to_dict())
for k in('S:Writing','S:Reading Comprehension','S:Programming','S:Mathematics','A:Manual Dexterity','A:Static Strength','S:Social Perceptiveness','W:Working with Computers','A:Memorization'):print(k,round(spearmanr(J[k],J.dv_rating_gamma)[0],2),round(spearmanr(J[k],J.dv_rating_beta)[0],2))
w='Electricians|Plumbers|Lawyers|Software Dev|Accountants|Interpreters|Graphic Des|Elementary School Teachers, Exc|Secondary School Teachers, Exc|Teachers, Postsec|Surgeon|Dentists, Gen|Psychiat|Hairdress|Chefs|Construction Man|Journal|Customer Service|Cashiers|Financial Analy|Data Scien|Architects, Exc|Mechanical Eng|Civil Eng|Social Workers|Clinical and Coun|Preschool Teachers|Heavy and Tractor|Actors|Musicians|Farmers|Coaches|Assemblers|Mathematicians'
print(J[J.Title.str.contains(w)][['Title','dv_rating_alpha','dv_rating_gamma','human','g_routine','g_hands','top','bot']].round(2).to_string())
