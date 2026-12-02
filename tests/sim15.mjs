// Physics: breakable cars + debris (Rapier). Acceptance checks from HANDOFF §4.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GL Driver/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,300));});
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
await p.waitForFunction(()=>window.__honk.PHYS.ready||window.__honk.PHYS.fail,null,{timeout:60000});
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 try{log('rapier ready '+H.PHYS.ready+' fail '+H.PHYS.fail);st(10);
 const clear=c=>{const dx=Math.sin(c.hd),dz=Math.cos(c.hd);for(let s=3.2;s<=16;s+=.5){const x=c.pos.x-dx*s,z=c.pos.z-dz*s;if(H.CL.some(b=>b.h>0&&b!==c.col&&x>b.x0-1.3&&x<b.x1+1.3&&z>b.z0-1.3&&z<b.z1+1.3))return false;}return true;};
 const ok=c=>!c.two&&(c.type==='sedan'||c.type==='suv')&&!c.lr&&clear(c)&&H.PARKED.every(o=>o===c||Math.hypot(o.pos.x-c.pos.x,o.pos.z-c.pos.z)>7);
 const P=H.PARKED.find(ok);const S=H.PARKED.find(c=>c!==P&&!c.two&&!c.lr&&c.type!=='bus');log('target '+P.type+' at '+P.pos.x.toFixed(1)+','+P.pos.z.toFixed(1));
 g.pos.set(S.pos.x+Math.cos(S.hd)*(S.W/2+.8),0,S.pos.z-Math.sin(S.hd)*(S.W/2+.8));st(2);H.stealPress();const c=H.DRV.car;log('driving '+(c&&c.type));
 const dx=Math.sin(P.hd),dz=Math.cos(P.hd);c.pos.set(P.pos.x-dx*14,0,P.pos.z-dz*14);c.hd=P.hd;c.sp=20;c.vel=null;H.keys.KeyW=true;
 let t=0;while(t<120&&!(P.parts.some(q=>q.off)||c.parts.some(q=>q.off))){st(1);t++;}H.keys.KeyW=false;st(2);
 const offP=P.parts.filter(q=>q.off).map(q=>q.n),offC=c.parts.filter(q=>q.off).map(q=>q.n);
 log('impact after '+t+' frames. target lost: '+offP.join(',')+' | my car lost: '+offC.join(','));
 log('debris '+H.DEBRIS.length+' bodies '+H.DEBRIS.filter(d=>d.b).length+' shards live '+(H.SHARD.a||[]).filter(s=>s.on).length+' target dmg '+(P.dmg||0).toFixed(0));
 const bump=H.DEBRIS.find(d=>d.kind==='panel');const y0=bump&&bump.m.position.y;
 H.stealPress();st(60*5);
 const pos=()=>H.DEBRIS.map(d=>d.m.position.y.toFixed(2)).join(' ');log('after 5s y: '+pos()+' sleeping '+H.DEBRIS.filter(d=>d.b&&d.b.isSleeping()).length+'/'+H.DEBRIS.filter(d=>d.b).length);
 const snap=H.DEBRIS.map(d=>d.m.position.clone());st(60*30);const moved=H.DEBRIS.map((d,i)=>snap[i]?d.m.position.distanceTo(snap[i]):-1);
 log('after +30s: count '+H.debrisCount()+' (pieces '+H.DEBRIS.length+', batched '+H.DBATCH.reduce((a,b)=>a+b.n,0)+') max drift '+Math.max(0,...moved).toFixed(3)+' m, min y '+Math.min(...H.DEBRIS.map(d=>d.m.position.y)).toFixed(2));
 // repair (car wash path)
 const n=H.carRepair(P);log('repaired '+n+' parts; target parts off now '+P.parts.filter(q=>q.off).length+' wheels ok '+P.wheels.every(w=>w.m.parent===P.g));
 // fire pops panels
 const F=H.PARKED.find(o=>o!==P&&o!==c&&!o.two&&!o.lr&&o.parts&&!o.burning);const before=H.DEBRIS.length;H.ignite(F.pos.x,F.pos.z,1.1,F,'car',true);st(30);log('fire popped '+(H.DEBRIS.length-before)+' panels, glass broken '+F.parts.find(q=>q.k==='glass').off);
 // stress: 150 pieces
 g.pos.set(P.pos.x+6,0,P.pos.z);const near=H.PARKED.filter(o=>!o.two&&o.parts&&Math.hypot(o.pos.x-g.pos.x,o.pos.z-g.pos.z)<60);let k=0;
 while(H.debrisCount()<150&&k<400){const o=near[k%near.length];k++;const q=o.parts.filter(x=>!x.off&&x.k!=='glass'&&x.k!=='light');if(!q.length){H.carRepair(o);continue;}const pp=q[k%q.length];H.carDamage(o,o.pos.x+pp.x*Math.cos(o.hd)+pp.z*Math.sin(o.hd),o.pos.z-pp.x*Math.sin(o.hd)+pp.z*Math.cos(o.hd),60,0,0);}
 st(2);log('stress: debris total '+H.debrisCount()+' live bodies '+H.DEBRIS.filter(d=>d.b).length);
 const T0=performance.now();H.PHYS.ms=0;for(let i=0;i<60;i++)st(1);const per=(performance.now()-T0)/60;
 log('frame with 150 debris (SwiftShader, whole sim): '+per.toFixed(1)+' ms; physics avg '+H.PHYS.ms.toFixed(2)+' ms');
 st(60*20);log('after settle: bodies '+H.DEBRIS.filter(d=>d.b).length+' batches '+H.DBATCH.length+' total '+H.debrisCount()+' physics '+H.PHYS.ms.toFixed(2)+' ms');
 H.cam.yaw=Math.atan2(P.pos.x-g.pos.x,P.pos.z-g.pos.z);
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);await p.waitForTimeout(500);await p.screenshot({path:'phys.png'});console.log(errs.join('\n'));await b.close();
