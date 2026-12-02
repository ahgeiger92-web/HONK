import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const hide=()=>p.evaluate(()=>{for(const id of ['hud','tut','banner','hint'])document.getElementById(id)?.classList.add('hidden');});
await p.evaluate(()=>{const H=window.__honk,g=H.goose;H.G.time=10;g.pos.set(132,0,-45);g.h=Math.PI;H.cam.yaw=0;H.cam.pitch=.12;H.step(40,1/60);});await hide();await p.waitForTimeout(800);await p.screenshot({path:'ch_out.png'});
await p.evaluate(()=>{const H=window.__honk,g=H.goose;g.pos.set(132,0,-54.6);for(let i=0;i<10;i++)H.step(1,1/60);});await p.waitForTimeout(7000);
console.log(await p.evaluate(()=>{const H=window.__honk;H.step(40,1/60);const I=H.INSIDE_();return 'inside '+(I&&I.id);}));
await p.evaluate(()=>{const H=window.__honk,g=H.goose;g.pos.set(H.CLERK.pos.x,0,H.CLERK.pos.z+1.8);g.h=Math.PI;H.cam.yaw=0;H.cam.pitch=.25;H.step(20,1/60);H.townTalk();});
console.log(await p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.slice(0,80)));
await p.evaluate(()=>window.__honk.closeDlg());await hide();await p.waitForTimeout(800);await p.screenshot({path:'ch_in.png'});
// market floor
await p.evaluate(()=>{const H=window.__honk,g=H.goose;H.exitInterior();});await p.waitForTimeout(5000);
await p.evaluate(()=>{const H=window.__honk,g=H.goose;g.pos.set(19,0,47);g.h=Math.PI;H.cam.pitch=.3;H.step(30,1/60);});await hide();await p.waitForTimeout(800);await p.screenshot({path:'market.png'});
console.log(errs.join('\n')||'no errors');await b.close();
