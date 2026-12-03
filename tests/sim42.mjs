// Details 7: sound. Surface footsteps, car radios, dog + kids answering honks, hoarse honk, door creaks, wind chimes,
// the organist, crickets that go quiet, gulls over the lake. Mostly checks the logic (and that nothing throws).
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const hasToast=s=>ev(s=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes(s))||'(none)',s);
await ev(()=>{const H=window.__honk;H.step(5,1/60);window.setDay=(d,t)=>{const G=H.G;G.day=d;G.time=t;G.lastTime=t;};setDay(3,12);H.WX.rain=0;H.WX.cover=0;H.WX.wet=0;});
console.log('audio context:',await ev(()=>!!window.__honk.AC_&&!!window.__honk.AC_()));
// 1. surfaces
console.log(await ev(()=>{const H=window.__honk,g=H.goose,o=[];const at=(x,z,f)=>{g.pos.set(x,0,z);g.pos.y=H.groundY?H.groundY(x,z):0;if(f)f();H.DET.surf='-';H.surfStep(1,false,0);o.push(H.DET.surf);};
 let rx=0,rz=0;for(let x=-60;x<60;x+=.5){if(H.onRoad(x,-27.5)){rx=x;rz=-27.5;break;}}at(rx,rz);at(4,10);H.WX.cover=.8;at(4,10);H.WX.cover=0;H.WX.wet=.9;let wx=0,wz=0;outer:for(let z=-40;z<40;z+=.3)for(let x=-60;x<60;x+=.5)if(H.onWalk(x,z)&&!H.onRoad(x,z)){wx=x;wz=z;break outer;}at(wx,wz);H.WX.wet=0;
 return 'surfaces road/grass/snow/wet: '+o.join(' ');}));
// 2. hoarse honk
console.log(await ev(()=>{const H=window.__honk;for(let i=0;i<9;i++){H.doHonk(1);H.step(20,1/60);}const h=H.DET.hoarse.toFixed(2);H.step(600,1/60);return `hoarse after 9 honks ${h}, 10s later ${H.DET.hoarse.toFixed(2)}`;}));
console.log('hoarse toast:',(await hasToast('Your honk is going')).slice(0,60));
// 3. kids + dog
console.log(await ev(()=>{const H=window.__honk,g=H.goose;H.DET.hoarse=0;const kid=H.NPCS.find(n=>n.role==='kid'&&n.active!==false);kid.state='route';g.pos.set(kid.pos.x+4,0,kid.pos.z);H.DET.kidCD=0;H.doHonk(1);window._kid=kid;return 'kid '+kid.name;}));
await W(900);console.log(await ev(()=>{const k=window._kid;return `kid bubble "${k.bubble||k.say||''}" t ${(k.bubbleT||0).toFixed(1)}`;}));
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const D=H.DOG;g.pos.set(D.pos.x+8,0,D.pos.z);H.DET.dogCD=0;H.doHonk(1);return 'honked near '+D.name;}));
await W(1400);console.log('dog toast:',(await hasToast('Answers')).slice(0,60),'flag',await ev(()=>window.__honk.SAVE.det.dogAns));
// 4. door creak + chimes + organ
console.log(await ev(()=>{const H=window.__honk;const I=H.CLASS;H.enterInteriorNow(I);H.step(3,1/60);const a=H.DET.lastIn===I;H.G.cut=0;H.exitInterior();return 'door creak tracked '+a+'; chimes '+H.CHIMES.length;}));
await W(700);
console.log(await ev(()=>{const H=window.__honk,C=H.CHIMES[0];H.goose.pos.set(C.x+1,0,C.z+1);H.step(60,1/60);const r=C.rods[2].rotation.x;setDay(3,15.5);H.goose.pos.set(H.CHP.x,0,H.CHP.z+10);H.DET.orgT=0;H.step(120,1/60);return `chime rod swing ${r.toFixed(3)}; organ chord index ${H.DET.orgI}`;}));
console.log('organ toast:',(await hasToast('organist')).slice(0,60));
// 5. crickets at night
console.log(await ev(()=>{const H=window.__honk;setDay(3,22.5);const C=H.CRICK[0];H.goose.pos.set(C.x+3,0,C.z);H.step(10,1/60);const q=C.quiet>0;H.goose.pos.set(C.x+15,0,C.z);H.step(300,1/60);return `crickets ${H.CRICK.length}; near: quiet ${q}; after leaving: quiet ${C.quiet>0}`;}));
// 6. gulls
console.log(await ev(()=>{const H=window.__honk,g=H.goose;setDay(4,11);g.pos.set(H.LAKE.x+20,0,H.LAKE.z+20);H.step(10,1/60);const vis=H.GULLS[0].g.visible;const br=H.OBJS.find(o=>o.food&&!o.gone&&!o.heldBy&&o.mass<2);g.holding=br;br.heldBy=g;H.DET.gullSw=0;H.step(60,1/60);const sw=H.GULLS.some(q=>q.swoop>0);g.holding=null;br.heldBy=null;return `gulls visible ${vis}; swoop on food ${sw}`;}));
console.log('gull toast:',(await hasToast('Seagull')).slice(0,60));
// 7. car radios
console.log(await ev(()=>{const H=window.__honk;setDay(4,12);const c=H.cars.find(c=>c.g&&c.g.visible!==false&&!c.parked);c.radioK='thump';H.goose.pos.set(c.pos.x+3,0,c.pos.z);const b0=H.DET.crB||0;H.step(60,1/60);return `car radio beats ${(H.DET.crB||0)-b0}`;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
