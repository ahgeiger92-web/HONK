// Main street: strip mall shops, tavern (darts, bar fight), casino (slots, blackjack), mod shop, food carts, comedy club, owner quests + couriers.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.slice(0,110)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{const H=window.__honk;H.step(5,1/60);H.SAVE.cash=2000;});
const W=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<8;i++){const r=await ev((i)=>{const H=window.__honk,G=H.G,g=H.goose;const I=[...H.MALL,H.TAVERN,H.CASINO][i];G.time=(I.hours[1]+2)%24;g.pos.set(I.door.x+(I===H.TAVERN?.3:0),0,I.door.z+(I===H.TAVERN?0:.3));H.step(2,1/60);const closed=H.bizPrompt();G.time=I.hours[0]+.5;H.step(2,1/60);return I.name+' | closed prompt: '+closed;},i);await W(700);
 console.log(r+' | entered: '+await ev(()=>{const H=window.__honk;H.step(2,1/60);const I=H.INSIDE_();return I&&I.id;}));await ev(()=>{window.__honk.G.cut=0;window.__honk.exitInterior();});await W(700);await ev(()=>window.__honk.step(60,1/60));}
// talk to Bernadette, accept the courier, carry cake to Murphy
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{
 G.time=10;H.enterInteriorNow(H.BAKERY);st(2);const bern=H.BIZOWN.find(o=>o.id==='bern');g.pos.set(bern.pos.x,0,bern.pos.z+1.5);st(2);out.push('prompt: '+H.bizPrompt());H.bizTalkAny();}catch(e){out.push('ERR '+e.message);}return out.join('\n');}));
console.log('bern:',await dlg());
await ev(()=>{const H=window.__honk;const opts=[...document.querySelectorAll('#pdopts button')];H.dlgPick(opts.length-1);H.step(3,1/60);});await p.waitForTimeout(200);console.log('jobs:',await dlg());
await ev(()=>{window.__honk.dlgPick(1);});await p.waitForTimeout(400);
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{st(3);
 const cake=H.OBJS.find(o=>o.name==='Bernadette’s rum cake');out.push('cake spawned '+!!cake+' quest '+H.qState(H.QUESTS.find(q=>q.id==='bz_b1')));
 G.time=12;H.enterInteriorNow(H.TAVERN);st(2);const m=H.BIZOWN.find(o=>o.id==='murphy');g.pos.set(m.pos.x,0,m.pos.z+1.6);cake.pos.copy(g.pos);g.holding=cake;cake.heldBy=g;st(1);out.push('murphy prompt: '+H.bizPrompt());H.bizTalkAny();out.push('after delivery: '+H.qState(H.QUESTS.find(q=>q.id==='bz_b1')));
 }catch(e){out.push('ERR '+e.message+e.stack);}return out.join('\n');}));
await ev(()=>window.__honk.dlgPick(1));
// darts: wait for the reticle near center and throw
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{
 H.dartsStart();g.crouch=true;let k=0;while(H.DARTS.on&&k<6000){st(1);k++;if(Math.hypot(H.DARTS.x,H.DARTS.y)<.05)H.dartThrow();}out.push(`darts: ${H.DARTS.tot} pts in ${k} frames, quest m2 ${H.qState(H.QUESTS.find(q=>q.id==='bz_m2'))}`);g.crouch=false;
 // bar fight with Old Tom
 const P=H.TAVERN.pats[0];H.barFight(P);let t=0;const a=H.TAVERN.foe;while(H.TAVERN.foe&&t<60*40){st(1);t++;const f=a.pos;g.h=Math.atan2(f.x-g.pos.x,f.z-g.pos.z);if(t%20===0)H.peck();}
 out.push(`bar fight: foe left ${!!H.TAVERN.foe} hp ${a.fight?a.fight.hp:'-'} after ${(t/60).toFixed(1)} s; cash ${H.SAVE.cash}`);
 }catch(e){out.push('ERR '+e.message+e.stack);}return out.join('\n');}));
// casino
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{G.time=22;H.enterInteriorNow(H.CASINO);st(2);const s0=H.CASINO.slots[0];g.pos.set(s0.x,0,s0.z);st(1);out.push('slot prompt: '+H.bizPrompt());H.bizTalkAny();}catch(e){out.push('ERR '+e.message);}return out.join('\n');}));
console.log('slots:',await dlg());
await ev(()=>{window.__honk.dlgPick(2);window.__honk.bjDeal(10);});console.log('blackjack:',await dlg());await ev(()=>window.__honk.dlgPick(2));await p.waitForTimeout(300);console.log('blackjack end:',await dlg());await ev(()=>window.__honk.dlgPick(2));await ev(()=>{window.__honk.G.cut=0;window.__honk.exitInterior();});await W(700);
// mod shop + carts + comedy
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{st(10);G.time=12;
 const c=H.PARKED.find(c=>c.parts&&!c.two);g.pos.copy(c.pos);H.enterCar(c);st(2);c.pos.set(74,0,67);c.hd=Math.PI;c.sp=0;st(3);out.push('mod prompt: '+H.bizPrompt());}catch(e){out.push('ERR '+e.message);}return out.join('\n');}));
console.log('mod:',await dlg());
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{const c=H.DRV.car;const p0=c.perf||1;H.dlgPick(1+[...document.querySelectorAll('#pdopts button')].findIndex(b=>b.textContent.slice(1).startsWith('Engine')));out.push(`engine: perf ${p0.toFixed(2)} -> ${c.perf.toFixed(2)} stage ${c.stage}`);H.exitCar();st(5);
 const C=H.CARTS[0];g.pos.set(C.cx+1,0,C.cz);st(2);out.push('cart prompt: '+H.bizPrompt());for(let i=0;i<3;i++){g.h=Math.atan2(C.cx-g.pos.x,C.cz-g.pos.z);H.peck();st(25);}out.push('cart down '+(C.down>0)+' food spilled '+H.OBJS.filter(o=>o.kind==='burrito'&&!o.gone).length);
 G.time=20;H.INSIDE_()||H.enterInteriorNow(H.COMEDY);st(2);H.cmStart();let k=0;while(H.COMIC().on&&k<60*30){st(1);k++;const m=H.COMIC();if(m.ph==='beat'&&m.hit===null&&(1-m.t/1.6)>m.w0+.08)H.cmHonk();}out.push(`comedy: ${H.SAVE.shops.cmBest}/5 in ${(k/60).toFixed(1)} s`);
 }catch(e){out.push('ERR '+e.message+e.stack);}return out.join('\n');}));
await ev(()=>{window.__honk.G.cut=0;window.__honk.exitInterior();});await W(700);
await ev(()=>{for(const id of ['tut','banner','hint'])document.getElementById(id)?.classList.add('hidden');const H=window.__honk;H.goose.pos.set(36,0,76);H.goose.h=Math.PI;H.step(20,1/60);});await new Promise(r=>setTimeout(r,800));await p.screenshot({path:'strip.png'});
console.log(errs.join('\n')||'no errors');await b.close();
