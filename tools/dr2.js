const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:860,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:'/tmp/t/node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.goto('file:///home/claude/room/index.html');await p.waitForTimeout(3000);await p.evaluate(()=>look(-16.5,-11.2,4.4));await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/t/d1.png'});console.log(errs);await b.close()})();
