import json
m=json.load(open('model.json'));keep={k:m[k] for k in('v1','v2','n','base','s1','s2','ladder','fixed','broke','diff_ci','conf','case','case_pool','still','missed','alarm','missed1','alarm1','peers')}
s=open('page.tpl.html').read();open('index.html','w').write(s.replace('/*MODEL*/',json.dumps(keep,ensure_ascii=False,separators=(',',':'))))
