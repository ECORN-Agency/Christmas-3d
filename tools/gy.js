const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:620}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:'/tmp/t/node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.goto('file:///home/claude/room/index.html');await p.waitForTimeout(3000);await p.evaluate(()=>look(22.3,-11,4.6));await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/t/gy.png'});
await p.evaluate(()=>{const h=HITS});console.log(errs);await b.close()})();
