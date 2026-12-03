// Fixes + saves: feathers, tiredness, fast-forward town, sleep (no auto-wake, sleep-in), mods, save/load/new/checkpoints.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
const ev=(f,a)=>p.evaluate(f,a);
console.log('title buttons:',await ev(()=>[...document.querySelectorAll('#menu .row button')].map(b=>b.textContent).join(' | ')));
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
await ev(()=>window.__honk.step(5,1/60));
// feathers: smoke puff uses its own colour, goose puff is scaled down
console.log(await ev(()=>{const H=window.__honk;for(const f of H.FEATH)f.t=0;H.puff({x:0,y:0,z:0},6,0x555555);const grey=H.FEATH.filter(f=>f.t>0).map(f=>f.m.material.color.getHexString());for(const f of H.FEATH)f.t=0;H.puff({x:0,y:0,z:0},6);const n=H.FEATH.filter(f=>f.t>0).length;
 const before=H.FALLF.length;H.hurtGoose(5,'other');const a=H.FALLF.length;H.hurtGoose(30,'car');const c=H.FALLF.length;H.hurtGoose(30,'car');const d=H.FALLF.length;
 return `smoke colour ${grey[0]} x${grey.length}; goose puff 6 -> ${n}; dropped feathers: small hit +${a-before}, big hit +${c-a}, again within 20s +${d-c}`;}));
// tiredness
console.log(await ev(()=>{const H=window.__honk;H.LF.energy=5;H.LF.hunger=80;const m1=H.lifeSpeedMul();const e0=H.LF.energy;H.LF.energy=100;
 const before=H.LF.energy;H.setSpeed(1);H.step(600,1/60);const drop=before-H.LF.energy;H.SAVE.mods={tiredSlow:0};H.LF.energy=5;const m0=H.lifeSpeedMul();H.SAVE.mods={tiredSlow:2};const m2=H.lifeSpeedMul();H.SAVE.mods={};H.LF.energy=80;
 return `speed mul at energy 5: normal ${m1.toFixed(2)}, off ${m0.toFixed(2)}, brutal ${m2.toFixed(2)}; energy used in 10 s: ${drop.toFixed(3)} (per game hour ${(drop/(10/120)).toFixed(2)})`;}));
// fast forward moves the town
console.log(await ev(()=>{const H=window.__honk;const ns=H.NPCS.filter(n=>n.active!==false).slice(0,12);const p0=ns.map(n=>n.pos.clone());H.setSpeed(1);H.step(120,1/60);const d1=ns.reduce((s,n,i)=>s+n.pos.distanceTo(p0[i]),0);
 const p1=ns.map(n=>n.pos.clone());H.setSpeed(120);const wm=H.worldMul();H.step(120,1/60);const d2=ns.reduce((s,n,i)=>s+n.pos.distanceTo(p1[i]),0);H.setSpeed(1);
 return `worldMul at FF ${wm}; 12 people moved ${d1.toFixed(1)} m at 1x vs ${d2.toFixed(1)} m at fast-forward (2 s each)`;}));
// sleep: tired + grumpy, nothing wakes you; sleep-in bonus
console.log(await ev(()=>{const H=window.__honk,g=H.goose,N=H.NEST_();g.pos.set(N.x,0,N.z);g.speed=0;H.step(10,1/60);H.LF.energy=10;H.LF.hyg=5;H.LF.hunger=30;H.toggleSit();H.step(240,1/60);const slept=g.sleep;
 let woke=0;H.setSpeed(120);for(let i=0;i<30;i++){H.step(60,1/60);if(!g.sleep)woke++;}const e=H.LF.energy;
 H.step(60*6,1/60);H.setSpeed(1);const wasAsleep=g.sleep;H.keys.KeyW=true;H.step(10,1/60);H.keys.KeyW=false;H.step(5,1/60);
 return `asleep ${slept}; woke on its own ${woke}/30 checks; energy after ~30 game h ${e.toFixed(0)}; still asleep ${wasAsleep}; slept-in buff ${!!(H.BUFF.sleptin>0)} speed ${H.lifeSpeedMul().toFixed(2)}`;}));
console.log('sleep-in toast:',await ev(()=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes('Slept in'))||'(none)'));
// mods panel
console.log(await ev(()=>{const H=window.__honk;H.setPause(true);const m=document.getElementById('modsp');const r=m.querySelector('[data-mod="tiredSlow"]');r.value='0';r.dispatchEvent(new Event('input',{bubbles:true}));const v=H.modv('tiredSlow');const o=m.querySelector('[data-modo="tiredSlow"]').textContent;document.getElementById('bModsReset').click();
 return `mods panel: ${m.querySelectorAll('input').length} sliders; set tiredness ${v} (${o}); after reset ${H.modv('tiredSlow')}; pause buttons: ${[...document.querySelectorAll('#pause .row button')].filter(b=>b.style.display!=='none').map(b=>b.textContent).join(' | ')}`;}));
// save to slot 2 at a known place/time
const saved=await ev(()=>{const H=window.__honk,g=H.goose;H.setPause(false);g.pos.set(30,0,30);g.h=1;H.step(2,1/60);H.G.day=4;H.G.time=15.25;H.G.lastTime=15.25;H.SAVE.bread=77;H.setPause(true);document.getElementById('bSave').click();const b=document.querySelector('#slotsp [data-sv="1"]');b.click();
 const s=H.svSlots();return {where:s.manual[1].where,day:s.manual[1].day,x:g.pos.x,z:g.pos.z,desc:document.querySelector('#slotsp').textContent.slice(0,140)};});
console.log('saved:',JSON.stringify(saved));
// checkpoints: calm snapshot then trouble, then arrest
console.log(await ev(()=>{const H=window.__honk;H.setPause(false);document.getElementById('slotsp').classList.add('hidden');H.G.menace=0;H.step(60*25,1/60);H.G.menace=400;H.step(60,1/60);const a=H.svSlots().auto.map(s=>s.label);H.enterPrisonNow('test');H.step(30,1/60);const c=H.svSlots().auto.map(s=>s.label);return 'checkpoints after trouble: '+a.join(', ')+' | after arrest: '+c.join(', ');}));
await p.waitForTimeout(2500);
// load slot 2 from the pause menu while in jail
await ev(()=>{const H=window.__honk;H.SAVE.bread=1;H.setPause(true);document.getElementById('bLoad2').click();document.querySelector('#slotsp [data-ld="m1"]').click();document.getElementById('svYes').click();});
await p.waitForTimeout(6000);
console.log('after load:',await ev(()=>{const H=window.__honk,g=H.goose;return `started ${H.G.started} prison ${!!H.G.prison} day ${H.G.day} time ${H.G.time.toFixed(2)} pos ${g.pos.x.toFixed(1)},${g.pos.z.toFixed(1)} bread ${H.SAVE.bread}`;}));
console.log('load toast:',await ev(()=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes('Loaded'))||'(none)'));
// continue after a reload
await ev(()=>{const H=window.__honk;H.step(60*35,1/60);});await p.reload();await p.waitForTimeout(2500);
console.log('title buttons now:',await ev(()=>[...document.querySelectorAll('#menu .row button')].map(b=>b.textContent).join(' | ')));
await p.click('#bCont',{timeout:60000});await p.waitForTimeout(400);
console.log('continue:',await ev(()=>{const H=window.__honk,g=H.goose;return `day ${H.G.day} time ${H.G.time.toFixed(2)} pos ${g.pos.x.toFixed(1)},${g.pos.z.toFixed(1)} bread ${H.SAVE.bread}`;}));
// new game with confirm
await ev(()=>{const H=window.__honk;H.SAVE.mods={feathers:.1};H.persist();H.setPause(true);document.getElementById('bNew2').click();});
console.log('confirm:',await ev(()=>document.getElementById('slotsp').textContent.slice(0,120)));
await ev(()=>document.getElementById('svYes').click());await p.waitForTimeout(6000);
console.log('after new game:',await ev(()=>{const H=window.__honk;return `started ${H.G.started} day ${H.G.day} bread ${H.SAVE.bread|0} done ${H.SAVE.done.length} mods kept ${JSON.stringify(H.SAVE.mods)} saves kept ${H.svSlots().manual.filter(Boolean).length}`;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
