// Physics: ragdolls (people hit by cars / blasts) and the goose's motorcycle wipeout.
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GL Driver/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,300));});
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
await p.waitForFunction(()=>window.__honk.PHYS.ready||window.__honk.PHYS.fail,null,{timeout:60000});
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);window.__shots=[];
 const shot=(tx,tz,ox,oz,h)=>{const c=H.camera;c.position.set(tx+ox,h,tz+oz);c.lookAt(tx,.4,tz);c.updateMatrixWorld();H.renderer.render(H.scene,c);window.__shots.push(H.renderer.domElement.toDataURL('image/png'));};
 try{log('rapier ready '+H.PHYS.ready);st(10);
 // 1. car hits a person
 const S=H.PARKED.find(c=>!c.two&&!c.lr&&c.type==='sedan');g.pos.set(S.pos.x+Math.cos(S.hd)*(S.W/2+.8),0,S.pos.z-Math.sin(S.hd)*(S.W/2+.8));st(2);H.stealPress();const car=H.DRV.car;
 const n=H.GARY;car.pos.set(n.pos.x-6,0,n.pos.z);car.hd=Math.PI/2;car.sp=13;st(1);
 H.knockNPC(n,1,0,13,car);log('hit '+n.name+': state '+n.state+' ragdoll '+!!n.rag);
 st(12);const p0=n.rag&&n.rag.bodies[0].translation();shot(n.pos.x,n.pos.z,3,5,2.4);log(' mid-air torso y '+(p0?p0.y.toFixed(2):'-'));
 let t=0;while(n.rag&&t<600){st(1);t++;}log(' settled after '+(t/60).toFixed(2)+' s; pos '+n.pos.x.toFixed(1)+','+n.pos.z.toFixed(1)+' y '+n.pos.y.toFixed(2)+' blend '+!!n.ragBlend);
 st(40);const h=n.h;log(' lying pose: root rot.x '+h.root.rotation.x.toFixed(2)+' knees '+h.legs.map(l=>l.knee.rotation.x.toFixed(2)).join(',')+' hip y/z '+h.legs.map(l=>l.hip.rotation.y.toFixed(2)+'/'+l.hip.rotation.z.toFixed(2)).join(' ')+' stars '+(n.stars&&n.stars.visible));
 shot(n.pos.x,n.pos.z,3,4,2.2);
 H.stealPress();st(5);let k=0;while(n.state==='hurt'&&k<60*120){st(30);k+=30;}log(' back on feet after '+(k/60).toFixed(0)+' s, treated by paramedic: '+!!n.bandage+', state '+n.state+', root rot.x '+h.root.rotation.x.toFixed(2));
 // 2. knee/elbow direction across several knockdowns
 let bad=0,tot=0;const pool=H.NPCS.filter(m=>m.active!==false&&m.role!=='kid'&&m.role!=='animal'&&m!==n&&m.h&&m.h.legs).slice(0,8);
 pool.forEach((m,i)=>{m.state='route';H.blastNPC(m,m.pos.x+Math.cos(i),m.pos.z+Math.sin(i),9);});log('8 simultaneous ragdolls: '+H.RAGS.size);
 const T0=performance.now();H.PHYS.ms=0;for(let i=0;i<60;i++){st(1);for(const m of H.RAGS){for(const l of m.h.legs){tot++;if(l.knee.rotation.x<-.15)bad++;}for(const a of m.h.arms){tot++;if(a.el.rotation.x>.15)bad++;}}}
 log(' step '+((performance.now()-T0)/60).toFixed(1)+' ms/frame (whole sim, SwiftShader), physics '+H.PHYS.ms.toFixed(2)+' ms; joints bent the wrong way '+bad+'/'+tot);
 st(60*8);log(' after 8s ragdolls left '+H.RAGS.size);
 // 3. car fire knocks bystanders over
 const F=H.PARKED.find(c=>!c.two&&!c.lr&&c!==S&&c.parts&&!c.burning&&!c.burnt);const v=H.NPCS.find(m=>m.active!==false&&m.state!=='hurt'&&m.role!=='kid'&&m.role!=='animal'&&!m.sit&&m.h&&m.h.legs);v.pos.set(F.pos.x+2.5,0,F.pos.z);
 H.ignite(F.pos.x,F.pos.z,1.1,F,'car',true);log('car fire: '+v.name+' state '+v.state+' ragdoll '+!!v.rag);
 // 4. goose motorcycle wipeout
 let gw=0;while(g.rag&&gw<600){st(1);gw++;}if(H.DRV.car)H.stealPress();const M=H.PARKED.find(c=>c.type==='moto');g.pos.set(M.pos.x+Math.cos(M.hd)*(M.W/2+.6),0,M.pos.z-Math.sin(M.hd)*(M.W/2+.6));st(2);H.stealPress();const mc=H.DRV.car;log('on '+(mc&&mc.type));
 // aim at a nearby building wall
 const wall=H.CL.filter(c=>c.h>3&&c.x1-c.x0>6&&c.z1-c.z0>6).sort((a,b)=>Math.hypot((a.x0+a.x1)/2-mc.pos.x,(a.z0+a.z1)/2-mc.pos.z)-Math.hypot((b.x0+b.x1)/2-mc.pos.x,(b.z0+b.z1)/2-mc.pos.z))[0];
 mc.pos.set(wall.x0-9,0,(wall.z0+wall.z1)/2);mc.hd=Math.PI/2;mc.sp=20;mc.vel=null;H.keys.KeyW=true;let w=0;while(!g.rag&&w<90){st(1);w++;}H.keys.KeyW=false;
 log(' wipeout after '+w+' frames: goose ragdoll '+!!g.rag+' driving '+!!H.DRV.car);st(10);const gp=g.pos.clone();shot(gp.x,gp.z,-3,3.5,2);
 let q=0;while(g.rag&&q<400){st(1);q++;}log(' goose recovered after '+(q/60).toFixed(2)+' s: y '+g.pos.y.toFixed(2)+' air '+g.air+' upright '+(Math.abs(H.GZ.g.rotation.x)<1e-6&&Math.abs(H.GZ.g.rotation.z)<1e-6));
 H.keys.KeyW=true;st(30);H.keys.KeyW=false;log(' walks again: speed '+g.speed.toFixed(2));
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);const shots=await p.evaluate(()=>window.__shots);shots.forEach((d,i)=>fs.writeFileSync('rag'+i+'.png',Buffer.from(d.split(',')[1],'base64')));console.log(errs.join('\n'));await b.close();
