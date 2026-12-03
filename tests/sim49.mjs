// New vehicles: each one spawns on a free spot, can be entered with V, drives, and does its thing.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{const H=window.__honk;H.SAVE.tut=99;H.G.time=11;H.step(5,1/60);});
for(const k of ['forklift','golf','mower','tractor','cart1','row','speed']){
 console.log(await ev(k=>{const H=window.__honk,g=H.goose,c=H.VEH2[k];const sx=c.pos.x,sz=c.pos.z;
  // stand beside it (in the water for boats)
  const side=c.W/2+.6;g.pos.set(c.pos.x+Math.cos(c.hd)*side,0,c.pos.z-Math.sin(c.hd)*side);g.speed=0;H.step(3,1/60);H.stealPress();const inIt=H.DRV.car===c;if(!inIt)return `${k}: could not enter (goose ${g.pos.x.toFixed(1)},${g.pos.z.toFixed(1)} swim ${g.swim})`;
  H.keys.KeyW=true;H.step(150,1/60);H.keys.KeyW=false;const v=c.v;H.keys.KeyA=true;H.keys.KeyW=true;H.step(90,1/60);H.keys.KeyA=false;H.keys.KeyW=false;H.step(30,1/60);
  const moved=Math.hypot(c.pos.x-sx,c.pos.z-sz);const wet=H.inPond(c.pos.x,c.pos.z,1);let extra='';
  if(k==='mower'||k==='tractor')extra=` stripes ${H.STRIPE.m.count}`;
  if(k==='forklift'){c.hd=c.hd;const o=H.OBJS.find(o=>!o.gone&&!o.heldBy&&!o.worn&&(o.mass||1)<=3);const fx=Math.sin(c.hd),fz=Math.cos(c.hd);o.pos.set(c.pos.x+fx*(c.L/2+.6),0,c.pos.z+fz*(c.L/2+.6));o.rest=true;if(o.mesh)o.mesh.position.copy(o.pos);
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e'}));H.step(60,1/60);const up=H.V2.forkObj===o?o.pos.y.toFixed(2):'none';window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e'}));H.step(60,1/60);extra=` forks lifted ${o.kind} to y ${up}, dropped ${!H.V2.forkObj}`;}
  H.exitCar();H.step(20,1/60);return `${k}: spot ${sx.toFixed(1)},${sz.toFixed(1)} entered ${inIt}; speed ${v.toFixed(1)}; moved ${moved.toFixed(1)} m; on water ${wet}; goose out at ${g.pos.x.toFixed(1)},${g.pos.z.toFixed(1)} swim ${g.swim}${extra}`;},k));}
console.log('toasts:',await ev(()=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent.slice(0,40)).join(' | ')));
await ev(()=>{const H=window.__honk,g=H.goose,c=H.VEH2.speed;g.pos.set(c.pos.x+Math.cos(c.hd)*(c.W/2+.6),0,c.pos.z-Math.sin(c.hd)*(c.W/2+.6));H.step(3,1/60);H.stealPress();H.keys.KeyW=true;H.step(60,1/60);});
await p.waitForTimeout(400);await p.screenshot({path:'tests/out_boat.png'});
await ev(()=>{const H=window.__honk;H.keys.KeyW=false;H.exitCar();const g=H.goose,c=H.VEH2.tractor;g.pos.set(c.pos.x+3,0,c.pos.z+2);H.step(30,1/60);});
await p.waitForTimeout(400);await p.screenshot({path:'tests/out_tractor.png'});
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
