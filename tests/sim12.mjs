import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(2500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(2500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,K=H.keys,out=[];const st=n=>H.step(n,1/30);const log=m=>out.push(m);const S=H.SAVE_();const dlg=()=>document.getElementById('pdtext').textContent.slice(0,90)+' | opts '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent.slice(0,40)).join(' / ');
 try{st(5);log('bread '+S.bread+' loaves '+H.LOAVES.length+' wild '+H.WILD.length+' quests '+H.QUESTS.length);
 // pick a loaf
 const L=H.LOAVES[0];g.pos.set(L.x,0,L.z);st(3);log('after loaf bread '+S.bread);
 // quest: pistachio tip cans
 const pi=H.WILDID.pistachio;g.pos.set(pi.pos.x+1.2,0,pi.pos.z);st(1);H.townTalk();log('pist dlg: '+dlg());H.dlgPick(1);log('q p1 '+JSON.stringify(S.q.p1));
 for(const o of H.OBJS.filter(o=>o.kind==='trashcan').slice(0,4)){g.pos.set(o.pos.x+1,0,o.pos.z);st(1);H.tipCan(o,0);}st(2);log('q p1 after '+JSON.stringify(S.q.p1));
 g.pos.set(pi.pos.x+1.2,0,pi.pos.z);st(1);H.townTalk();log('turn in dlg: '+dlg());H.dlgPick(1);log('q p1 '+JSON.stringify(S.q.p1)+' bread '+S.bread);
 // break into the Hendersons
 const I=H.INT.hendersons;g.pos.set(I.win.x,0,I.win.z+.8);g.h=Math.PI;st(1);for(let i=0;i<3;i++)H.peckWindow();log('broken '+I.broken+' menace '+H.G.menace.toFixed(0));
 H.enterInteriorNow(I,'win');st(5);log('inside '+H.G.inside+' goose '+g.pos.x.toFixed(1)+','+g.pos.z.toFixed(1)+' home '+I.home.state);
 const tv=I.objs.find(o=>o.kind==='tv');g.pos.set(tv.pos.x,0,tv.pos.z+.9);g.h=Math.PI;st(2);H.grabDrop();log('holding '+(g.holding&&g.holding.name));
 // walk out the exit
 g.pos.set(I.exit.x,0,I.exit.z);st(2);log('after exit call inside '+H.G.inside);H.exitInterior();
 // force (setTimeout-based) exit manually
 H.G.cut=0;
 // enter pawn and sell
 H.enterInteriorNow(H.INT.pawn,'door');st(2);const vic=H.INT.pawn;g.pos.set(vic.X(0),0,vic.Z(-1.2));st(1);log('in pawn holding '+(g.holding&&g.holding.name));H.vicTalk();log('vic: '+dlg());H.dlgPick(1);log('bread after sale '+S.bread);
 // Gerald
 g.pos.set(vic.X(-3.6),0,vic.Z(1.2));st(1);H.townTalk();log('gerald: '+dlg());H.closeDlg();
 // threads
 S.bread+=500;H.enterInteriorNow(H.INT.threads,'door');const T=H.INT.threads;g.pos.set(T.X(2.5),0,T.Z(2.4));st(1);H.townTalk();log('paulette: '+dlg());H.dlgPick(2);log('equip '+JSON.stringify(S.equip)+' bread '+S.bread);
 // nest upgrade with Bev
 H.G.cut=0;H.exitInterior();const bev=H.WILDID.bev;g.pos.set(bev.pos.x+1.2,0,bev.pos.z);st(1);H.townTalk();log('bev: '+dlg());H.closeDlg();H.nestShop(bev);H.dlgPick(1);log('nest '+S.nest+' bread '+S.bread);
 // driving & drift
 const car=H.PARKED.find(c=>c.type==='sedan');g.pos.set(car.pos.x+1.5,0,car.pos.z);st(1);H.stealPress();const c=H.DRV.car;c.pos.set(-150,0,-60);c.hd=0;c.vel=null;K.KeyW=true;st(90);log('car vf '+c.sp.toFixed(1)+' vel '+c.vel.length().toFixed(1));K.Space=true;K.KeyA=true;st(30);log('drifting driftT '+(c.driftT||0).toFixed(2)+' sp '+c.sp.toFixed(1)+' vel '+c.vel.length().toFixed(1));K.Space=false;K.KeyA=false;st(45);K.KeyW=false;log('after drift bread '+S.bread+' menace '+H.G.menace.toFixed(0));
 // lawyer
 log('hearing: '+H.lionelHearing(18).text.slice(0,140));
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);console.log(errs.join('\n'));await p.screenshot({path:'s12.png'});await b.close();
