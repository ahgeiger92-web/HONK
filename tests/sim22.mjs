// Collisions: trees stop the goose and cars; lamps, signs, lights, benches and picket fences get knocked over by cars; cars shove trash cans.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const H=window.__honk,G=H.G,g=H.goose,K=H.keys,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 try{st(5);G.menace=0;
 const CL=H.CL;const kn=CL.filter(c=>c.knock);const kinds={};for(const c of kn)kinds[c.knock.what]=(kinds[c.knock.what]||0)+1;log(`colliders ${CL.length}, knockable ${kn.length}: ${JSON.stringify(kinds)}`);
 // timing
 let t0=performance.now();for(let i=0;i<5000;i++){const q={x:Math.random()*300-150,z:Math.random()*240-120};H.collide(q,.4,0);}log(`5000 collide calls: ${(performance.now()-t0).toFixed(1)} ms`);
 // goose walks into a scattered tree
 const tr=CL.find(c=>c.noStand&&!c.knock&&c.x1-c.x0<1.3&&c.x1-c.x0>.4&&Math.abs(c.x0)>70&&Math.abs(c.z0)<100&&Math.abs(c.z0)>40);const tx=(tr.x0+tr.x1)/2,tz=(tr.z0+tr.z1)/2;
 g.pos.set(tx,0,tz-4);g.h=0;K.KeyW=true;let minD=9;for(let i=0;i<180;i++){st(1);minD=Math.min(minD,Math.hypot(g.pos.x-tx,g.pos.z-tz));g.h=0;}K.KeyW=false;log(`goose into tree at ${tx.toFixed(0)},${tz.toFixed(0)}: closest ${minD.toFixed(2)} m (trunk half-width ${((tr.x1-tr.x0)/2).toFixed(2)})`);
 // drive into things
 const car=H.PARKED.find(c=>c.parts&&!c.two);
 const drive=(tx,tz,label,frames=150)=>{const c=car;if(H.DRV.car!==c){g.pos.copy(c.pos);H.enterCar(c);}c.pos.set(tx,0,tz-14);c.hd=0;c.sp=0;if(c.vel)c.vel.set(0,0,0);c.g.position.copy(c.pos);c.g.rotation.y=0;st(2);K.KeyW=true;let vmax=0,minD=99;for(let i=0;i<frames;i++){st(1);vmax=Math.max(vmax,Math.abs(c.sp));minD=Math.min(minD,Math.hypot(c.pos.x-tx,c.pos.z-tz));}K.KeyW=false;st(30);return {vmax,minD,end:Math.abs(c.sp)};};
 // a lamp along a new road
 for(const what of ['a street lamp','a stop sign','a speed limit sign','a picket fence','a bench']){const c=kn.find(c=>c.knock.what===what&&!c.down&&!H.onRoad(c.knock.x,c.knock.z-14)&&Math.abs(c.knock.x)<160&&Math.abs(c.knock.z)<110);if(!c){log(what+': none found');continue;}
  const o=drive(c.knock.x,c.knock.z,what);st(40);log(`${what} at ${c.knock.x.toFixed(0)},${c.knock.z.toFixed(0)}: knocked ${!!c.down}, car top speed ${o.vmax.toFixed(1)}, passed within ${o.minD.toFixed(1)} m`);}
 {const o=drive(tx,tz,'tree');log(`car into tree: got within ${o.minD.toFixed(2)} m of the trunk centre (car half-length ${(car.L/2).toFixed(1)})`);}
 H.stealPress();st(10);
 // traffic shoves a trash can
 const can=H.OBJS.find(o=>o.kind==='trashcan'&&!o.gone);if(can){const c2=car;g.pos.copy(c2.pos);H.enterCar(c2);c2.pos.set(can.pos.x,0,can.pos.z-12);c2.hd=0;c2.sp=0;c2.g.position.copy(c2.pos);const p0=can.pos.clone();K.KeyW=true;for(let i=0;i<120;i++)st(1);K.KeyW=false;st(30);log(`trash can moved ${can.pos.distanceTo(p0).toFixed(1)} m, tipped ${!!can.tipped}`);H.stealPress();}
 log('knocked list '+H.KNOCKED.length);
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);
await p.evaluate(()=>{const H=window.__honk,g=H.goose,k=H.KNOCKED[0];if(!k)return;g.pos.set(k.K.x+3,0,k.K.z-5);g.h=Math.atan2(-3,5);H.cam.yaw=0;H.cam.pitch=.3;for(const id of ['hud','tut','banner'])document.getElementById(id)?.classList.add('hidden');H.step(30,1/60);});
await p.waitForTimeout(800);await p.screenshot({path:'knocked.png'});
console.log(errs.join('\n'));await b.close();
