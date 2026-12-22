const fs=require('fs');const B='node_modules/svg-country-flags/svg/',A='node_modules/flag-icons/flags/4x3/';
const C='cn mn kp kr jp tw vn la kh th mm my sg id bn ph tl in pk bd np bt lk mv kz uz tm kg tj af ir iq az ge am tr sy jo il ps sa bh qa ye om ae kw lb cy'.split(' ');
for(const c of C)fs.writeFileSync('src/'+c+'.svg',fs.readFileSync(B+c+'.svg','utf8'));
const st=(x,y,r,f)=>`<path fill="${f}" d="M${[0,2,4,1,3].map(k=>[x+r*Math.sin(k*1.256637),y-r*Math.cos(k*1.256637)].map(v=>v.toFixed(2))).join('L')}z"/>`;
fs.writeFileSync('src/sy.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><path d="M0 0h900v600H0z"/><path fill="#fff" d="M0 0h900v400H0z"/><path fill="#007a3d" d="M0 0h900v200H0z"/>${[225,450,675].map(x=>st(x,309,88,'#ce1126')).join('')}</svg>`);
fs.writeFileSync('src/kg.svg',fs.readFileSync(A+'kg.svg','utf8').replace('0 0 640 480','-80 0 800 480').replace('M0 0h640v480H0Z','M-80 0h800v480H-80Z'));
fs.writeFileSync('src/tm.svg',fs.readFileSync(B+'tm.svg','utf8').replace(/#28ae66/g,'#00843d'));
const W=594;fs.writeFileSync('src/kp.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 360"><path fill="#024fa2" d="M0 0h${W}v360H0z"/><path fill="#fff" d="M0 54h${W}v252H0z"/><path fill="#ed1c27" d="M0 72h${W}v216H0z"/><circle fill="#fff" cx="${W/3}" cy="180" r="80"/>${st(W/3,180,80,'#ed1c27')}</svg>`);
const M={};for(const c of C){let s=fs.readFileSync('src/'+c+'.svg','utf8');let t=s.match(/<svg[^>]*>/)[0],v=t.match(/viewBox="([^"]+)"/),w=t.match(/\swidth="([\d.]+)/),h=t.match(/\sheight="([\d.]+)/);let a=v?v[1].trim().split(/[\s,]+/).map(Number):[0,0,+w[1],+h[1]];if(c=='np')a=a;
 let u=t.replace(/\s(width|height|viewBox|preserveAspectRatio)="[^"]*"/g,'').replace('<svg',`<svg viewBox="${a.join(' ')}" width="${Math.round(a[2]/a[3]*900)}" height="900"`);fs.writeFileSync('src/'+c+'.svg',s.replace(t,u));M[c]=+(a[2]/a[3]).toFixed(3)}
console.log(JSON.stringify(M));
