// Car lots: buy used and new, owned cars don't count as theft, luxury cars are faster, the garage keeps them.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const wait=ms=>new Promise(r=>setTimeout(r,ms));const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
await p.evaluate(()=>{const H=window.__honk;H.step(5,1/60);H.SAVE.cash=30000;const D=H.DEALER.new;H.goose.pos.set(D.pos.x,0,D.pos.z-1.5);H.step(2,1/60);H.townTalk();});console.log('dealer:',await dlg());
await p.evaluate(()=>{const H=window.__honk;const n=[...document.querySelectorAll('#pdopts button')].findIndex(b=>/Golden Gander/.test(b.textContent));H.dlgPick(n+1);});await wait(3500);
await p.evaluate(()=>window.__honk.dlgPick(1));await wait(500);
console.log(await p.evaluate(()=>{const H=window.__honk,G=H.G,g=H.goose,K=H.keys,out=[];const st=n=>H.step(n,1/60);
 out.push('owned cars '+JSON.stringify(H.SAVE.cars)+' cash '+H.SAVE.cash);const c=H.PARKED.find(c=>c.owned);out.push('spawned '+c.label+' at '+c.pos.x.toFixed(0)+','+c.pos.z.toFixed(0));
 G.menace=0;g.pos.copy(c.pos);H.enterCar(c);st(5);out.push('got in: menace '+G.menace.toFixed(0)+' driving '+(H.DRV.car===c));
 const speed=car=>{car.pos.set(0,0,-122);car.hd=Math.PI/2;car.sp=0;if(car.vel)car.vel.set(0,0,0);K.KeyW=true;let v=0;for(let i=0;i<300;i++){st(1);v=Math.max(v,Math.abs(car.sp));}K.KeyW=false;st(60);return v;};
 const vg=speed(c);H.stealPress();st(10);const r=H.LOTCARS.find(q=>q.lotModel==='rust');g.pos.copy(r.pos);H.enterCar(r);st(3);const vr=speed(r);H.stealPress();st(5);
 out.push(`top speed in 5 s: Golden Gander ${vg.toFixed(1)} m/s vs Rustbucket ${vr.toFixed(1)} m/s; stealing the display Rustbucket raised menace to ${G.menace.toFixed(0)}`);
 return out.join('\n');}));
for(const [n,code] of [['lots.png',"(()=>{const H=window.__honk,g=H.goose;g.pos.set(120,0,74);g.h=Math.PI*.0;H.cam.yaw=0;H.cam.pitch=.28;H.step(40,1/60);})()"]]){await p.evaluate(code);await p.evaluate(()=>{for(const id of ['hud','tut','banner','hint'])document.getElementById(id)?.classList.add('hidden');});await wait(800);await p.screenshot({path:n});}
console.log(errs.join('\n')||'no errors');await b.close();
