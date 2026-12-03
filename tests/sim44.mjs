// Details 9: driving. Goose in the seat, feathers + owner preset, wipers, honk horn, fuzzy dice, parking ticket,
// GPS, drive-thru, speed camera + mail.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const hasToast=s=>ev(s=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes(s))||'(none)',s);
await ev(()=>{const H=window.__honk;H.step(5,1/60);window.setDay=(d,t)=>{const G=H.G;G.day=d;G.time=t;G.lastTime=t;};setDay(3,12);H.WX.rain=0;});
// 1. get in a parked car on a road
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const c=H.ALLCARS().find(c=>c.parked&&!c.two&&c.g&&H.onRoad(c.pos.x,c.pos.z))||H.ALLCARS().find(c=>c.parked&&!c.two);window._c=c;g.pos.set(c.pos.x+2,0,c.pos.z);H.enterCar(c);H.step(10,1/60);
 return `in car ${!!H.DRV.car}; goose in seat ${H.SEATG_().visible&&H.SEATG_().parent===c.g}; radio preset ${c.preset} -> station ${H.STATIONS[H.RADIO.st].n}; dice ${!!c.dice}`;}));
console.log('seat toast:',(await hasToast('dashboard')).slice(0,70));
// 2. wipers in rain, dice swing, honk horn
console.log(await ev(()=>{const H=window.__honk,c=window._c;H.WX.rain=.8;H.step(30,1/60);const w=c.wipers&&c.wipers[0].visible;const r=c.wipers&&c.wipers[0].rotation.z.toFixed(2);H.WX.rain=0;H.step(5,1/60);
 H.gooseHorn(c);return `wipers on ${w} angle ${r}, off after rain ${c.wipers&&!c.wipers[0].visible}`;}));
console.log('horn toast:',(await hasToast('Honking. Through a car')).slice(0,60));
// 3. GPS
console.log(await ev(()=>{const H=window.__honk;H.wpSet&&H.wpSet(40,-30);if(!H.WP.on){H.WP.on=true;}H.SAVE.det.gpsT=0;H.step(40,1/60);return 'waypoint on '+H.WP.on;}));
console.log('gps toast:',(await hasToast('GPS')).slice(0,80));
// 4. get out on the road: feathers, ticket after a minute, mail next morning
console.log(await ev(()=>{const H=window.__honk,c=window._c;H.WP.on=false;H.exitCar();H.step(10,1/60);const f=(c.fth||[]).length;c.parkedAt.road=true;c.parkedAt.t-=61;H.step(40,1/60);const t=!!c.ticket;setDay(4,8);H.step(40,1/60);
 const m=H.SAVE.mail.find(m=>m.k==='ticket');return `feathers ${f}; ticket ${t}; mail ${m&&H.mailText(m)[0]}`;}));
// 5. speed camera
console.log(await ev(()=>{const H=window.__honk,S=H.SCAM,c=window._c;H.enterCar(c);H.step(2,1/60);c.pos.set(S.x,0,S.z+6);c.sp=22;H.SAVE.det.camCD=0;H.DET.tick.forEach(f=>f(1/60));const n=(H.SAVE.det.speed||[]).length;c.sp=0;H.exitCar();setDay(5,8);H.step(40,1/60);
 const m=H.SAVE.mail.find(m=>m.k==='speedcam');return `speed camera at ${S.x},${S.z.toFixed(1)}: photos ${n}; mail: ${m&&H.mailText(m)[1].slice(0,110)}`;}));
// 6. drive-thru
console.log(await ev(()=>{const H=window.__honk,c=window._c;H.SAVE.cash=20;H.enterCar(c);c.pos.set(H.WINDOW.x+3,0,H.WINDOW.z);H.SAVE.det.dtCD=0;H.gooseHorn(c);const who=document.getElementById('pdname').textContent;const b0=H.SAVE.bread||0;
 const btn=[...document.querySelectorAll('#pdopts button,#pdopts div')].find(e=>/Honk once/.test(e.textContent));if(btn)btn.click();H.exitCar();return `dialog "${who}" -> bread ${b0} -> ${H.SAVE.bread} cash ${H.SAVE.cash}`;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
