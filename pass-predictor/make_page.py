import json
m=json.load(open('model.json'));keep={k:m[k] for k in('v1','v2','n','base','s1','s2','ladder','fixed','broke','diff_ci','conf','case','case_pool','still','missed','alarm','missed1','alarm1','peers')}
en={**keep,**{k:m[k] for k in('cal','border','counts')}}
for t,o,keep in(('page.tpl.html','index.html',keep),('page.en.tpl.html','index.en.html',en)):
    s=open(t).read();open(o,'w').write(s.replace('/*MODEL*/',json.dumps(keep,ensure_ascii=False,separators=(',',':'))))
