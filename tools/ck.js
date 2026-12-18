const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const R='/home/claude/room/';fs.writeFileSync(R+'keepm.html',fs.readFileSync(R+'index.html','utf8').replace('function step(dt,t){','window.ST=(n,d)=>{for(let i=0;i<n;i++){step(d,i*d)}};window.HH=()=>HITS;window.CAM=()=>C;window.EL=()=>el;window.P3=()=>new T.Vector3();function step(dt,t){'));
const p=await b.newPage({viewport:{width:400,height:300}});const errs=new Set();p.on('pageerror',e=>errs.add(e.stack.slice(0,700)));
await p.route('**/three.min.js',r=>r.fulfill({path:'/tmp/t/node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.STOP?0:r(f)});
await p.goto('file://'+R+'keepm.html');await p.waitForTimeout(2000);await p.evaluate(()=>window.STOP=1);
const n=await p.evaluate(()=>HH().length);const T0=Date.now();let i=0;
for(;i<n&&Date.now()-T0<380000&&!errs.size;i+=10){await p.evaluate(([i])=>{const hs=HH(),c=CAM(),el=EL();for(let k=i;k<Math.min(hs.length,i+10);k++){const h=hs[k],w=h.getWorldPosition(P3());look(w.x,w.z,6);c.position.set(w.x+Math.sin(.78)*55,w.y+31.6,w.z+Math.cos(.78)*55);c.lookAt(w);c.updateMatrixWorld();
const e={clientX:innerWidth/2,clientY:innerHeight/2,pointerId:1,pointerType:'mouse',button:0,buttons:0,preventDefault(){}};el.onpointermove(e);el.onpointerdown(e);el.onpointerup(e);ST(20,.05)}},[i])}
console.log('hits',n,'done',i,[...errs]);await b.close();fs.unlinkSync(R+'keepm.html')})();
