// Performance benchmark: real Chrome (GPU), CPU throttling, fixed quality level, seeded random.
// Usage: node tools/bench.js [--qs "&noearly"] [--throttle 4] [--secs 10] [--q 0] [--w 1440 --h 900 --dpr 2] [--shots out/dir] [--dir site/dir]
// Needs playwright or playwright-core resolvable (e.g. NODE_PATH=/path/to/node_modules).
const http=require('http'),fs=require('fs'),path=require('path');
let pw;try{pw=require('playwright')}catch{pw=require('playwright-core')}
const A=process.argv.slice(2),arg=(k,d)=>{const i=A.indexOf('--'+k);return i<0?d:A[i+1]};
// defaults: MacBook Air 13" full-screen viewport, no throttling (the fanless GPU is the bottleneck there)
const DIR=path.resolve(arg('dir',path.join(__dirname,'..'))),THR=+arg('throttle',1),SECS=+arg('secs',10),Q=arg('q','0'),
W=+arg('w',1470),H=+arg('h',840),DPR=+arg('dpr',2),SHOTS=arg('shots',null),SIM=+arg('sim',0);
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{const f=path.join(DIR,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));
if(!f.startsWith(DIR)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
const b=await pw.chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal','--enable-unsafe-webgpu']});
const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:DPR});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text().slice(0,300))});
// seeded random so runs are comparable
await p.addInitScript(()=>{let s=12345;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}});
const t0=Date.now();await p.goto(`http://localhost:${port}/index.html?q=${Q}${arg('qs','')}`);
await p.waitForFunction(()=>window.ecornIsReady,null,{timeout:180000});const boot=(Date.now()-t0)/1000;
await p.evaluate(()=>{window.ecornCover=0;const w=document.getElementById('wr');if(w)w.remove()});
const gl=await p.evaluate(()=>{const g=window.ecornR.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'});
if(SIM)await p.evaluate(s=>window.sim(s),SIM);
await p.waitForTimeout(3000);
const cdp=await ctx.newCDPSession(p);if(THR>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:THR});
const res=await p.evaluate(secs=>new Promise(done=>{const R=window.ecornR,orig=R.render.bind(R);let rt=0,rn=0;
R.render=(s,c)=>{const a=performance.now();orig(s,c);rt+=performance.now()-a;rn++};
const d=[];let prev=0,end=performance.now()+secs*1000;(function f(ms){if(prev)d.push(ms-prev);prev=ms;if(ms<end)return requestAnimationFrame(f);
R.render=orig;d.sort((a,b)=>a-b);const i=R.info.render;let lights=0,meshes=0;window.ecornScene.traverse(o=>{if(o.isLight)lights++;if(o.isMesh)meshes++});
done({fps:+(d.length/secs).toFixed(1),medMs:+d[d.length>>1].toFixed(1),p95Ms:+d[Math.floor(d.length*.95)].toFixed(1),renderCpuMs:+(rt/Math.max(1,rn)).toFixed(2),calls:i.calls,tris:i.triangles,lights,meshes,pr:R.getPixelRatio()})})(performance.now())}),SECS);
if(THR>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
// GPU cost: median of render + gl.finish (blocks until the GPU is done)
res.gpuMs=await p.evaluate(()=>{const R=window.ecornR,S=window.ecornScene,C=window.ecornC,g=R.getContext(),one=()=>{const a=performance.now();R.render(S,C);g.finish();return performance.now()-a};
for(let i=0;i<5;i++)one();const a=[];for(let i=0;i<30;i++)a.push(one());a.sort((x,y)=>x-y);return +a[15].toFixed(2)});
if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,'overview.png')});
for(const[n,x,z,k]of[['director',-15.3,-11,2.2],['development',3.5,-11,2.2],['gym',22.3,-11,2.2],['kitchen',-15,5,2],['openspace',4,4,1.6]]){
await p.evaluate(([x,z,k])=>window.look(x,z,k),[x,z,k]);await p.waitForTimeout(1200);await p.screenshot({path:path.join(SHOTS,n+'.png')})}}
console.log(JSON.stringify({gl,boot,throttle:THR,viewport:`${W}x${H}@${DPR}`,...res,errors:errs.slice(0,5)}));
await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
