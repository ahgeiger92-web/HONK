import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:900,height:520}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(2500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(2500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,K=H.keys,out=[];const st=n=>H.step(n,1/30);const log=m=>out.push(m);
 try{st(5);
 // motorcycle
 const m=H.PARKED.find(c=>c.type==='moto');g.pos.set(m.pos.x+1.2,0,m.pos.z);st(1);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());const c=H.DRV.car;log('on moto '+(c===m)+' label '+(c&&c.label)+' menace '+H.G.menace.toFixed(0));
 c.pos.set(-60,0,32);c.hd=0;K.KeyW=true;st(60);log(' moto sp '+c.sp.toFixed(1)+' pos '+c.pos.x.toFixed(0)+','+c.pos.z.toFixed(0));K.KeyA=true;st(10);log(' lean '+c.g.rotation.z.toFixed(2));K.KeyA=false;
 // crash into the police station wall at speed -> wipeout
 log(" lean0 "+c.g.rotation.z.toFixed(2));c.pos.set(107,0,-29);c.hd=Math.PI;c.sp=15;st(20);K.KeyW=false;log(' after wall: driving '+!!H.DRV.car+' goose '+g.pos.x.toFixed(1)+','+g.pos.z.toFixed(1)+' air '+g.air);
 st(30);
 // bike
 const bk=H.PARKED.find(c=>c.type==='bike');g.pos.set(bk.pos.x+1,0,bk.pos.z);st(1);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());log('on bike '+(H.DRV.car===bk));if(H.DRV.car){K.KeyW=true;st(90);K.KeyW=false;log(' bike sp '+H.DRV.car.sp.toFixed(1));(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());}
 // police across the big map
 g.pos.set(-120,0,-60);st(2);H.G.menace=130;st(2);let near=1e9;for(let i=0;i<40;i++){st(30);const r=H.RESP.find(r=>r.kind==='police');if(r)near=Math.min(near,r.car.pos.distanceTo(g.pos));}
 log('police min dist '+near.toFixed(0)+' resp '+H.RESP.map(r=>r.kind+':'+r.state+'@'+r.car.pos.x.toFixed(0)+','+r.car.pos.z.toFixed(0)).join(' '));
 // traffic on outer loop moving?
 const oc=H.cars.filter(c=>c.lane===H.LANES?.[2]);log('cars total '+H.cars.length+' outer sample v '+H.cars.slice(9,14).map(c=>c.v.toFixed(1)).join(','));
 // cows
 log('cows '+H.COWS.length+' cow0 '+H.COWS[0].pos.x.toFixed(0)+','+H.COWS[0].pos.z.toFixed(0));
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);
// real-time bust -> loader -> prison
console.log(await p.evaluate(()=>{const H=window.__honk;H.G.menace=130;H.bust(null);return 'busted cut '+H.G.cut;}));
await p.waitForTimeout(16000);
console.log(await p.evaluate(()=>{const H=window.__honk;return 'prison '+!!H.G.prison+' loading '+H.G.loading+' loader shown '+document.getElementById('loader').classList.contains('show')+' goose '+(H.goose.pos.x-1000).toFixed(1)+','+H.goose.pos.z.toFixed(1)+' sentence '+(H.G.prison&&H.G.prison.sentence);}));
await p.screenshot({path:'s11.png'});
console.log(errs.join('\n'));await b.close();
