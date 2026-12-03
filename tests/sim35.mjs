// Pass 4: north Westhaven. The lake (swim), trail, garden-center pond, community center, mall + Wendell, the classroom,
// and the quests that moved there (Sheldon, Frank, Kevin, Jo, Britt, Ms. Kowalski).
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const shots=process.argv[2];
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const dlg=()=>ev(()=>document.getElementById('pdlg').classList.contains('show')?document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.replace(/\n/g,' / ').slice(0,140):'(no dialog)');
const shot=async n=>{if(shots)await p.screenshot({path:shots+'/'+n+'.png'});};
await ev(()=>{const H=window.__honk;H.step(5,1/60);H.SAVE.met=H.SAVE.met||{};});
// 1. walls, water, ground
console.log(await ev(()=>{const H=window.__honk,g=H.goose,out=[];
 g.pos.set(0,0,-160);H.step(10,1/60);out.push('stand at z-160: '+g.pos.z.toFixed(1));
 g.pos.set(0,0,-193);g.h=Math.PI;H.keys.KeyW=true;H.step(90,1/60);H.keys.KeyW=false;out.push('walk north from -193 -> z '+g.pos.z.toFixed(1)+' (wall at -'+H.EDGE_N+')');
 g.pos.set(H.LAKE.x,0,H.LAKE.z);H.step(40,1/60);out.push('lake swim '+g.swim);
 g.pos.set(H.GPOND.x,0,H.GPOND.z);H.step(40,1/60);out.push('garden pond swim '+g.swim);
 g.pos.set(-40,0,-128);H.step(10,1/60);out.push('trailhead swim '+g.swim+' trail pts '+H.TRAIL.length);
 return out.join('\n');}));
// 2. interiors
for(const id of ['comm','mall','school']){
 console.log(await ev((id)=>{const H=window.__honk,g=H.goose;const I=H.INT[id];H.G.time=12;g.pos.set(I.door.x,0,I.door.z+.6);H.step(2,1/60);H.enterInteriorNow(I);H.step(10,1/60);return id+' inside '+(H.INSIDE_()&&H.INSIDE_().id)+' toast: '+document.querySelector('#feed .toast')?.textContent;},id));
 await W(700);await shot('in_'+id);
 console.log(id,'dialog:',await dlg());await ev(()=>document.querySelector('#pdopts .dx')?.click());
 if(id==='comm')console.log(await ev(()=>{const H=window.__honk,g=H.goose;g.pos.set(H.COMM.server.x,0,H.COMM.server.z+.6);H.step(5,1/60);return 'server note: '+[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).filter(t=>t.includes('server')).length;}));
 await ev(()=>{const H=window.__honk;H.exitInterior();H.step(3,1/60);});
}
// 3. Ms. Kowalski in the classroom (she's outside near the school)
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const k=H.NPCS.find(n=>n.id==='ms_k');k.pos.set(-104,0,-63);H.CLASS.saidT=0;H.enterInteriorNow(H.CLASS);H.step(2,1/60);return 'entered classroom';}));
await W(900);console.log('kowalski:',await dlg());for(let i=0;i<4;i++){await ev(()=>window.__honk.dlgPick(1));await W(250);}
await ev(()=>{const H=window.__honk;H.exitInterior();H.step(3,1/60);});
// 4. quests
console.log(await ev(()=>{const H=window.__honk,g=H.goose,G=H.G,out=[];const Q=id=>H.QUESTS.find(q=>q.id===id);const close=()=>document.querySelector('#pdopts .dx')?.click();
 const go=(x,z)=>{g.pos.set(x,0,z);H.step(3,1/60);close();};const acc=id=>{H.SAVE.q[id]={s:'active',n:0};H.qSpawn(Q(id));};
 acc('sq_sh');const t=H.qTarget(Q('sq_sh'));out.push(`sheldon target ${t.x.toFixed(0)},${t.z.toFixed(0)} ducks ${H.OBJS.filter(o=>o.qid==='sq_sh'&&!o.gone).length}`);go(t.x,t.z);H.doHonk(1);H.step(2,1/60);close();out.push('sheldon: '+H.qState(Q('sq_sh')));
 acc('sq_frk');const tf=H.qTarget(Q('sq_frk'));out.push(`frank target ${tf.x.toFixed(0)},${tf.z.toFixed(0)}`);go(tf.x,tf.z);out.push('frank: '+H.qState(Q('sq_frk')));
 acc('sq_kev');const tk=H.qTarget(Q('sq_kev'));out.push(`kevin waypoint ${tk.x.toFixed(1)},${tk.z.toFixed(1)} "${tk.label}"`);H.enterInteriorNow(H.COMM);H.step(2,1/60);go(H.COMM.closet.x,H.COMM.closet.z);out.push('kevin: '+H.qState(Q('sq_kev')));H.exitInterior();H.step(2,1/60);
 acc('sq_jo');const b=H.OBJS.find(o=>o.qid==='sq_jo'&&!o.gone);out.push(`jo bottle at ${b.pos.x.toFixed(0)},${b.pos.z.toFixed(0)} onTrail-ish`);
 acc('sq_bri');const W=H.WENDELL;G.time=10;H.step(2,1/60);g.pos.set(W.pos.x,0,W.pos.z+3);H.doHonk(1);H.step(2,1/60);const awake=H.qState(Q('sq_bri'));
 G.time=14;W.awakeT=0;H.step(2,1/60);const nap=W.nap;g.pos.set(W.pos.x,0,W.pos.z+3);H.step(1,1/60);H.doHonk(1);H.step(3,1/60);out.push(`britt: honk at 10am -> ${awake}; nap at 2pm ${nap}; honk -> ${H.qState(Q('sq_bri'))}; still napping ${W.nap} state ${W.state}`);
 H.SAVE.q.sq_msk={s:'done',n:1};H.enterInteriorNow(H.CLASS);H.step(2,1/60);out.push('solar system on table: '+H.CLASS.model.visible);H.exitInterior();
 return out.join('\n');}));
// 5. street-level look at the mall and lake
if(shots){await ev(()=>{const H=window.__honk,g=H.goose;document.querySelector('#pdopts .dx')?.click();H.G.time=12;g.pos.set(140,0,-130);g.h=Math.PI;H.cam.yaw=0;H.step(30,1/60);});await W(800);await shot('mall');
 await ev(()=>{const H=window.__honk,g=H.goose;g.pos.set(-100,0,-145);g.h=Math.PI;H.step(30,1/60);});await W(800);await shot('lake');
 await ev(()=>{const H=window.__honk,g=H.goose;g.pos.set(40,0,-124);g.h=Math.PI;H.step(30,1/60);});await W(800);await shot('garden_comm');}
console.log(errs.length?errs.join('\n'):'no errors');await b.close();
