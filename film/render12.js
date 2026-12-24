// node render.js still t1 t2..  |  node render.js seq a b
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
(async()=>{const srv=http.createServer((q,r)=>{try{if(q.url.endsWith('.js'))r.setHeader('Content-Type','text/javascript');if(q.url.endsWith('.css'))r.setHeader('Content-Type','text/css');if(q.url.endsWith('.svg'))r.setHeader('Content-Type','image/svg+xml');r.end(fs.readFileSync(path.join(__dirname,decodeURIComponent(q.url))))}catch{r.statusCode=404;r.end()}}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']});const p=await b.newPage();p.setDefaultTimeout(0);p.on('console',m=>console.log(m.text()));
await p.goto(`http://localhost:${srv.address().port}/page12.html${process.env.XI==='1'?'#en':process.env.SCORE==='1'?'#score':''}`);
p.on('pageerror',e=>console.log('ERR',e.message));await p.waitForFunction(()=>window.init,null,{timeout:20000}).catch(()=>{});console.log(await p.evaluate(q=>init(q),+(process.env.AA||4)));const V=process.env.XI==='1'?'b':'a';const[,,m,...a]=process.argv;
const L=m=='still'?a.map(x=>[+x,`out12/s_${x}.jpg`]):Array.from({length:a[1]-a[0]},(_,i)=>[(+a[0]+i)/24,`out12/${V}_${String(+a[0]+i).padStart(4,'0')}.jpg`]);
for(const[t,f]of L){if(m!='still'&&fs.existsSync(f))continue;const z=Date.now();try{fs.writeFileSync(f,Buffer.from(await p.evaluate(t=>frame(t),t),'base64'))}catch(e){console.log(t,String(e).slice(0,600))}if(m=='still')console.log(t,Date.now()-z,'ms')}
await b.close();srv.close()})()
