// Sal's false alarms: peck a pull station, the fire truck comes, finds nothing, Sal reacts.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
for(const k of [0,1]){
 console.log(await ev((k)=>{const H=window.__honk,g=H.goose,G=H.G;H.step(5,1/60);G.alarmCD=0;const P=H.PULLS[k];g.pos.set(P.x,0,P.z+.9);g.h=Math.PI;H.step(5,1/60);const d=Math.hypot(g.pos.x-P.x,g.pos.z-P.z).toFixed(2);const pr=H.alarmPrompt();H.peck();return `pull ${k}: goose ${d} m from it, prompt ${pr}`;},k));
 await W(2500);
 console.log(await ev(()=>{const H=window.__honk;const r=H.RESP.find(r=>r.kind==='fire'&&r.fake);return 'truck '+!!r+(r?' at '+r.car.pos.x.toFixed(0)+','+r.car.pos.z.toFixed(0):'');}));
 const said=[];
 for(let i=0;i<60;i++){const s=await ev(()=>{const H=window.__honk;H.step(60,1/60);const r=H.RESP.find(r=>r.kind==='fire'&&(r.fake||r.salSaid));const sal=H.NPCS.find(n=>n.id==='sal');const out=[];for(const e of [sal,...(r?r.crew:[])])if(e&&e.bub&&e.bubbleT>0)out.push(e.name+': '+e.bub.lastChild.textContent);return {r:r?{fs:r.fs,ft:(r.ft||0).toFixed(1),said:!!r.salSaid,state:r.state}:null,out};});
  for(const o of s.out)if(!said.includes(o))said.push(o);if(s.r&&s.r.said){await W(1200);}if(said.filter(x=>x.startsWith('Sal')).length>=3)break;await W(250);}
 console.log(said.join('\n'));console.log(await ev(()=>{const H=window.__honk;return H.RESP.filter(r=>r.kind==='fire').map(r=>`fake ${!!r.fake} fs ${r.fs} ft ${(r.ft||0).toFixed(1)} said ${!!r.salSaid} state ${r.state} car ${r.car.pos.x.toFixed(0)},${r.car.pos.z.toFixed(0)} stuck ${(r.car.stuckN||0).toFixed(1)} crew0 ${r.crew[0].inCar}`).join(' | ');}));
 console.log(await ev(()=>{const H=window.__honk;return 'alarms today '+H.SAVE.alarmN+' all-time '+H.SAVE.alarmsAll;}));
 await ev(()=>{const H=window.__honk;for(let i=0;i<20;i++)H.step(60,1/60);});}
console.log(errs.join('\n')||'no errors');await b.close();
