// Pickleball rules: diagonal serve, side-out scoring, two-bounce rule, kitchen, paddles
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
console.log(await ev(()=>{const H=window.__honk;H.SAVE.tut=99;H.G.time=11;H.step(5,1/60);H.pbStart();H.PB.serve='me';H.pbSetup();H.step(2,1/60);
 const pads=H.OBJS.filter(o=>o.kind==='paddle').length;const out=[`paddles in rack ${pads}, goose paddle ${H.PB.gPad.visible}`];
 // 1. serve straight down the line: wrong box
 H.goose.h=Math.PI/2;H.pbClick();H.step(150,1/60);out.push(`straight serve → "${H.PB.call}" score ${H.PB.me}-${H.PB.them} serve ${H.PB.serve}`);return out.join('\n');}));
await p.waitForTimeout(100);
console.log(await ev(()=>{const H=window.__honk,P=H.PB;const out=[];H.step(120,1/60);
 // 2. Pat serves; goose volleys it before the bounce: two-bounce fault, Pat scores (he served)
 for(let i=0;i<200&&P.st!=='fly';i++)H.step(1,1/60);const b=P.ball.position;let hit=false;for(let i=0;i<120;i++){H.step(1,1/60);if(P.bounces===0&&b.x<P.net-1&&b.y>.5&&b.y<1.5){H.goose.pos.set(b.x,0,b.z);H.pbClick();hit=true;break;}}
 out.push(`volleyed the serve (${hit}) → "${P.call}" score ${P.me}-${P.them} serve ${P.serve}`);return out.join('\n');}));
console.log(await ev(()=>{const H=window.__honk,P=H.PB;const out=[];H.step(200,1/60);
 // 3. play a fair rally: goose serves diagonally and returns whatever comes
 P.serve='me';P.me=0;P.them=0;H.pbSetup();const zs=H.pbServerZ();H.goose.h=Math.atan2(1,-zs*.35);H.pbClick();let hits=0,calls=new Set();const b=P.ball.position;
 for(let i=0;i<60*40&&H.MG.on==='pb';i++){H.step(1,1/60);if(P.callT>2.3)calls.add(P.call);if(P.st==='serveMe'){const z=H.pbServerZ();H.goose.h=Math.atan2(1,-z*.35);H.pbClick();}
  if(P.st==='fly'&&P.toGoose){H.goose.pos.x=Math.min(P.land.x,P.net-P.K-.3);H.goose.pos.z=P.land.z;if(P.bounces>=1&&Math.hypot(b.x-H.goose.pos.x,b.z-H.goose.pos.z)<1.2&&b.y<1.4){H.goose.h=Math.atan2(1,0);if(H.pbClick())hits++;}}}
 out.push(`40 s of play: goose hits ${hits}, score ${P.me}-${P.them}, calls seen: ${[...calls].join(' | ')}`);return out.join('\n');}));
await p.screenshot({path:'tests/out_pickleball.png'});
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
