import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,K=H.keys,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 try{st(20);
 const c=H.PARKED[0];g.pos.set(c.pos.x+2,0,c.pos.z);st(3);log('ns '+(H.nearestStealable()&&H.nearestStealable().type)+' g '+g.pos.x.toFixed(2)+','+g.pos.z.toFixed(2)+' c '+c.pos.x+','+c.pos.z+' dir '+JSON.stringify(c.dir)+' all '+H.ALLCARS().length);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());const cc=H.DRV.car;log('driving '+!!cc+' type '+(cc&&cc.type));
 const c2=cc;K.KeyW=true;st(120);log(' pos '+c2.pos.x.toFixed(1)+','+c.pos.z.toFixed(1)+','+c2.pos.z.toFixed(1)+' sp '+c2.sp.toFixed(1)+' hd '+c2.hd.toFixed(2));K.KeyA=true;st(90);K.KeyA=false;st(120);K.KeyW=false;log(' pos '+c2.pos.x.toFixed(1)+','+c2.pos.z.toFixed(1)+' sp '+c2.sp.toFixed(1)+' menace '+H.G.menace.toFixed(0));
 K.Space=true;st(60);K.Space=false;(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());st(5);log('exited '+(H.DRV.car===null)+' goose '+g.pos.x.toFixed(1)+','+g.pos.z.toFixed(1)+' car col '+!!c2.col+' glb '+H.GLB.ok);
 // block traffic and steal
 g.pos.set(0,0,-26+1.75);g.h=0;st(60*12);const tc=H.cars.filter(c=>c.lane===H.cars[0].lane).sort((a,b)=>H.goose.pos.distanceTo(a.pos)-H.goose.pos.distanceTo(b.pos))[0];log('nearest traffic v '+tc.v.toFixed(1)+' d '+g.pos.distanceTo(tc.pos).toFixed(1));
 g.pos.set(tc.pos.x+tc.dir.z*1.5,0,tc.pos.z-tc.dir.x*1.5);st(1);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());log('stole traffic '+(H.DRV.car===tc)+' stolen '+tc.stolen);K.KeyW=true;st(90);K.KeyW=false;st(30);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());st(30);
 // truck
 H.G.menace=80;st(5);log('dale '+H.DALE.active+' truck vis '+H.TRUCK.g.visible);const T=H.TRUCK;g.pos.set(T.pos.x-2,0,T.pos.z);st(2);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());log('truck driving '+(H.DRV.car===T)+' gtg '+H.SAVE.done.includes('gtg')+' joyride '+H.SAVE.done.includes('joyride'));
 K.KeyW=true;st(100);K.KeyW=false;st(40);log(' truck pos '+T.pos.x.toFixed(1)+','+T.pos.z.toFixed(1));H.G.menace=30;st(600);log('dale '+H.DALE.cmode+' active '+H.DALE.active);(H.PARKED.forEach(c=>c.lockState='open'),H.stealPress());st(60*15);log('after exit dale active '+H.DALE.active+' truck vis '+T.g.visible);
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);console.log(errs.join('\n'));await p.screenshot({path:'drive.png'});await b.close();
