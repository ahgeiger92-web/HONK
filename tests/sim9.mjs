import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{window.__q=1;const H=window.__honk,g=H.goose,K=H.keys,out=[];const st=n=>H.step(n,1/30);const log=m=>out.push(m);
 const R=()=>H.RESP.map(r=>r.kind+':'+r.state+(r.crew[0].inCar?'(car)':'(foot)')+' d'+r.car.pos.distanceTo(g.pos).toFixed(0)).join(' | ');
 try{st(10);
 // steal parked car -> menace
 const c=H.PARKED[0];g.pos.set(c.pos.x+2,0,c.pos.z);st(2);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());log('menace after steal '+H.G.menace.toFixed(0)+' lvl '+H.G.level+' levels '+H.LEVELS.length);
 (H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());st(30);
 // hit a person: drive a car at an NPC directly
 const n=H.ED;n.state='react';n.stateT=99;st(1);n.pos.set(0,0,-26);const c2=H.PARKED[1];g.pos.set(c2.pos.x+2,0,c2.pos.z);st(1);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());const car=H.DRV.car;
 car.pos.set(-14,0,-26);const free=x=>!H.CL.some(c=>c.h>0&&x>c.x0-1.2&&x<c.x1+1.2&&-26>c.z0-1.2&&-26<c.z1+1.2);log(' free '+[-14,-10,-6,-2].map(free));for(const t of H.cars){t.g.visible=false;}car.hd=Math.PI/2;car.sp=12;H.keys.KeyW=true;let hit=false;for(let t=0;t<4&&!hit;t++){n.rollT=0;n.diveCD=0;n.pos.set(0,0,-26);car.pos.set(-14,0,-26);car.hd=Math.PI/2;car.sp=12;for(let i=0;i<40&&!hit;i++){st(1);hit=n.state==='hurt';if(i%10==0)log(' car '+car.pos.x.toFixed(1)+','+car.pos.z.toFixed(1)+' sp '+car.sp.toFixed(1)+' ed '+n.pos.x.toFixed(1)+','+n.pos.z.toFixed(1)+' '+n.state+' act '+n.active);}}H.keys.KeyW=false;
 log('ED hurt '+hit+' menace '+H.G.menace.toFixed(0)+' lvl '+H.G.level+' HURT '+H.HURT.size);
 car.sp=0;st(10);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());st(5);g.pos.set(30,0,30);
 for(let i=0;i<12;i++){st(60);if(i==0)log(" feed "+[...document.querySelectorAll("#toasts *")].map(e=>e.textContent).slice(-4).join(" ; "));if(i%3==0)log(' t'+i*2+' '+R()+' ED '+n.state);if(n.state!=='hurt')break;}
 log('ED after '+n.state+' bandage '+!!n.bandage);for(const t of H.cars)t.g.visible=true;
 // fire
 H.G.menace=0;st(2);const tr=H.TREES.find(t=>t.state==='up');H.ignite(tr.x,tr.z,2.6,tr,'tree',true);log('fires '+H.FIRES.length+' menace '+H.G.menace.toFixed(0));
 for(let i=0;i<20;i++){st(60);if(i%3==0)log(' fire t'+i*2+' n='+H.FIRES.length+' '+R()+' int '+(H.FIRES[0]&&H.FIRES[0].int.toFixed(2)));if(!H.FIRES.length)break;}
 log('tree burnt '+!!tr.burnt+' fires '+H.FIRES.length);
 // police chase on foot
 H.G.menace=130;g.pos.set(-10,0,10);st(2);log('lvl '+H.G.level+' heli '+H.HELI.on);
 let busted=false;for(let i=0;i<30;i++){st(30);if(i%5==0)log(' pol '+R()+' goose '+g.pos.x.toFixed(0)+','+g.pos.z.toFixed(0)+' cut '+H.G.cut);if(H.G.cut>0){busted=true;break;}}
 log('busted '+busted+' menace '+H.G.menace.toFixed(0));st(60);log('goose at '+g.pos.x.toFixed(1)+','+g.pos.z.toFixed(1)+' resp '+R());
 // fed level
 H.G.menace=200;st(60*6);log('lvl '+H.G.level+' '+R()+' heli fed '+H.HELI.fed+' done '+H.SAVE.done.filter(x=>['mostwanted','fivealarm','codethree'].includes(x)));
 // steal police car
 const pr=H.RESP.find(r=>r.kind==='police'&&!r.crew[0].inCar);if(pr){g.pos.set(pr.car.pos.x+2,0,pr.car.pos.z);st(1);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());log('stole cop car '+(H.DRV.car===pr.car)+' codethree '+H.SAVE.done.includes('codethree')+' menace '+H.G.menace.toFixed(0));K.KeyW=true;st(60);K.KeyW=false;st(90);log(' chase '+R());}
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);console.log(errs.join('\n'));await p.screenshot({path:'sim9.png'});await b.close();
