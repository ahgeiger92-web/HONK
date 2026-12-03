// Bug batch: headlights, map marker, stuck runners, forklift lifts, bail-out coasting
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{const H=window.__honk;H.SAVE.tut=99;H.G.time=22;H.step(5,1/60);});
const enter=k=>ev(k=>{const H=window.__honk,g=H.goose,c=typeof k==='string'?H.VEH2[k]:H.PARKED[k];g.pos.set(c.pos.x+Math.cos(c.hd)*(c.W/2+.6),0,c.pos.z-Math.sin(c.hd)*(c.W/2+.6));H.step(3,1/60);H.stealPress();return H.DRV.car===c;},k);
// headlights on a parked sedan
console.log('in car', await enter('golf'));
console.log(await ev(()=>{const H=window.__honk,c=H.DRV.car;H.spKey('KeyL');H.step(5,1/60);const a=`lights ${c.hl} lamps ${c.hlMats.length} glow ${c.hlMats[0]&&c.hlMats[0].emissiveIntensity} spot ${H.HL.spot.intensity}`;H.spKey('KeyL');H.step(2,1/60);return a+` → off spot ${H.HL.spot.intensity} hint has L: ${/Lights/.test(H.spHint(c))}`;}));
await ev(()=>{const H=window.__honk;H.spKey('KeyL');H.step(2,1/60);});await p.waitForTimeout(300);await p.screenshot({path:'tests/out_headlights.png'});
// bail out at speed: car keeps going
console.log(await ev(()=>{const H=window.__honk,c=H.DRV.car;H.keys.KeyW=true;H.step(180,1/60);H.keys.KeyW=false;const v0=c.vel?c.vel.length():0;const x0=c.pos.x,z0=c.pos.z;H.exitCar();H.step(2,1/60);const coasting=H.COAST.includes(c);H.step(240,1/60);
 return `bail at ${v0.toFixed(1)} m/s: coasting ${coasting}, rolled ${Math.hypot(c.pos.x-x0,c.pos.z-z0).toFixed(1)} m, still coasting ${H.COAST.includes(c)} parked ${c.parked} col ${!!c.col}`;}));
// map: goose marker follows the goose when the map is panned
console.log(await ev(()=>{const H=window.__honk;H.toggleBigMap();H.mapZoom(3,40,40);H.drawMap();const off=H.MAPV.gOff;H.toggleBigMap();return `zoomed away from the goose: marker pinned to edge ${off}`;}));
// stuck runner: flee into a house wall
console.log(await ev(()=>{const H=window.__honk,g=H.goose,h=H.HOUSES[0];const n=H.NPCS.find(n=>n.active!==false&&n.role!=='animal'&&!n.sit&&n.state!=='hurt');
 n.pos.set(h.x,0,h.z+h.face*4.6);g.pos.set(h.x,0,h.z+h.face*7);n.state='flee';n.stateT=6;let still=0,spdSum=0;const p0={x:n.pos.x,z:n.pos.z};for(let i=0;i<180;i++){const px=n.pos.x,pz=n.pos.z;H.step(1,1/60);if(Math.hypot(n.pos.x-px,n.pos.z-pz)<.003&&n.spd>1)still++;spdSum+=n.spd;}
 return `runner ${n.name}: frames running-in-place ${still}/180, moved ${Math.hypot(n.pos.x-p0.x,n.pos.z-p0.z).toFixed(1)} m`;}));
// forklift: crate, then a parked car
console.log('forklift', await enter('forklift'));
console.log(await ev(()=>{const H=window.__honk,c=H.VEH2.forklift;const cr=H.OBJS.find(o=>o.kind==='crate');const fx=Math.sin(c.hd),fz=Math.cos(c.hd);cr.pos.set(c.pos.x+fx*(c.L/2+.9),0,c.pos.z+fz*(c.L/2+.9));cr.rest=true;H.step(2,1/60);
 const hint=H.spHint(c).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ');H.spKey('KeyE');H.step(90,1/60);const up=cr.heldBy===c?cr.pos.y.toFixed(2):'no';H.spKey('KeyE');H.step(90,1/60);return `crate: hint "${hint.trim()}" lifted y ${up}, set down ${cr.heldBy!==c}`;}));
console.log(await ev(()=>{const H=window.__honk,c=H.VEH2.forklift;const cr=H.OBJS.find(o=>o.kind==='crate'&&o.name==='Crate of nails');cr.pos.set(150,0,150);cr.mesh.position.copy(cr.pos);const car=H.PARKED.find(o=>o.type==='sedan'&&o.parked&&!o.liftBy&&o.g.visible!==false&&o!==H.DRV.car);const fx=Math.sin(c.hd),fz=Math.cos(c.hd);
 car.pos.set(c.pos.x+fx*(c.L/2+car.L/2+.1),0,c.pos.z+fz*(c.L/2+car.L/2+.1));car.hd=c.hd;car.g.position.copy(car.pos);car.g.rotation.y=car.hd;H.step(2,1/60);
 H.keys.KeyR=true;H.step(90,1/60);H.keys.KeyR=false;const y=car.g.position.y.toFixed(2);const lifted=c.liftCar===car;H.keys.KeyS=true;H.step(60,1/60);H.keys.KeyS=false;const moved=Math.hypot(car.pos.x-(c.pos.x+fx*(c.L/2+car.L/2+.1)),0).toFixed(1);
 H.keys.KeyF=true;H.step(120,1/60);H.keys.KeyF=false;return `car: lifted ${lifted} to y ${y}, carried while reversing, dropped ${!c.liftCar} y ${car.g.position.y} col ${!!car.col}`;}));
await ev(()=>{const H=window.__honk;H.exitCar();H.step(10,1/60);});
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
