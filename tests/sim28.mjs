// Driving HUD (speedometer/fuel), rectangle car collisions (oncoming bus doesn't hit you in your lane), the traffic cop.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.slice(0,120)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
console.log(await p.evaluate(()=>{const H=window.__honk,G=H.G,g=H.goose,K=H.keys,out=[];const st=n=>H.step(n,1/60);try{st(5);
 const c=H.PARKED.find(c=>c.parts&&!c.two);g.pos.copy(c.pos);H.enterCar(c);st(3);const hud=document.getElementById('carhud');out.push('car HUD shown '+(hud&&hud.style.display));
 // oncoming bus in the next lane: side by side, 3.5 m apart, opposite directions
 const bus=H.cars.find(q=>q.type==='bus');c.pos.set(0,0,-122+1.75);c.hd=Math.PI/2;c.sp=0;c.g.position.copy(c.pos);c.g.rotation.y=c.hd;const ov1=H.carOverlap(c,{pos:{x:0,z:-122-1.75},L:bus.L,W:bus.W,hd:-Math.PI/2,dir:{x:-1,z:0}});const ov2=H.carOverlap(c,{pos:{x:3,z:-122+1.75},L:bus.L,W:bus.W,hd:-Math.PI/2,dir:{x:-1,z:0}});
 out.push(`bus in the oncoming lane overlaps: ${!!ov1}; bus in my lane overlaps: ${!!ov2}`);
 // speed past the cop
 const cop=H.TCOP.car;out.push('cop exists '+!!cop+' st '+H.TCOP.st);G.menace=0;cop.pos.set(-10,0,-122-1.75);c.pos.set(-30,0,-122+1.75);c.hd=Math.PI/2;c.sp=26;if(c.vel)c.vel.set(26,0,0);st(2);
 out.push('after speeding past: cop '+H.TCOP.st+' why "'+H.TCOP.why+'" fine $'+H.TCOP.fine);
 // stop and wait
 c.sp=0;if(c.vel)c.vel.set(0,0,0);K.Space=true;let t=0;while(H.TCOP.st==='pursue'&&t<60*25){st(1);t++;c.sp=0;}K.Space=false;out.push(`stopped: cop ${H.TCOP.st} after ${(t/60).toFixed(1)} s, gap ${H.TCOP.car.pos.distanceTo(c.pos).toFixed(1)} m`);
 }catch(e){out.push('ERR '+e.message+e.stack);}return out.join('\n');}));
console.log('ticket:',await dlg());
await p.evaluate(()=>{const H=window.__honk;H.SAVE.cash=200;H.dlgPick(1);H.step(5,1/60);});console.log('after paying:',await p.evaluate(()=>'cash '+window.__honk.SAVE.cash+' cop '+window.__honk.TCOP.st));
await p.evaluate(()=>{for(const id of ['tut','banner','hint'])document.getElementById(id)?.classList.add('hidden');const H=window.__honk,c=H.DRV.car;c.sp=18;H.step(10,1/60);});await new Promise(r=>setTimeout(r,600));await p.screenshot({path:'carhud.png'});
console.log(errs.join('\n')||'no errors');await b.close();
