// Lake / pond swimming look
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
for(const [nm,x,z] of [['lake',-112,-170],['pond',-6,2]]){
 console.log(await ev(([x,z])=>{const H=window.__honk,g=H.goose;H.SAVE.tut=99;H.G.time=9;g.pos.set(x,0,z);g.h=Math.PI/2;H.step(90,1/60);if(H.cam){H.cam.yaw=Math.PI/2;H.cam.pitch=.3;H.cam.lastMouse=H.G.t;H.step(30,1/60);}const bb=new H.THREE.Box3().setFromObject(H.GZ.body);return `body.y ${H.GZ.body.position.y.toFixed(2)} bbox y ${bb.min.y.toFixed(2)}..${bb.max.y.toFixed(2)} y ${g.pos.y.toFixed(3)} swim ${g.swim} hidden ${g.hidden}`;},[x,z]));
 await p.waitForTimeout(300);await p.screenshot({path:`tests/out_swim_${nm}.png`});}
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
