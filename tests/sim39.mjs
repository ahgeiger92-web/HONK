// Details 4: the town's own life. Delivery van + porch packages, Pickles and Rosa, lawns + Hal's Saturday mow,
// raccoons on bin night, yard sale signs, Waffles the lost cat, the ice cream truck (kids chase it; buy a cone),
// the gas sign and the employee of the month.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const hasToast=s=>ev(s=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes(s))||'(none)',s);
await ev(()=>{const H=window.__honk;H.step(5,1/60);window.setDay=(d,t)=>{const G=H.G;G.day=d;G.time=t;G.lastTime=t;};H.WX.rain=0;H.WX.cover=0;});
console.log(await ev(()=>{const H=window.__honk;return 'house rows: '+H.HROWS.map(r=>r.hs.length+'@z'+r.lane.toFixed(0)).join(' ');}));
// 1. delivery van
console.log(await ev(()=>{const H=window.__honk,g=H.goose;setDay(15,10.05);g.pos.set(0,0,0);H.step(40,1/60);const on=H.VAN.on;let n=0;while(H.VAN.on&&n<8000){H.step(30,1/60);n+=30;setDay(15,10.5);}
 const out=H.PKGS.filter(o=>!o.gone);return `van started ${on}, finished after ${n} frames, packages on porches ${out.length}`;}));
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const o=H.PKGS.find(q=>!q.gone);g.pos.set(o.pos.x-.55,0,o.pos.z);g.h=Math.PI/2;H.step(2,1/60);g.holding=null;H.grabDrop();H.step(40,1/60);const held=g.holding===o;
 const logged=H.SAVE.det.log.some(e=>e.t.includes('package'));H.useItem();H.step(2,1/60);return `grabbed ${held} logged ${logged} opened ${o.opened} holding after ${!!g.holding}`;}));
console.log('package toast:',(await hasToast('You opened it')).slice(0,100));
// 2. Pickles
console.log(await ev(()=>{const H=window.__honk,g=H.goose,P=H.PICK;if(!P)return 'no pickles';g.pos.set(P.ax+3,0,P.az);H.step(60,1/60);const moved=Math.hypot(P.pos.x-P.ax,P.pos.z-P.az);
 const R=H.NPCS.find(n=>n.id==='rosa');const st=R.routes.mail.reduce((b,w)=>Math.abs(w[0]-P.h.x)<Math.abs(b[0]-P.h.x)?w:b);return `pickles at house ${P.h.x.toFixed(0)},${P.h.z.toFixed(0)} lunged ${moved.toFixed(2)}m, rosa stop there waits ${st[2]}s`;}));
// 3. lawns
console.log(await ev(()=>{const H=window.__honk,L=H.LAWNS,o=[];const m=new (H.goose.pos.constructor)();const hgt=()=>{let s=0;for(const l of L)for(const q of l.ids){const M4=new (H.scene.matrix.constructor)();L.im.getMatrixAt(q.i,M4);s+=M4.elements[5];}return (s/L.reduce((a,l)=>a+l.ids.length,0)).toFixed(3);};
 setDay(12,18);H.step(40,1/60);o.push('fri '+hgt());setDay(13,10.5);H.step(40,1/60);o.push('sat 10:30 '+hgt()+' hal '+H.HAL.h.g.visible);setDay(13,13);H.step(40,1/60);o.push('sat 13:00 '+hgt()+' hal '+H.HAL.h.g.visible);setDay(15,12);H.step(40,1/60);o.push('mon '+hgt());return 'lawns '+L.length+': '+o.join(' | ');}));
// 4. raccoons on bin night (Tuesday)
console.log(await ev(()=>{const H=window.__honk,g=H.goose;setDay(9,8);H.spawnBins();g.pos.set(60,0,60);setDay(9,21);H.step(40,1/60);const vis=H.RACC.filter(R=>R.r.g.visible).length;const tipped=H.BINS.filter(o=>o.tipped).length;
 const R=H.RACC.find(R=>R.r.g.visible);if(R){g.pos.set(R.pos.x+2,0,R.pos.z);H.step(200,1/60);}return `bins ${H.BINS.length} raccoons ${vis} tipped ${tipped} after goose: visible ${H.RACC.filter(R=>R.r.g.visible).length}`;}));
// 5. yard sale signs
console.log(await ev(()=>{const H=window.__honk;setDay(12,10);H.step(40,1/60);const a=H.YSIGNS.filter(g=>g.visible).length;setDay(10,10);H.step(40,1/60);return `yard sale signs friday ${a}/${H.YSIGNS.length}, wednesday ${H.YSIGNS.filter(g=>g.visible).length}`;}));
// 6. Waffles
console.log(await ev(()=>{const H=window.__honk,g=H.goose,Wf=H.WAFF;setDay(10,10);H.step(40,1/60);const posters=H.WPOST.filter(q=>q.visible).length;if(!Wf.c)return 'no cat';g.pos.set(Wf.pos.x+1.5,0,Wf.pos.z);H.step(40,1/60);const st=Wf.state;
 const cash0=H.SAVE.cash||0;const hp={x:Wf.home.x+1.5*(Wf.home.face>0?1:-1),z:Wf.home.z+(Wf.home.face>0?1:-1)*4.75};g.pos.set(hp.x,0,hp.z+(Wf.home.face>0?3:-3));Wf.pos.set(g.pos.x+1,0,g.pos.z);H.step(80,1/60);
 return `posters ${posters}, cat ${st}, then ${Wf.state}; saved ${H.SAVE.det.waffles} cash +${(H.SAVE.cash||0)-cash0}`;}));
// 7. ice cream truck
console.log(await ev(()=>{const H=window.__honk,g=H.goose;let d=15;while((H.G.day=d,H.seasonName())==='Winter')d++;setDay(d,14.1);g.pos.set(0,0,-60);H.step(40,1/60);const on=H.ICE.on;const kid=H.NPCS.find(n=>n.role==='kid'&&n.active!==false);kid.state='route';kid._dp=null;kid.pos.set(H.ICE.g.position.x+20,0,H.ICE.g.position.z+4);
 const d0=Math.hypot(kid.pos.x-H.ICE.g.position.x,kid.pos.z-H.ICE.g.position.z);H.step(120,1/60);const d1=Math.hypot(kid.pos.x-H.ICE.g.position.x,kid.pos.z-H.ICE.g.position.z);
 let n=0;while(H.ICE.on&&H.ICE.wait<=0&&n<6000){H.step(20,1/60);n+=20;setDay(d,14.2);}H.SAVE.cash=10;const tp=H.ICE.g.position;g.pos.set(tp.x+2,0,tp.z);g.holding=null;H.step(1,1/60);H.peck();H.step(2,1/60);
 return `truck on ${on} kid ${kid.name} distance ${d0.toFixed(1)} -> ${d1.toFixed(1)}; stopped after ${n}; bought: holding ${g.holding&&g.holding.name} cash ${H.SAVE.cash}`;}));
// 8. signs
console.log(await ev(()=>{const H=window.__honk;const a=H.GASS.t.mat.map&&H.GASS.t.mat.map.uuid,e=H.EOTMB.t.mat.map&&H.EOTMB.t.mat.map.uuid;setDay(30,9);H.step(40,1/60);return `gas sign redrawn ${!!a&&a!==H.GASS.t.mat.map.uuid}, eotm redrawn ${!!e&&e!==H.EOTMB.t.mat.map.uuid}`;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
