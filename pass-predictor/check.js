const{chromium}=require('playwright'),fs=require('fs');(async()=>{
let h=fs.readFileSync(__dirname+'/index.html','utf8');const k=h.lastIndexOf('}</script>');fs.writeFileSync(__dirname+'/t.html',h.slice(0,k)+';window.__t={p1,p2,P,near,M,V,set,vec}'+h.slice(k));
const ref=JSON.parse(fs.readFileSync(__dirname+'/ref.json'));
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/t.html');
console.log(await p.evaluate(ref=>{const{p1,p2,P,near,V}=window.__t;let d1=0,d2=0;for(const r of ref){const s={due:r.cdue,sub:r.csub,avg:r.wavg,dpw:r.dpw,gap:r.gap,prev:r.prev};d2=Math.max(d2,Math.abs(p2(s)-r.p2));d1=Math.max(d1,Math.abs(p1(r.dpw,r.avg??window.__t.M.v1.fill)-r.p1))}
let ok=0;for(const q of P)ok+=(p2(q)>.5)==q.fail;const f=P.filter((_,i)=>i%28==0).map(q=>near(q).far).sort((a,b)=>a-b);
const g=(o)=>{const n=near(o);return[+n.far.toFixed(2),n.l.filter(x=>!x.fail).length,+p2(o).toFixed(3)]};
return{maxdiff_v1:d1,maxdiff_v2:d2,peers:P.length,acc_from_page_data:ok/P.length,far:[.5,.75,.9,.95,.99].map(z=>+f[Math.floor(z*f.length)].toFixed(2)),pre:[g({due:3,sub:3,avg:82,dpw:4,gap:1,prev:0}),g({due:3,sub:2,avg:74,dpw:2,gap:5,prev:0}),g({due:3,sub:2,avg:65,dpw:1,gap:21,prev:0}),g({due:1,sub:0,avg:100,dpw:1.5,gap:0,prev:0})]}},ref));
// 真的点界面
const txt=async i=>(await p.textContent('#'+i));
await p.click('button[data-k=sub][data-d="1"]');console.log('交齐后:',await txt('say'),await txt('cf'),await txt('hallh'));
await p.click('button[data-k=due][data-d="1"]');console.log('加一次到期:',await txt('o-due'),await txt('o-sub'));
await p.fill('#gap','45');await p.click('#prev button:nth-child(4)');console.log('45天+挂3次:',await txt('say'),await txt('cf'));
await p.click('#load');console.log('案例:',await txt('say'),await txt('cf'),await txt('o-avg'),await p.isDisabled('#avg'));
await p.reload();console.log('刷新后保留:',await txt('cf'));await b.close()})()
