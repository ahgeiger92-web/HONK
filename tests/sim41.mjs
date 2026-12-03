// Details 6: indoors. Fridge light, the anchor describing you, wall clocks, locked bathroom doors, ceiling fans,
// the mall fountain, Nibbles the hamster, the community board, the chained bank pen, and the mall's hourly genre.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const lastToast=()=>ev(()=>{const t=[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent);return t[t.length-1]||'(none)';});
await ev(()=>{const H=window.__honk;H.step(5,1/60);window.setDay=(d,t)=>{const G=H.G;G.day=d;G.time=t;G.lastTime=t;};setDay(3,12);
 window.go=(I,x,z)=>{const H=window.__honk;if(H.INSIDE_()!==I){H.G.cut=0;H.enterInteriorNow(I);}H.goose.pos.set(x,0,z);H.goose.holding=null;H.step(3,1/60);};
 window.prompt_=()=>{const e=document.getElementById('prompt');return e.classList.contains('hidden')?'(none)':e.textContent;};});
// 1. fridge
console.log(await ev(()=>{const H=window.__honk,F=H.FRIDGES[0];const w=H.worldOf(F.g,0,0,.9);go(F.I,w.x,w.z);const pr=prompt_();H.peck();H.step(30,1/60);const a=F.hinge.rotation.y.toFixed(2),lit=F.spill.visible;H.step(420,1/60);return `fridges ${H.FRIDGES.length}; prompt "${pr}"; open angle ${a} lit ${lit}; after 7s angle ${F.hinge.rotation.y.toFixed(2)}`;}));
console.log('fridge toast:',(await lastToast()).slice(0,90));
// 2. TV anchor
console.log(await ev(()=>{const H=window.__honk,I=H.INSIDE_();const tv=H.OBJS.find(o=>o.kind==='tv'&&I.objs.includes(o));if(!tv)return 'no tv';go(I,tv.pos.x+.8,tv.pos.z);const pr=prompt_();H.peck();return `prompt "${pr}" -> ${document.getElementById('pdname').textContent}: ${document.getElementById('pdtext').textContent.slice(0,230)}`;}));
await ev(()=>window.__honk.closeDlg&&window.__honk.closeDlg());
// 3. clock
console.log(await ev(()=>{const H=window.__honk,I=H.INSIDE_();const C=H.CLOCKS.find(c=>c.I===I);setDay(3,15.5);H.step(2,1/60);return `clocks ${H.CLOCKS.length}; 3:30 -> hour hand ${(-C.hh.rotation.z/(Math.PI*2)*12).toFixed(2)} minute ${(-C.mh.rotation.z/(Math.PI*2)*60).toFixed(0)}`;}));
// 4. bathroom
console.log(await ev(()=>{const H=window.__honk,I=H.INSIDE_();const B=H.BATHS.find(b=>b.I===I);go(I,B.w.x,B.w.z);const pr=prompt_();H.peck();return `baths ${H.BATHS.length} prompt "${pr}"`;}));
console.log('bath toast:',(await lastToast()).slice(0,90));
// 5. fan
console.log(await ev(()=>{const H=window.__honk,I=H.INSIDE_();const F=H.FANS.find(f=>f.I===I);const r0=F.r.rotation.y;const n0=H.FALLF.filter(f=>f.m.visible).length;go(I,F.x,F.z);H.step(150,1/60);return `fans ${H.FANS.length} spun ${(F.r.rotation.y-r0).toFixed(1)} feathers ${n0} -> ${H.FALLF.filter(f=>f.m.visible).length}`;}));
// 6. mall fountain + music
console.log(await ev(()=>{const H=window.__honk,M=H.MALLI;go(M,H.FOUNT.x+2.3,H.FOUNT.z);H.SAVE.cash=5;const pr=prompt_();H.peck();const c1=H.SAVE.cash;H.step(2,1/60);const pr2=prompt_();H.peck();return `fountain prompt "${pr}" cash 5 -> ${c1} (robbed), then "${pr2}" -> ${H.SAVE.cash}`;}));
console.log('fountain toast:',(await lastToast()).slice(0,100));
console.log(await ev(()=>{const H=window.__honk;H.step(5,1/60);const a=H.STATIONS[H.RADIO.st].k;setDay(3,16.2);H.step(5,1/60);const b=H.STATIONS[H.RADIO.st].k;return `mall music ${a} -> ${b} (mallSt ${H.RADIO.mallSt})`;}));
console.log('music toast:',(await lastToast()).slice(0,100));
// 7. hamster
console.log(await ev(()=>{const H=window.__honk,HM=H.HAM;go(H.CLASS,HM.x,HM.z+1.2);H.step(30,1/60);const w0=HM.wheel.rotation.z;H.step(30,1/60);const still=Math.abs(HM.wheel.rotation.z-w0)<.01;const pr=prompt_();H.peck();const w1=HM.wheel.rotation.z;H.step(30,1/60);return `watching: wheel still ${still}; prompt "${pr}"; after tap wheel moved ${(w1-HM.wheel.rotation.z).toFixed(1)}`;}));
// 8. community board
console.log(await ev(()=>{const H=window.__honk;H.SAVE.det.log.push({t:'Pecked Brad',d:1,h:9,w:1});go(H.COMM,H.CBOARD.w.x,H.CBOARD.w.z);const pr=prompt_();H.peck();return `board prompt "${pr}"; ${document.getElementById('pdtext').textContent.slice(0,200)}`;}));
await ev(()=>window.__honk.closeDlg&&window.__honk.closeDlg());
// 9. bank pen
console.log(await ev(()=>{const H=window.__honk,P=H.PEN;go(H.BANK,P.pos.x,P.pos.z+.6);H.goose.h=Math.PI;H.step(2,1/60);H.grabDrop();H.step(2,1/60);const held=H.goose.holding===P;H.goose.pos.z+=1.6;H.step(10,1/60);return `pen grabbed ${held}; walked off: still holding ${H.goose.holding===P}, chain visible ${P.chain.visible}`;}));
console.log('pen toast:',(await lastToast()).slice(0,90));
// leave the mall music check
await ev(()=>{const H=window.__honk;go(H.MALLI,H.FOUNT.x+2.5,H.FOUNT.z);H.G.cut=0;H.exitInterior();});await W(700);
console.log(await ev(()=>{const H=window.__honk;H.step(5,1/60);return `outside: radio st ${H.RADIO.st} mallSt ${H.RADIO.mallSt}`;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
