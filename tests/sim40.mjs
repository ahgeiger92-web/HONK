// Details 5: consequences that stick. Gazette headlines, WPUB damage report, chalk outlines, pothole patches,
// saplings, boarded windows, primer doors, escalating NO GEESE signs, insurance Mondays, wet concrete footprints.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const hasToast=s=>ev(s=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes(s))||'(none)',s);
await ev(()=>{const H=window.__honk;H.step(5,1/60);window.setDay=(d,t)=>{const G=H.G;G.day=d;G.time=t;G.lastTime=t;};H.WX.rain=0;});
// 1. gazette + radio
console.log(await ev(()=>{const H=window.__honk,L=H.SAVE.det.log;setDay(5,9);for(const t of ['Set off a car alarm','Set off a car alarm','Blew up a car','Pecked Brad','Stole Gary’s newspaper'])L.push({t,d:4,h:12,w:1});L.push({t:'Set off a car alarm',d:5,h:8,w:1});
 const g=H.gazette();const news=H.detNews().map(x=>x[1]);return 'GAZETTE:\n'+g+'\nNEWS:\n'+news.join('\n');}));
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const o=H.OBJS.find(q=>q.kind==='paper'&&!q.gone);g.pos.set(o.pos.x-.55,0,o.pos.z);g.h=Math.PI/2;H.step(2,1/60);g.holding=null;H.grabDrop();H.step(2,1/60);const held=g.holding===o;H.useItem();const t=document.getElementById('pdname').textContent;H.closeDlg&&H.closeDlg();g.holding&&H.grabDrop();return `paper held ${held} dialog "${t}"`;}));
// 2. chalk outline
console.log(await ev(()=>{const H=window.__honk,g=H.goose;g.pos.set(4,0,10);H.step(2,1/60);H.hurtGoose(500,'car');H.step(3,1/60);const n=H.CHALKM.length;const c=H.SAVE.det.chalk[0];setDay(6,9);H.step(40,1/60);const n2=H.CHALKM.length;setDay(8,9);H.step(40,1/60);return `chalk ${n} at ${c&&c.x},${c&&c.z}; day+1 ${n2}; day+3 ${H.CHALKM.length}`;}));
await W(5000);await ev(()=>{const H=window.__honk;H.step(400,1/60);});
// 3. pothole patch
console.log(await ev(()=>{const H=window.__honk;const c=H.cars.find(c=>!c.exploded&&H.onRoad(c.pos.x,c.pos.z));H.carExplode(c,null);const n=H.SAVE.det.holes.length;H.step(2,1/60);const a=H.HOLEM.length;setDay(9,9);H.step(40,1/60);return `holes saved ${n}, patches same day ${a}, next day ${H.HOLEM.length}`;}));
// 4. saplings
console.log(await ev(()=>{const H=window.__honk;const t=H.TREES.find(t=>t.state==='up'&&!t.burnt);H.fellTree(t,1);for(let i=0;i<120;i++)H.step(1,1/60);const st=t.state;H.step(40,1/60);const a=!!t.sap;setDay(11,9);H.step(40,1/60);return `tree ${st}, sapling day 0 ${a}, day +2 ${!!t.sap} scale ${t.sap&&t.sap.scale.x.toFixed(2)}`;}));
// 5. boarded windows
console.log(await ev(()=>{const H=window.__honk,g=H.goose,G=H.G;const I=H.INTL.find(I=>I.kind==='house'&&I.win&&!I.broken);g.pos.set(I.win.x,0,I.win.z+I.face*.9);H.step(2,1/60);for(let i=0;i<3;i++)H.peckWindow();const br=I.broken;g.pos.set(0,0,10);H.step(40,1/60);
 setDay(12,9);H.step(40,1/60);const bd=I.boarded&&I.boards.visible&&!I.broken;g.pos.set(I.win.x,0,I.win.z+I.face*.9);H.step(2,1/60);for(let i=0;i<3;i++)H.peckWindow();g.pos.set(0,0,10);H.step(40,1/60);return `${I.name} win ${I.win.x},${I.win.z}: broken ${br}; next day boarded ${bd}; pecked again: broken ${I.broken} boards visible ${I.boards.visible}`;}));
await ev(()=>{const H=window.__honk;if(H.INSIDE_())H.exitInterior();});await W(700);await ev(()=>{const H=window.__honk;H.goose.pos.set(0,0,10);H.step(5,1/60);});
console.log('board toast:',(await hasToast('Plywood')).slice(0,90));
// 6. primer
console.log(await ev(()=>{const H=window.__honk;const c=H.cars.find(c=>!c.exploded&&!c.two);c.dmgT=1;H.G.t=Math.max(H.G.t,500);const far=H.goose.pos.clone();H.goose.pos.set(c.pos.x+200,0,c.pos.z);H.debrisPrune();H.goose.pos.copy(far);return `primer panel on repaired car ${!!c.primer}`;}));
// 7. NO GEESE signs
console.log(await ev(()=>{const H=window.__honk;H.SAVE.det.log.push({t:'Revved a chainsaw',d:12,h:9,w:1});H.step(40,1/60);return 'signs '+H.NOGS.filter(S=>S.g.visible).length+'/'+H.NOGS.length+': '+H.NOGS[0].key;}));
// 8. insurance Monday
console.log(await ev(()=>{const H=window.__honk;setDay(15,8);H.step(40,1/60);const P=H.POSTS.find(q=>q.author==='Westhaven Mutual Insurance');return 'insurance: '+(P?P.text:'(none)')+' prem '+H.SAVE.det.prem;}));
// 9. wet concrete (Thursday)
console.log(await ev(()=>{const H=window.__honk,g=H.goose,C=H.CONC;if(!C)return 'no concrete spot';setDay(18,9);H.step(40,1/60);const wet=C.wet.visible;g.pos.set(C.x-1.4,0,C.z);g.h=Math.PI/2;for(let i=0;i<24;i++){g.pos.x+=.12;H.step(1,1/60);}const n=H.SAVE.det.conc.p.length;
 setDay(19,10);H.step(40,1/60);return `[inside ${H.INSIDE_()&&H.INSIDE_().name} prison ${H.G.prison} car ${!!(H.DRV&&H.DRV.car)} y ${g.pos.y.toFixed(2)} dead ${H.HP.dead}] concrete at ${C.x},${C.z} wet ${wet}, prints ${n} (${C.prints.length} meshes); friday wet ${C.wet.visible} slab ${C.g.visible}`;}));
console.log('conc toast:',(await hasToast('Wet cement')).slice(0,90));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
