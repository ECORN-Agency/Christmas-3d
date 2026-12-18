const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const R='/home/claude/room/';fs.writeFileSync(R+'keepm.html',fs.readFileSync(R+'index.html','utf8').replace('function step(dt,t){','window.ST=(n,d)=>{for(let i=0;i<n;i++){step(d,i*d)}};function step(dt,t){'));
for(let run=0;run<6;run++){const p=await b.newPage({viewport:{width:300,height:200}});const errs=new Set();p.on('pageerror',e=>errs.add(e.stack.slice(0,500)));
await p.route('**/three.min.js',r=>r.fulfill({path:'/tmp/t/node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.STOP?0:r(f)});
await p.goto('file://'+R+'keepm.html');await p.waitForTimeout(2000);
try{await p.evaluate(()=>{window.STOP=1});await p.evaluate(d=>ST(8000,d),[.05,.033,.06,.05,.016,.1][run])}catch(e){errs.add(e.message.slice(0,900))}
console.log(run,[...errs]);await p.close();if(errs.size)break}
await b.close();fs.unlinkSync(R+'keepm.html')})();
