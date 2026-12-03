// Dialogue bible pass 3: the Celestine story from Corvus to the post-credits arrest.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.replace(/\n/g,' / ').slice(0,110)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
// click through a dialog chain, picking option k (1-based) on the last one
const isOpen=()=>ev(()=>document.getElementById('pdlg').classList.contains('show')&&document.querySelectorAll('#pdopts button').length>1);
const run=async(label,k=1,max=30)=>{let last='';for(let i=0;i<max;i++){let open=false;for(let w=0;w<12&&!(open=await isOpen());w++)await W(150);if(!open)break;last=await dlg();const n=await ev(()=>document.querySelectorAll('#pdopts button').length-1);await ev((x)=>window.__honk.dlgPick(x),n>1?k:1);await W(100);}console.log(label+' last: '+last);};
const st=()=>ev(()=>window.__honk.STO.s);
await ev(()=>{const H=window.__honk;H.step(5,1/60);H.SAVE.convictions=1;H.G.t=20;H.step(2,1/60);});
console.log('story started at step',await st(),'prompt row:',await ev(()=>window.__honk.STO.s?'yes':'no'));
// Corvus
await ev(()=>{const H=window.__honk;H.SAVE.met.corvus=1;H.giverTalk(H.WILDID.corvus);});await run('corvus');console.log('step',await st());
// Deb
await ev(()=>{const H=window.__honk,g=H.goose;const n=H.NPCS.find(n=>n.id==='linda');H.SAVE.met.linda=1;n.state='route';n.speed=0;g.pos.set(n.pos.x,0,n.pos.z+1.4);g.h=Math.PI;H.step(1,1/60);H.friendInteract();});await run('deb');console.log('step',await st());
// the pond
await ev(()=>{const H=window.__honk,g=H.goose;g.pos.set(-26,0,-12);H.step(3,1/60);});await run('pond');console.log('step',await st());
// Gwendolyn
await ev(()=>{const H=window.__honk;H.SAVE.met.gwendolyn=1;H.storyTalk('gwendolyn');});await run('gwendolyn');console.log('step',await st());
// Sheldon: meet first, then the reveal; forgive
await ev(()=>{const H=window.__honk,g=H.goose,S=H.SHELDON;H.SAVE.met.crew_turtle=1;H.SAVE.met.crew_raccoon=1;g.pos.set(S.pos.x,0,S.pos.z+1.2);H.step(1,1/60);H.friendInteract();});await run('sheldon reveal (forgive)',1);
console.log('step',await st(),'schedule',await ev(()=>window.__honk.STO.sched),'rejected',await ev(()=>window.__honk.STO.rej||0));
// Gerald, Paulette
await ev(()=>{const H=window.__honk;H.SAVE.met.gerald=1;H.giverTalk(H.WILDID.gerald);});await run('gerald');console.log('step',await st());
await ev(()=>{const H=window.__honk;H.SAVE.met.paulette=1;H.storyTalk('paulette');});await run('paulette');console.log('step',await st(),'tux',await ev(()=>window.__honk.EQ('tuxedo')));
// drive to Port Regal
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose;const c=H.PARKED.find(c=>c.parts&&!c.two)||H.PARKED.find(c=>!c.two);g.pos.copy(c.pos);H.enterCar(c);H.step(2,1/60);for(const k in H.SAVE.equip)if(k==='hawaiian')delete H.SAVE.equip[k];H.SAVE.equip.tuxedo=true;c.pos.set(H.RGL.x,0,H.RGL.z);H.step(3,1/60);const d=H.DRV.car;return 'driving '+!!d+' at '+(d&&d.pos.x.toFixed(1)+','+d.pos.z.toFixed(1))+' level '+H.G.level+' cut '+H.G.cut+' tux '+H.EQ('tuxedo')+' equip '+JSON.stringify(H.SAVE.equip)+' dirt '+JSON.stringify(H.SAVE.dirt)+' toldT '+H.STO.toldT+' t '+H.G.t.toFixed(1);}));
await W(900);console.log(await ev(()=>{const H=window.__honk;H.G.cut=0;H.step(3,1/60);const I=H.INSIDE_();return 'inside: '+(I&&I.id)+' step '+H.STO.s+' prompt: '+H.storyPrompt();}));
await W(1500);await run('lionel at the gala');
// security: carry the ledger past a guard who is looking -> caught
console.log(await ev(()=>{const H=window.__honk,g=H.goose,GA=H.GALA;const o=GA.evo[0];GA.cyc=0;const gd=H.GUARDS[0];g.pos.set(gd.pos.x+Math.sin(gd.rot)*2,0,gd.pos.z+Math.cos(gd.rot)*2);o.pos.copy(g.pos);g.holding=o;o.heldBy=g;H.step(2,1/60);return 'caught count '+GA.caught+' holding '+!!g.holding;}));
// during the break, put all three on the stage
console.log(await ev(()=>{const H=window.__honk,g=H.goose,GA=H.GALA;GA.cyc=23;GA.caughtT=0;for(const o of GA.evo){g.pos.set(GA.mic.x+.8,0,GA.mic.z+1);o.pos.set(GA.mic.x+(Math.random()-.5),.3,GA.mic.z+.8);o.rest=false;}H.step(40,1/60);return 'on stage '+GA.onStage+' step '+H.STO.s+' break '+H.galaBreak();}));
await ev(()=>{const H=window.__honk,g=H.goose,GA=H.GALA;g.pos.set(GA.mic.x,0,GA.mic.z+1.2);H.step(1,1/60);H.doHonk(1);});await run('finale',1,40);
console.log('credits on screen',await ev(()=>!!document.getElementById('credits')),'step',await st());
await p.screenshot({path:'credits.png'});
await ev(()=>window.__honk.storyCreditsEnd());await W(2500);await run('post-credits',1,10);
console.log('final step',await st(),'cash',await ev(()=>window.__honk.SAVE.cash),'inside',await ev(()=>!!window.__honk.INSIDE_()));
// the rejection path on a fresh story state
console.log(await ev(()=>{const H=window.__honk;H.STO.s=5;H.STO.sched=0;H.STO.forgave=0;return '';}));
await ev(()=>{const H=window.__honk,g=H.goose,S=H.SHELDON;g.pos.set(S.pos.x,0,S.pos.z+1.2);H.step(1,1/60);H.friendInteract();});await run('sheldon reveal (reject)',2);
console.log('rejected',await ev(()=>window.__honk.STO.rej),'step',await st());
await ev(()=>{const H=window.__honk,g=H.goose,S=H.SHELDON;g.pos.set(S.pos.x,0,S.pos.z+1.2);H.step(1,1/60);H.friendInteract();});console.log('rejected sheldon:',await dlg());await run('ask for schedule',1);console.log('schedule now',await ev(()=>window.__honk.STO.sched));
console.log(errs.join('\n')||'no errors');await b.close();
