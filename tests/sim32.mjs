// Dialogue bible pass 2: side quests for townspeople, shops, crew, Biscuit and animal givers.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.replace(/\n/g,' / ').slice(0,120)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
await ev(()=>{const H=window.__honk;H.step(5,1/60);H.SAVE.met=H.SAVE.met||{};});
// 1. every quest: spawn points are reachable (not shoved far by building colliders), and targets exist
console.log(await ev(()=>{const H=window.__honk,out=[];for(const q of H.SQ){H.SAVE.q[q.id]={s:'active',n:0};H.qSpawn(q,true);const t=H.qTarget(q);const objs=H.OBJS.filter(o=>o.qid===q.id);const moved=(q.p.spawn||[]).map(s=>{const o=objs.find(o=>o.name===s[1]);return o?Math.hypot(o.pos.x-s[2],o.pos.z-s[3]).toFixed(1):'MISSING';});out.push(`${q.id} ${q.type} giver:${!!H.WILDID[q.g]} target:${t?t.label:'-'}${moved.length?' shove:'+moved.join(','):''}`);delete H.SAVE.q[q.id];}
 for(const o of H.OBJS.filter(o=>o.qid)){o.gone=true;o.mesh.visible=false;}return out.join('\n');}));
// 2. Nan: meet, take the job, bring Harold back
const T=async(sel)=>ev(sel);
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const n=H.NPCS.find(n=>n.id==='nan');n.state='route';n.speed=0;H.SAVE.met.nan=1;g.pos.set(n.pos.x,0,n.pos.z+1.4);g.h=Math.PI;H.step(1,1/60);const pr=H.npcChatPrompt();H.friendInteract();return 'nan prompt: '+pr;}));
console.log('nan:',await dlg());await ev(()=>window.__honk.dlgPick(1));
console.log(await ev(()=>{const H=window.__honk,g=H.goose;H.step(2,1/60);const o=H.OBJS.find(o=>o.name==='Harold'&&!o.gone);const out=['harold spawned '+!!o+' state '+H.qState(H.QUESTS.find(q=>q.id==='sq_nan'))];const n=H.NPCS.find(n=>n.id==='nan');g.pos.set(n.pos.x,0,n.pos.z+1.4);o.pos.copy(g.pos);g.holding=o;o.heldBy=g;H.step(1,1/60);H.friendInteract();return out.join(' ');}));
console.log('hand over:',await dlg());await ev(()=>window.__honk.dlgPick(1));await W(300);console.log('collect:',await dlg());const c0=await ev(()=>window.__honk.SAVE.cash);await ev(()=>window.__honk.dlgPick(1));console.log('cash',c0,'->',await ev(()=>window.__honk.SAVE.cash));
// 3. clue (Deb), night clue (Henrietta), spots (Mia), honkspot with props (Sheldon), dropAt with names (Rosa), goto van (Rocco)
console.log(await ev(()=>{const H=window.__honk,g=H.goose,G=H.G,out=[];const Q=id=>H.QUESTS.find(q=>q.id===id);const go=(x,z)=>{g.pos.set(x,0,z);H.step(3,1/60);document.querySelector('#pdopts .dx')?.click();};
 const acc=id=>{H.SAVE.q[id]={s:'active',n:0};H.qSpawn(Q(id));};
 acc('sq_deb');go(24,52);out.push('deb clue: '+H.qState(Q('sq_deb')));
 acc('sq_hen');G.time=12;go(-97,75);const day=H.qState(Q('sq_hen'));G.time=23;go(-97,75.2);out.push('henrietta day:'+day+' night:'+H.qState(Q('sq_hen')));G.time=12;
 acc('sq_mia');for(const [x,z] of Q('sq_mia').p.list){go(x,z);}out.push('mia spots: '+H.qState(Q('sq_mia'))+' '+H.SAVE.q.sq_mia.n);
 acc('sq_sh');const ducks=H.OBJS.filter(o=>o.qid==='sq_sh'&&!o.gone).length;go(Q('sq_sh').p.x,Q('sq_sh').p.z);H.doHonk(1);H.step(2,1/60);out.push(`sheldon ducks ${ducks} -> ${H.OBJS.filter(o=>o.qid==='sq_sh'&&!o.gone).length}, ${H.qState(Q('sq_sh'))}`);
 acc('sq_ros');const pk=H.OBJS.find(o=>o.name==='Package for #14'&&!o.gone);const q=Q('sq_ros');pk.pos.set(q.p.x,.3,q.p.z);pk.rest=false;H.step(30,1/60);out.push('rosa dropAt: '+H.qState(q));
 acc('sq_rc');const van=H.PARKED.find(c=>c.qid==='sq_rc');out.push('rocco van '+!!van+(van?' type '+van.type:''));
 return out.join('\n');}));
await ev(()=>document.querySelector('#pdopts .dx')?.click());
// 4. deliver (Gwendolyn -> Earl), grab (Lionel), Paulette's reward, Biscuit's sausage, Featherstone
console.log(await ev(()=>{const H=window.__honk,g=H.goose,out=[];const Q=id=>H.QUESTS.find(q=>q.id===id);
 H.SAVE.q.sq_gw={s:'active',n:0};H.qSpawn(Q('sq_gw'),true);const slip=H.OBJS.find(o=>o.name==='Mystery deposit slip'&&!o.gone);const earl=H.NPCS.find(n=>n.id==='earl');earl.state='route';earl.speed=0;g.pos.set(earl.pos.x,0,earl.pos.z+1.4);g.h=Math.PI;slip.pos.copy(g.pos);g.holding=slip;slip.heldBy=g;H.step(1,1/60);H.friendInteract();out.push('earl delivery: '+H.qState(Q('sq_gw'))+' | '+document.getElementById('pdtext').textContent.slice(0,60));
 H.SAVE.q.sq_lio={s:'active',n:0};H.qSpawn(Q('sq_lio'),true);const doc=H.OBJS.find(o=>o.name==='Filing 7-B (do not file)'&&!o.gone);out.push('lionel doc at x '+doc.pos.x.toFixed(0));
 H.SAVE.q.sq_pau={s:'ready',n:1};H.SAVE.met.paulette=1;H.giverTalk(H.PAULETTE);H.dlgPick(1);out.push('dyes '+JSON.stringify(H.SAVE.shops.dyes));
 return out.join('\n');}));
console.log(await ev(()=>{const H=window.__honk;H.lionelOffer();return '';}));console.log('lionel offer:',await dlg());
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const D=H.DOG;H.SAVE.met.crew_biscuit=1;D.state='heel';D.cd=99;g.pos.set(D.pos.x+1,0,D.pos.z);H.step(1,1/60);H.friendInteract();return '';}));console.log('biscuit:',await dlg());
console.log(await ev(()=>{const H=window.__honk;H.SAVE.met.featherstone=1;H.giverTalk(H.WILDID.featherstone);return '';}));console.log('featherstone:',await dlg());await ev(()=>window.__honk.dlgPick(2));
console.log(await ev(()=>{const H=window.__honk;H.giverTalk(H.WILDID.featherstone);return '';}));console.log('featherstone after not now:',await dlg());
console.log(errs.join('\n')||'no errors');await b.close();
