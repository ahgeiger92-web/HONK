// Aiming: hold right mouse → over-the-shoulder camera + crosshair; throws land on the crosshair.
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,G=H.G,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 try{st(10);
 const pickable=o=>!o.gone&&!o.heldBy&&o.rest&&(o.mass||0)<1&&!['trashcan','paintcan','grill','chainsaw','megaphone','tikitorch','hose'].includes(o.kind);
 const o=H.OBJS.filter(pickable).sort((a,b)=>a.pos.distanceTo(g.pos)-b.pos.distanceTo(g.pos))[0];g.pos.set(o.pos.x-.5,0,o.pos.z);g.h=Math.PI/2;st(3);H.grabDrop();st(3);log('holding '+(g.holding&&g.holding.name));
 // open ground: walk to a clear spot facing +z
 g.pos.set(0,0,-60);g.h=0;H.cam.yaw=0;H.cam.pitch=.34;st(5);
 G.aim=true;st(30);const xh=document.getElementById('xhair');
 log('aim on: k '+H.AIM.k.toFixed(2)+' fov '+H.camera.fov.toFixed(1)+' crosshair shown '+!xh.classList.contains('hidden')+' solution '+!!H.AIM.sol+' cam→goose '+H.camera.position.distanceTo(g.pos).toFixed(2)+' m');
 const res=[];const one=(pitch,tag)=>{H.cam.pitch=pitch;st(4);const tp=H.AIM.pt.clone(),land=H.AIM.land.clone(),far=xh.classList.contains('far');const held=g.holding;H.throwHeld();let t=0,touch=null;while(held.thrown&&!held.rest&&t<300){st(1);t++;if(!touch&&held.pos.y<.12)touch=held.pos.clone();}
  res.push(`${tag} pitch ${pitch}: crosshair ${tp.distanceTo(g.pos).toFixed(1)} m away${far?' (out of range)':''}, preview lands ${land.distanceTo(tp).toFixed(2)} m off, first touchdown ${touch?Math.hypot(touch.x-tp.x,touch.z-tp.z).toFixed(2):'-'} m off`);return held;};
 for(const pitch of [.15,.25,.35,.6]){const held=one(pitch,'frisbee');
  g.pos.set(held.pos.x-Math.sin(g.h)*.5,0,held.pos.z-Math.cos(g.h)*.5);G.aim=false;st(20);H.grabDrop();st(3);g.pos.set(0,0,-60);g.h=0;G.aim=true;st(30);}
 {G.aim=false;H.grabDrop();st(5);const b2=H.OBJS.filter(o=>pickable(o)&&o.kind!=='frisbee'&&(o.mass||0)>=.3).sort((a,b)=>a.pos.distanceTo(g.pos)-b.pos.distanceTo(g.pos))[0];g.pos.set(b2.pos.x-.5,0,b2.pos.z);g.h=Math.PI/2;st(3);H.grabDrop();st(3);const it=g.holding;
  for(const pitch of [.3,.4,.5,.75]){g.pos.set(0,0,-60);g.h=0;G.aim=true;st(30);const held=one(pitch,it.name);g.pos.set(held.pos.x-Math.sin(g.h)*.5,0,held.pos.z-Math.cos(g.h)*.5);G.aim=false;st(20);H.grabDrop();st(3);}
  g.pos.set(0,0,-60);g.h=0;G.aim=true;st(30);}
 res.forEach(log);
 // aim at a person
 const n=H.NPCS.find(m=>m.active!==false&&m.role!=='kid'&&m.role!=='animal'&&m.h&&m.state==='route'&&!m.sit);n.state='react';n.stateT=99;n.pos.set(0,0,-53);n.spd=0;
 let found=null;for(let pc=.2;pc<1;pc+=.02){H.cam.pitch=pc;st(1);if(H.AIM.target===n){found=pc;break;}}
 log('crosshair turns red on '+n.name+': '+(found!==null)+' (class on: '+xh.classList.contains('on')+')');
 const before=n.annoy;const held=g.holding;H.throwHeld();for(let i=0;i<60;i++){st(1);n.pos.set(0,0,-53);}log(' thrown '+held.name+' → beaned: '+(n.annoy>before));
 G.aim=false;st(40);log('aim off: fov '+H.camera.fov.toFixed(1)+' crosshair hidden '+xh.classList.contains('hidden'));
 // screenshot pose
 H.grabDrop();st(3);g.pos.set(n.pos.x+1.5,0,n.pos.z-8);g.h=-.15;n.pos.set(0,0,-53);G.aim=true;H.cam.pitch=.42;st(40);
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);await p.waitForTimeout(400);await p.screenshot({path:'aim.png'});console.log(errs.join('\n'));await b.close();
