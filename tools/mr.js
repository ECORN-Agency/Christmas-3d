const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:'/tmp/t/node_modules/three/build/three.min.js',contentType:'application/javascript'}));
fs.writeFileSync('/home/claude/room/keepm.html',fs.readFileSync('/home/claude/room/index.html','utf8').replace('function step(dt,t){','window.MR=()=>{const l=HITS.find(h=>h.userData.lamp&&Math.abs(h.position.x+5.9)<.3&&h.position.z<-9&&h.position.y>3).userData.lamp;toggle(l)};function step(dt,t){'));
await p.goto('file:///home/claude/room/keepm.html');await p.waitForTimeout(3000);
await p.evaluate(()=>look(-5.9,-11.3,4.6));await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/t/m1.png'});
await p.evaluate(()=>MR());await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/t/m2.png'});
console.log(errs);await b.close();fs.unlinkSync('/home/claude/room/keepm.html')})();
