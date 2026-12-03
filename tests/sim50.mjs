// Special vehicle controls, mailbox collisions and the mods.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
const key=(c,down=true)=>ev(([c,d])=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c})),[c,down]);
await ev(()=>{const H=window.__honk;H.SAVE.tut=99;H.G.time=11;H.step(5,1/60);});
// 1. mailboxes are solid
console.log(await ev(()=>{const H=window.__honk,g=H.goose,h=H.HOUSES[0];const D=8,mx=h.x+h.face*4.3,mz=h.z+h.face*(D/2+5.5);g.pos.set(mx-2,0,mz);g.h=Math.PI/2;g.speed=0;H.keys.KeyW=true;H.step(120,1/60);H.keys.KeyW=false;
 const r1=`house mailbox at ${mx.toFixed(1)},${mz.toFixed(1)}: goose stopped at x ${g.pos.x.toFixed(2)} (passes if < ${(mx-.2).toFixed(2)} or went around: z ${g.pos.z.toFixed(2)})`;
 const M=H.MAILBOX;g.pos.set(M.x-2,0,M.z);g.h=Math.PI/2;H.keys.KeyW=true;H.step(120,1/60);H.keys.KeyW=false;return r1+` · nest mailbox x ${M.x.toFixed(1)}, goose x ${g.pos.x.toFixed(2)}`;}));
// helper: put a responder vehicle next to the goose and get in
const ride=async kind=>ev(k=>{const H=window.__honk,g=H.goose;const c=H.vehicleFor(k);const X={fire:10,police:-6,ambulance:26}[k];c.pos.set(X,0,46);c.hd=Math.PI/2;c.g.position.copy(c.pos);c.g.rotation.y=c.hd;c.dir={x:1,z:0};c.parked=true;H.PARKED.push(c);g.pos.set(X,0,46-(c.W/2+.7));H.step(2,1/60);H.stealPress();return H.DRV.car===c?`${k}: in`:`${k}: NOT IN`;},kind);
console.log(await ride('fire'));
await key('KeyR');console.log(await ev(()=>{const H=window.__honk,c=H.DRV.car;H.step(30,1/60);return `siren ${c.siren} hint: ${H.spHint(c).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ')}`;}));
console.log(await ev(()=>{const H=window.__honk,c=H.DRV.car;H.ignite(c.pos.x+9,c.pos.z,0,null,'grass',true);const f=H.FIRES[H.FIRES.length-1];const n=H.NPCS.find(n=>n.active!==false&&n.role!=='animal'&&n.role!=='kid'&&!n.sit);n.pos.set(c.pos.x+6,0,c.pos.z+.3);n.wetCD=0;n.state='walk';
 H.keys.KeyF=true;H.step(240,1/60);H.keys.KeyF=false;return `fire ${f?f.kind:'?'} out ${!H.FIRES.includes(f)||f.out} · ${n.name} wet ${n.wetCD>0} state ${n.state} · tank ${Math.round(c.water)}%`;}));
console.log(await ev(()=>{const H=window.__honk;H.exitCar();H.step(5,1/60);return 'out';}));
console.log(await ride('police'));
console.log(await ev(()=>{const H=window.__honk,c=H.DRV.car;const n=H.NPCS.find(n=>n.active!==false&&n.role!=='animal'&&!n.sit&&n.state!=='hurt');n.pos.set(c.pos.x+5,0,c.pos.z+3);H.spKey('KeyE');H.step(5,1/60);const s=n.state;H.spKey('KeyR');H.step(5,1/60);return `megaphone: ${n.name} ${s} · siren ${c.siren} lights ${c.lr.emissiveIntensity}`;}));
console.log(await ev(()=>{const H=window.__honk;H.exitCar();H.step(5,1/60);return 'out';}));
console.log(await ride('ambulance'));
console.log(await ev(()=>{const H=window.__honk,c=H.DRV.car;const n=H.NPCS.find(n=>n.active!==false&&n.role!=='animal'&&n.role!=='kid'&&!n.sit&&n.state!=='hurt');n.pos.set(c.pos.x+2,0,c.pos.z+6);H.knockNPC(n,0,1,4,c);H.step(5,1/60);n.pos.set(c.pos.x+2,0,c.pos.z+6);n.knockT=0;const hurt=H.HURT.has(n);const c0=H.SAVE.cash;const kk=H.spKey('KeyE');const tr=[`key${kk} kind ${c.name} d ${Math.hypot(n.pos.x-c.pos.x,n.pos.z-c.pos.z).toFixed(1)} n${[...H.HURT].length}`];for(let i=0;i<4;i++){tr.push(`${n.treated?'T':'-'}${H.HURT.has(n)?'H':'-'}${n.state}`);H.step(1,1/60);}const h3=tr.join(',');H.step(240,1/60);return `ambulance (3 frames later hurt ${h3}): ${n.name} hurt ${hurt} → treated, hurt now ${H.HURT.has(n)} state ${n.state} treated ${n.treated} rag ${!!n.rag} active ${n.active} · cash +${H.SAVE.cash-c0}`;}));
console.log(await ev(()=>{const H=window.__honk;H.exitCar();H.step(5,1/60);return 'out';}));
// forklift: raise with R under two objects, lower with F
console.log(await ev(()=>{const H=window.__honk,g=H.goose,c=H.VEH2.forklift;g.pos.set(c.pos.x+Math.cos(c.hd)*(c.W/2+.6),0,c.pos.z-Math.sin(c.hd)*(c.W/2+.6));H.step(3,1/60);H.stealPress();if(H.DRV.car!==c)return 'forklift: NOT IN';
 const fx=Math.sin(c.hd),fz=Math.cos(c.hd);const os=H.OBJS.filter(o=>!o.gone&&!o.heldBy&&!o.worn&&(o.mass||1)<=3).slice(0,2);os.forEach((o,i)=>{o.pos.set(c.pos.x+fx*(c.L/2+.55)+i*.3,0,c.pos.z+fz*(c.L/2+.55));o.rest=true;});
 H.keys.KeyR=true;H.step(90,1/60);H.keys.KeyR=false;const L=H.spLoad(c).length;const y=os[0].pos.y.toFixed(2);H.keys.KeyF=true;H.step(120,1/60);H.keys.KeyF=false;return `forklift: forkY up → carried ${L} (y ${y}); after F forkY ${c.forkY.toFixed(2)} carried ${H.spLoad(c).length}`;}));
console.log(await ev(()=>{const H=window.__honk;H.exitCar();H.step(5,1/60);return 'out';}));
// shopping cart load + dump
console.log(await ev(()=>{const H=window.__honk,g=H.goose,c=H.VEH2.cart1;g.pos.set(c.pos.x+Math.cos(c.hd)*(c.W/2+.6),0,c.pos.z-Math.sin(c.hd)*(c.W/2+.6));H.step(3,1/60);H.stealPress();if(H.DRV.car!==c)return 'cart: NOT IN';
 const os=H.OBJS.filter(o=>!o.gone&&!o.heldBy&&!o.worn&&(o.mass||1)<=3).slice(0,3);os.forEach(o=>{o.pos.set(c.pos.x+Math.sin(c.hd)*1,0,c.pos.z+Math.cos(c.hd)*1);o.rest=true;});
 for(let i=0;i<3;i++){H.spKey('KeyE');H.step(2,1/60);}const n=H.spLoad(c).length;H.keys.KeyW=true;H.step(60,1/60);H.keys.KeyW=false;const y=os[0].pos.y.toFixed(2);H.spKey('KeyE');H.step(60,1/60);return `cart: loaded ${n}, rode at y ${y}, after dump ${H.spLoad(c).length}`;}));
console.log(await ev(()=>{const H=window.__honk;H.exitCar();H.step(5,1/60);return 'out';}));
// mower blades off: no stripes
console.log(await ev(()=>{const H=window.__honk,g=H.goose,c=H.VEH2.mower;g.pos.set(c.pos.x+Math.cos(c.hd)*(c.W/2+.6),0,c.pos.z-Math.sin(c.hd)*(c.W/2+.6));H.step(3,1/60);H.stealPress();if(H.DRV.car!==c)return 'mower: NOT IN';H.spKey('KeyR');const s0=H.STRIPE.n;H.keys.KeyW=true;H.keys.KeyA=true;H.step(120,1/60);const s1=H.STRIPE.n;H.spKey('KeyR');H.step(120,1/60);H.keys.KeyW=false;H.keys.KeyA=false;const s2=H.STRIPE.n;H.exitCar();return `mower at ${c.pos.x.toFixed(1)},${c.pos.z.toFixed(1)}: blades off +${s1-s0} stripes, blades on +${s2-s1}`;}));
// rowboat fishing, speedboat boost
console.log(await ev(()=>{const H=window.__honk,g=H.goose,c=H.VEH2.row;g.pos.set(c.pos.x+Math.cos(c.hd)*(c.W/2+.6),0,c.pos.z-Math.sin(c.hd)*(c.W/2+.6));H.step(3,1/60);H.stealPress();if(H.DRV.car!==c)return 'row: NOT IN';const b0=H.SAVE.bread,c0=H.SAVE.cash;H.spKey('KeyE');H.SPV.fish.t=.05;H.step(10,1/60);const bit=H.SPV.fish&&H.SPV.fish.bite>0;H.spKey('KeyE');H.exitCar();return `rowboat: bite ${bit}, caught: bread +${H.SAVE.bread-b0} cash +${H.SAVE.cash-c0}`;}));
console.log(await ev(()=>{const H=window.__honk,g=H.goose,c=H.VEH2.speed;g.pos.set(c.pos.x+Math.cos(c.hd)*(c.W/2+.6),0,c.pos.z-Math.sin(c.hd)*(c.W/2+.6));H.step(3,1/60);H.stealPress();if(H.DRV.car!==c)return 'speed: NOT IN';const v0=c.vmax0;H.spKey('KeyR');H.step(5,1/60);const v1=c.vmax0;H.step(200,1/60);const v2=c.vmax0;H.exitCar();return `speedboat: vmax ${v0} → boost ${v1.toFixed(1)} → ${v2}`;}));
// mods: set every one to something extreme, run, then reset
console.log(await ev(()=>{const H=window.__honk,S=H.SAVE;S.mods={gsize:2.5,gspeed:2,grav:.3,flap:2,dmg:0,hunger:0,honk:2,honkBlast:1,confetti:1,menace:0,cops:0,wspd:.5,bigHead:2.5,ragdoll:1,carSpeed:2,carFrag:3,fuel:1,prices:0,bread:3,cash:3,skill:3,weather:5,clock:4,dayLen:2};
 const g=H.goose;g.pos.set(0,0,30);H.step(5,1/60);const n=H.NPCS.find(n=>n.active!==false&&n.role!=='animal'&&n.role!=='kid'&&!n.sit&&n.state!=='hurt');n.pos.set(2,0,30);const hp0=H.HP.hp;H.doHonk(1);H.step(60,1/60);H.hurtGoose&&H.hurtGoose(20,'test');
 const b0=S.bread;H.addBread(1);const out=`gsize ${H.GZ.g.scale.x.toFixed(1)} · weather ${H.WX.kind} · time ${H.G.time} · price(30) ${H.priceOf(30)} · bread+1 gives +${S.bread-b0} · ${n.name} after honk ${n.state}${n.rag?' (ragdoll)':''} · hp ${H.HP.hp===hp0?'unchanged':'changed'}`;
 g.air=true;g.pos.y=2;g.vy=0;H.step(30,1/60);const yMoon=g.pos.y;S.mods={};H.step(60,1/60);return out+` · moon fall after .5s y ${yMoon.toFixed(2)} · reset gsize ${H.GZ.g.scale.x} weather ${H.WX.kind}`;}));
await ev(()=>{window.__honk.setPause(true);});await p.waitForTimeout(300);await p.evaluate(()=>{const m=document.getElementById('modsp');if(m)m.scrollIntoView();});await p.waitForTimeout(200);await p.screenshot({path:'tests/out_mods.png'});
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
