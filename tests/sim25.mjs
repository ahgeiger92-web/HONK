// Businesses: chop shop, burger deliveries, the Feather Club.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const wait=ms=>new Promise(r=>setTimeout(r,ms));const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.slice(0,140)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
// chop shop
await p.evaluate(()=>{const H=window.__honk,g=H.goose;H.step(5,1/60);const c=H.PARKED.find(c=>c.parts&&!c.two);g.pos.copy(c.pos);H.enterCar(c);c.pos.set(H.CHOP.cx,0,H.CHOP.cz);c.hd=Math.PI/2;c.sp=0;c.g.position.copy(c.pos);window.__car=c;H.step(5,1/60);});
console.log('chop:',await dlg());
await p.evaluate(()=>{window.__c0=window.__honk.SAVE.cash;window.__honk.dlgPick(1);window.__honk.step(5,1/60);});
console.log(' sold:',await p.evaluate(()=>'cash '+window.__c0+'→'+window.__honk.SAVE.cash+' car hidden '+(window.__car.g.visible===false)+' driving '+!!window.__honk.DRV.car));
// delivery
console.log('delivery:',await p.evaluate(()=>{const H=window.__honk,D=H.DELIV;H.closeDlg();H.deliveryStart();const s='on '+D.on+' to '+D.addr+' in '+D.t+' s, waypoint '+H.WP.on;const c0=H.SAVE.cash;H.step(60,1/60);H.goose.pos.set(D.x,0,D.z);H.step(3,1/60);return s+' → delivered: on '+D.on+' cash '+c0+'→'+H.SAVE.cash;}));
// club: closed by day, open at night
await p.evaluate(()=>{const H=window.__honk;H.G.time=14;H.goose.pos.set(H.CLUB.door.x,0,H.CLUB.door.z+.4);H.step(10,1/60);});await wait(4000);
console.log('club by day: inside',await p.evaluate(()=>{window.__honk.step(5,1/60);const I=window.__honk.INSIDE_();return I&&I.id;}));
await p.evaluate(()=>{const H=window.__honk;H.G.time=21;H.goose.pos.set(H.CLUB.door.x+.1,0,H.CLUB.door.z+.3);H.step(10,1/60);});await wait(6000);
console.log('club at night: inside',await p.evaluate(()=>{window.__honk.step(30,1/60);const I=window.__honk.INSIDE_();return I&&I.id;}));
await p.evaluate(()=>{const H=window.__honk;H.SAVE.cash+=50;H.goose.pos.set(H.VINNIE.pos.x-1.6,0,H.VINNIE.pos.z);H.step(2,1/60);H.townTalk();});console.log('vinnie:',await dlg());
await p.evaluate(()=>window.__honk.dlgPick(1));await wait(3000);
console.log(await p.evaluate(()=>{const H=window.__honk,g=H.goose,a=H.CLUB.foe;if(!a)return 'no fight started';const c0=H.SAVE.cash;let t=0;while(H.CLUB.foe&&t<60*30){g.h=Math.atan2(a.pos.x-g.pos.x,a.pos.z-g.pos.z);g.crouch=a.fight&&a.fight.st==='wind';if(t%18===0)H.fightPeck();H.step(1,1/60);t++;}g.crouch=false;return `club fight vs ${a.name}: over after ${(t/60).toFixed(1)} s, wins ${H.SAVE.clubWins||0}, cash ${c0}→${H.SAVE.cash}, goose hp ${H.HP.v.toFixed(0)}`;}));
await p.evaluate(()=>{for(const id of ['hud','tut','banner','hint'])document.getElementById(id)?.classList.add('hidden');const H=window.__honk;H.cam.pitch=.4;H.step(20,1/60);});await wait(600);await p.screenshot({path:'club.png'});
console.log(errs.join('\n')||'no errors');await b.close();
