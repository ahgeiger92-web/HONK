import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(2500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(2500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,out=[];const st=n=>H.step(n,1/30);const log=m=>out.push(m);const L=()=>{const P=H.G.prison;return P?`t=${H.G.time.toFixed(2)} per=${P.period} served=${P.served.toFixed(2)}/${P.sentence} bread=${P.bread} area=${H.pArea(g.pos.x-1000,g.pos.z)} g=${(g.pos.x-1000).toFixed(1)},${g.pos.z.toFixed(1)}`:'town';};
 try{st(5);H.G.menace=140;st(2);log('lvl '+H.G.level);H.G.time=12.9;
 let t=performance.now();H.enterPrisonNow('busted');log('built ms '+(performance.now()-t).toFixed(0)+' actors '+H.PR.actors.length+' '+L()+' equip '+JSON.stringify(H.SAVE.equip));
 st(30);log(L());
 // everyone heads to the yard
 st(30*25);{const c={};for(const a of H.PR.inmates){const ar=H.pArea(a.pos.x-1000,a.pos.z);c[ar]=(c[ar]||0)+1;}log('after 25s areas '+JSON.stringify(c));const stuck=H.PR.inmates.filter(a=>a.path.length).map(a=>a.name+'@'+(a.pos.x-1000).toFixed(0)+','+a.pos.z.toFixed(0)+'->'+a.path[0]);log('still walking '+stuck.join(' | '));}
 // teleport near weasel & talk
 const w=H.PR.weasel;w.path=[];w.wait=99;w.pos.set(1000-20,0,-20);g.pos.set(1000-21.2,0,-20);st(1);log('weasel at '+(w.pos.x-1000).toFixed(1)+','+w.pos.z.toFixed(1)+' path '+w.path.length);
 H.prisonTalk();log('dlg '+H.G.dlg+' text '+document.getElementById('pdtext').textContent.slice(0,60)+' opts '+document.querySelectorAll('#pdopts button').length);
 H.G.prison.bread=20;H.dlgPick(1);log('bought spoon '+H.G.prison.inv.spoon+' bread '+H.G.prison.bread);
 // dig
 const c=H.MYCELL;g.pos.set(1000+c.x+.9,0,-45.0);g.h=Math.PI;st(1);for(let i=0;i<41;i++){H.prisonPeck();}log('dig '+H.G.prison.dig+' '+L());
 H.prisonPeck();st(30);log('after tunnel '+L()+' escape '+JSON.stringify(H.G.prison.escape));
 // run to the woods
 g.pos.set(g.pos.x,0,-80);st(5);log('after run prison '+!!H.G.prison+' '+L()+' done '+H.SAVE.done.filter(x=>['shawshank','timeserved','ganged','standup'].includes(x)));
 // escape triggers leavePrison via setTimeout; call now directly
 if(H.G.prison){H.leavePrisonNow('escape');}log('town: '+(H.G.prison?'still prison':'free')+' goose '+g.pos.x.toFixed(0)+','+g.pos.z.toFixed(0)+' menace '+H.G.menace.toFixed(0)+' equip '+JSON.stringify(H.SAVE.equip)+' done '+H.SAVE.done.slice(-3));
 st(30);log('town step ok lvl '+H.G.level);
 // second visit: release by time
 H.G.time=21.4;H.enterPrisonNow('animal');st(60);log('lockdown? '+L()+' mydoor '+H.MYCELL.door.open.toFixed(2));
 H.G.prison.served=H.G.prison.sentence-.01;st(30);log('release pending '+H.G.prison?.leaving);if(H.G.prison)H.leavePrisonNow('release');log('released '+(!H.G.prison)+' goose '+g.pos.x.toFixed(0)+','+g.pos.z.toFixed(0)+' done '+H.SAVE.done.slice(-2));
 // third visit: laundry truck
 H.G.time=9.0;H.enterPrisonNow('busted');st(5);const B=H.PR.PR||H.PR;g.pos.set(1000+46+1,0,-27.5);st(1);H.prisonV();log('inBin '+H.G.prison.inBin);
 for(let i=0;i<40;i++){st(60);if(!H.G.prison||H.G.prison.leaving)break;}log('truck '+H.PR.truck.state+' took '+H.PR.truck.took+' leaving '+(H.G.prison&&H.G.prison.leaving)+' '+L()+' truck at '+(H.PR.truck.pos.x-1000).toFixed(0)+','+H.PR.truck.pos.z.toFixed(0));
 if(H.G.prison)H.leavePrisonNow('escape');
 // gang favor: squirrels acorns
 H.G.time=13.5;H.enterPrisonNow('busted');st(5);const nut=H.GANGS.squirrels.leader;let got=0;for(const o of H.PR.acorns){if(o.gone)continue;g.pos.set(o.pos.x,0,o.pos.z+.6);g.h=Math.PI;st(1);H.grabDrop();if(g.holding&&g.holding.kind==='acorn'){g.pos.set(nut.pos.x+1.2,0,nut.pos.z);st(1);H.prisonTalk();H.dlgPick(1);got++;}if(got>=3)break;}
 log('acorns delivered '+got+' favor '+H.G.prison.favor.squirrels);g.pos.set(nut.pos.x+1.2,0,nut.pos.z);st(1);H.prisonTalk();log('dlg: '+document.getElementById('pdtext').textContent.slice(0,40));H.dlgPick(1);log('gang '+H.G.prison.gang+' equip '+JSON.stringify(H.SAVE.equip));
 // guard catches goose in no-man's land
 g.pos.set(1000+50,0,30);st(90);log('nomans: '+L()+' strikes '+H.G.prison.strikes+' alarm '+H.G.prison.alarm.toFixed(1));
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);console.log(errs.join('\n'));await p.screenshot({path:'p_end.png'});await b.close();
