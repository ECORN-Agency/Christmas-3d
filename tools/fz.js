const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const R='/home/claude/room/';fs.writeFileSync(R+'keepm.html',fs.readFileSync(R+'index.html','utf8').replace('function step(dt,t){','window.ST=(n,d)=>{for(let i=0;i<n;i++){step(d,i*d)}};function step(dt,t){'));
const p=await b.newPage({viewport:{width:900,height:600}});const errs=new Set(),T0=Date.now();p.on('pageerror',e=>errs.add(e.stack.slice(0,700)));
await p.route('**/three.min.js',r=>r.fulfill({path:'/tmp/t/node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.goto('file://'+R+'keepm.html');await p.waitForTimeout(2000);
const spots=[[6.4,5.7,9],[0,13,7],[14,-1,7],[-3.6,-3.3,8],[3.6,-13,7],[-6.4,0,8],[12,-12,6],[3.6,5.7,9],[-14.6,8,5],[-5.9,-11,5],[23,10,6],[-16,-11,4],[0,0,1],[-15,0,4]];
let n=0;try{while(Date.now()-T0<420000&&!errs.size){const s=spots[n%spots.length];await p.evaluate(s=>look(...s),s);
for(let i=0;i<25;i++){const x=Math.random()*900,y=Math.random()*600;await p.mouse.move(x,y);if(Math.random()<.4)await p.mouse.click(x,y)}
if(Math.random()<.2)await p.mouse.wheel(0,Math.random()<.5?-400:400);
await p.evaluate(d=>ST(600,d),[.05,.016,.1,.03][n%4]);await p.waitForTimeout(300);n++}}catch(e){errs.add(e.message.slice(0,900))}
console.log(n,[...errs]);await b.close();fs.unlinkSync(R+'keepm.html')})();
