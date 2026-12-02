// Time speeds, human-paced needs, real estate (showing → offer → closing → move in), furniture needs a home, map colours.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.slice(0,140)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
const r=await p.evaluate(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 try{st(5);
 // clock
 const t0=G.time;st(120);log(`1x: 2 s real → ${((G.time-t0)*60).toFixed(2)} game min`);H.setSpeed(5);const t1=G.time;st(120);log(`5x: 2 s real → ${((G.time-t1)*60).toFixed(2)} game min; buttons ${document.querySelectorAll('#tspeed button').length}, on: ${document.querySelector('#tspeed .on')?.textContent}`);H.setSpeed(1);
 // needs: one game hour awake
 const LF=H.LF;LF.hunger=80;LF.energy=80;G.speed=1;const h0=LF.hunger,e0=LF.energy;for(let i=0;i<120;i++)st(60);log(`one game hour awake: hunger ${h0}→${LF.hunger.toFixed(1)}, energy ${e0}→${LF.energy.toFixed(1)}`);
 // furniture without a home
 H.SAVE.cash=10000;const c0=H.SAVE.cash;const okNo=H.buyFurn('tv');log('buy TV with no home: '+okNo+' cash '+c0+'→'+H.SAVE.cash+' owned '+H.SAVE.furn.includes('tv'));
 // map colours
 H.drawMap();log('map marked '+!!G.mapMarked);
 log('Candice at '+H.CANDICE.pos.x.toFixed(1)+','+H.CANDICE.pos.z.toFixed(1)+' listings '+H.LISTINGS.map(l=>l.id+' $'+l.price).join(', '));
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);
// talk to Candice → listing → showing
await p.evaluate(()=>{const H=window.__honk;H.G.time=10;H.goose.pos.set(49.8,0,-73.6);H.goose.h=Math.PI;for(let i=0;i<20;i++)H.step(1,1/60);});await wait(2000);await p.evaluate(()=>window.__honk.step(5,1/60));
console.log('office:',await p.evaluate(()=>{const H=window.__honk;return 'inside '+(H.INSIDE_()&&H.INSIDE_().id)+' prompt near desk: ';}));
await p.evaluate(()=>{const H=window.__honk;H.goose.pos.set(H.CANDICE.pos.x,0,H.CANDICE.pos.z+1.6);H.goose.h=Math.PI;H.cam.yaw=0;H.cam.pitch=.3;for(const id of ['hud','tut','banner'])document.getElementById(id)?.classList.add('hidden');H.step(20,1/60);});await wait(800);await p.screenshot({path:'office_in.png'});
await p.evaluate(()=>{const H=window.__honk;H.townTalk();});console.log('candice:',await dlg());
await p.evaluate(()=>{const H=window.__honk;const n=[...document.querySelectorAll('#pdopts button')].findIndex(b=>/Two-storey/.test(b.textContent));H.dlgPick(n+1);});await wait(3500);console.log('listing:',await dlg());
await p.evaluate(()=>window.__honk.dlgPick(1));await wait(300);
console.log('showing:',await p.evaluate(()=>{const H=window.__honk;return 'RE.showing '+H.RE.showing+' candice '+H.CANDICE.pos.x.toFixed(1)+','+H.CANDICE.pos.z.toFixed(1)+' waypoint '+H.WP.on;}));
await p.evaluate(()=>{const H=window.__honk;H.closeDlg();H.exitInterior();});await wait(2000);await p.evaluate(()=>{const H=window.__honk,I=H.REI.colonial;H.goose.pos.set(I.door.x,0,I.door.z+.5);for(let i=0;i<30;i++)H.step(1,1/60);});await wait(2000);await p.evaluate(()=>window.__honk.step(5,1/60));
console.log('inside:',await p.evaluate(()=>{const H=window.__honk;return (H.INSIDE_()&&H.INSIDE_().id)+' candice dist '+H.CANDICE.pos.distanceTo(H.goose.pos).toFixed(1);}));
await p.evaluate(()=>{const H=window.__honk;H.goose.pos.set(H.CANDICE.pos.x,0,H.CANDICE.pos.z-1.2);H.step(2,1/60);H.townTalk();});console.log('offer:',await dlg());
await p.evaluate(()=>window.__honk.dlgPick(4));await wait(3500);console.log('lowball:',await dlg());
await p.evaluate(()=>window.__honk.dlgPick(1));await wait(3500);console.log('counter accepted:',await dlg());
console.log('state:',await p.evaluate(()=>JSON.stringify(window.__honk.SAVE.re.colonial)+' cash '+window.__honk.SAVE.cash));
await p.screenshot({path:'home_inside.png'});
// closing next day at City Hall
await p.evaluate(()=>{const H=window.__honk;H.closeDlg();H.step(60,1/60);H.exitInterior();});await wait(2500);await p.evaluate(()=>window.__honk.step(5,1/60));
await p.evaluate(()=>{const H=window.__honk;H.G.day+=1;H.G.time=10;H.goose.pos.set(H.CITYHALL.x,0,H.CITYHALL.z+2);H.step(2,1/60);H.townTalk();});console.log('closing:',await dlg());
await p.evaluate(()=>window.__honk.dlgPick(1));await wait(3500);console.log('after:',await dlg());
console.log('own:',await p.evaluate(()=>{const H=window.__honk;return 'home '+H.HOME.own+' cash '+H.SAVE.cash+' FO '+H.FO.x.toFixed(0)+','+H.FO.z.toFixed(0);}));
await p.evaluate(()=>{const H=window.__honk;H.closeDlg();const ok=H.buyFurn('tv');const ok2=H.buyFurn('washer');window.__f=[ok,ok2];});
console.log('furniture in home:',await p.evaluate(()=>{const H=window.__honk;const t=H.FURN.tv,I=H.REI.colonial;const bb=new THREE.Box3().setFromObject(t);const c=bb.getCenter(new THREE.Vector3());return 'tv at '+c.x.toFixed(1)+','+c.z.toFixed(1)+' room '+I.X(0).toFixed(0)+','+I.Z(0).toFixed(0)+' inside room '+(Math.abs(c.x-I.X(0))<9.5&&Math.abs(c.z-I.Z(0))<7);}));
// walk in, sleep in bed
await p.evaluate(()=>{const H=window.__honk,I=H.REI.colonial;H.goose.pos.set(I.door.x,0,I.door.z+.5);for(let i=0;i<30;i++)H.step(1,1/60);});await wait(1500);
console.log('home:',await p.evaluate(()=>{const H=window.__honk,I=H.INSIDE_();if(!I)return 'not inside';H.goose.pos.set(I.X(I.bed.x)-1.6,0,I.Z(I.bed.z));H.goose.sit=true;H.step(240,1/60);return I.id+' sleeping '+H.goose.sleep;}));
for(const id of ['hud','tut','banner'])await p.evaluate(id=>document.getElementById(id)?.classList.add('hidden'),id);
await p.evaluate(()=>{const H=window.__honk,I=H.INSIDE_();H.goose.sit=false;H.goose.sleep=false;H.goose.pos.set(I.X(0),0,I.Z(5));H.goose.h=Math.PI;H.cam.pitch=.45;H.step(30,1/60);});await wait(800);await p.screenshot({path:'home_owned.png'});
await p.evaluate(()=>{const H=window.__honk;if(H.INSIDE_())H.exitInterior();});await wait(1500);
await p.evaluate(()=>{const H=window.__honk,g=H.goose;g.pos.set(40,0,-68);g.h=Math.atan2(9.8,-6.4)+Math.PI;g.h=2.4;H.cam.yaw=0;H.cam.pitch=.12;H.step(30,1/60);});await wait(800);await p.screenshot({path:'office_out.png'});
console.log(errs.join('\n'));await b.close();
