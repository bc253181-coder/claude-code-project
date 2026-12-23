import json
m=json.load(open('model.json'));keep={k:m[k] for k in('v1','v2','n','base','s1','s2','ladder','fixed','broke','diff_ci','conf','case','case_pool','still','missed','alarm','missed1','alarm1','peers')}
for t,o in(('page.tpl.html','index.html'),('page.en.tpl.html','index.en.html')):
    s=open(t).read();open(o,'w').write(s.replace('/*MODEL*/',json.dumps(keep,ensure_ascii=False,separators=(',',':'))))
