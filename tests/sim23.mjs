// Jail break: tunnel out, perimeter guards, searchlight lock, beam to the woods; then "on the run" in town.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
await p.evaluate(()=>{const H=window.__honk;H.step(5,1/60);H.enterPrisonNow('busted');H.closeDlg();H.step(10,1/60);H.G.time=23;H.step(5,1/60);H.tunnelOut();});await wait(6000);
console.log(await p.evaluate(()=>{const H=window.__honk,G=H.G,P=G.prison,g=H.goose,out=[];const st=n=>H.step(n,1/60);st(5);
 out.push('escape '+JSON.stringify(P.escape)+' goose local '+(g.pos.x-H.PX).toFixed(0)+','+(g.pos.z-H.PZ).toFixed(0)+' status: '+document.getElementById('status').textContent);
 const per=H.PR.guards.filter(a=>a.perim);out.push('perimeter guards '+per.length+': '+per.map(a=>a.name+' at '+(a.pos.x-H.PX).toFixed(0)+','+(a.pos.z-H.PZ).toFixed(0)).join(' / '));
 // searchlight finds us
 let s=null;for(let i=0;i<600&&!s;i++){st(1);s=H.PR.search.find(q=>q.lock>0)||null;if(!s){const q=H.PR.search.reduce((a,b)=>Math.hypot(a.x-(g.pos.x-H.PX),a.z-(g.pos.z-H.PZ))<Math.hypot(b.x-(g.pos.x-H.PX),b.z-(g.pos.z-H.PZ))?a:b);g.pos.set(H.PX+q.x,0,H.PZ+Math.min(q.z,-53));}}s=s||H.PR.search[0];out.push('waited for a searchlight sweep');out.push('alarm '+P.alarm.toFixed(1)+' light locked '+(s.lock>0)+' guards chasing '+per.filter(a=>a.state==='chase').length);
 const d0=Math.min(...per.map(a=>a.pos.distanceTo(g.pos)));st(180);const d1=Math.min(...per.map(a=>a.pos.distanceTo(g.pos)));out.push(`closest perimeter guard: ${d0.toFixed(0)} m → ${d1.toFixed(0)} m after 3 s (light still on goose ${Math.hypot(s.x-(g.pos.x-H.PX),s.z-(g.pos.z-H.PZ)).toFixed(1)} m)`);
 return out.join('\n');}));
// run north to the woods
await p.evaluate(()=>{const H=window.__honk,g=H.goose;for(const a of H.PR.guards)a.state='idle';H.G.prison.alarm=0;g.pos.set(g.pos.x,0,H.PZ-75);H.step(3,1/60);g.pos.z=H.PZ-78;H.step(3,1/60);});await wait(9000);
console.log(await p.evaluate(()=>{const H=window.__honk,G=H.G;H.step(5,1/60);return 'after the woods: prison '+!!G.prison+' menace '+G.menace.toFixed(0)+' jumpsuit '+!!H.SAVE.equip.jumpsuit+' fugitive '+JSON.stringify(H.SAVE.fugitive);}));
await p.evaluate(()=>{const H=window.__honk;H.renderQuestTab();});console.log('quest tab:',await p.evaluate(()=>document.getElementById('qlist').textContent.slice(0,330)));
console.log(await p.evaluate(()=>{const H=window.__honk,G=H.G;delete H.SAVE.equip.jumpsuit;H.applyLook();H.step(5,1/60);const a=JSON.stringify(H.SAVE.fugitive);const b0=H.SAVE.bread;G.menace=5;G.level=0;H.step(5,1/60);return 'after ditching: '+a+' → after lying low: fugitive '+JSON.stringify(H.SAVE.fugitive)+' bread '+b0+'→'+H.SAVE.bread;}));
console.log(errs.join('\n')||'no errors');await b.close();
