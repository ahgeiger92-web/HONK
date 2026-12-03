// Details 2: people noticing things. Crime log + grudges, Gary's notebook, wanted posters by tier, kids pointing,
// stepping around a sitting goose, joggers at red lights, Brad's watch, bystander filming, HOA gossip.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const shots=process.argv[2];
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const dlg=()=>ev(()=>document.getElementById('pdlg').classList.contains('show')?document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.replace(/\n/g,' / ').slice(0,260):'(no dialog)');
const toasts=()=>ev(()=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).slice(0,4).join(' || '));
await ev(()=>{const H=window.__honk;H.step(5,1/60);});
// 1. steal Ed's sandwich, log it, next day Ed brings it up
console.log(await ev(()=>{const H=window.__honk,g=H.goose,G=H.G,o=[];const s=H.OBJS.find(q=>q.owner==='ed'&&q.food);g.pos.set(s.pos.x-.6,0,s.pos.z);g.h=Math.atan2(s.pos.x-g.pos.x,s.pos.z-g.pos.z);H.step(2,1/60);H.grabDrop();H.step(2,1/60);
 o.push('holding '+(g.holding&&g.holding.name)+' log '+H.SAVE.det.log.map(e=>e.t).join('; ')+' stolen '+JSON.stringify(H.SAVE.det.stolen));H.grabDrop();
 const ed=H.NPCS.find(n=>n.id==='ed');ed.state='route';G.day=(G.day||1)+1;g.pos.set(ed.pos.x+2,0,ed.pos.z);ed.sayCD=0;H.DET.grudgeCD=0;H.step(40,1/60);o.push('ed grudge k='+H.SAVE.det.stolen[0].k+' bubbleT '+(ed.bubbleT||0).toFixed(1));return o.join('\n');}));
// 2. Gary's notebook
console.log(await ev(()=>{const H=window.__honk,g=H.goose,N=H.NOTEBOOK;g.pos.set(N.pos.x-.5,0,N.pos.z);g.h=Math.atan2(N.pos.x-g.pos.x,N.pos.z-g.pos.z);H.step(2,1/60);H.grabDrop();H.step(40,1/60);return 'holding notebook '+(g.holding===N);}));
await W(500);console.log('toast:',(await toasts()).slice(0,140));
await ev(()=>{const H=window.__honk;H.useItem();});await W(300);console.log('notebook:',await dlg());
await ev(()=>{document.querySelector('#pdopts .dx')?.click();const H=window.__honk;H.grabDrop();H.step(2,1/60);});
// 3. posters
for(const lv of [4,5,6,8]){console.log(await ev((lv)=>{const H=window.__honk;H.G.menace=[0,12,30,50,72,92,125,160,195][lv]+1;H.step(40,1/60);return `level ${lv}: posters ${H.POSTERS.length} visible ${H.POSTERS.filter(q=>q.g.visible).length} tier ${H.DET.pTier} flag ${H.SAVE.det.posters}`;},lv));}
await ev(()=>{window.__honk.G.menace=0;});
// 4. kid points
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const k=H.NPCS.find(n=>n.role==='kid'&&n.active!==false);k.state='route';k.pointCD=0;g.pos.set(k.pos.x+5,0,k.pos.z);g.hidden=false;H.step(3,1/60);const r={pt:k.pointT,mode:k.mode};H.step(30,1/60);return `kid ${k.name} pointT ${(r.pt||0).toFixed(1)} mode ${k.mode} bubbleT ${(k.bubbleT||0).toFixed(1)}`;}));
// 5. step around a sitting goose
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const n=H.NPCS.find(q=>q.id==='priya');n.state='route';g.pos.set(n.pos.x,0,n.pos.z+.6);g.sit=true;H.step(30,1/60);const d=Math.hypot(n.pos.x-g.pos.x,n.pos.z-g.pos.z);g.sit=false;return 'priya distance from sitting goose '+d.toFixed(2);}));
// 6. jogger at a red light
console.log(await ev(()=>{const H=window.__honk,G=H.G;const j=H.TR.J.find(q=>q.kind==='light'&&Math.abs(q.x)<80&&Math.abs(q.z)<80);const n=H.NPCS.find(q=>q.id==='kevin');n.active=true;n.state='route';
 j.t=0;/* x-axis green, z red */ n.pos.set(j.x+5.5,0,j.z-9.5);n.rot=0;n._dp=null;let held=0;const out=[];for(let i=0;i<120;i++){const z0=n.pos.z;H.step(1,1/60);n.rot=0;if(n.jogHold)held++;}
 out.push(`junction ${j.x.toFixed(0)},${j.z.toFixed(0)} light(z) ${H.lightFor(j,'z')} held frames ${held} spd ${n.spd.toFixed(1)}`);return out.join('\n');}));
// 7. Brad's watch
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const n=H.NPCS.find(q=>q.id==='kevin');g.pos.set(n.pos.x-1,0,n.pos.z);g.h=Math.atan2(n.pos.x-g.pos.x,n.pos.z-g.pos.z);g.holding=null;H.peck();H.step(2,1/60);return 'pecked brad';}));
await W(300);console.log('brad watch toast:',await ev(()=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes('watch'))));
// 8. filming: a big chaos event with a witness
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const n=H.NPCS.find(q=>q.id==='priya');n.state='route';n.active=true;g.pos.set(n.pos.x+4,0,n.pos.z);const r=Math.random;Math.random=()=>.1;H.chaos(8,'Knocked over a stroller',g.pos.clone());Math.random=r;
 const f=H.NPCS.filter(q=>q.state==='film').map(q=>q.name);return 'filming: '+f.join(',');}));
// 9. HOA gossip
console.log(await ev(()=>{const H=window.__honk,g=H.goose,G=H.G;G.time=12.3;G.meetOver=-1;const B=H.NPCS.find(q=>q.id==='barbara');B.blockKey='table';B.pos.set(-4,0,-12.9);B.state='route';g.pos.set(-4,0,-4);for(const n of ['gary','doris','earl','patrick','barbara','todd'].map(id=>H.NPCS.find(q=>q.id===id)))if(n){n.pos.set(-4+Math.random()*3,0,-13);n.sayCD=0;}H.DET.gossipCD=0;H.step(2,1/60);B.pos.set(-4,0,-12.9);H.step(38,1/60);const mt=G.meeting;
 const said=H.NPCS.filter(n=>['gary','doris','earl','patrick','barbara','todd'].includes(n.id)&&n.bubbleT>0).map(n=>n.name);G.meetOver=G.day;return 'meeting '+mt+' gossip from: '+said.join(',')+' last crime: '+H.SAVE.det.log.at(-1).t;}));
if(shots){await ev(()=>{const H=window.__honk,g=H.goose;H.G.menace=200;H.step(40,1/60);const P=H.POSTERS[0];g.pos.set(P.x-Math.sin(P.g.rotation.y)*2.2,0,P.z-Math.cos(P.g.rotation.y)*2.2);g.h=P.g.rotation.y;document.querySelectorAll('#feed,#hud,.panel').forEach(e=>e.style.display='none');
 const R=H.renderer,r0=R.render.bind(R);R.render=(s,c)=>{c.position.set(g.pos.x-Math.sin(g.h)*1.1,1.6,g.pos.z-Math.cos(g.h)*1.1);c.lookAt(P.x,1.5,P.z);c.updateMatrixWorld();r0(s,c);};});await W(1500);await p.screenshot({path:shots+'/poster.png'});}
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();
