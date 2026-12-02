import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:900,height:520}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(URL);await p.waitForTimeout(2500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(2500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(500);
const spots=JSON.parse(process.argv[2]);let i=0;
for(const [x,z,yaw,pitch] of spots){const info=await p.evaluate(([x,z,yaw,pitch])=>{const H=window.__honk;H.G.time=14;H.goose.pos.set(x,0,z);H.goose.h=yaw+Math.PI;H.step(30,1/30);H.cam.yaw=0;H.cam.pitch=pitch;H.step(3,1/30);return H.renderer.info.render.calls;},[x,z,yaw,pitch]);await p.waitForTimeout(1300);await p.screenshot({path:`st${i}.png`});console.log(i,info);i++;}
console.log(errs.join('\n'));await b.close();
