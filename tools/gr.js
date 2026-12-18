const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:780,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:'/tmp/t/node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.STOP?0:r(f)});
fs.writeFileSync('/home/claude/room/keepm.html',fs.readFileSync('/home/claude/room/index.html','utf8').replace('const GATHER={','const GATHER=window.GT={').replace('function step(dt,t){','window.ST=n=>{for(let i=0;i<n;i++)step(.05,performance.now()/1000+i*.05)};window.SV=()=>SVYATOSLAV;function step(dt,t){'));
await p.goto('file:///home/claude/room/keepm.html');await p.waitForTimeout(3000);
if(errs.length){console.log(errs);process.exit(1)}
const shot=async(n,x,z,k)=>{await p.evaluate(([x,z,k])=>look(x,z,k),[x,z,k]);await p.waitForTimeout(900);await p.screenshot({path:'/tmp/t/'+n+'.png'})};
await shot('g0',3.6,6,6);
const until=kind=>p.evaluate(kind=>{let n=0;while(n<20000&&!(GT.kind==kind&&GT.t>5)){ST(1);n++}return[(n*.05).toFixed(0),GT.members.map(q=>q.m.name.split(' ')[0]+':'+q.state).join(' ')]},kind);
console.log('lunch',await until('lunch'));await shot('g1',-14.6,7.6,5);
console.log('meet',await until('meet'));await shot('g2',-5.9,-10.8,4.6);
await p.evaluate(()=>ST(80));await shot('g3',-5.9,-10.8,4.6);
console.log(await p.evaluate(()=>{const seen={};let done=0,prev=null,stuck=0,same=0;for(let i=0;i<30000;i++){ST(1);if(GT.kind!=prev){if(prev)seen[prev]=(seen[prev]||0)+1;prev=GT.kind;same=0}else if(GT.kind&&++same>stuck)stuck=same}return{events:seen,longestSec:stuck*.05}}),errs);await b.close();fs.unlinkSync('/home/claude/room/keepm.html')})();
