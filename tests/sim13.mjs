import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:580}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(2500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(2500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,K=H.keys,out=[];const st=n=>H.step(n,1/30);const log=m=>out.push(m);const S=H.SAVE_();const L=H.LF;const dlg=()=>document.getElementById('pdtext').textContent.slice(0,110)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent.slice(0,34)).join(' / ');
 try{st(5);S.bread=2000;
 log('needs '+JSON.stringify(L)+' vibe '+H.calcVibe()+' mood '+H.moodVal().toFixed(0));
 // hunger drains, effects
 L.hunger=10;L.energy=8;L.hyg=20;st(60);log('low: mood '+H.moodVal().toFixed(0)+' hud '+document.getElementById('moodl').textContent+' / '+document.getElementById('vibel').textContent);
 // eat
 const food=H.OBJS.find(o=>o.food&&!o.gone);g.pos.set(food.pos.x,0,food.pos.z+.7);g.h=Math.PI;st(1);H.grabDrop();H.eat();log('ate '+(food.name)+' hunger '+L.hunger.toFixed(0));
 L.hunger=80;L.energy=80;L.hyg=80;
 // outfits
 S.equip={tuxedo:true,tophat:true};H.applyLook();st(1);log('vibe formal: '+H.calcVibe());S.equip={};H.applyLook();st(1);log('vibe naked: '+H.calcVibe());
 // pawn refuses naked
 g.pos.set(H.INT.pawn.door.x,0,H.INT.pawn.door.z);st(3);log('naked at pawn door, inside='+H.G.inside);
 // bench + pigeons
 const bspot=H.BENCHSPOTS[0];g.pos.set(bspot.x+1,0,bspot.z);st(1);H.lifeSit();st(2);log('bench sit '+g.sit+' y '+g.pos.y.toFixed(2));const b0=S.bread,h0=L.hunger;for(let i=0;i<12;i++){H.tossCrumb();st(10);}log('crumbs bread '+(b0-S.bread)+' hunger -'+(h0-L.hunger).toFixed(0)+' pigeons on '+H.PIG.filter(p=>p.on).length+' zen '+(H.BUFF.zen||0).toFixed(0));H.lifeSit();st(2);
 // catalog: washer, pillows, table, roomba, tv, coffee
 for(const id of ['washer','pillows','table','roomba','tv','coffee','speaker','portrait','sign','comforter'])H.buyFurn(id);st(30);log('furn '+S.furn.join(','));H.closeDlg();
 // laundry
 S.equip={tuxedo:true,tophat:true};S.dirt.tuxedo=120;H.applyLook();log('tux EQ while filthy: '+H.EQ('tuxedo'));const fr=H.OBJS.find(o=>o.kind==='frisbee');g.holding=fr;fr.heldBy=g;H.startWash();log('washing '+H.WASH.state+' equip '+JSON.stringify(S.equip));st(30*42);log('wash done: '+dlg());log('equip after '+JSON.stringify(S.equip)+' dirt '+Math.round(S.dirt.tuxedo)+' shrunk '+JSON.stringify(S.shrunk)+' pinked '+JSON.stringify(S.pinked));H.closeDlg();
 // mail
 H.newMorning();log('mail '+S.mail.map(m=>m.k).join(','));g.pos.set(H.MAILBOX.x+1,0,H.MAILBOX.z);st(1);H.lifeTalk();log('mailbox: '+dlg());H.closeDlg();H.mailRead();log('letter: '+dlg());H.dlgPick(2);st(1);log('then: '+dlg());H.closeDlg();
 // party
 g.pos.set(-18.3-6.5+1.5,0,2-1.5);st(1);H.hostParty();st(30*10);log('party t '+H.PARTY.t.toFixed(0));st(30*40);log('party over buff '+(H.BUFF.party||0).toFixed(0));
 // job
 H.startShift();for(let i=0;i<50*30;i+=15){st(15);H.shiftServe();}log('shift served '+H.SHIFT.served+' on '+H.SHIFT.on+' '+dlg());H.closeDlg();
 // gym
 H.gymStart();for(let i=0;i<20;i++){H.keys.Space=false;window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));st(10);}st(60);log('gym: '+dlg());H.closeDlg();
 // therapy & spa
 H.therapyDlg();H.dlgPick(1);st(5);log('therapy: '+dlg());H.closeDlg();H.spaDlg();H.dlgPick(1);log('spa bread '+S.bread);
 // city hall taxes
 S.duty=[{k:'tax'}];H.cityHallTalk();log('tax: '+dlg());H.closeDlg();
 // fuel
 const car=H.PARKED.find(c=>c.type==='sedan');g.pos.set(car.pos.x+1.5,0,car.pos.z);st(1);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());const c=H.DRV.car;c.fuel=3;c.pos.set(-60,0,30);c.hd=0;c.vel=null;K.KeyW=true;st(150);K.KeyW=false;log('fuel '+c.fuel.toFixed(1)+' sp '+c.sp.toFixed(1));
 c.pos.set(104,0,-95);c.vel.set(0,0,0);c.sp=0;st(60);log('refuel '+c.fuel.toFixed(0)+' bread '+S.bread);
 log('lifep ok '+(()=>{H.renderLifeTab&&0;return 1;})());
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);console.log(errs.slice(0,6).join('\n'));await b.close();
