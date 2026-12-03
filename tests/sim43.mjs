// Details 8: animals. Sheldon late, Rocco's pile, Duncan's salute, Biscuit's gifts, squirrels + bread, pigeon wave,
// the duck line, cats on warm hoods, frogs + radio, the Canada goose.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{const H=window.__honk;H.step(5,1/60);window.setDay=(d,t)=>{const G=H.G;G.day=d;G.time=t;G.lastTime=t;};setDay(3,12);H.WX.rain=0;H.WX.cover=0;});
// 1. Sheldon late
console.log(await ev(()=>{const H=window.__honk,S=H.SHELDON,g=H.goose;S.follow=true;g.pos.set(S.pos.x+25,0,S.pos.z);H.step(30,1/60);const late=S.late;g.pos.set(S.pos.x+1.5,0,S.pos.z);H.step(5,1/60);const r=`sheldon late ${late} -> arrived ${!S.late} said ${(S.bubbleT||0).toFixed(1)} flag ${H.SAVE.det.shelLate}`;S.follow=false;return r;}));
// 2. Rocco's pile
console.log(await ev(()=>{const H=window.__honk,P=H.PILE,g=H.goose;const n0=P.im.count;const o=H.OBJS.find(q=>!q.gone&&/jewelry|trophy|bottle|wrench|wallet/.test(q.kind)&&!q.heldBy);g.pos.set(P.x+2,0,P.z);H.step(40,1/60);o.pos.set(P.x+.5,0,P.z);o.mesh.position.copy(o.pos);o.rest=true;H.step(40,1/60);return `pile ${n0} -> ${P.im.count}; ${o.name} gone ${o.gone} shiny ${H.SAVE.det.shiny} seen ${H.SAVE.det.pileSeen}`;}));
// 3. Duncan salutes
console.log(await ev(()=>{const H=window.__honk,D=H.DUNCAN;D.pos.set(-44,0,104);D.salCD=0;H.goose.pos.set(-40,0,100);H.step(40,1/60);const s=D.salT>0||H.SAVE.det.salute;D.pos.copy(D.home);return `duncan saluted ${!!s}`;}));
// 4. Biscuit gift
console.log(await ev(()=>{const H=window.__honk,D=H.DOG,g=H.goose;setDay(5,10);for(let i=0;i<60;i++){g.pos.set(D.pos.x+2,0,D.pos.z);H.step(20,1/60);}const t=H.SAVE.det.bisT;setDay(6,8);g.pos.set(0,0,20);H.step(40,1/60);const gift=H.OBJS.find(o=>o.gift);return `time near biscuit ${t}; gift next morning: ${gift&&gift.name}`;}));
// 5. squirrel + bread
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const a=H.WILD.find(q=>q.sp==='squirrel'&&q.amb);const br=H.OBJS.find(o=>/bread|baguette/.test(o.kind)&&!o.gone&&!o.heldBy);br.pos.set(a.pos.x+4,0,a.pos.z);br.mesh.position.copy(br.pos);br.rest=true;g.pos.set(a.pos.x+12,0,a.pos.z);
 let n=0;while(!br.gone&&n<3000){H.step(20,1/60);n+=20;}return `squirrel took bread ${br.gone} after ${n} frames`;}));
// 6. pigeons wave
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const ps=H.WILD.filter(a=>a.sp==='pigeon'&&a.amb);const a=ps.find(q=>Math.hypot(q.pos.x-11,q.pos.z-32.6)<3)||ps[0];g.pos.set(a.pos.x+1,0,a.pos.z);H.step(20,1/60);const f=ps.filter(b=>b.flee>0).length;H.step(60,1/60);return `pigeons fleeing after 20 frames ${f}, after 80 ${ps.filter(b=>b.flee>0).length}; wave toast flag ${H.SAVE.det.wave}`;}));
// 7. duck line
console.log(await ev(()=>{const H=window.__honk,g=H.goose,D=H.DUCKS_();setDay(8,12);H.step(60,1/60);const br=H.OBJS.find(o=>/bread|baguette|roll/.test(o.kind)&&!o.gone&&!o.heldBy);g.pos.set(H.POND.x+H.POND.rx+3,0,H.POND.z);g.swim=false;g.holding=br;br.heldBy=g;
 for(let i=0;i<150;i++){g.pos.x+=.03;H.step(2,1/60);}const lined=D.filter(d=>d.line).length+` [hold ${g.holding&&g.holding.kind} swim ${g.swim} in ${!!H.INSIDE_()} car ${!!H.DRV.car} flee ${D.map(d=>d.flee.toFixed(1))} pd ${Math.hypot(g.pos.x-H.POND.x,g.pos.z-H.POND.z).toFixed(1)}]`;const ds=D.map(d=>Math.hypot(d.g.position.x-g.pos.x,d.g.position.z-g.pos.z).toFixed(1)).join(',');g.holding=null;br.heldBy=null;H.step(300,1/60);return `ducks in line ${lined} (dist ${ds}); after dropping bread line ${D.filter(d=>d.line).length}`;}));
// 8. warm hood
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const cat=H.WILD.find(a=>a.sp==='cat'&&a.amb);const c=H.ALLCARS().find(c=>c.parked&&!c.two);c.warmT=H.G.t;cat.pos.set(c.pos.x+5,0,c.pos.z);g.pos.set(c.pos.x+20,0,c.pos.z+20);let n=0;while(!cat.onHood&&n<2400){H.step(20,1/60);n+=20;}const dbg=`[cat ${cat.pos.x.toFixed(1)},${cat.pos.z.toFixed(1)} car ${c.pos.x.toFixed(1)},${c.pos.z.toFixed(1)} hood ${c.warmCat===cat} warmT ${c.warmT}]`;
 const y=cat.mesh.g.position.y.toFixed(2);g.pos.set(c.pos.x+1.2,0,c.pos.z);H.step(40,1/60);return `${dbg} cat on hood ${!!cat.onHood||n<2400} after ${n} (y ${y}); goose came: hood ${!!cat.hood}`;}));
// 9. frogs
console.log(await ev(()=>{const H=window.__honk;const c=H.ALLCARS().find(c=>c.parked&&!c.two);const k0=H.DET.frogK||0;H.DRV.car=c;const p0=c.pos.clone();c.pos.set(H.POND.x+12,0,H.POND.z);H.RADIO.st=1;for(let i=0;i<40;i++)H.DET.tick.forEach(f=>f(.1));H.DRV.car=null;c.pos.copy(p0);return `frog croaks ${(H.DET.frogK||0)-k0}`;}));
// 10. Canada goose
console.log(await ev(()=>{const H=window.__honk,R=H.RIVAL,g=H.goose;setDay(12,10);H.step(40,1/60);const on=R.state;g.pos.set(R.pos.x+5,0,R.pos.z);H.step(10,1/60);for(let i=0;i<3;i++){H.doHonk(1);H.step(30,1/60);}const st=R.state;H.step(600,1/60);return `friday rival ${on}; after 3 honks ${st}; later ${R.state} visible ${R.g.visible}; wins ${H.SAVE.det.rivalWins}`;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
