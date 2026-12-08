import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(3000);
const hide=()=>p.evaluate(()=>{for(const id of ['hud','tut','banner','hint','toasts'])document.getElementById(id)?.classList.add('hidden');document.querySelectorAll('.toast').forEach(e=>e.remove());});
// line-up of all eight next to the player for a portrait
await p.evaluate(()=>{const H=window.__honk,g=H.goose;g.pos.set(-100,0,-139.3);g.h=Math.PI;H.G.time=13;for(const w of H.FLOCK.wild)w.pos.set(-140,0,-140);H.CREWG.forEach((C,i)=>{const a=H.CREWID[C.id];a.home.set(-103.85+i*1.1,0,-142);a.pos.copy(a.home);a.rot=0;a.face=1;a.wp={x:a.home.x,z:a.home.z};a.wt=99;});H.step(240,1/60);H.goose.mesh&&(H.goose.mesh.visible=false);for(const n of H.NPCS)if(Math.hypot(n.pos.x+100,n.pos.z+142)<14)n.h.g.visible=false;window.__honkCam={p:[-99.9,1.1,-136.6],l:[-99.9,.6,-142]};H.step(2,1/60);});
await hide();await p.waitForTimeout(800);await p.screenshot({path:'crew_line.png'});
await p.evaluate(()=>{window.__honkCam=null;});
console.log(await p.evaluate(()=>{const H=window.__honk,g=H.goose,a=H.CREWID.cr_thimble;a.home.set(22,0,51);a.pos.copy(a.home);g.pos.set(22,0,52.2);H.step(10,1/60);H.giverTalk(a);let t=document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.slice(0,90);H.closeDlg();H.giverTalk(a);t+=' || '+document.getElementById('pdtext').textContent.slice(0,90)+' opts '+[...document.querySelectorAll('#pdopts button,#dlgopts button,.dlgopt')].map(b=>b.textContent).join('/');return t;}));
console.log(await p.evaluate(()=>{const H=window.__honk;H.crewJoin('cr_thimble');H.crewJoin('cr_brick');H.step(60,1/60);H.crewRoster();return document.getElementById('pdtext').textContent.slice(0,300);}));
console.log(errs.join('\n')||'no errors');await b.close();
