// The list: rebindable keys, magazine, bag weight + bread, witness-based menace, waypoints, footsteps, exploding cars.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
// keys: rebind Honk (Q) to J through the controls screen, then press J and Q in game
await p.evaluate(()=>{window.__seen=[];addEventListener('keydown',e=>window.__seen.push(e.code));document.getElementById('bKeys').click();});
await p.evaluate(()=>{const b=document.querySelector('#keylist [data-k="KeyQ"]');(b||{click(){}}).click();});
await p.evaluate(()=>{});const lbl0=await p.evaluate(()=>document.querySelector('#keylist [data-k="KeyQ"]')?.textContent);
await p.keyboard.press('j');await p.waitForTimeout(100);
const lbl=await p.evaluate(()=>document.querySelector('#keylist [data-k="KeyQ"]')?.textContent);
await p.evaluate(()=>{document.getElementById('keysp').classList.add('hidden');window.__seen=[];});
await p.keyboard.press('j');await p.keyboard.press('q');await p.waitForTimeout(100);
console.log('keys: row before "'+lbl0+'" after "'+lbl+'"; game saw',await p.evaluate(()=>JSON.stringify(window.__seen)),'stored',await p.evaluate(()=>JSON.parse(localStorage.getItem('honk-keys')).KeyQ));
await p.evaluate(()=>{localStorage.removeItem('honk-keys');});
await p.evaluate(()=>{const H=window.__honk;H.SAVE.cash=(H.SAVE.cash||0)+500;H.magazineOpen();});await p.waitForTimeout(300);
console.log('magazine:',await p.evaluate(()=>{const H=window.__honk,m=document.getElementById('mag');return 'open '+H.MAG.on+' visible '+(m&&getComputedStyle(m).display!=='none')+' dlg '+!!H.G.dlg;}));
await p.keyboard.press('d');await p.waitForTimeout(1200);
console.log(' after D: spread',await p.evaluate(()=>window.__honk.MAG.spread),'buy buttons',await p.evaluate(()=>document.querySelectorAll('#mag .buy').length));
const bid=await p.evaluate(()=>{const b=document.querySelector('#mag .buy');window.__c0=window.__honk.SAVE.cash;window.__fn=window.__honk.SAVE.furn.length;return b&&b.dataset.id;});
if(bid){await p.click(`#mag .buy[data-id="${bid}"]`);await p.waitForTimeout(1500);}
console.log(' bought',bid,await p.evaluate(()=>'cash '+window.__c0+' → '+window.__honk.SAVE.cash+', nest items '+window.__fn+' → '+window.__honk.SAVE.furn.length+'; msg "'+document.getElementById('magmsg')?.textContent+'"'));
await p.screenshot({path:'mag.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(300);console.log(' after Esc open',await p.evaluate(()=>window.__honk.MAG.on));
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,G=H.G,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 try{st(10);
 // bag
 const saw=H.OBJS.find(o=>o.kind==='chainsaw');const m0=H.bagMul();
 if(saw){saw.heldBy=g;g.holding=saw;saw.gone=false;const ok=H.invStash();log('chainsaw in bag: '+ok+' mass '+H.bagMass().toFixed(1)+' kg speed ×'+H.bagMul().toFixed(2)+' (was ×'+m0.toFixed(2)+')');}
 H.SAVE.bread=10;const hu=JSON.stringify(H.LF),b0=H.SAVE.bread;H.breadEat();log('bread meal: bread '+b0+'→'+H.SAVE.bread+'\n  LF before '+hu.slice(0,160)+'\n  LF after  '+JSON.stringify(H.LF).slice(0,160));
 // witnesses
 G.menace=0;G.level=0;g.pos.set(170,0,170);st(2);const w0=H.witnesses(g.pos);H.chaos(20,'Test crime',g.pos);const lone=G.menace;
 G.menace=0;const n=H.NPCS.find(m=>m.active!==false&&m.role!=='kid'&&m.role!=='animal'&&m.state==='route');g.pos.set(n.pos.x+2,0,n.pos.z);st(1);const w1=H.witnesses(g.pos);H.chaos(20,'Test crime',g.pos);
 log(`20-pt crime: nobody around (${w0} witnesses) → menace ${lone.toFixed(1)}; next to ${n.name} (${w1}) → ${G.menace.toFixed(1)}`);G.menace=0;
 // waypoint
 g.pos.set(0,0,-60);st(2);H.wpSet(80,90,'Test');st(5);log('waypoint on '+H.WP.on+', route '+H.WP.route.length+' points, '+Math.round(H.WP.len)+' m, hud: '+document.getElementById('wphud')?.textContent.slice(0,70));
 g.pos.set(80.5,0,90.5);st(30);log(' arrive → on '+H.WP.on);H.wpClear();
 // footsteps: walk forward 4 s
 g.pos.set(0,0,-60);g.h=0;H.STEP.n=0;H.keys.KeyW=true;let ss=[];for(let i=0;i<240;i++){st(1);if(i%60==0)ss.push(g.speed.toFixed(1)+'/'+[g.air,g.swim,g.sit,g.rag,!!H.DRV.car,G.started].map(Number).join(''));}log('walk samples '+ss.join(' '));H.keys.KeyW=false;const walkN=H.STEP.n;
 H.STEP.n=0;H.keys.KeyW=true;H.keys.ShiftLeft=true;for(let i=0;i<240;i++)st(1);H.keys.KeyW=false;H.keys.ShiftLeft=false;log('footsteps in 4 s: walking '+walkN+', running '+H.STEP.n+' (speed '+g.speed.toFixed(1)+')');
 // explosions: parked car, set on fire
 const pc=H.PARKED.filter(c=>c.parts&&!c.two)[0];H.ignite(pc.pos.x,pc.pos.z,1.1,pc,'car',true);let t=0;while(!pc.exploded&&t<20*60){st(1);t++;}log('parked burning car explodes after '+(t/60).toFixed(1)+' s, parts off '+pc.parts.filter(q=>q.off).length+'/'+pc.parts.length+', burnt '+!!pc.burnt);
 const pc2=H.PARKED.filter(c=>c.parts&&!c.two&&!c.burning&&!c.burnt)[3];H.ignite(pc2.pos.x,pc2.pos.z,1.1,pc2,'car',true);st(30);H.carDamage(pc2,pc2.pos.x+1,pc2.pos.z,12,3,0);H.carDamage(pc2,pc2.pos.x+1,pc2.pos.z,14,3,0);t=.5*60;while(!pc2.exploded&&t<20*60){st(1);t++;}log('burning car hit twice explodes after '+(t/60).toFixed(1)+' s');
 const pc3=H.PARKED.filter(c=>c.parts&&!c.two&&!c.burning&&!c.burnt)[6];H.ignite(pc3.pos.x,pc3.pos.z,1.1,pc3,'car',true);st(30);H.carDamage(pc3,pc3.pos.x+1,pc3.pos.z,30,6,0);t=30;while(!pc3.exploded&&t<20*60){st(1);t++;}log('burning car hit hard explodes after '+(t/60).toFixed(1)+' s');
 // driving a burning car fast
 const pc4=H.PARKED.filter(c=>c.parts&&!c.two&&!c.burning&&!c.burnt)[8];g.pos.copy(pc4.pos);H.enterCar(pc4);H.ignite(pc4.pos.x,pc4.pos.z,1.1,pc4,'car',true);H.keys.KeyW=true;t=0;while(!pc4.exploded&&t<20*60){st(1);t++;}H.keys.KeyW=false;log('driving a burning car: explodes after '+(t/60).toFixed(1)+' s, goose still driving '+!!H.DRV.car+', goose ragdolled '+!!g.rag);
 st(120);log('menace now '+G.menace.toFixed(0)+' level '+G.level);
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);console.log(errs.join('\n'));await b.close();
