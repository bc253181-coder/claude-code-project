// 逐项核对英文页：样本数、概率与把握、手机顺序与滑块、零起点坐标、页脚
const{chromium}=require('playwright'),fs=require('fs'),D=process.argv[2]||'.';
const M=JSON.parse(fs.readFileSync(__dirname+'/model.json'));let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,x)};
(async()=>{const b=await chromium.launch();
const open=async(w,h,s)=>{const p=await b.newPage({viewport:{width:w,height:h},colorScheme:s||'light'});p.on('pageerror',e=>ok('no script error',false,e.message));await p.goto('file://'+__dirname+'/index.en.html');await p.waitForTimeout(300);return p};
const T=(p,s)=>p.textContent(s);
const desk=async()=>{const p=await open(1280,1000);
 const n=await p.$$eval('#count tr td:last-child',e=>e.map(x=>+x.textContent.replace(/[^\d−]/g,'').replace('−','-')));
 ok('1 counts add up',n[0]+n[1]+n[2]==n[3]&&n[3]+n[4]==n[5]&&n[6]+n[7]==n[5]&&n[3]==25511&&n[4]==-1097&&n[6]==15995&&n[7]==8419,n.join(' '));
 // 扫描整个输入空间
 const R=await p.evaluate(()=>{const out=[],q=s=>document.querySelector(s),set=(k,v)=>{const e=q('#'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  for(const pre of[1,2,3]){q(`#presets button:nth-child(${pre})`).click();for(const a of[0,20,40,50,55,60,64,68,70,72,74,76,78,80,85,90,100])for(const g of[0,3,7,14,21,30,45,60]){set('avg',a);set('gap',g);const w=[...document.querySelectorAll('#why i')].map(e=>parseFloat(e.style.width));out.push({say:q('#say').textContent,cf:+q('#cf').textContent.replace('%',''),g0:q('#g0').textContent,g1:q('#g1').textContent,tr:q('#trust').textContent,w:Math.max(...w),q:parseFloat(q('#gauge').style.getPropertyValue('--q'))})}}return out});
 const E=r=>r.cf>=45&&r.cf<=55;
 ok('2 borderline label exactly on 45-55%',R.every(r=>E(r)==r.say.startsWith('Borderline')),`${R.length} states, ${R.filter(E).length} borderline`);
 ok('2 50% threshold decides the call',R.filter(r=>!E(r)).every(r=>(r.cf>50)==/fail/.test(r.say)));
 ok('2 pass + fail = 100',R.every(r=>+r.g0.match(/\d+/)[0]+ +r.g1.match(/\d+/)[0]==100));
 const C=M.cal;ok('2 confidence matches held-out record',R.every(r=>{const t=r.tr;if(E(r))return/low/.test(t)&&t.includes('53% of 722');const m=t.match(/([\d,]+) records got a probability from (\d+)% to \d+%, and predicting (fail|pass) was right for (\d+)%/),c=C[m[2]/10],h=m[3]=='fail'?c[3]:1-c[3];return c[1]==+m[1].replace(',','')&&(h*100).toFixed(0)==m[4]&&t.includes(h<.7?': low':h<.85?': medium':': high')}));
 ok('4 contribution bars never clipped',Math.max(...R.map(r=>r.w))<50,'longest '+Math.max(...R.map(r=>r.w)).toFixed(1)+'% of 50%');
 await p.click('#presets button:nth-child(2)');console.log('   default:',await T(p,'#say'),'|',await T(p,'#cf'),await T(p,'#cft'),'|',await T(p,'#trust'));
 const B=await p.$$eval('.bar:not(.ax)',e=>e.map(x=>{const u=x.querySelector('u').getBoundingClientRect(),i=x.querySelector('i').getBoundingClientRect();return[x.querySelector('.n').textContent,i.width/u.width*100,i.left-u.left]}));
 ok('4 every bar starts at 0 and has true length',B.length==16&&B.every(([t,w,l])=>Math.abs(parseFloat(t)-w)<.51&&Math.abs(l)<.01),B.length+' bars');
 ok('4 axis 0/50/100 under every chart',(await p.$$eval('.ax div',e=>e.map(x=>x.textContent))).join()==Array(5).fill('0%50%100%').join());
 const h=await p.content(),f=await T(p,'footer');ok('5 no sleep, CMU or Fitbit text',!/sleep|CMU|Fitbit|Creswell/i.test(h));ok('5 footer has tools and data source',/Tools/.test(f)&&/scikit-learn/.test(f)&&/Kuzilek/.test(f)&&/CC BY 4\.0/.test(f)&&/Claude/.test(f));
 ok('  no Chinese left',!/[\u3000-\u9fff]/.test(h));ok('  nav targets exist',await p.$$eval('header a',e=>e.every(a=>document.querySelector(a.getAttribute('href')))));
 await p.screenshot({path:D+'/r1.png'});await p.screenshot({path:D+'/r1f.png',fullPage:true});await p.close()};
const phone=async(w,s)=>{const p=await open(w,844,s);const y=q=>p.$eval(q,e=>e.getBoundingClientRect().top);
 ok(`3 ${w}px: form, then result, then seats`,await y('#form')<await y('#verdict')&&await y('#verdict')<await y('#hall'));
 await p.click('#load');const st=()=>p.$eval('#avg',e=>[e.value,e.disabled,e.style.getPropertyValue('--p'),e.getAttribute('aria-valuetext'),document.querySelector('#o-avg').textContent].join());
 let a=await st();ok(`3 ${w}px: mistaken student clears the slider`,a=='0,true,0%,None,None',a);await p.waitForTimeout(700);await p.screenshot({path:D+`/p${w}.png`,fullPage:true});
 ok(`3 ${w}px: values stay inside the card`,await p.$$eval('.f',e=>e.every(f=>[...f.querySelectorAll('output,button')].every(o=>o.getBoundingClientRect().right<=f.getBoundingClientRect().right+.5))));const pred=(await T(p,'#tryit')).match(/to (\d+)%/)[1];await p.click('button[data-k=sub][data-d="1"]');a=await st();ok(`3 ${w}px: handing work in brings back a typical score, not 100`,a=='73,false,73%,73,73'&&await T(p,'#cf')==pred+'%',a+' '+await T(p,'#cf'));
 await p.reload();ok(`3 ${w}px: survives reload`,await T(p,'#o-avg')=='73');ok(`  ${w}px: no sideways scroll`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.close()};
await Promise.all([desk(),phone(390),phone(360,'dark'),phone(760,'dark')]);await b.close();console.log(bad?bad+' FAILED':'ALL PASSED');process.exitCode=bad?1:0})()
